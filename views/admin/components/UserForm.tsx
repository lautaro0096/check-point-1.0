import React from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Calculator, UserPlus, Save, Briefcase } from 'lucide-react';
import { Button } from '../../../components/Button';
import { OvertimeCostEstimator } from '../../../components/ui/CostEstimator';
import { JOB_TITLES } from '../../../constants';
import { BusinessConfig } from '../../../types';
import { formatCurrency, parseCurrency, formatAsYouType } from '../../../utils/formatters';

interface UserFormProps {
    newUser: { firstName: string; lastName: string; jobTitle: string; baseRate: number; overtimeRate: number };
    setNewUser: (user: any) => void;
    handleSubmitUser: (e: React.FormEvent) => void;
    businessConfig: BusinessConfig;
    showAddEstimator: boolean;
    setShowAddEstimator: (value: boolean) => void;
    onCancel: () => void;
}

export const UserForm: React.FC<UserFormProps> = ({
    newUser, setNewUser, handleSubmitUser, businessConfig,
    showAddEstimator, setShowAddEstimator, onCancel
}) => {
    const [dailyRateStr, setDailyRateStr] = React.useState('');
    const [overtimeRateStr, setOvertimeRateStr] = React.useState('');

    React.useEffect(() => {
        if (newUser.baseRate > 0) {
            setDailyRateStr(formatCurrency(newUser.baseRate * businessConfig.defaultDailyHours));
        }
        if (newUser.overtimeRate > 0) {
            setOvertimeRateStr(formatCurrency(newUser.overtimeRate));
        }
    }, []);

    const hourlyRate = newUser.baseRate;

    return createPortal(
        <div className="fixed inset-0 z-[8000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="absolute inset-0" onClick={onCancel} />

            <div className="relative w-full max-w-lg flex flex-col pointer-events-auto animate-folder-open">
                {/* Technical Label Tag */}
                <div className="absolute -top-6 left-6 px-4 h-8 bg-[#263238] rounded-t-lg flex items-center z-0 shadow-lg border-t border-l border-r border-[#37474f]">
                    <span className="font-typewriter text-[9px] font-black text-white uppercase tracking-[0.3em]">
                        FORMULARIO RRHH-v2.0
                    </span>
                </div>

                {/* Main Body: Technical Sheet Style */}
                <div className="bg-[#cfd8dc] p-1 rounded-xl shadow-[20px_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden border border-[#b0bec5]">
                    <div className="bg-white p-6 shadow-inner rounded relative flex flex-col min-h-[500px]">
                        {/* Header Area */}
                        <div className="flex justify-between items-center mb-6 border-b-2 border-[#263238] pb-4">
                            <div className="flex gap-3 items-center">
                                <div className="bg-[#263238] p-2 rounded shadow-md">
                                    <UserPlus className="w-6 h-6 text-white" />
                                </div>
                                <h2 className="font-typewriter font-black text-xl uppercase tracking-tighter text-[#263238]">
                                    ALTA DE PERSONAL
                                </h2>
                            </div>
                            <button onClick={onCancel} className="text-[#263238]/40 hover:text-[#263238] transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <form onSubmit={handleSubmitUser} className="space-y-6 flex-1 flex flex-col overflow-y-auto px-1 custom-scrollbar max-h-[60vh]">
                            {/* Section: Identity */}
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter">Nombre(s)</label>
                                        <input
                                            autoFocus
                                            autoComplete="off"
                                            className="w-full bg-[#f5f7f8] border-b-2 border-[#cfd8dc] focus:border-[#263238] py-2 px-3 font-hand text-2xl text-[#263238] focus:outline-none transition-all placeholder-[#b0bec5]"
                                            value={newUser.firstName}
                                            onChange={e => setNewUser({ ...newUser, firstName: e.target.value })}
                                            placeholder="..."
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter">Apellido(s)</label>
                                        <input
                                            autoComplete="off"
                                            className="w-full bg-[#f5f7f8] border-b-2 border-[#cfd8dc] focus:border-[#263238] py-2 px-3 font-hand text-2xl text-[#263238] focus:outline-none transition-all placeholder-[#b0bec5]"
                                            value={newUser.lastName}
                                            onChange={e => setNewUser({ ...newUser, lastName: e.target.value })}
                                            placeholder="..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section: Cargo */}
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter border-b border-[#cfd8dc] pb-1">Cargo a Desempeñar</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {JOB_TITLES.map(job => {
                                        const isSelected = newUser.jobTitle === job.value;
                                        return (
                                            <button
                                                key={job.value}
                                                type="button"
                                                onClick={() => setNewUser({ ...newUser, jobTitle: job.value })}
                                                className={`
                                                    relative p-2 text-left border rounded-lg transition-all 
                                                    ${isSelected
                                                        ? 'bg-[#263238] border-[#263238] shadow-md scale-[1.02]'
                                                        : 'bg-white border-[#cfd8dc] hover:border-[#90a4ae] shadow-xs'}
                                                `}
                                            >
                                                <div className={`font-hand font-bold text-lg leading-tight ${isSelected ? 'text-white' : 'text-[#263238]'}`}>{job.label}</div>
                                                <div className={`text-[8px] leading-tight mt-0.5 truncate uppercase tracking-tighter ${isSelected ? 'text-[#90a4ae]' : 'text-[#90a4ae]'}`}>{job.desc}</div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Section: Accounting */}
                            <div className="bg-[#eceff1] p-4 rounded-lg border border-[#cfd8dc] space-y-4">
                                <div className="flex items-center gap-2 border-b border-[#cfd8dc] pb-1">
                                    <Calculator className="w-3 h-3 text-[#546e7a]" />
                                    <span className="font-typewriter text-[9px] font-black text-[#546e7a] uppercase tracking-widest">Valores de Convenio</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-[9px] font-black text-[#78909c] uppercase font-typewriter">Pago Diario</label>
                                        <div className="relative group">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#546e7a]">$</span>
                                            <input
                                                type="text"
                                                className="w-full bg-white border border-[#cfd8dc] rounded px-6 py-2 font-mono text-lg font-bold text-[#263238] outline-none"
                                                value={dailyRateStr}
                                                onChange={(e) => {
                                                    const formatted = formatAsYouType(e.target.value);
                                                    setDailyRateStr(formatted);
                                                    const parsed = parseCurrency(formatted);
                                                    setNewUser({ ...newUser, baseRate: parsed / businessConfig.defaultDailyHours });
                                                }}
                                            />
                                        </div>
                                        <p className="text-[8px] font-typewriter text-[#90a4ae] uppercase px-1">BASE: {businessConfig.defaultDailyHours}hs. / HORA: ${formatCurrency(hourlyRate)}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between items-center">
                                            <label className="block text-[9px] font-black text-[#78909c] uppercase font-typewriter">Hora Extra</label>
                                            <button
                                                type="button"
                                                onClick={() => setShowAddEstimator(!showAddEstimator)}
                                                className="text-[#263238]/40 hover:text-[#263238] transition-colors"
                                            >
                                                <Calculator size={14} />
                                            </button>
                                        </div>
                                        <div className="relative group">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#546e7a]">$</span>
                                            <input
                                                type="text"
                                                className="w-full bg-white border border-[#cfd8dc] rounded px-6 py-2 font-mono text-lg font-bold text-[#263238] outline-none"
                                                value={overtimeRateStr}
                                                onChange={(e) => {
                                                    const formatted = formatAsYouType(e.target.value);
                                                    setOvertimeRateStr(formatted);
                                                    const parsed = parseCurrency(formatted);
                                                    setNewUser({ ...newUser, overtimeRate: parsed });
                                                }}
                                            />
                                        </div>
                                        {showAddEstimator && (
                                            <div className="absolute top-full left-0 right-0 z-50 mt-1">
                                                <OvertimeCostEstimator
                                                    rate={newUser.overtimeRate}
                                                    onClose={() => setShowAddEstimator(false)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Actions Area */}
                            <div className="pt-4 border-t border-[#cfd8dc] flex justify-between items-center mt-auto">
                                <div className="flex items-center gap-2 opacity-30 grayscale overflow-hidden">
                                    <Briefcase className="w-4 h-4 text-[#263238]" />
                                    <span className="font-typewriter text-[8px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">DOCUMENTACIÓN OFICIAL</span>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={onCancel}
                                        type="button"
                                        className="px-4 py-2 font-typewriter text-[10px] font-black uppercase tracking-widest text-[#546e7a] hover:text-[#263238] transition-colors"
                                    >
                                        DESCARTAR
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-[#1b5e20] text-white font-typewriter text-[10px] font-black uppercase tracking-widest rounded shadow-lg hover:bg-[#144316] transition-all disabled:opacity-50 disabled:grayscale flex items-center gap-2"
                                        disabled={!newUser.firstName || !newUser.lastName}
                                    >
                                        <Save size={14} /> ARCHIVAR LEGAJO
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};
