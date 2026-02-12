import React from 'react';
import { LayoutTemplate, Building2, Clock, CloudRain, CalendarDays, Coins, ShieldCheck, Info } from 'lucide-react';
import { BusinessConfig } from '../../../types';

interface CompanySettingsTabProps {
    businessConfig: BusinessConfig;
    onUpdateBusinessConfig: (config: BusinessConfig) => void;
}

export const CompanySettingsTab: React.FC<CompanySettingsTabProps> = ({
    businessConfig, onUpdateBusinessConfig
}) => {
    // Safe fallback for legacy data to prevent crashes
    const policies = businessConfig.workingPolicies || {
        workOnRainyDays: false,
        workOnHolidays: false,
        nightShiftExtraPercentage: 20,
        holidayExtraPercentage: 100
    };

    const updatePolicies = (key: keyof BusinessConfig['workingPolicies'], value: any) => {
        onUpdateBusinessConfig({
            ...businessConfig,
            workingPolicies: {
                ...policies,
                [key]: value
            }
        });
    };

    return (
        <div className="space-y-8 md:pl-4 animate-in fade-in pb-20">
            <div className="relative max-w-4xl mx-auto mt-8">
                {/* Confidential Header Tab */}
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 w-64 h-10 bg-[#7b1fa2] rounded-t-xl border-t border-l border-r border-[#4a148c] flex items-center justify-center px-6 z-0 shadow-sm">
                    <span className="font-typewriter text-[10px] font-bold text-white uppercase tracking-[0.2em]">DIRECTRICES CORPORATIVAS</span>
                </div>

                {/* Main Settings Folder */}
                <div className="bg-[#f3e5f5] p-1.5 rounded-xl shadow-[20px_20px_40px_rgba(0,0,0,0.1)] flex flex-col relative overflow-hidden border border-[#ce93d8]">
                    <div className="bg-white p-8 sm:p-12 shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] rounded relative min-h-[600px] flex flex-col">
                        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#f3e5f5]/30 to-transparent pointer-events-none"></div>

                        {/* Title Section */}
                        <div className="text-center mb-12 border-b-4 border-double border-[#7b1fa2]/20 pb-8 relative z-10">
                            <div className="bg-[#7b1fa2] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                <ShieldCheck className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="font-typewriter font-black text-3xl uppercase tracking-tighter text-[#4a148c]">REGLAMENTO DE EMPRESA</h2>
                            <p className="font-hand text-xl text-[#7b1fa2] mt-1">Configuración Estructural del Sistema</p>
                        </div>

                        <div className="space-y-12 relative z-10">
                            {/* Section 1: Identidad */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                                <div className="space-y-1">
                                    <h3 className="font-typewriter font-bold text-sm text-[#4a148c] uppercase tracking-widest flex items-center gap-2">
                                        <Building2 className="w-4 h-4" /> I. IDENTIDAD
                                    </h3>
                                    <p className="font-hand text-slate-500 text-sm">Información oficial de la organización que aparecerá en reportes.</p>
                                </div>
                                <div className="md:col-span-2 space-y-4">
                                    <div className="relative group">
                                        <label className="block text-[9px] font-bold text-[#bcaaa4] uppercase tracking-widest font-typewriter mb-1">RAZÓN SOCIAL / NOMBRE FANTASÍA</label>
                                        <input
                                            type="text"
                                            className="w-full bg-transparent border-b-2 border-dashed border-slate-200 focus:border-[#7b1fa2] py-2 font-hand text-3xl text-[#4a148c] focus:outline-none transition-colors"
                                            value={businessConfig.companyName || ''}
                                            onChange={e => onUpdateBusinessConfig({ ...businessConfig, companyName: e.target.value })}
                                            placeholder="EJ: CONSTRUCTORA ALFA S.A."
                                        />
                                    </div>
                                </div>
                            </div>

                            <hr className="border-t border-dashed border-slate-200" />

                            {/* Section 2: Horarios */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                                <div className="space-y-1">
                                    <h3 className="font-typewriter font-bold text-sm text-[#4a148c] uppercase tracking-widest flex items-center gap-2">
                                        <Clock className="w-4 h-4" /> II. RÉGIMEN HORARIO
                                    </h3>
                                    <p className="font-hand text-slate-500 text-sm">Definición de jornada base para el cálculo automático de haberes.</p>
                                </div>
                                <div className="md:col-span-2">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="bg-slate-50/50 p-6 border-2 border-dashed border-slate-100 rounded flex items-center justify-between">
                                            <div>
                                                <h4 className="font-bold text-slate-800">Jornada Laboral</h4>
                                                <p className="text-xs text-slate-500 font-hand">Horas antes de extras.</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="number"
                                                    className="w-16 font-typewriter text-3xl font-bold bg-transparent border-b-4 border-[#7b1fa2] text-center focus:outline-none"
                                                    value={businessConfig.defaultDailyHours || 0}
                                                    onChange={e => onUpdateBusinessConfig({ ...businessConfig, defaultDailyHours: parseFloat(e.target.value) || 0 })}
                                                />
                                                <span className="font-typewriter text-[10px] font-bold text-slate-400 uppercase">Hs</span>
                                            </div>
                                        </div>

                                        <div className="bg-slate-50/50 p-6 border-2 border-dashed border-slate-100 rounded flex items-center justify-between">
                                            <div>
                                                <h4 className="font-bold text-slate-800">Tiempo de Descanso</h4>
                                                <p className="text-xs text-slate-500 font-hand">Minutos no remunerados.</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="number"
                                                    className="w-16 font-typewriter text-3xl font-bold bg-transparent border-b-4 border-[#7b1fa2] text-center focus:outline-none"
                                                    value={businessConfig.defaultBreakTimeMinutes || 0}
                                                    onChange={e => onUpdateBusinessConfig({ ...businessConfig, defaultBreakTimeMinutes: parseInt(e.target.value) || 0 })}
                                                />
                                                <span className="font-typewriter text-[10px] font-bold text-slate-400 uppercase">Min</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <hr className="border-t border-dashed border-slate-200" />

                            {/* Section 3: Políticas Operativas */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                                <div className="space-y-1">
                                    <h3 className="font-typewriter font-bold text-sm text-[#4a148c] uppercase tracking-widest flex items-center gap-2">
                                        <CloudRain className="w-4 h-4" /> III. OPERATIVIDAD
                                    </h3>
                                    <p className="font-hand text-slate-500 text-sm">Protocolos ante contingencias climáticas y días no laborables.</p>
                                </div>
                                <div className="md:col-span-2 space-y-8">
                                    {/* Rainy Days */}
                                    <div className="flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:scale-110 transition-transform">
                                                <CloudRain className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-800">Operación en Días de Lluvia</h4>
                                                <p className="text-xs text-slate-500 font-hand">Habilitar el fichado de personal bajo lluvia.</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => updatePolicies('workOnRainyDays', !policies.workOnRainyDays)}
                                            className={`
                                                relative w-14 h-8 rounded-full transition-colors duration-300
                                                ${policies.workOnRainyDays ? 'bg-blue-600' : 'bg-slate-200'}
                                            `}
                                        >
                                            <div className={`
                                                absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300
                                                ${policies.workOnRainyDays ? 'translate-x-6' : 'translate-x-0'}
                                            `} />
                                        </button>
                                    </div>

                                    {/* Holidays */}
                                    <div className="flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-red-50 text-red-600 rounded-lg group-hover:scale-110 transition-transform">
                                                <CalendarDays className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-800">Operación en Días Feriados</h4>
                                                <p className="text-xs text-slate-500 font-hand">Permitir el trabajo en feriados nacionales.</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => updatePolicies('workOnHolidays', !policies.workOnHolidays)}
                                            className={`
                                                relative w-14 h-8 rounded-full transition-colors duration-300
                                                ${policies.workOnHolidays ? 'bg-red-600' : 'bg-slate-200'}
                                            `}
                                        >
                                            <div className={`
                                                absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300
                                                ${policies.workOnHolidays ? 'translate-x-6' : 'translate-x-0'}
                                            `} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <hr className="border-t border-dashed border-slate-200" />

                            {/* Section 4: Remuneraciones Extra */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                                <div className="space-y-1">
                                    <h3 className="font-typewriter font-bold text-sm text-[#4a148c] uppercase tracking-widest flex items-center gap-2">
                                        <Coins className="w-4 h-4" /> IV. RECARGOS %
                                    </h3>
                                    <p className="font-hand text-slate-500 text-sm">Ajustes porcentuales aplicados automáticamente según el horario.</p>
                                </div>
                                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="p-4 bg-slate-50 border border-slate-100 rounded relative">
                                        <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest font-typewriter mb-2">PLUS NOCTURNIDAD</label>
                                        <div className="flex items-center justify-between">
                                            <span className="font-hand text-lg text-slate-600">Extra % por Hs Noche</span>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    className="w-16 bg-transparent border-b-2 border-slate-300 text-right font-mono text-xl text-[#7b1fa2] outline-none"
                                                    value={policies.nightShiftExtraPercentage || 0}
                                                    onChange={e => updatePolicies('nightShiftExtraPercentage', parseInt(e.target.value) || 0)}
                                                />
                                                <span className="font-mono text-xs text-slate-400">%</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-slate-50 border border-slate-100 rounded relative">
                                        <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest font-typewriter mb-2">PLUS FERIADOS</label>
                                        <div className="flex items-center justify-between">
                                            <span className="font-hand text-lg text-slate-600">Extra % por Día Feriado</span>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    className="w-16 bg-transparent border-b-2 border-slate-300 text-right font-mono text-xl text-[#7b1fa2] outline-none"
                                                    value={policies.holidayExtraPercentage || 0}
                                                    onChange={e => updatePolicies('holidayExtraPercentage', parseInt(e.target.value) || 0)}
                                                />
                                                <span className="font-mono text-xs text-slate-400">%</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Info */}
                        <div className="mt-20 pt-8 border-t border-[#7b1fa2]/10 flex flex-col sm:flex-row justify-between items-center gap-4 opacity-50">
                            <div className="flex items-center gap-2">
                                <Info className="w-4 h-4 text-[#7b1fa2]" />
                                <span className="font-typewriter text-[9px] uppercase tracking-widest text-[#4a148c]">Sistema de Auditoría de Configuración v1.2</span>
                            </div>
                            <div className="font-hand text-xs text-slate-500 italic text-center sm:text-right">
                                "Estas directrices rigen sobre toda la cuadrilla asignada en obra activa."
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
