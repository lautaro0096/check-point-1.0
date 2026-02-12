import React, { useState } from 'react';
import { Power, FileText, TrendingUp, Volume2, Square, Clock, Users, MapPin, Calendar, CheckCircle2 } from 'lucide-react';
import { Button } from '../../../components/Button';
import { speechService } from '../../../services/speechService';
import { HandDrawnBarChart } from '../../../components/charts/HandDrawnBarChart';
import { SchematicGantt } from '../../../components/charts/SchematicGantt';
import { GeminiDiagnostic } from '../../../components/GeminiDiagnostic';
import { AttendanceLog, Project, User } from '../../../types';


interface OverviewTabProps {
    logs: AttendanceLog[];
    users: User[];
    projects: Project[];
    handleGenerateReport: (period: 'daily' | 'weekly' | 'monthly') => void;
    loadingAi: boolean;
    aiReport: string | null;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ logs, users, projects, handleGenerateReport, loadingAi, aiReport }) => {
    const [isSpeaking, setIsSpeaking] = React.useState(false);
    const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

    // Stop speech on unmount
    React.useEffect(() => {
        return () => {
            speechService.stop();
        };
    }, []);

    const handleToggleSpeech = () => {
        if (isSpeaking) {
            speechService.stop();
            setIsSpeaking(false);
        } else if (aiReport) {
            setIsSpeaking(true);
            speechService.speak(aiReport, () => setIsSpeaking(false));
        }
    }

    // --- LIVE PRESENCE LOGIC ---
    const getOnSitePersonnel = () => {
        // Find users who have a log with checkIn but no checkOut
        const activeLogs = logs.filter(log => log.checkInTime && !log.checkOutTime);

        return activeLogs.map(log => {
            const user = users.find(u => u.id === log.userId);
            const project = projects.find(p => p.id === log.projectId);
            return {
                user,
                project,
                checkInTime: new Date(log.checkInTime)
            };
        }).filter(item => item.user);
    };

    const onSitePersonnel = getOnSitePersonnel();

    // Simple internal formatter to avoid extra dependencies
    const renderFormattedReport = (text: string) => {
        return text.split('\n').map((line, i) => {
            const trimmedLine = line.trim();

            // Headings
            if (trimmedLine.startsWith('###')) {
                return <h4 key={i} className="font-bold text-slate-900 mt-4 mb-1 text-base border-b border-yellow-300/50 pb-1">{trimmedLine.replace('###', '').trim()}</h4>;
            }
            if (trimmedLine.startsWith('##') || trimmedLine.startsWith('#')) {
                return <h3 key={i} className="font-bold text-yellow-900 mt-6 mb-2 text-lg uppercase tracking-tight">{trimmedLine.replace(/#+/g, '').trim()}</h3>;
            }

            // Lists
            if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
                return (
                    <div key={i} className="flex gap-2 ml-2 my-1">
                        <span className="text-yellow-600 font-bold">•</span>
                        <span className="flex-1">{trimmedLine.substring(1).trim()}</span>
                    </div>
                );
            }

            // Bold
            if (line.includes('**')) {
                const parts = line.split(/\*\*(.*?)\*\*/g);
                return (
                    <p key={i} className="my-1">
                        {parts.map((part, index) => index % 2 === 1 ? <strong key={index} className="text-slate-900">{part}</strong> : part)}
                    </p>
                );
            }

            return trimmedLine ? <p key={i} className="my-1">{line}</p> : <div key={i} className="h-2"></div>;
        });
    };

    return (
        <div className="space-y-8 animate-in fade-in md:pl-4 pb-20">
            {/* Diagnostic Component */}
            <GeminiDiagnostic />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Stats and Charts Column */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/50 p-4 rounded-lg border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-slate-600" />
                            <div className="flex bg-slate-100 p-1 rounded-md border border-slate-200">
                                {(['daily', 'weekly', 'monthly'] as const).map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setSelectedPeriod(p)}
                                        className={`px-3 py-1 text-xs font-bold uppercase transition-all rounded ${selectedPeriod === p
                                            ? 'bg-white text-slate-900 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        {p === 'daily' ? 'Diario' : p === 'weekly' ? 'Semanal' : 'Mensual'}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <Button onClick={() => handleGenerateReport(selectedPeriod)} isLoading={loadingAi} variant="secondary" size="sm" className="w-full sm:w-auto">
                            <Power className="w-4 h-4 mr-2" /> Analizar con IA ({selectedPeriod === 'daily' ? 'Hoy' : selectedPeriod === 'weekly' ? 'Semana' : 'Mes'})
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="relative w-full">
                            <div className="absolute -top-4 -left-4 font-hand text-slate-500 transform -rotate-6 z-10">Estadísticas Semanales</div>
                            <HandDrawnBarChart logs={logs} />
                        </div>
                        <div className="relative pt-6 w-full">
                            <div className="absolute top-0 right-0 md:right-10 font-hand text-slate-500">Avance Real</div>
                            <SchematicGantt projects={projects} logs={logs} />
                        </div>
                    </div>
                </div>

                {/* Live Presence Column */}
                <div className="relative">
                    <div className="absolute -top-4 -right-2 font-hand text-blue-600 transform rotate-3 z-10 text-lg">¡En Vivo!</div>
                    <div className="bg-[#f0f9ff] p-6 shadow-paper border border-blue-200 min-h-[400px] rounded-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-blue-400"></div>
                        <div className="flex items-center gap-2 mb-6">
                            <Users className="text-blue-700 w-5 h-5" />
                            <h3 className="font-typewriter font-bold text-lg uppercase tracking-wider text-blue-900">
                                Personal en Obra
                            </h3>
                        </div>

                        <div className="space-y-4">
                            {onSitePersonnel.length > 0 ? (
                                onSitePersonnel.map((person, idx) => (
                                    <div key={idx} className="bg-white/80 p-3 border-l-4 border-green-500 shadow-sm relative group hover:bg-white transition-colors">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-hand font-bold text-lg text-slate-800 leading-tight">
                                                    {person.user?.lastName}, {person.user?.firstName}
                                                </p>
                                                <div className="flex items-center gap-1 mt-1">
                                                    <MapPin size={12} className="text-slate-400" />
                                                    <p className="text-[10px] font-typewriter font-bold uppercase text-slate-500 truncate max-w-[150px]">
                                                        {person.project?.name || 'Ubicación Desconocida'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center justify-end gap-1 text-green-600">
                                                    <Clock size={10} />
                                                    <span className="text-[10px] font-bold font-typewriter uppercase">Activo</span>
                                                </div>
                                                <p className="text-[10px] font-typewriter text-slate-400 mt-1">
                                                    Desde {person.checkInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                        <CheckCircle2 className="absolute -right-1 -top-1 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" size={14} />
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                                    <Clock size={48} className="mb-2 opacity-20" />
                                    <p className="font-hand text-xl italic">Nadie fichado...</p>
                                    <p className="text-[10px] font-typewriter uppercase mt-2">Esperando ingresos</p>
                                </div>
                            )}
                        </div>

                        {/* Decorative background element */}
                        <div className="absolute -bottom-10 -right-10 opacity-5 pointer-events-none">
                            <MapPin size={150} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 relative max-w-4xl mx-auto">
                {/* Paper Stack Effect */}
                <div className="absolute inset-0 bg-white shadow-sm transform translate-x-1 translate-y-1 rounded-sm"></div>

                <div className="relative bg-[#fffdf0] p-8 shadow-paper border border-slate-200 lined-paper min-h-[300px]">
                    <div className="flex items-center justify-between gap-2 mb-6 border-b-2 border-slate-800 pb-2">
                        <div className="flex items-center gap-2">
                            <FileText className="text-slate-800 w-6 h-6" />
                            <h3 className="font-typewriter font-bold text-xl uppercase tracking-widest text-slate-800">
                                Resumen Operativo de Obra
                            </h3>
                        </div>

                        {aiReport && (
                            <button
                                onClick={handleToggleSpeech}
                                className={`
                                    flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all
                                    ${isSpeaking
                                        ? 'bg-red-100 text-red-700 border border-red-200 animate-pulse'
                                        : 'bg-yellow-100 text-yellow-800 border border-yellow-200 hover:bg-yellow-200 shadow-sm'}
                                `}
                            >
                                {isSpeaking ? (
                                    <><Square size={12} fill="currentColor" /> Detener Voz</>
                                ) : (
                                    <><Volume2 size={12} /> Escuchar Resumen</>
                                )}
                            </button>
                        )}
                    </div>

                    {aiReport ? (
                        <div className="font-typewriter text-sm leading-relaxed text-slate-700">
                            {renderFormattedReport(aiReport)}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 opacity-30 select-none">
                            <TrendingUp size={64} className="mb-4" />
                            <p className="font-hand text-2xl rotate-[-2deg]">
                                El folio está en blanco...
                            </p>
                            <p className="text-xs font-typewriter mt-2 uppercase tracking-tighter">
                                Seleccione un período y use el botón superior para analizar
                            </p>
                        </div>
                    )}

                    {/* Decorative Stamp */}
                    <div className="absolute bottom-6 right-6 opacity-20 pointer-events-none">
                        <div className="border-4 border-blue-800 rounded-lg p-2 font-black text-blue-900 uppercase transform rotate-[-20deg] scale-75">
                            Aprobado <br /> Supervisión
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

