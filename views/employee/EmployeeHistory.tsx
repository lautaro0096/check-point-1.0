import React, { useMemo, useState } from 'react';
import { AttendanceLog, Project, User } from '../../types';
import { Calendar, Clock, MapPin, ChevronLeft, ChevronRight, Briefcase, HardHat, TrendingUp, X } from 'lucide-react';

interface EmployeeHistoryProps {
    logs: AttendanceLog[];
    projects: Project[];
    user: User;
}

export const EmployeeHistory: React.FC<EmployeeHistoryProps> = ({ logs, projects, user }) => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    // Help ensure dates are Date objects
    const ensureDate = (d: any) => (d instanceof Date ? d : new Date(d));

    // Sanitize all logs once
    const sanitizedLogs = useMemo(() => {
        return logs.map(log => ({
            ...log,
            checkInTime: ensureDate(log.checkInTime),
            checkOutTime: log.checkOutTime ? ensureDate(log.checkOutTime) : undefined
        }));
    }, [logs]);

    // Sort logs by date descending
    const sortedLogs = useMemo(() => {
        return sanitizedLogs
            .filter(log => log.userId === user.id)
            .sort((a, b) => b.checkInTime.getTime() - a.checkInTime.getTime());
    }, [sanitizedLogs, user.id]);

    // Calculate monthly stats (Hours only)
    const stats = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const monthLogs = sortedLogs.filter(log => {
            const d = log.checkInTime;
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });

        const regHours = monthLogs.reduce((sum, log) => sum + log.regularHours, 0);
        const extHours = monthLogs.reduce((sum, log) => sum + log.overtimeHours, 0);

        return { regHours, extHours, count: monthLogs.length };
    }, [sortedLogs]);

    const getProjectName = (projectId: string) => {
        return projects.find(p => p.id === projectId)?.name || 'Obra Desconocida';
    };

    // Enhanced Calendar Generation
    const calendarDays = useMemo(() => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        const today = now.getDate();

        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

        const days = [];
        // Padding
        for (let i = 0; i < firstDay; i++) days.push({ day: null });

        // Days
        for (let i = 1; i <= daysInMonth; i++) {
            const dateObj = new Date(currentYear, currentMonth, i);
            const dateStr = dateObj.toDateString();
            const isToday = i === today; // Assuming current month view

            // Find logs for this day
            const dailyLogs = sortedLogs.filter(log => log.checkInTime.toDateString() === dateStr);
            const worked = dailyLogs.length > 0;
            const regHours = dailyLogs.reduce((sum, l) => sum + l.regularHours, 0);
            const extHours = dailyLogs.reduce((sum, l) => sum + l.overtimeHours, 0);

            // Get most relevant project name for that day (last one if multiple)
            const lastProject = dailyLogs.length > 0 ? getProjectName(dailyLogs[dailyLogs.length - 1].projectId) : '';

            days.push({
                day: i,
                isToday,
                worked,
                regHours,
                extHours,
                projectName: lastProject
            });
        }
        return days;
    }, [sortedLogs, projects]);

    // Logs for the selected day modal
    const selectedDayLogs = useMemo(() => {
        if (!selectedDate) return [];
        const dateStr = selectedDate.toDateString();
        return sanitizedLogs.filter(log => log.checkInTime.toDateString() === dateStr);
    }, [sanitizedLogs, selectedDate]);

    return (
        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-night-950 p-8 space-y-10 pb-32 relative">

            {/* 1. SUMMARY CARDS - HOURS ONLY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-[1.8rem] sm:rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 flex sm:flex-col items-center sm:items-start gap-4 sm:gap-0">
                    <div className="bg-blue-100 dark:bg-blue-900/40 w-12 sm:w-14 h-12 sm:h-14 rounded-2xl flex items-center justify-center sm:mb-4 shrink-0">
                        <Clock className="text-blue-600 dark:text-blue-400" size={24} />
                    </div>
                    <div>
                        <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white leading-none mb-1 sm:mb-2">{stats.regHours.toFixed(1)}h</div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Horas Obligatorias</div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-[1.8rem] sm:rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 flex sm:flex-col items-center sm:items-start gap-4 sm:gap-0">
                    <div className="bg-amber-100 dark:bg-amber-900/40 w-12 sm:w-14 h-12 sm:h-14 rounded-2xl flex items-center justify-center sm:mb-4 shrink-0">
                        <TrendingUp className="text-amber-600 dark:text-amber-400" size={24} />
                    </div>
                    <div>
                        <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white leading-none mb-1 sm:mb-2">{stats.extHours.toFixed(1)}h</div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Horas Extras</div>
                    </div>
                </div>
            </div>

            {/* 2. ENHANCED CALENDAR */}
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
                <div className="flex flex-col mb-6 sm:mb-10">
                    <h3 className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.2em] text-[10px] mb-1 sm:mb-2 flex items-center gap-2">
                        <Calendar size={14} /> Mi Asistencia
                    </h3>
                    <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter capitalize">
                        {new Date().toLocaleString('es-AR', { month: 'long' })}
                        <span className="text-slate-300 dark:text-slate-600 ml-2">{new Date().getFullYear()}</span>
                    </div>
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-4">
                    {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((d, i) => (
                        <div key={i} className="text-[10px] sm:text-xs font-black text-slate-300 dark:text-slate-600 text-center uppercase tracking-widest pb-3 sm:pb-6">
                            <span className="hidden sm:inline">{['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][i]}</span>
                            <span className="sm:hidden">{d}</span>
                        </div>
                    ))}
                    {calendarDays.map((item, idx) => (
                        <div
                            key={idx}
                            onClick={() => {
                                if (item.day) {
                                    const clickedDate = new Date(new Date().getFullYear(), new Date().getMonth(), item.day);
                                    setSelectedDate(clickedDate);
                                }
                            }}
                            className={`
                                min-h-[70px] sm:min-h-[110px] relative rounded-xl sm:rounded-[2rem] p-2 sm:p-4 flex flex-col justify-between transition-all duration-300 border-2 cursor-pointer active:scale-95
                                ${!item.day ? 'opacity-0 pointer-events-none' : ''}
                                ${item.worked
                                    ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg sm:shadow-xl shadow-emerald-500/20 active:bg-emerald-600'
                                    : 'bg-slate-50 dark:bg-slate-700/30 border-transparent text-slate-400 dark:text-slate-500 active:bg-slate-100 dark:active:bg-slate-700'}
                                ${item.isToday ? 'border-blue-500 ring-4 sm:ring-8 ring-blue-500/10' : ''}
                            `}
                        >
                            {/* Day Number */}
                            <div className={`text-xl sm:text-3xl font-black leading-none ${item.worked ? 'text-white' : item.isToday ? 'text-blue-500' : 'text-slate-900 dark:text-white'}`}>
                                {item.day}
                            </div>

                            {/* Activity Info */}
                            {item.worked && (
                                <div className="mt-1 sm:mt-3 space-y-1 sm:space-y-2">
                                    <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-1 sm:gap-1.5">
                                            <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-white opacity-60"></div>
                                            <span className="text-[10px] sm:text-xs font-black leading-none">{item.regHours.toFixed(1)}h</span>
                                            <span className="text-[8px] sm:text-[9px] opacity-70 font-bold uppercase tracking-tighter hidden xs:inline">Oblig.</span>
                                        </div>
                                        {item.extHours > 0 && (
                                            <div className="flex items-center gap-1 sm:gap-1.5 text-amber-200">
                                                <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-amber-200"></div>
                                                <span className="text-[10px] sm:text-xs font-black leading-none">{item.extHours.toFixed(1)}h</span>
                                                <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-tighter hidden xs:inline">Extra</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-[8px] sm:text-[10px] font-black uppercase tracking-tighter leading-tight opacity-95 truncate w-full pt-1 sm:pt-2 border-t border-white/20 hidden sm:block">
                                        {item.projectName}
                                    </div>
                                </div>
                            )}

                            {/* Today Indicator */}
                            {item.isToday && !item.worked && (
                                <div className="mt-auto">
                                    <div className="text-[8px] sm:text-[10px] font-black uppercase text-blue-500 tracking-widest">Hoy</div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>


            {/* --- DAILY DETAIL MODAL --- */}
            {selectedDate && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                        onClick={() => setSelectedDate(null)}
                    ></div>

                    {/* Modal Content */}
                    <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-t-[2.5rem] sm:rounded-[3rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-500 border-t sm:border border-white/20 flex flex-col max-h-[92vh] sm:max-h-[85vh]">
                        {/* Header */}
                        <div className="p-6 sm:p-8 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start shrink-0">
                            <div className="space-y-1">
                                <h3 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter capitalize leading-tight">
                                    {selectedDate.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
                                </h3>
                                <div className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Detalle de Jornada</div>
                            </div>
                            <button
                                onClick={() => setSelectedDate(null)}
                                className="p-2 sm:p-3 bg-white dark:bg-slate-800 rounded-xl sm:rounded-2xl shadow-sm text-slate-400 hover:text-red-500 transition-all active:scale-95"
                            >
                                <X size={20} className="sm:w-6 sm:h-6" />
                            </button>
                        </div>

                        {/* Logs List - Scrollable Area */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 min-h-0">
                            {selectedDayLogs.length === 0 ? (
                                <div className="py-20 text-center opacity-50">
                                    <Clock size={48} className="mx-auto mb-4 text-slate-300" />
                                    <p className="font-bold text-slate-400">Sin actividad registrada para este día.</p>
                                </div>
                            ) : (
                                selectedDayLogs.map((log, lIdx) => (
                                    <div key={log.id} className="bg-slate-50 dark:bg-slate-800/50 p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-100 dark:border-slate-800 group transition-all">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-2 sm:gap-3">
                                                <div className="bg-emerald-500/10 p-2 rounded-lg sm:rounded-xl">
                                                    <HardHat size={18} className="text-emerald-500 sm:w-5 sm:h-5" />
                                                </div>
                                                <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight truncate max-w-[150px] sm:max-w-none">
                                                    {getProjectName(log.projectId)}
                                                </div>
                                            </div>
                                            <div className="bg-white dark:bg-slate-800 px-2 sm:px-3 py-1 rounded-full text-[8px] sm:text-[10px] font-black uppercase text-slate-400 tracking-widest border border-slate-100 dark:border-slate-700">
                                                #{selectedDayLogs.length - lIdx}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
                                            <div className="bg-white dark:bg-slate-800/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-50 dark:border-slate-700/50">
                                                <div className="flex items-center gap-2 text-slate-400 mb-1">
                                                    <Clock size={12} className="sm:w-3.5 sm:h-3.5" />
                                                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">Horario</span>
                                                </div>
                                                <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                                                    {log.checkInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    {log.checkOutTime ? ` — ${log.checkOutTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ' (En curso)'}
                                                </div>
                                            </div>
                                            <div className="bg-white dark:bg-slate-800/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-50 dark:border-slate-700/50">
                                                <div className="flex items-center gap-2 text-slate-400 mb-1">
                                                    <TrendingUp size={12} className="sm:w-3.5 sm:h-3.5" />
                                                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">Total Horas</span>
                                                </div>
                                                <div className="text-base sm:text-lg font-black text-emerald-500">
                                                    {(log.regularHours + log.overtimeHours).toFixed(1)}h
                                                </div>
                                                <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 opacity-70">
                                                    {log.regularHours.toFixed(1)} reg + {log.overtimeHours.toFixed(1)} ext
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Total Footer */}
                        {selectedDayLogs.length > 0 && (
                            <div className="p-6 sm:p-8 bg-emerald-500 text-white flex justify-between items-center shrink-0">
                                <div>
                                    <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Total del Día</div>
                                    <div className="text-2xl sm:text-3xl font-black">
                                        {selectedDayLogs.reduce((acc, l) => acc + l.regularHours + l.overtimeHours, 0).toFixed(1)}h
                                    </div>
                                </div>
                                <div className="text-right flex flex-col items-end">
                                    <div className="flex items-center gap-2 text-xs sm:text-sm font-black bg-white/20 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full">
                                        <HardHat size={14} className="sm:w-4 sm:h-4" /> {selectedDayLogs.length} <span className="hidden xs:inline">Sesiones</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
};
