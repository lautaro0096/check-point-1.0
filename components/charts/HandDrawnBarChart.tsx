import React from 'react';
import { AttendanceLog } from '../../types';

export const HandDrawnBarChart = ({ logs }: { logs: AttendanceLog[] }) => {
    // Calculate hours for each day of the CURRENT week (Mon-Fri)
    const getWeeklyData = () => {
        const now = new Date();
        const monday = new Date(now);
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        monday.setDate(diff);
        monday.setHours(0, 0, 0, 0);

        const data = [0, 0, 0, 0, 0]; // Mon, Tue, Wed, Thu, Fri

        logs.forEach(log => {
            const logDate = new Date(log.checkInTime);
            if (logDate >= monday && logDate < new Date(monday.getTime() + 5 * 24 * 60 * 60 * 1000)) {
                const dayIndex = logDate.getDay() - 1; // 0 for Monday
                if (dayIndex >= 0 && dayIndex < 5) {
                    data[dayIndex] += (log.regularHours || 0) + (log.overtimeHours || 0);
                }
            }
        });

        return data;
    };

    const realValues = getWeeklyData();
    const maxValue = Math.max(...realValues, 8); // At least scale to 8 hours for visibility
    const scaledValues = realValues.map(v => (v / (maxValue * 1.1)) * 100);

    const days = ['L', 'M', 'M', 'J', 'V'];

    return (
        <div className="p-4 graph-paper border-2 border-slate-300 transform rotate-1 shadow-sm w-full max-w-sm relative bg-white mx-auto">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-slate-200/50 -rotate-2"></div>
            <div className="flex justify-between items-center mb-2 border-b border-dashed border-slate-400">
                <h4 className="font-hand text-lg text-slate-600">
                    Horas de la Semana
                </h4>
                <span className="font-hand text-xs text-slate-400">Total: {realValues.reduce((a, b) => a + b, 0).toFixed(1)}h</span>
            </div>
            <div className="flex items-end gap-3 h-32 mt-2">
                {days.map((d, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                        <div className="w-full relative h-full flex items-end">
                            <div
                                style={{ height: `${scaledValues[i]}%` }}
                                className="w-full bg-pencil opacity-20 border-2 border-slate-600 relative transition-all group-hover:opacity-40"
                                title={`${realValues[i].toFixed(1)} hs`}
                            >
                                {/* Sketchy fill pattern */}
                                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIi8+CjxwYXRoIGQ9Ik0tMSw1IEw1LC0xIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMSIvPgo8L3N2Zz4=')] opacity-20"></div>
                            </div>
                        </div>
                        <span className="font-typewriter text-xs font-bold">{d}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
