import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Satellite, Loader2, Target, GripHorizontal } from 'lucide-react';

interface GeoLocatorDeviceProps {
    latitude: number;
    longitude: number;
    radius: number;
    onUpdate: (lat: number, lng: number, radius: number) => void;
    onClose: () => void;
}

// --- GEO LOCATOR DEVICE (FULL SCREEN SKEUOMORPHIC TOOL) ---
export const GeoLocatorDevice: React.FC<GeoLocatorDeviceProps> = ({
    latitude,
    longitude,
    radius,
    onUpdate,
    onClose
}) => {
    // Screen Message State
    const [screenMessage, setScreenMessage] = useState<string | null>(null);
    const [scanActive, setScanActive] = useState(false);

    const handleAutoCalibrate = () => {
        if (!navigator.geolocation) {
            setScreenMessage("ERROR: NO GPS MODULE");
            return;
        }

        setScanActive(true);
        setScreenMessage("ACQUIRING SIGNAL...");

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                // Success
                const { latitude: lat, longitude: lng } = pos.coords;

                // Artificial delay for UI effect (Scanning animation), but data is real
                setTimeout(() => {
                    onUpdate(lat, lng, radius);
                    setScanActive(false);
                    setScreenMessage("TARGET LOCKED\nCOORDINATES UPDATED");
                    setTimeout(() => setScreenMessage(null), 3000);
                }, 2000);
            },
            (err) => {
                // Error Handling
                setScanActive(false);
                let msg = "SIGNAL LOST";
                if (err.code === 1) msg = "PERMISSION DENIED";
                else if (err.code === 2) msg = "UNAVAILABLE";
                else if (err.code === 3) msg = "TIMEOUT";
                setScreenMessage(`ERROR: ${msg}\nCHECK SETTINGS`);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    return createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md transition-all duration-500 animate-in fade-in" onClick={onClose}></div>

            {/* Top Right: EXIT BUTTON */}
            <button
                onClick={onClose}
                className="absolute top-10 right-4 z-50 flex flex-col items-center justify-center transition-all duration-300 hover:scale-105"
            >
                <div className="w-14 h-14 rounded-full flex items-center justify-center border-4 border-red-800 bg-red-600 text-white shadow-xl hover:bg-red-500">
                    <X size={28} />
                </div>
                <span className="mt-1 text-[10px] font-black uppercase tracking-widest text-white/80 bg-black/40 px-2 rounded-full backdrop-blur-sm">
                    CERRAR
                </span>
            </button>

            {/* DEVICE CASE */}
            <div className="relative w-full max-w-[420px] rounded-[3rem] p-6 shadow-[0_50px_100px_-12px_rgba(0,0,0,0.9)] border-b-8 border-r-8 bg-[#374151] border-[#1f2937] transition-transform animate-in zoom-in-95 slide-in-from-bottom-10 mt-16">

                {/* Physical Screws */}
                <div className="absolute top-6 left-6 w-4 h-4 rounded-full bg-black/30 flex items-center justify-center shadow-inner"><div className="w-full h-[1px] bg-black/50 rotate-45"></div></div>
                <div className="absolute top-6 right-6 w-4 h-4 rounded-full bg-black/30 flex items-center justify-center shadow-inner"><div className="w-full h-[1px] bg-black/50 -rotate-45"></div></div>
                <div className="absolute bottom-6 left-6 w-4 h-4 rounded-full bg-black/30 flex items-center justify-center shadow-inner"><div className="w-full h-[1px] bg-black/50 rotate-12"></div></div>
                <div className="absolute bottom-6 right-6 w-4 h-4 rounded-full bg-black/30 flex items-center justify-center shadow-inner"><div className="w-full h-[1px] bg-black/50 rotate-90"></div></div>

                {/* Header Branding */}
                <div className="flex justify-center items-center mb-6 mt-2">
                    <div className="bg-black/20 px-4 py-1 rounded-full border border-white/5 flex items-center gap-2">
                        <Satellite className="text-emerald-500 w-4 h-4" />
                        <span className="font-black tracking-[0.2em] text-white/40 text-[10px] uppercase">
                            RANGER GPS X-2000
                        </span>
                    </div>
                </div>

                {/* MAIN SCREEN AREA */}
                <div className="bg-[#0f1a15] rounded-3xl p-1 border-4 border-black/30 shadow-[inset_0_5px_20px_rgba(0,0,0,1)] relative overflow-hidden h-80 flex flex-col">

                    {/* Screen Scanlines/Grid */}
                    <div className="absolute inset-0 pointer-events-none opacity-20 z-0"
                        style={{
                            backgroundImage: 'linear-gradient(rgba(50, 255, 50, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(50, 255, 50, 0.1) 1px, transparent 1px)',
                            backgroundSize: '20px 20px'
                        }}>
                    </div>
                    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle,rgba(16,185,129,0.1)_0%,transparent_70%)] z-0"></div>

                    {/* SCREEN CONTENT */}
                    <div className="relative z-10 flex-1 flex flex-col p-4">

                        {/* Status Bar */}
                        <div className="flex justify-between items-center text-[10px] font-digital text-emerald-600 mb-4 border-b border-emerald-900/30 pb-1">
                            <span>SAT: {scanActive ? 'SEARCHING...' : 'LOCKED'}</span>
                            <span>ACC: HIGH</span>
                        </div>

                        {/* Radar Visual */}
                        <div className="flex-1 flex items-center justify-center relative my-4">
                            <div className="w-48 h-48 rounded-full border border-emerald-500/30 relative flex items-center justify-center">
                                <div className="w-[80%] h-[80%] rounded-full border border-emerald-500/20 absolute"></div>
                                <div className="w-[40%] h-[40%] rounded-full border border-emerald-500/20 absolute"></div>
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981] absolute z-20"></div>

                                {/* Scanning Sweep */}
                                <div className={`absolute inset-0 w-full h-full rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(16,185,129,0.2)_60deg,transparent_60deg)] animate-[spin_3s_linear_infinite] ${scanActive ? 'duration-[1s]' : 'duration-[4s]'}`}></div>

                                {/* Blips */}
                                {!scanActive && (
                                    <>
                                        <div className="absolute top-10 right-10 w-1.5 h-1.5 bg-emerald-400 rounded-full opacity-70 animate-pulse"></div>
                                        <div className="absolute bottom-12 left-14 w-1.5 h-1.5 bg-emerald-400 rounded-full opacity-50"></div>
                                    </>
                                )}
                            </div>

                            {/* Overlay Message */}
                            {screenMessage && (
                                <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 backdrop-blur-sm">
                                    <div className="text-center p-2">
                                        {scanActive ? (
                                            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-2" />
                                        ) : (
                                            <Target className="w-8 h-8 text-emerald-500 mx-auto mb-2 animate-bounce" />
                                        )}
                                        <span className="text-emerald-400 font-digital text-xs tracking-widest whitespace-pre-line block">{screenMessage}</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Data Readout */}
                        <div className="bg-black/40 border border-emerald-900/50 rounded p-2 mt-auto">
                            <div className="grid grid-cols-2 gap-4 text-center">
                                <div>
                                    <span className="block text-[8px] text-emerald-800 uppercase tracking-widest">LATITUDE</span>
                                    <span className="font-digital text-emerald-400 text-lg tracking-widest">{latitude.toFixed(6)}</span>
                                </div>
                                <div>
                                    <span className="block text-[8px] text-emerald-800 uppercase tracking-widest">LONGITUDE</span>
                                    <span className="font-digital text-emerald-400 text-lg tracking-widest">{longitude.toFixed(6)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CONTROLS SECTION */}
                <div className="mt-6 bg-black/10 rounded-2xl p-4 border border-white/5">

                    {/* Radius Slider Control */}
                    <div className="mb-6">
                        <div className="flex justify-between items-end mb-2 px-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Perímetro Obra</label>
                            <span className="text-yellow-500 font-mono font-bold">{radius} m</span>
                        </div>
                        <input
                            type="range"
                            min="5"
                            max="30"
                            step="1"
                            value={radius}
                            onChange={(e) => onUpdate(latitude, longitude, parseInt(e.target.value))}
                            className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500 border border-gray-600"
                        />
                        <div className="flex justify-between text-[8px] text-gray-500 mt-1 font-mono px-1">
                            <span>5m</span>
                            <span>30m</span>
                        </div>
                    </div>

                    {/* Main Action Button */}
                    <button
                        onClick={handleAutoCalibrate}
                        disabled={scanActive}
                        className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-b from-emerald-600 to-emerald-800 p-4 shadow-[0_4px_0_#064e3b] active:shadow-none active:translate-y-1 transition-all border border-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <div className="relative z-10 flex items-center justify-center gap-2">
                            <Target className={`text-emerald-100 w-5 h-5 ${scanActive ? 'animate-spin' : ''}`} />
                            <span className="font-black text-emerald-50 text-sm tracking-[0.2em] uppercase">
                                {scanActive ? 'ESCANEANDO...' : 'CALIBRAR GPS'}
                            </span>
                        </div>
                        {/* Button Shine */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    </button>

                </div>

                {/* Bottom Grip */}
                <div className="mt-4 flex justify-center opacity-30">
                    <GripHorizontal className="text-gray-400 w-8 h-8" />
                </div>

            </div>
        </div>,
        document.body
    );
};
