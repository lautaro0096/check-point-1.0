import React, { useState } from 'react';
import { CreditCard, ShieldCheck, Zap, ArrowRight, CheckCircle2, DollarSign, Wallet } from 'lucide-react';
import { Button } from '../../../components/Button';

interface PaymentWallProps {
    user: any;
    onPaymentSuccess: () => void;
}

export const PaymentWall: React.FC<PaymentWallProps> = ({ user, onPaymentSuccess }) => {
    const [step, setStep] = useState<'plans' | 'checkout' | 'processing' | 'success'>('plans');

    const handleStartPayment = () => {
        setStep('checkout');
    };

    const handleConfirmSimulatedPayment = () => {
        setStep('processing');
        setTimeout(() => {
            setStep('success');
        }, 2000);
    };

    if (step === 'success') {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#fffdf0] wood-texture overflow-y-auto">
                <div className="max-w-md w-full bg-white p-10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 text-center animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-12 h-12 text-green-600" />
                    </div>
                    <h2 className="font-typewriter font-black text-3xl text-slate-800 uppercase mb-4 tracking-tighter">
                        ¡PAGO CONFIRMADO!
                    </h2>
                    <p className="font-hand text-xl text-slate-500 mb-8">
                        Tu suscripción está activa. Ya puedes acceder al sistema de gestión de obra.
                    </p>
                    <Button variant="primary" size="xl" className="w-full" onClick={onPaymentSuccess}>
                        INGRESAR AL PANEL <Zap className="ml-2 w-5 h-5 fill-yellow-400 text-yellow-400" />
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-[#fffdf0] wood-texture overflow-y-auto">

            {/* Payment Container */}
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">

                {/* Visual/Marketing Side */}
                <div className="bg-[#263238] rounded-3xl p-8 text-white shadow-2xl flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="relative z-10">
                        <div className="bg-blue-500 w-12 h-12 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/40">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <h1 className="font-typewriter font-black text-4xl mb-4 leading-tight uppercase tracking-tighter">
                            ConstructTrack <br />
                            <span className="text-blue-400">PRO EDITION</span>
                        </h1>
                        <p className="font-hand text-xl text-slate-300 mb-8 max-w-xs leading-relaxed">
                            Control total de tu obra, reportes con IA y presencia en tiempo real sin límites.
                        </p>

                        <ul className="space-y-4 font-typewriter text-[10px] font-bold uppercase tracking-widest text-slate-400">
                            <li className="flex items-center gap-3">
                                <CheckCircle2 className="w-4 h-4 text-green-400" /> Proyectos Ilimitados
                            </li>
                            <li className="flex items-center gap-3">
                                <CheckCircle2 className="w-4 h-4 text-green-400" /> Reportes con Gemini 1.5 Pro
                            </li>
                            <li className="flex items-center gap-3">
                                <CheckCircle2 className="w-4 h-4 text-green-400" /> Geolocalización de Precisión
                            </li>
                        </ul>
                    </div>

                    <div className="mt-12 pt-8 border-t border-white/10 relative z-10">
                        <div className="flex items-center gap-3 text-slate-400">
                            <img src="https://logodownload.org/wp-content/uploads/2019/06/mercado-pago-logo.png" className="h-4 opacity-50 grayscale invert" alt="MP" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Pago Seguro en ARS$</span>
                        </div>
                    </div>
                </div>

                {/* Checkout Side */}
                <div className="bg-white rounded-3xl shadow-xl p-8 flex flex-col border border-slate-100">
                    {step === 'plans' ? (
                        <div className="animate-in fade-in slide-in-from-right duration-300">
                            <h3 className="font-typewriter font-black text-xl text-slate-800 uppercase mb-2 tracking-tighter">
                                SELECCIONA TU PLAN
                            </h3>
                            <p className="font-hand text-lg text-slate-400 mb-8">Elegí la opción que mejor se adapte a tu empresa.</p>

                            <div className="space-y-4">
                                <div className="p-6 border-2 border-blue-500 bg-blue-50 rounded-2xl relative cursor-pointer group">
                                    <div className="absolute -top-3 right-4 bg-blue-500 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-md">RECOMENDADO</div>
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-typewriter font-black text-sm text-slate-800 uppercase tracking-tighter">Mensual Pro</span>
                                        <div className="text-right">
                                            <span className="block font-typewriter font-black text-2xl text-slate-900 tracking-tighter">ARS$ 15.000</span>
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">por mes</span>
                                        </div>
                                    </div>
                                    <Button variant="primary" className="w-full mt-4 group-hover:scale-[1.02] transition-transform" onClick={handleStartPayment}>
                                        PROBAR 30 DÍAS <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </div>

                                <div className="p-6 border-2 border-slate-100 bg-slate-50 rounded-2xl opacity-50 grayscale cursor-not-allowed">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-typewriter font-black text-sm text-slate-800 uppercase tracking-tighter">Anual (Ahorro 20%)</span>
                                        <div className="text-right">
                                            <span className="block font-typewriter font-black text-2xl text-slate-900 tracking-tighter">ARS$ 144.000</span>
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">por año</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-bottom duration-300 h-full flex flex-col">
                            <h3 className="font-typewriter font-black text-xl text-slate-800 uppercase mb-2 tracking-tighter">
                                FINALIZAR PAGO
                            </h3>
                            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200 mb-6 flex items-center gap-3">
                                <Wallet className="text-yellow-600 w-5 h-5 flex-shrink-0" />
                                <p className="text-[10px] font-bold font-typewriter text-yellow-700 leading-tight uppercase">
                                    Simulación de Mercado Pago <br /> Activa para prueba
                                </p>
                            </div>

                            <div className="flex-1 space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-200">
                                    <span className="font-hand text-slate-500">Suscripción Mensual</span>
                                    <span className="font-mono font-bold text-slate-800">$15.000,00</span>
                                </div>
                                <div className="flex justify-between items-center py-2 font-black border-b-2 border-slate-800">
                                    <span className="font-typewriter text-xs uppercase">Total a Pagar</span>
                                    <span className="font-mono text-xl text-slate-900">ARS$ 15.000</span>
                                </div>
                            </div>

                            <div className="mt-auto space-y-3">
                                <button
                                    onClick={handleConfirmSimulatedPayment}
                                    disabled={step === 'processing'}
                                    className={`
                                        w-full bg-[#4285F4] text-white p-4 rounded-xl font-typewriter font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all
                                        ${step === 'processing' ? 'opacity-70 cursor-wait' : 'hover:bg-[#357abd]'}
                                    `}
                                >
                                    {step === 'processing' ? (
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    ) : (
                                        <>PAGAR CON MERCADO PAGO <DollarSign className="w-5 h-5" /></>
                                    )}
                                </button>
                                <button
                                    onClick={() => setStep('plans')}
                                    className="w-full text-[10px] font-black font-typewriter text-slate-400 uppercase tracking-widest hover:text-slate-600"
                                >
                                    VOLVER
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
