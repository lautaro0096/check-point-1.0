import React, { useEffect, useState } from 'react';
import { diagnoseGeminiService } from '../services/geminiService';
import { AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';

interface DiagnosticResult {
    isConfigured: boolean;
    hasApiKey: boolean;
    isValidKey: boolean;
    isReady: boolean;
    message: string;
}

export const GeminiDiagnostic: React.FC = () => {
    const [diagnosis, setDiagnosis] = useState<DiagnosticResult | null>(null);
    const [showDetails, setShowDetails] = useState(false);

    useEffect(() => {
        const result = diagnoseGeminiService();
        setDiagnosis(result);
    }, []);

    if (!diagnosis) return null;

    const getIcon = () => {
        if (diagnosis.isConfigured) {
            return <CheckCircle className="w-5 h-5 text-green-600" />;
        }
        if (diagnosis.hasApiKey && !diagnosis.isValidKey) {
            return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
        }
        return <XCircle className="w-5 h-5 text-red-600" />;
    };

    const getStatusColor = () => {
        if (diagnosis.isConfigured) return 'border-green-600 bg-green-50';
        if (diagnosis.hasApiKey) return 'border-yellow-600 bg-yellow-50';
        return 'border-red-600 bg-red-50';
    };

    return (
        <div className={`border-2 ${getStatusColor()} rounded-sm p-4 mb-4`}>
            <div className="flex items-start gap-3">
                {getIcon()}
                <div className="flex-1">
                    <div className="font-hand font-bold text-slate-800 mb-1">
                        Estado del Servicio de IA
                    </div>
                    <div className="font-hand text-sm text-slate-700">
                        {diagnosis.message}
                    </div>

                    {!diagnosis.isConfigured && (
                        <button
                            onClick={() => setShowDetails(!showDetails)}
                            className="mt-2 text-xs font-hand text-blue-600 hover:text-blue-800 flex items-center gap-1"
                        >
                            <Info className="w-3 h-3" />
                            {showDetails ? 'Ocultar detalles' : 'Ver detalles de configuración'}
                        </button>
                    )}

                    {showDetails && !diagnosis.isConfigured && (
                        <div className="mt-3 p-3 bg-white border border-slate-300 rounded text-xs font-mono">
                            <div className="font-bold mb-2">Pasos para configurar:</div>
                            <ol className="list-decimal list-inside space-y-1">
                                <li>Visita: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google AI Studio</a></li>
                                <li>Crea una nueva API key</li>
                                <li>Crea un archivo <code className="bg-slate-100 px-1">.env</code> en la raíz del proyecto</li>
                                <li>Agrega: <code className="bg-slate-100 px-1">VITE_GEMINI_API_KEY=tu_clave_aqui</code></li>
                                <li>Reinicia el servidor: <code className="bg-slate-100 px-1">npm run dev</code></li>
                            </ol>

                            <div className="mt-3 pt-3 border-t border-slate-200">
                                <div className="font-bold mb-1">Diagnóstico técnico:</div>
                                <ul className="space-y-1">
                                    <li>API Key presente: {diagnosis.hasApiKey ? '✅' : '❌'}</li>
                                    <li>Formato válido: {diagnosis.isValidKey ? '✅' : '❌'}</li>
                                    <li>Cliente inicializado: {diagnosis.isReady ? '✅' : '❌'}</li>
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
