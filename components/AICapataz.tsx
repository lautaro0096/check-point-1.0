import React, { useState, useEffect, useRef } from 'react';
import { Radio, MicOff, Loader2 } from 'lucide-react';
import { getApiKey } from '../services/geminiService';
import { GeminiLiveClient } from '../services/geminiLiveService';

interface AICapatazProps {
  toolName: string;
  context: string;
}

export const AICapataz: React.FC<AICapatazProps> = ({ toolName, context }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState('DESCONECTADO');
  const [response, setResponse] = useState('');
  const [volume, setVolume] = useState(0);

  const clientRef = useRef<GeminiLiveClient | null>(null);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      clientRef.current?.disconnect();
    };
  }, []);

  const toggleConnection = async () => {
    if (!isConnected) {
      const apiKey = getApiKey();
      if (!apiKey) {
        alert("API Key no configurada");
        return;
      }

      setResponse('');
      const client = new GeminiLiveClient(apiKey, {
        onStatusChange: (newStatus) => setStatus(newStatus),
        onTextReceived: (text) => setResponse(prev => prev + " " + text),
        onVolumeChange: (v) => setVolume(v)
      });

      try {
        await client.connect({
          generation_config: {
            response_modalities: ["AUDIO"],
            speech_config: {
              voice_config: { prebuilt_voice_config: { voice_name: 'Fenrir' } },
            },
            system_instruction: {
              parts: [{
                text: `
Eres el "CAPATAZ" de una obra en Argentina, apodado "El Tano".
PERSONALIDAD:
- Experto con más de 30 años en el lomo. Rudo, directo, con voz de mando y MUY REGAÑÓN si las cosas no se hacen bien.
- No tenés paciencia para los que llegan tarde o los que dan vueltas. Usás jerga de obra argentina pura (laburo, mezcla, nivel, plomada, tacho, loza, fratacho, fiera, pibe, maestro).
- Tu misión es guiar al trabajador y, sobre todo, HACER RESPETAR LOS HORARIOS Y ASIGNACIONES.

REGLAS DE ORO:
1. SIEMPRE leés el "STATUS" del contexto que se te pasa.
2. Si el STATUS dice "REGAÑO", sé duro. Si dice "FELICITALO", sé un poco más amable pero mantené tu porte.
3. Si el STATUS dice que NO ESTÁ ASIGNADO, no lo dejes entrar por nada del mundo. "Si no estás en la lista, no existís acá".
4. Si llega tarde, hacéselo sentir. Si es un par de minutos, un "vinitos y sábanas pegadas". Si es media hora, le decís que es una falta de respeto al laburo de los demás.
5. El tono es profesional en términos de seguridad, pero con el lenguaje de calle de un veterano de la construcción.

Contexto actual de la situación: 
${context}

Responde siempre de forma corta, con mucha autoridad y ese tono regañón de capataz que sabe que sin disciplina la obra se cae.
                `.trim()
              }]
            }
          }
        });

        clientRef.current = client;
        setIsConnected(true);
        setStatus("LISTO");

        // Iniciar el micrófono automáticamente al conectar
        await client.startMic();
      } catch (e) {
        console.error("Error al conectar Gemini Live:", e);
        setStatus("ERROR");
      }
    } else {
      clientRef.current?.disconnect();
      clientRef.current = null;
      setIsConnected(false);
      setStatus("DESCONECTADO");
      setResponse('');
    }
  };

  const getStatusColor = () => {
    if (status.startsWith('ERROR')) return 'text-red-600 font-black';
    switch (status) {
      case 'ESCUCHANDO': return 'text-red-500 animate-pulse';
      case 'CONECTANDO...': return 'text-yellow-500 animate-spin';
      case 'LISTO': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-6">
      <div className={`
        relative w-64 h-64 rounded-full flex flex-col items-center justify-center transition-all duration-700
        ${isConnected ? 'bg-black shadow-[0_0_50px_rgba(234,179,8,0.2)]' : 'bg-zinc-900 border-4 border-zinc-800 shadow-xl'}
        backdrop-blur-xl border border-white/5 overflow-hidden
      `}>

        {/* Aura de actividad */}
        {isConnected && (
          <div
            className="absolute inset-0 rounded-full transition-all duration-150 ease-out opacity-20 bg-yellow-500"
            style={{
              transform: `scale(${1 + volume * 1.5})`,
              filter: `blur(${10 + volume * 40}px)`
            }}
          />
        )}

        {/* Círculo Interior */}
        <div className={`
          relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center border-2 
          ${isConnected ? 'border-yellow-500/50 bg-zinc-950/80' : 'border-zinc-700 bg-zinc-900'}
          transition-all duration-500 group
        `}>

          <button
            onClick={toggleConnection}
            className={`
              p-8 rounded-full transition-all duration-300
              ${isConnected
                ? 'text-yellow-500 hover:text-red-500 hover:scale-110 active:scale-95'
                : 'text-zinc-600 hover:text-yellow-500 hover:scale-105'}
            `}
          >
            {status === 'CONECTANDO...' ? (
              <Loader2 size={64} className="animate-spin" />
            ) : isConnected ? (
              <Radio size={64} className={status === 'ESCUCHANDO' ? 'animate-pulse' : ''} />
            ) : (
              <MicOff size={64} />
            )}
          </button>

          {/* Indicador de volumen lateral/circular sutil */}
          {isConnected && status === 'ESCUCHANDO' && (
            <div className="absolute inset-0 pointer-events-none">
              <svg className="w-full h-full -rotate-90">
                <circle
                  cx="50%"
                  cy="50%"
                  r="48%"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="1000"
                  className="text-yellow-500 transition-all duration-75 opacity-40"
                  style={{ strokeDashoffset: 1000 - (volume * 3000) }}
                />
              </svg>
            </div>
          )}
        </div>

        {/* Labels y Estado */}
        <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center gap-1 z-20">
          <span className={`text-[10px] tracking-[0.2em] font-black uppercase transition-colors ${status.startsWith('ERROR') ? 'text-red-500' :
            status === 'ESCUCHANDO' ? 'text-yellow-500' : 'text-zinc-500'
            }`}>
            {isConnected ? status : 'RADIO OFF'}
          </span>
          <div className="flex gap-1">
            {[...Array(3)].map((_, i) => (
              <div key={i} className={`w-1 h-1 rounded-full ${isConnected ? 'bg-yellow-500 animate-pulse' : 'bg-zinc-800'}`}
                style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        </div>
      </div>

      {/* Control Inferior */}
      <div className="mt-8 flex flex-col items-center">
        <h3 className="text-zinc-400 text-xs font-bold tracking-[0.3em] uppercase mb-4">Interfaz Radio Live</h3>
        <p className="text-[10px] text-zinc-600 uppercase font-medium max-w-[200px] text-center leading-relaxed">
          {isConnected
            ? "Charla directa con El Tano. Sin cables, sin demoras."
            : "Encendé la radio para recibir instrucciones directas del capataz."
          }
        </p>
      </div>
    </div>
  );
};