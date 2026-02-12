import React, { useState, useEffect, useRef } from 'react';
import { GripHorizontal, X, Check } from 'lucide-react';

// Simplified Calculator for Overtime (Hourly Input)
export const RateCalculator = ({ onApply, onCancel }: { onApply: (rate: number) => void, onCancel: () => void }) => {
    // Draggable State
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0 });

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        // Store offset from the current position
        dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            setPosition({
                x: e.clientX - dragStart.current.x,
                y: e.clientY - dragStart.current.y
            });
        };
        const handleMouseUp = () => setIsDragging(false);

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging]);

    // Logic
    const [dailyAmount, setDailyAmount] = useState<string>('');
    const [hoursPerDay, setHoursPerDay] = useState<string>('');

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/\D/g, '');
        if (!rawValue) {
            setDailyAmount('');
            return;
        }
        const numberValue = parseInt(rawValue, 10);
        setDailyAmount(numberValue.toLocaleString('es-AR'));
    };

    const numericAmount = parseFloat(dailyAmount.replace(/\./g, '')) || 0;
    const numericHours = parseFloat(hoursPerDay) || 1;
    const calculatedRate = numericAmount / numericHours;

    const [intPart, decimalPart] = calculatedRate.toFixed(2).split('.');
    const formattedIntPart = parseInt(intPart).toLocaleString('es-AR');

    return (
        <div
            className="bg-slate-800 text-slate-100 p-0 shadow-[15px_15px_30px_rgba(0,0,0,0.4)] rounded-xl w-72 absolute z-50 border-b-8 border-r-2 border-slate-900 overflow-hidden"
            style={{
                transform: `translate(${position.x}px, ${position.y}px)`,
                cursor: isDragging ? 'grabbing' : 'auto'
            }}
        >
            {/* GRIP HANDLE */}
            <div
                className="bg-slate-900 p-2 cursor-grab active:cursor-grabbing flex items-center justify-between border-b border-slate-700"
                onMouseDown={handleMouseDown}
            >
                <div className="flex items-center gap-2 text-slate-500">
                    <GripHorizontal className="w-5 h-5" />
                    <span className="text-[10px] font-mono uppercase tracking-widest">Hold & Drag</span>
                </div>
                <button onClick={onCancel} className="text-slate-500 hover:text-red-400 p-1"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-4">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-mono text-slate-400 uppercase">CALCULADORA VALOR HORA</span>
                </div>

                {/* Screen - 7 Segment Style */}
                <div className="bg-black p-3 rounded mb-4 shadow-[inset_0_2px_10px_rgba(0,0,0,1)] border-4 border-slate-700 text-right relative h-20 flex flex-col justify-center">
                    <div className="text-[9px] text-green-900 absolute top-1 right-2 uppercase font-digital">RATE / HR</div>
                    <div className="text-4xl font-digital text-[#33ff00] drop-shadow-[0_0_5px_rgba(51,255,0,0.8)] tracking-widest leading-none flex justify-end items-baseline">
                        <span className="text-2xl mr-1 opacity-80">$</span>
                        <span>{formattedIntPart}</span>
                        <span className="text-lg opacity-80">.{decimalPart === '00' ? '00' : decimalPart}</span>
                    </div>
                </div>

                <div className="space-y-3 font-mono text-sm">
                    <div className="grid grid-cols-3 gap-2 items-center">
                        <label className="text-slate-400">Total $</label>
                        <input
                            autoFocus
                            className="col-span-2 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-right focus:bg-slate-600 outline-none text-yellow-400 tracking-wider font-bold placeholder-slate-500"
                            value={dailyAmount}
                            onChange={handleAmountChange}
                            placeholder="0"
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-2 items-center">
                        <label className="text-slate-400">Hs Base</label>
                        <input
                            type="number"
                            className="col-span-2 bg-slate-700 border border-slate-600 rounded px-3 py-2 text-xl text-right focus:bg-slate-600 outline-none text-yellow-400 tracking-wider font-bold placeholder-slate-500"
                            value={hoursPerDay}
                            onChange={(e) => setHoursPerDay(e.target.value)}
                            placeholder="8"
                        />
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-700 flex justify-end">
                    <button
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded shadow-[0_2px_0_#064e3b] active:translate-y-[2px] active:shadow-none font-bold text-xs uppercase tracking-wider flex items-center"
                        onClick={() => onApply(parseFloat(calculatedRate.toFixed(2)))}
                        disabled={!numericAmount}
                    >
                        <Check className="w-3 h-3 mr-1" /> Aplicar
                    </button>
                </div>
            </div>
        </div>
    );
};

// COST ESTIMATOR CALCULATOR (Multiplication Only)
export const OvertimeCostEstimator = ({ rate, onClose }: { rate: number, onClose: () => void }) => {
    // Draggable State
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0 });

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            setPosition({
                x: e.clientX - dragStart.current.x,
                y: e.clientY - dragStart.current.y
            });
        };
        const handleMouseUp = () => setIsDragging(false);

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging]);

    // Logic
    const [hours, setHours] = useState<string>('');

    const numericHours = parseFloat(hours) || 0;
    const totalCost = rate * numericHours;

    const [intPart, decimalPart] = totalCost.toFixed(2).split('.');
    const formattedIntPart = parseInt(intPart).toLocaleString('es-AR');

    return (
        <div
            className="bg-slate-800 text-slate-100 p-0 shadow-[15px_15px_30px_rgba(0,0,0,0.4)] rounded-xl w-64 absolute z-50 border-b-8 border-r-2 border-slate-900 overflow-hidden right-0 top-8"
            style={{
                transform: `translate(${position.x}px, ${position.y}px)`,
                cursor: isDragging ? 'grabbing' : 'auto'
            }}
        >
            {/* GRIP HANDLE */}
            <div
                className="bg-slate-900 p-2 cursor-grab active:cursor-grabbing flex items-center justify-between border-b border-slate-700"
                onMouseDown={handleMouseDown}
            >
                <div className="flex items-center gap-2 text-slate-500">
                    <GripHorizontal className="w-5 h-5" />
                    <span className="text-[10px] font-mono uppercase tracking-widest">Move</span>
                </div>
                <button onClick={onClose} className="text-slate-500 hover:text-red-400 p-1"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-4">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-mono text-slate-400 uppercase">Estimador de Costo</span>
                </div>

                {/* Screen - 7 Segment Style */}
                <div className="bg-black p-3 rounded mb-4 shadow-[inset_0_2px_10px_rgba(0,0,0,1)] border-4 border-slate-700 text-right relative h-16 flex flex-col justify-center">
                    <div className="text-[8px] text-green-900 absolute top-1 right-2 uppercase font-digital">TOTAL COST</div>
                    <div className="text-3xl font-digital text-[#33ff00] drop-shadow-[0_0_5px_rgba(51,255,0,0.8)] tracking-widest leading-none flex justify-end items-baseline">
                        <span className="text-xl mr-1 opacity-80">$</span>
                        <span>{formattedIntPart}</span>
                        <span className="text-sm opacity-80">.{decimalPart === '00' ? '00' : decimalPart}</span>
                    </div>
                </div>

                <div className="space-y-3 font-mono text-xs">
                    <div className="flex justify-between items-center border-b border-slate-700 pb-1">
                        <span className="text-slate-400">Tarifa Actual:</span>
                        <span className="text-emerald-400 font-bold">${rate.toLocaleString('es-AR')}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 items-center">
                        <label className="text-slate-400">Cant. Horas</label>
                        <input
                            type="number"
                            autoFocus
                            className="col-span-2 bg-slate-700 border border-slate-600 rounded px-3 py-2 text-xl text-right focus:bg-slate-600 outline-none text-yellow-400 tracking-wider font-bold placeholder-slate-500"
                            value={hours}
                            onChange={(e) => setHours(e.target.value)}
                            placeholder="0"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
