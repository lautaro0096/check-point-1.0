/**
 * speechService.ts
 * Servicio centralizado para síntesis de voz (Text-to-Speech)
 * Utiliza la Web Speech API nativa del navegador.
 */

class SpeechService {
    private currentUtterance: SpeechSynthesisUtterance | null = null;
    private isPaused: boolean = false;
    private onEndCallback: (() => void) | null = null;
    private isSpeakingInternal: boolean = false;
    private currentSessionId: number = 0;

    /**
     * Inicia la narración de un texto con protección contra bloqueos.
     */
    speak(text: string, onEnd?: () => void) {
        if (!text) return;

        const sessionId = ++this.currentSessionId;
        console.log(`📢 Iniciando narración #${sessionId}`);

        this.stop();

        this.currentSessionId = sessionId;
        this.onEndCallback = onEnd || null;
        this.isSpeakingInternal = true;

        const cleanText = this.prepareText(text);
        const chunks = this.splitIntoChunks(cleanText, 200);

        this.speakChunks(chunks, sessionId);
    }

    private prepareText(text: string): string {
        return text
            .replace(/#{1,6}\s?/g, '')
            .replace(/\*\*/g, '')
            .replace(/\*/g, '')
            .replace(/`/g, '')
            .replace(/- /g, '')
            .replace(/\d+\.\s/g, '')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .trim();
    }

    private splitIntoChunks(text: string, maxLength: number): string[] {
        const chunks: string[] = [];
        let currentPart = text;
        let safetyCounter = 0;

        while (currentPart.length > 0 && safetyCounter < 500) {
            safetyCounter++;

            if (currentPart.length <= maxLength) {
                chunks.push(currentPart);
                break;
            }

            let splitIndex = -1;
            const separators = ['. ', '! ', '? ', '; ', ', ', ' '];

            for (const sep of separators) {
                const found = currentPart.lastIndexOf(sep, maxLength);
                if (found !== -1) {
                    splitIndex = found + sep.length;
                    break;
                }
            }

            if (splitIndex <= 0) splitIndex = maxLength;

            const chunk = currentPart.substring(0, splitIndex).trim();
            if (chunk) chunks.push(chunk);

            currentPart = currentPart.substring(splitIndex).trim();
        }

        return chunks;
    }

    private speakChunks(chunks: string[], sessionId: number) {
        if (sessionId !== this.currentSessionId) return;

        if (chunks.length === 0) {
            this.isSpeakingInternal = false;
            if (this.onEndCallback) this.onEndCallback();
            return;
        }

        const text = chunks.shift()!;
        if (!text) {
            this.speakChunks(chunks, sessionId);
            return;
        }

        this.currentUtterance = new SpeechSynthesisUtterance(text);
        this.currentUtterance.lang = 'es-AR';
        this.currentUtterance.rate = 1.0;
        this.currentUtterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const searchTerms = ['Microsoft Elena Online', 'Google español', 'es-AR', 'es-ES'];

        let selectedVoice = null;
        for (const term of searchTerms) {
            selectedVoice = voices.find(v => v.name.includes(term) || v.lang === term);
            if (selectedVoice) break;
        }

        this.currentUtterance.voice = selectedVoice || voices.find(v => v.lang.startsWith('es')) || voices[0];

        this.currentUtterance.onend = () => {
            if (this.currentSessionId === sessionId && this.isSpeakingInternal) {
                this.speakChunks(chunks, sessionId);
            }
        };

        this.currentUtterance.onerror = (event) => {
            console.error(`❌ Error en narración #${sessionId}:`, event);
            if (this.currentSessionId === sessionId) this.stop();
        };

        window.speechSynthesis.speak(this.currentUtterance);
    }

    pause() {
        if (window.speechSynthesis.speaking && !this.isPaused) {
            window.speechSynthesis.pause();
            this.isPaused = true;
        }
    }

    resume() {
        if (this.isPaused) {
            window.speechSynthesis.resume();
            this.isPaused = false;
        }
    }

    stop() {
        this.isSpeakingInternal = false;
        if (this.currentUtterance) {
            this.currentUtterance.onend = null;
            this.currentUtterance.onerror = null;
        }
        window.speechSynthesis.cancel();
        this.currentUtterance = null;
        this.isPaused = false;
    }

    isSpeaking(): boolean {
        return this.isSpeakingInternal;
    }

    init() {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.getVoices();
            window.speechSynthesis.onvoiceschanged = () => console.log("🔄 Voces actualizadas");
        }
    }
}

export const speechService = new SpeechService();
speechService.init();
