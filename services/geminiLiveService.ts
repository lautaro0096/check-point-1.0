/**
 * geminiLiveService.ts
 * Servicio para la Multimodal Live API de Gemini (WebSockets)
 * Maneja la captura de micrófono y la reproducción de audio en tiempo real.
 */

const WS_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";

export class GeminiLiveClient {
    private ws: WebSocket | null = null;
    private audioContext: AudioContext | null = null;
    private audioWorkletNode: AudioWorkletNode | null = null;
    private playbackContext: AudioContext | null = null;
    private nextPlaybackTime: number = 0;
    private stream: MediaStream | null = null;
    private activeSources: Set<AudioBufferSourceNode> = new Set();
    private apiKey: string;
    private callbacks: {
        onStatusChange: (status: string) => void;
        onTextReceived: (text: string) => void;
        onVolumeChange?: (volume: number) => void;
    };

    constructor(
        apiKey: string,
        callbacks: {
            onStatusChange: (status: string) => void;
            onTextReceived: (text: string) => void;
            onVolumeChange?: (volume: number) => void;
        }
    ) {
        this.apiKey = apiKey;
        this.callbacks = callbacks;
    }

    async connect(config: any) {
        this.callbacks.onStatusChange("CONECTANDO...");

        // Inicializar contexto de reproducción
        this.playbackContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        this.nextPlaybackTime = this.playbackContext.currentTime;

        return new Promise((resolve, reject) => {
            const urlWithKey = `${WS_URL}?key=${this.apiKey}`;
            this.ws = new WebSocket(urlWithKey);

            this.ws.onopen = () => {
                console.log("✅ WebSocket conectado");
                this.sendSetup(config);
                this.callbacks.onStatusChange("LISTO");
                resolve(true);
            };

            this.ws.onmessage = async (event) => {
                try {
                    let text = "";
                    if (event.data instanceof Blob) {
                        text = await event.data.text();
                    } else if (typeof event.data === 'string') {
                        text = event.data;
                    } else {
                        // ArrayBuffer
                        text = new TextDecoder().decode(event.data);
                    }
                    const response = JSON.parse(text);
                    this.handleMessage(response);
                } catch (e) {
                    console.error("❌ Error parseando mensaje del Tano:", e);
                }
            };

            this.ws.onclose = (event) => {
                console.log(`❌ WebSocket cerrado. Código: ${event.code}, Razón: ${event.reason}`);
                this.callbacks.onStatusChange(`DESCONECTADO (${event.code})`);
                this.stopMic();
            };

            this.ws.onerror = (error) => {
                console.error("WebSocket Error:", error);
                this.callbacks.onStatusChange("ERROR");
                reject(error);
            };
        });
    }

    private sendSetup(config: any) {
        const genConfig = config.generation_config || {};

        const setupMsg = {
            setup: {
                model: "models/gemini-2.5-flash-native-audio-preview-12-2025",
                generation_config: {
                    response_modalities: ["AUDIO"],
                    speech_config: {
                        voice_config: {
                            prebuilt_voice_config: {
                                voice_name: "Fenrir"
                            }
                        }
                    }
                },
                system_instruction: genConfig.system_instruction || {
                    parts: [{ text: "Eres un asistente servicial llamado El Tano." }]
                }
            }
        };
        console.log("📤 Enviando Setup:", JSON.stringify(setupMsg));
        this.ws?.send(JSON.stringify(setupMsg));
    }

    private handleMessage(msg: any) {
        // Log para depuración profunda
        console.log("📩 Mensaje del servidor:", JSON.stringify(msg));

        // Buscar contenido del servidor en ambos formatos
        const serverContent = msg.server_content || msg.serverContent;
        if (!serverContent) return;

        // MANEJO DE INTERRUPCIÓN: Si el servidor dice que hubo interrupción, callar al Tano actual
        if (serverContent.interrupted) {
            console.warn("⚠️ ¡Interrupción detectada! Callando al Tano...");
            this.stopAllAudio();
            return;
        }

        // Buscar el turno del modelo
        const modelTurn = serverContent.model_turn || serverContent.modelTurn;
        if (!modelTurn || !modelTurn.parts) return;

        for (const part of modelTurn.parts) {
            // Manejo de Audio
            const inlineData = part.inline_data || part.inlineData;
            if (inlineData?.data) {
                console.log("🔊 Tano hablando (Segmento de audio recibido)");
                this.playAudioChunk(inlineData.data);
            }

            // Manejo de Texto
            if (part.text) {
                this.callbacks.onTextReceived(part.text);
            }
        }
    }

    private stopAllAudio() {
        console.log("🛑 Deteniendo toda la reproducción de audio...");
        this.activeSources.forEach(source => {
            try {
                source.stop();
                source.disconnect();
            } catch (e) {
                // Ya puede haber terminado
            }
        });
        this.activeSources.clear();

        // Resetear el tiempo de la cola al momento actual
        if (this.playbackContext) {
            this.nextPlaybackTime = this.playbackContext.currentTime;
        }
    }

    private async playAudioChunk(base64: string) {
        if (!this.playbackContext) return;

        try {
            const binaryString = atob(base64);
            const len = binaryString.length;
            const bytes = new Int16Array(len / 2);
            for (let i = 0; i < len; i += 2) {
                bytes[i / 2] = (binaryString.charCodeAt(i + 1) << 8) | binaryString.charCodeAt(i);
            }

            const float32 = new Float32Array(bytes.length);
            for (let i = 0; i < bytes.length; i++) {
                float32[i] = bytes[i] / 32768.0;
            }

            const audioBuffer = this.playbackContext.createBuffer(1, float32.length, 24000);
            audioBuffer.getChannelData(0).set(float32);

            const source = this.playbackContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.playbackContext.destination);

            const startTime = Math.max(this.nextPlaybackTime, this.playbackContext.currentTime);

            // Registrar fuente activa para poder cancelarla
            this.activeSources.add(source);
            source.onended = () => {
                this.activeSources.delete(source);
            };

            source.start(startTime);
            this.nextPlaybackTime = startTime + audioBuffer.duration;
        } catch (e) {
            console.error("Error al reproducir audio:", e);
        }
    }

    async startMic() {
        console.log("🎙️ Intentando acceder al micrófono...");
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            }

            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const source = this.audioContext.createMediaStreamSource(this.stream);

            if (!this.audioContext.audioWorklet) {
                throw new Error("AudioWorklet no soportado en este navegador/contexto");
            }

            const workletCode = `
            class PcmProcessor extends AudioWorkletProcessor {
                constructor() {
                    super();
                    this.buffer = new Int16Array(2048);
                    this.offset = 0;
                }
                process(inputs) {
                    const input = inputs[0];
                    if (!input || !input[0]) return true;
                    const channel = input[0];

                    for (let i = 0; i < channel.length; i++) {
                        const s = Math.max(-1, Math.min(1, channel[i]));
                        this.buffer[this.offset++] = s < 0 ? s * 0x8000 : s * 0x7FFF;

                        if (this.offset >= this.buffer.length) {
                            this.port.postMessage(this.buffer.buffer, [this.buffer.buffer]);
                            this.buffer = new Int16Array(2048);
                            this.offset = 0;
                        }
                    }
                    return true;
                }
            }
            registerProcessor('pcm-processor', PcmProcessor);
            `;

            const blob = new Blob([workletCode], { type: 'application/javascript' });
            const workletUrl = URL.createObjectURL(blob);

            try {
                await this.audioContext.audioWorklet.addModule(workletUrl);
                this.audioWorkletNode = new AudioWorkletNode(this.audioContext, 'pcm-processor');
            } finally {
                URL.revokeObjectURL(workletUrl);
            }

            this.audioWorkletNode.port.onmessage = (event) => {
                this.sendAudio(event.data);
            };

            source.connect(this.audioWorkletNode);
            console.log("🎙️ Micrófono capturando datos...");
            this.callbacks.onStatusChange("ESCUCHANDO");
        } catch (error: any) {
            console.error("❌ Fallo crítico al iniciar mic:", error);
            const errorMsg = error.name === 'NotAllowedError' ? 'PERMISO DENEGADO' :
                error.name === 'NotFoundError' ? 'SIN MICRÓFONO' :
                    `ERROR MIC: ${error.name || 'Desconocido'} `;
            this.callbacks.onStatusChange(errorMsg);
        }
    }

    private sendAudio(buffer: ArrayBuffer) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            const bytes = new Uint8Array(buffer);

            // Calcular volumen para feedback visual
            if (this.callbacks.onVolumeChange) {
                const int16 = new Int16Array(buffer);
                let sum = 0;
                for (let i = 0; i < int16.length; i++) {
                    sum += Math.abs(int16[i]);
                }
                const avg = sum / int16.length;
                this.callbacks.onVolumeChange(avg / 0x7FFF);
            }

            // Conversión Base64 más rápida
            const base64 = btoa(String.fromCharCode.apply(null, bytes as any));

            const msg = {
                realtime_input: {
                    media_chunks: [{
                        mime_type: "audio/pcm;rate=16000",
                        data: base64
                    }]
                }
            };
            this.ws.send(JSON.stringify(msg));
        }
    }

    sendText(text: string) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            const msg = {
                client_content: {
                    turns: [{
                        role: "user",
                        parts: [{ text }]
                    }]
                }
            };
            this.ws.send(JSON.stringify(msg));
        }
    }

    stopMic() {
        this.stream?.getTracks().forEach(track => track.stop());
        this.audioContext?.close().catch(() => { });
        this.audioContext = null;
        this.audioWorkletNode = null;
        // Solo resetear a LISTO si no estamos en un estado de ERROR
        // (Esto evita que el mensaje de error desaparezca inmediatamente)
    }

    disconnect() {
        this.ws?.close();
        this.stopMic();
        this.playbackContext?.close().catch(() => { });
        this.playbackContext = null;
    }
}
