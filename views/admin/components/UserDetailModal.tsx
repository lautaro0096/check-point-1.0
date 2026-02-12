import React from 'react';
import { X, Paperclip, Briefcase, DollarSign, Stamp, Edit3, Loader2, FileText, Trash2 } from 'lucide-react';
import { User, AttendanceLog } from '../../../types';
import { formatCurrency } from '../../../utils/formatters';

interface UserDetailModalProps {
    selectedUserProfile: User;
    onClose: () => void;
    logs: AttendanceLog[];
    isEditingUser: boolean;
    userToRemove: User | null;
    setUserToRemove: (user: User | null) => void;
    loadingAi: boolean;
    handleStartEditUser: (user: User) => void;
    handleGeneratePayslipDoc: (user: User) => void;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
    selectedUserProfile, onClose, logs, isEditingUser,
    userToRemove, setUserToRemove, loadingAi, handleStartEditUser, handleGeneratePayslipDoc
}) => {
    return (
        <div className="fixed inset-0 z-[9000]">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300" onClick={onClose} />

            <div className="absolute inset-0 overflow-y-auto custom-scrollbar pointer-events-auto">
                <div className="min-h-full flex items-start justify-center p-4 pt-20 pb-24">
                    <div
                        className={`
                            bg-[#cfd8dc] p-1 max-w-4xl w-full shadow-[20px_20px_40px_rgba(0,0,0,0.4)] relative 
                            border border-[#b0bec5] rounded-xl mt-4
                            animate-folder-open
                            ${(isEditingUser || userToRemove) ? 'translate-y-[120%] opacity-0 scale-75 blur-sm' : 'translate-y-0 opacity-100 scale-100'}
                        `}
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Technical Tag */}
                        <div className="absolute -top-6 left-6 px-4 h-8 bg-[#37474f] rounded-t-lg border-t border-l border-r border-[#455a64] flex items-center z-0 shadow-lg">
                            <span className="font-typewriter text-[9px] font-black text-white uppercase tracking-[0.3em]">{selectedUserProfile.lastName} // LEGAJO-v2.0</span>
                        </div>

                        <div className="bg-white p-6 sm:p-10 shadow-inner rounded relative min-h-[500px] flex flex-col md:flex-row gap-8 pb-20 md:pb-10">
                            <div className="absolute inset-0 lined-paper opacity-20 pointer-events-none"></div>
                            <button className="absolute top-4 right-4 hover:bg-[#eceff1] rounded-full p-2 z-50 transition-colors" onClick={onClose}><X className="w-6 h-6 text-[#37474f]" /></button>

                            <div className="flex-1 space-y-8 relative z-10">
                                <div className="flex gap-6 items-start">
                                    <div className="relative group shrink-0 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                                        <Paperclip className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 text-slate-400 z-20" />
                                        <div className="bg-white p-3 pb-8 shadow-md border border-slate-200 w-32 h-40 flex items-center justify-center">
                                            <div className="bg-slate-100 w-full h-full flex items-center justify-center border border-slate-200 overflow-hidden">
                                                <Briefcase className="w-10 h-10 text-slate-300" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <h1 className="font-typewriter font-black text-4xl sm:text-5xl uppercase tracking-widest text-[#37474f] border-b-4 border-[#37474f] inline-block mb-2">{selectedUserProfile.lastName}</h1>
                                        <h2 className="font-hand text-2xl sm:text-3xl text-[#546e7a]">{selectedUserProfile.firstName}</h2>
                                        <div className="inline-block mt-3 border-2 border-[#37474f] px-2 py-0.5 rounded-sm transform -rotate-2 opacity-80">
                                            <span className="text-[#37474f] font-bold font-typewriter text-xs uppercase tracking-widest">{selectedUserProfile.jobTitle?.toUpperCase()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white/80 p-4 border border-[#cfd8dc] rounded-sm relative shadow-sm">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="block text-[10px] font-bold text-slate-400 uppercase font-typewriter">ID Legajo</span>
                                            <span className="font-mono text-slate-700">{selectedUserProfile.id}</span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold text-slate-400 uppercase font-typewriter">Email Corporativo</span>
                                            <span className="font-hand text-slate-700 truncate block">{selectedUserProfile.email}</span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold text-slate-400 uppercase font-typewriter">Frecuencia Pago</span>
                                            <span className="font-mono text-slate-700">{selectedUserProfile.paymentFrequency}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white border border-slate-300 p-0 shadow-md transform rotate-1 w-full max-w-sm ml-4 relative">
                                    <div className="bg-[#e8f5e9] px-4 py-2 border-b border-slate-300 flex justify-between items-center">
                                        <span className="font-typewriter text-[10px] font-bold text-green-800 uppercase">LIBRO MAYOR: SALDOS Y HORAS</span>
                                        <DollarSign className="w-4 h-4 text-green-700" />
                                    </div>
                                    <div className="p-4 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-1 opacity-10"><Stamp className="w-16 h-16" /></div>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-baseline border-b border-dashed border-green-200 pb-1">
                                                <span className="text-[10px] font-typewriter text-slate-500 uppercase">Horas Comunes</span>
                                                <span className="font-mono font-bold text-lg text-slate-700">
                                                    {logs.filter(l => l.userId === selectedUserProfile.id).reduce((acc, curr) => acc + (curr.regularHours || 0), 0).toFixed(2)} hs
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-baseline border-b border-dashed border-green-200 pb-1">
                                                <span className="text-[10px] font-typewriter text-slate-500 uppercase">Horas Extras</span>
                                                <span className="font-mono font-bold text-lg text-orange-700">
                                                    {logs.filter(l => l.userId === selectedUserProfile.id).reduce((acc, curr) => acc + (curr.overtimeHours || 0), 0).toFixed(2)} hs
                                                </span>
                                            </div>
                                            <div className="flex flex-col items-end pt-2">
                                                <span className="text-xs text-slate-500 font-hand mb-1 text-right block">Total Cobrado (Histórico)</span>
                                                <span className="font-typewriter font-bold text-4xl text-[#1b5e20] tracking-tighter">
                                                    ${formatCurrency(logs.filter(l => l.userId === selectedUserProfile.id).reduce((acc, curr) => acc + (curr.totalPay || 0), 0))}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="w-full md:w-64 shrink-0 flex flex-col gap-4 border-l border-dashed border-[#cfd8dc] pl-0 md:pl-8 relative z-10 pt-4 md:pt-0">
                                <h3 className="font-typewriter text-xs font-bold text-[#546e7a] uppercase tracking-widest mb-2">Acciones Rápidas</h3>

                                <button
                                    onClick={() => handleStartEditUser(selectedUserProfile)}
                                    disabled={loadingAi}
                                    className="w-full bg-[#fff9c4] hover:bg-[#fff59d] border-b-4 border-[#fbc02d] text-[#f57f17] p-4 rounded text-left transition-all active:border-b-0 active:translate-y-1 group disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="font-hand font-bold text-xl">Editar Datos</span>
                                        <Edit3 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    </div>
                                    <span className="text-[10px] opacity-70 font-typewriter uppercase">Modificar Contrato / Rol</span>
                                </button>

                                <button
                                    onClick={() => handleGeneratePayslipDoc(selectedUserProfile)}
                                    disabled={loadingAi}
                                    className="w-full bg-slate-100 hover:bg-slate-200 border-b-4 border-slate-300 text-slate-600 p-4 rounded text-left transition-all active:border-b-0 active:translate-y-1 group relative overflow-hidden"
                                >
                                    {loadingAi ? (
                                        <div className="flex flex-col items-center justify-center py-1">
                                            <Loader2 className="w-6 h-6 animate-spin text-slate-400 mb-2" />
                                            <span className="font-typewriter text-xs font-bold uppercase animate-pulse">Generando Documento...</span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-hand font-bold text-xl">Recibo Sueldo</span>
                                                <FileText className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                            </div>
                                            <span className="text-[10px] opacity-70 font-typewriter uppercase">Generar Documento PDF</span>
                                        </>
                                    )}
                                </button>

                                <div className="flex-1 min-h-[20px]"></div>

                                <button
                                    onClick={() => setUserToRemove(selectedUserProfile)}
                                    disabled={loadingAi}
                                    className="w-full bg-[#ffebee] hover:bg-[#ffcdd2] border-b-4 border-[#ef5350] text-[#c62828] p-4 rounded text-left transition-all active:border-b-0 active:translate-y-1 group mt-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="font-hand font-bold text-xl">Dar de Baja</span>
                                        <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    </div>
                                    <span className="text-[10px] opacity-70 font-typewriter uppercase">Archivar Empleado</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
