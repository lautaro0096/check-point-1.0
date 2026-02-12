import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, Trash2, Calendar, Clock, Calculator, Briefcase, Check, Edit3 } from 'lucide-react';
import { Button } from '../../../components/Button';
import { OvertimeCostEstimator } from '../../../components/ui/CostEstimator';
import { JOB_TITLES, PAYMENT_FREQUENCIES } from '../../../constants';
import { User, BusinessConfig } from '../../../types';
import { formatCurrency, parseCurrency, formatAsYouType } from '../../../utils/formatters';

interface UserEditModalProps {
    setIsEditingUser: (value: boolean) => void;
    editUserFormData: User | null;
    setEditUserFormData: (user: User | null) => void;
    onClose: () => void;
    onSave: () => void;
    onRemoveUser: (userId: string) => void;
    businessConfig: BusinessConfig;
}

export const UserEditModal: React.FC<UserEditModalProps> = ({
    setIsEditingUser, editUserFormData, setEditUserFormData, onClose, onSave, onRemoveUser, businessConfig
}) => {
    const [showEditEstimator, setShowEditEstimator] = useState(false);
    const [dailyRateInput, setDailyRateInput] = useState('');
    const [overtimeRateInput, setOvertimeRateInput] = useState('');

    useEffect(() => {
        if (editUserFormData) {
            setDailyRateInput(formatCurrency(editUserFormData.baseRatePerHour * businessConfig.defaultDailyHours));
            setOvertimeRateInput(formatCurrency(editUserFormData.overtimeRatePerHour));
        }
    }, [editUserFormData?.id]);

    if (!editUserFormData) return null;

    return createPortal(
        <div className="fixed inset-0 z-[11000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative w-full max-w-lg flex flex-col pointer-events-auto animate-folder-open">
                {/* Technical Label Tag */}
                <div className="absolute -top-6 left-6 px-4 h-8 bg-[#37474f] rounded-t-lg flex items-center z-0 shadow-lg border-t border-l border-r border-[#455a64]">
                    <span className="font-typewriter text-[9px] font-black text-white uppercase tracking-[0.3em]">
                        ACTUALIZACIÓN LEGAJO
                    </span>
                </div>

                {/* Main Body: Technical Sheet Style */}
                <div className="bg-[#b0bec5] p-1 rounded-xl shadow-[20px_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden border border-[#90a4ae]">
                    <div className="bg-white p-6 shadow-inner rounded relative flex flex-col min-h-[500px]">
                        {/* Header Area */}
                        <div className="flex justify-between items-center mb-6 border-b-2 border-[#37474f] pb-4">
                            <div className="flex gap-3 items-center">
                                <div className="bg-[#37474f] p-2 rounded shadow-md">
                                    <Edit3 className="w-6 h-6 text-white" />
                                </div>
                                <h2 className="font-typewriter font-black text-xl uppercase tracking-tighter text-[#37474f]">
                                    EDITAR EMPLEADO
                                </h2>
                            </div>
                            <button onClick={onClose} className="text-[#37474f]/40 hover:text-[#37474f] transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <div className="space-y-6 flex-1 flex flex-col overflow-y-auto px-1 custom-scrollbar max-h-[60vh]">
                            {/* Section: Identity */}
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter">Nombre(s)</label>
                                        <input
                                            className="w-full bg-[#f5f7f8] border-b-2 border-[#cfd8dc] focus:border-[#37474f] py-2 px-3 font-hand text-2xl text-[#37474f] focus:outline-none transition-all"
                                            value={editUserFormData.firstName}
                                            onChange={e => setEditUserFormData({ ...editUserFormData, firstName: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter">Apellido(s)</label>
                                        <input
                                            className="w-full bg-[#f5f7f8] border-b-2 border-[#cfd8dc] focus:border-[#37474f] py-2 px-3 font-hand text-2xl text-[#37474f] focus:outline-none transition-all"
                                            value={editUserFormData.lastName}
                                            onChange={e => setEditUserFormData({ ...editUserFormData, lastName: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section: Cargo */}
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter border-b border-[#cfd8dc] pb-1">Cargo / Puesto</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {JOB_TITLES.map(job => {
                                        const isSelected = editUserFormData.jobTitle === job.value;
                                        return (
                                            <button
                                                key={job.value}
                                                type="button"
                                                onClick={() => setEditUserFormData({ ...editUserFormData, jobTitle: job.value })}
                                                className={`
                                                    relative p-2 text-left border rounded-lg transition-all 
                                                    ${isSelected
                                                        ? 'bg-[#37474f] border-[#37474f] shadow-md scale-[1.02]'
                                                        : 'bg-white border-[#cfd8dc] hover:border-[#90a4ae] shadow-xs'}
                                                `}
                                            >
                                                <div className={`font-hand font-bold text-lg leading-tight ${isSelected ? 'text-white' : 'text-[#37474f]'}`}>{job.label}</div>
                                                <div className={`text-[8px] leading-tight mt-0.5 truncate uppercase tracking-tighter ${isSelected ? 'text-[#90a4ae]' : 'text-[#90a4ae]'}`}>{job.desc}</div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Section: Contract */}
                            <div className="space-y-4">
                                <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter border-b border-[#cfd8dc] pb-1">Condiciones de Contrato</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-[9px] font-black text-[#78909c] uppercase font-typewriter">Frecuencia Pago</label>
                                        <select
                                            className="w-full bg-[#f5f7f8] border border-[#cfd8dc] rounded px-3 py-2 font-hand text-xl text-[#37474f] outline-none"
                                            value={editUserFormData.paymentFrequency}
                                            onChange={e => setEditUserFormData({ ...editUserFormData, paymentFrequency: e.target.value as any })}
                                        >
                                            {PAYMENT_FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-[9px] font-black text-[#78909c] uppercase font-typewriter">Jornada Base</label>
                                        <div className="flex items-center gap-2 bg-[#f5f7f8] border border-[#cfd8dc] rounded px-3 py-2">
                                            <input
                                                type="number"
                                                className="w-full bg-transparent font-mono font-bold text-lg text-[#37474f] outline-none"
                                                value={editUserFormData.baseDailyHours}
                                                onChange={e => setEditUserFormData({ ...editUserFormData, baseDailyHours: Number(e.target.value) })}
                                            />
                                            <span className="font-hand text-xs text-[#90a4ae]">HS</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section: Values */}
                            <div className="bg-[#eceff1] p-4 rounded-lg border border-[#cfd8dc] space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-[9px] font-black text-[#78909c] uppercase font-typewriter">Pago Diario</label>
                                        <div className="relative group">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#546e7a]">$</span>
                                            <input
                                                type="text"
                                                className="w-full bg-white border border-[#cfd8dc] rounded px-6 py-2 font-mono text-lg font-bold text-[#37474f] outline-none"
                                                value={dailyRateInput}
                                                onChange={e => {
                                                    const formatted = formatAsYouType(e.target.value);
                                                    setDailyRateInput(formatted);
                                                    const parsed = parseCurrency(formatted);
                                                    if (!isNaN(parsed)) {
                                                        setEditUserFormData({ ...editUserFormData, baseRatePerHour: parsed / businessConfig.defaultDailyHours });
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between items-center">
                                            <label className="block text-[9px] font-black text-[#78909c] uppercase font-typewriter">Hora Extra</label>
                                            <button onClick={() => setShowEditEstimator(!showEditEstimator)} className="text-[#37474f]/40 hover:text-[#37474f] transition-colors">
                                                <Calculator size={14} />
                                            </button>
                                        </div>
                                        <div className="relative group">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#546e7a]">$</span>
                                            <input
                                                type="text"
                                                className="w-full bg-white border border-[#cfd8dc] rounded px-6 py-2 font-mono text-lg font-bold text-[#37474f] outline-none"
                                                value={overtimeRateInput}
                                                onChange={e => {
                                                    const formatted = formatAsYouType(e.target.value);
                                                    setOvertimeRateInput(formatted);
                                                    const parsed = parseCurrency(formatted);
                                                    if (!isNaN(parsed)) {
                                                        setEditUserFormData({ ...editUserFormData, overtimeRatePerHour: parsed });
                                                    }
                                                }}
                                            />
                                        </div>
                                        {showEditEstimator && (
                                            <div className="absolute top-full left-0 right-0 z-50 mt-1">
                                                <OvertimeCostEstimator
                                                    rate={editUserFormData.overtimeRatePerHour}
                                                    onClose={() => setShowEditEstimator(false)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Actions Area */}
                            <div className="pt-4 border-t border-[#cfd8dc] flex justify-between items-center mt-auto">
                                <button
                                    onClick={() => {
                                        if (window.confirm("¿Está seguro de eliminar este legajo?")) {
                                            onRemoveUser(editUserFormData.id);
                                            setIsEditingUser(false);
                                        }
                                    }}
                                    className="flex items-center gap-1 text-red-600 hover:text-red-800 font-typewriter text-[9px] font-black uppercase tracking-widest transition-colors"
                                >
                                    <Trash2 size={12} /> ELIMINAR
                                </button>
                                <div className="flex gap-3">
                                    <button
                                        onClick={onClose}
                                        type="button"
                                        className="px-4 py-2 font-typewriter text-[10px] font-black uppercase tracking-widest text-[#546e7a] hover:text-[#37474f] transition-colors"
                                    >
                                        CANCELAR
                                    </button>
                                    <button
                                        onClick={onSave}
                                        className="px-6 py-2 bg-[#37474f] text-white font-typewriter text-[10px] font-black uppercase tracking-widest rounded shadow-lg hover:bg-[#263238] transition-all flex items-center gap-2"
                                    >
                                        <Save size={14} /> GUARDAR CAMBIOS
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};
