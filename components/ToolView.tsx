import React, { useState, useEffect } from 'react';
import { X, Calculator, RotateCcw, Power, GripHorizontal, BookOpen, HardHat } from 'lucide-react';
import { Tool, CalculationType } from '../types';
import { AICapataz } from './AICapataz';

interface ToolViewProps {
  tool: Tool;
  onBack: () => void;
}

type CalculationResult = number | string | Record<string, number | string>;
type ScreenMode = 'calc' | 'manual' | 'capataz';

// --- Visualizer Components ---

const VisualizerEscuadra = ({ inputs, result }: { inputs: Record<string, string>, result: any }) => (
  <svg viewBox="-58 -12 300 300" preserveAspectRatio="xMidYMid meet" className="w-full h-full text-current opacity-80">
    <path d="M 40 130 L 40 30 L 160 130 Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
    <path d="M 40 110 L 60 110 L 60 130" fill="none" stroke="currentColor" strokeWidth="3" />
    <text x="25" y="80" textAnchor="middle" fill="currentColor" fontSize="18" className="font-mono">{inputs['lado_a'] || 'A'}</text>
    <text x="100" y="160" textAnchor="middle" fill="currentColor" fontSize="18" className="font-mono">{inputs['lado_b'] || 'B'}</text>
    {result && (
       <text x="110" y="70" textAnchor="middle" fill="currentColor" fontSize="24" fontWeight="bold" className="font-mono">{result}</text>
    )}
  </svg>
);

const VisualizerArea = ({ inputs, result }: { inputs: Record<string, string>, result: any }) => (
  <svg viewBox="-73 -15 320 320" preserveAspectRatio="xMidYMid meet" className="w-full h-full text-current">
    <rect x="40" y="30" width="120" height="100" fill="none" stroke="currentColor" strokeWidth="5" className="opacity-80" />
    <path d="M 80 30 L 80 130 M 120 30 L 120 130 M 40 63 L 160 63 M 40 96 L 160 96" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" className="opacity-40"/>
    
    <text x="100" y="20" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="bold" className="font-mono">
      Ancho: <tspan fill="#ffffff" fontWeight="900" fontSize="16">{inputs['ancho']}</tspan>
    </text>
    
    <text x="25" y="80" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="bold" className="font-mono" transform="rotate(-90, 25, 80)">
      Largo: <tspan fill="#ffffff" fontWeight="900" fontSize="16">{inputs['largo']}</tspan>
    </text>

    {result && (
       <text x="100" y="85" textAnchor="middle" fill="currentColor" fontSize="28" fontWeight="bold" className="font-mono">{result} m²</text>
    )}
  </svg>
);

const VisualizerVolume = ({ inputs, result }: { inputs: Record<string, string>, result: any }) => (
  <svg viewBox="-50 0 300 300" preserveAspectRatio="xMidYMid meet" className="w-full h-full text-current">
    <path d="M 100 20 L 160 50 L 160 110 L 100 140 L 40 110 L 40 50 Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" className="opacity-80" />
    <path d="M 40 50 L 100 80 L 160 50 M 100 80 L 100 140" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" className="opacity-80" />
    
    <text x="35" y="85" textAnchor="end" fill="currentColor" fontSize="12" fontWeight="bold" className="font-mono">
      Alto: <tspan fill="#ffffff" fontWeight="900" fontSize="13">{inputs['alto']}</tspan>
    </text>
    <text x="65" y="35" textAnchor="end" fill="currentColor" fontSize="12" fontWeight="bold" className="font-mono">
      Largo: <tspan fill="#ffffff" fontWeight="900" fontSize="13">{inputs['largo']}</tspan>
    </text>
    <text x="135" y="35" textAnchor="start" fill="currentColor" fontSize="12" fontWeight="bold" className="font-mono">
      Ancho: <tspan fill="#ffffff" fontWeight="900" fontSize="13">{inputs['ancho']}</tspan>
    </text>

    {result && (
       <text x="100" y="170" textAnchor="middle" fill="currentColor" fontSize="26" fontWeight="bold" className="font-mono">{result} m³</text>
    )}
  </svg>
);

const VisualizerSlope = ({ inputs, result }: { inputs: Record<string, string>, result: any }) => (
  <svg viewBox="-60 -15 340 300" preserveAspectRatio="xMidYMid meet" className="w-full h-full text-current opacity-80">
    <path d="M 20 130 L 180 130 L 180 50 Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
    <text x="100" y="160" textAnchor="middle" fill="currentColor" fontSize="18" className="font-mono">Largo: {inputs['largo']}</text>
    <text x="210" y="90" textAnchor="middle" fill="currentColor" fontSize="18" className="font-mono" transform="rotate(-90, 210, 90)">Desnivel</text>
    {result && (
       <text x="80" y="110" textAnchor="middle" fill="currentColor" fontSize="24" fontWeight="bold" className="font-mono">{result}%</text>
    )}
  </svg>
);

const VisualizerConcrete = ({ inputs, result }: { inputs: Record<string, string>, result: any }) => {
    if (!result || typeof result !== 'object') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-current opacity-60 font-mono text-sm p-4 text-center">
                <span>INGRESAR VOLUMEN</span>
                <span className="text-xs mt-2 opacity-50">Y TIPO DE MEZCLA</span>
            </div>
        )
    }
    const r = result as Record<string, any>;
    return (
        <div className="flex flex-col justify-center h-full px-4 font-mono text-current w-full text-sm">
            <div className="flex justify-between border-b border-current/30 py-1">
                <span>CEMENTO:</span>
                <span className="font-bold">{r.cemento} kg</span>
            </div>
            <div className="flex justify-between border-b border-current/30 py-1">
                <span>ARENA:</span>
                <span className="font-bold">{r.arena} m³</span>
            </div>
            <div className="flex justify-between py-1">
                <span>{r.agregado_label}:</span>
                <span className="font-bold">{r.agregado_valor} m³</span>
            </div>
        </div>
    );
};


// --- Device Themes & Config ---

const DEVICE_THEMES: Record<string, any> = {
  [CalculationType.SQUARE_90]: {
    name: 'YellowPro 90',
    caseColor: 'bg-yellow-400',
    caseBorder: 'border-yellow-600',
    screenBg: 'bg-[#2a2f23]',
    screenText: 'text-[#d4f580]',
    buttonPrimary: 'bg-yellow-950 text-yellow-400 hover:bg-black',
    buttonSecondary: 'bg-yellow-600 text-yellow-950',
    inputBg: 'bg-yellow-100',
    visualizer: VisualizerEscuadra
  },
  [CalculationType.AREA_M2]: {
    name: 'LaserMeasure X1',
    caseColor: 'bg-red-600',
    caseBorder: 'border-red-800',
    screenBg: 'bg-[#111] border-red-900',
    screenText: 'text-red-500',
    buttonPrimary: 'bg-red-900 text-white hover:bg-red-950',
    buttonSecondary: 'bg-red-800 text-red-200',
    inputBg: 'bg-red-50',
    visualizer: VisualizerArea
  },
  [CalculationType.VOLUME_M3]: {
    name: 'VoluMaster 3000',
    caseColor: 'bg-blue-600',
    caseBorder: 'border-blue-800',
    screenBg: 'bg-[#0f172a]',
    screenText: 'text-cyan-400',
    buttonPrimary: 'bg-blue-900 text-cyan-400 hover:bg-blue-950',
    buttonSecondary: 'bg-blue-500 text-blue-100',
    inputBg: 'bg-blue-50',
    visualizer: VisualizerVolume
  },
  [CalculationType.CONCRETE_DOSAGE]: {
    name: 'MixCalc Industrial',
    caseColor: 'bg-gray-600',
    caseBorder: 'border-gray-700',
    screenBg: 'bg-[#1c1917]',
    screenText: 'text-orange-500',
    buttonPrimary: 'bg-orange-600 text-white hover:bg-orange-700',
    buttonSecondary: 'bg-gray-500 text-gray-200',
    inputBg: 'bg-gray-200',
    visualizer: VisualizerConcrete
  },
  [CalculationType.SLOPE]: {
    name: 'LevelDigital Green',
    caseColor: 'bg-lime-500',
    caseBorder: 'border-lime-700',
    screenBg: 'bg-gray-900',
    screenText: 'text-lime-400',
    buttonPrimary: 'bg-gray-800 text-lime-400 hover:bg-black',
    buttonSecondary: 'bg-lime-700 text-lime-100',
    inputBg: 'bg-lime-50',
    visualizer: VisualizerSlope
  }
};

const DEFAULT_THEME = DEVICE_THEMES[CalculationType.SQUARE_90];

export const ToolView: React.FC<ToolViewProps> = ({ tool, onBack }) => {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [screenMode, setScreenMode] = useState<ScreenMode>('calc');

  useEffect(() => {
    // Initialize default inputs, especially for selects
    const initialInputs: Record<string, string> = {};
    tool.inputs.forEach(input => {
      if (input.type === 'select' && input.options && input.options.length > 0) {
        initialInputs[input.id] = input.options[0];
      }
    });
    setInputs(initialInputs);
    setResult(null);
    setScreenMode('calc');
  }, [tool]);

  const handleInputChange = (id: string, value: string) => {
    setInputs(prev => ({ ...prev, [id]: value }));
  };

  const calculate = () => {
    let calculated: CalculationResult | null = null;
    const values: Record<string, number> = {};
    let allValid = true;

    // Validate inputs that are numbers
    tool.inputs.forEach(input => {
      if (input.type !== 'select') {
          const val = parseFloat(inputs[input.id]);
          if (isNaN(val)) {
            allValid = false;
          }
          values[input.id] = val;
      }
    });

    if (!allValid) return;

    switch (tool.tool_id) {
      case CalculationType.SQUARE_90:
        calculated = Math.sqrt(Math.pow(values['lado_a'], 2) + Math.pow(values['lado_b'], 2));
        calculated = parseFloat(calculated.toFixed(2));
        break;
      case CalculationType.AREA_M2:
        calculated = values['largo'] * values['ancho'];
        calculated = parseFloat(calculated.toFixed(2));
        break;
      case CalculationType.VOLUME_M3:
        calculated = values['largo'] * values['ancho'] * values['alto'];
        calculated = parseFloat(calculated.toFixed(2));
        break;
      case CalculationType.CONCRETE_DOSAGE:
        const vol = values['volumen_objetivo'];
        const modeId = inputs['modo_preparacion'] || 'estructural';
        
        // Safety check if modes exist in tool definition
        if (tool.modes && tool.modes[modeId]) {
            const modeConfig = tool.modes[modeId];
            const ref = modeConfig.result_reference;
            
            // Determine third aggregate (Piedra vs Cascote)
            let agregadoLabel = 'PIEDRA';
            let agregadoValor = ref.piedra_m3 || 0;
            
            if (ref.cascote_m3) {
                agregadoLabel = 'CASCOTE';
                agregadoValor = ref.cascote_m3;
            }

            calculated = {
              cemento: Math.ceil(ref.cemento_kg * vol), 
              arena: parseFloat((ref.arena_m3 * vol).toFixed(2)),
              agregado_label: agregadoLabel,
              agregado_valor: parseFloat((agregadoValor * vol).toFixed(2))
            };
        }
        break;
      case CalculationType.SLOPE:
        if (values['largo'] === 0) {
          calculated = 0;
        } else {
          calculated = (values['desnivel'] / values['largo']) * 100;
          calculated = parseFloat(calculated.toFixed(1));
        }
        break;
      default:
        calculated = 0;
    }
    setResult(calculated);
    setScreenMode('calc'); // Ensure we see the result
  };

  const theme = DEVICE_THEMES[tool.tool_id] || DEFAULT_THEME;
  const Visualizer = theme.visualizer;

  const toggleMode = (mode: ScreenMode) => {
    setScreenMode(current => current === mode ? 'calc' : mode);
  }

  // Helper to generate context for AI based on tool state
  const getAIContext = () => {
    let baseContext = `Estás en la calculadora: ${tool.name}. Descripción: ${tool.description}. Instrucciones base: ${tool.usage_instructions.join('. ')}`;
    
    // Add specific context for Concrete Dosage if applicable
    if (tool.tool_id === CalculationType.CONCRETE_DOSAGE && tool.modes) {
        const modeId = inputs['modo_preparacion'] || 'estructural';
        const modeData = tool.modes[modeId];
        if (modeData && modeData.capataz_hint) {
            baseContext += ` El usuario está calculando Hormigón tipo ${modeData.label}. ${modeData.capataz_hint}`;
        }
    }
    return baseContext;
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      
      {/* 1. BLURRED BACKGROUND OVERLAY */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md transition-all duration-500 animate-in fade-in" onClick={onBack}></div>

      {/* 2. EXTERNAL CONTROLS (FLOATING) */}
      
      {/* Top Left: CAPATAZ BUTTON */}
      <button 
        onClick={() => toggleMode('capataz')}
        className={`absolute top-20 left-4 z-50 flex flex-col items-center justify-center transition-all duration-300 ${screenMode === 'capataz' ? 'scale-110' : 'hover:scale-105'}`}
      >
        <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 shadow-xl ${screenMode === 'capataz' ? 'bg-yellow-400 border-yellow-600 text-yellow-900 animate-pulse' : 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600'}`}>
            <HardHat size={28} />
        </div>
        <span className="mt-1 text-[10px] font-black uppercase tracking-widest text-white/80 bg-black/40 px-2 rounded-full backdrop-blur-sm">
            {screenMode === 'capataz' ? 'ACTIVO' : 'CAPATAZ'}
        </span>
      </button>

      {/* Top Right: EXIT BUTTON */}
      <button 
        onClick={onBack}
        className="absolute top-20 right-4 z-50 flex flex-col items-center justify-center transition-all duration-300 hover:scale-105"
      >
        <div className="w-14 h-14 rounded-full flex items-center justify-center border-4 border-red-800 bg-red-600 text-white shadow-xl hover:bg-red-500">
            <X size={28} />
        </div>
        <span className="mt-1 text-[10px] font-black uppercase tracking-widest text-white/80 bg-black/40 px-2 rounded-full backdrop-blur-sm">
            CERRAR
        </span>
      </button>

      {/* 3. THE DEVICE (CENTERED & INTERACTIVE) */}
      <div className={`relative w-full max-w-[400px] rounded-[2.5rem] p-5 sm:p-6 shadow-[0_50px_100px_-12px_rgba(0,0,0,0.8)] border-b-8 border-r-8 ${theme.caseColor} ${theme.caseBorder} transition-colors duration-500 z-10 transform transition-transform animate-in zoom-in-95 slide-in-from-bottom-10 mt-24`}>
         
         {/* Screws */}
         <div className="absolute top-6 left-6 w-3 h-3 rounded-full bg-black/20 flex items-center justify-center opacity-50"><div className="w-full h-[1px] bg-black/40 rotate-45"></div></div>
         <div className="absolute top-6 right-6 w-3 h-3 rounded-full bg-black/20 flex items-center justify-center opacity-50"><div className="w-full h-[1px] bg-black/40 rotate-45"></div></div>
         
         {/* Header Row on Device */}
         <div className="flex justify-between items-center mb-4 pl-6 pr-6 mt-1">
             <span className="font-black tracking-widest text-black/30 text-[10px] uppercase flex items-center gap-1 truncate max-w-[120px]">
               <Power size={10} /> {theme.name}
             </span>
             
             {/* Device Internal Buttons (Only Manual left) */}
             <div className="flex gap-2">
                 <button 
                    onClick={() => toggleMode('manual')}
                    className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${screenMode === 'manual' ? 'bg-black/80 text-white shadow-inner' : 'bg-black/10 text-black/50 hover:bg-black/20'}`}
                    title="Manual"
                 >
                    <BookOpen size={12} />
                    <span className="hidden sm:inline">Manual</span>
                 </button>
             </div>
         </div>

         {/* Screen Section */}
         <div className={`rounded-xl p-4 mb-5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.3)] border-4 border-black/10 ${theme.screenBg} ${theme.screenText} relative overflow-hidden h-56 sm:h-60 flex flex-col transition-colors duration-300`}>
            {/* Scanlines */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 bg-[length:100%_4px,3px_100%] pointer-events-none"></div>
            
            <div className="relative z-10 w-full h-full [--screen-bg:theme(colors.gray.900)]">
                {screenMode === 'manual' && (
                    <div className="flex flex-col h-full animate-in fade-in slide-in-from-top-4 duration-300">
                        <div className="flex items-center gap-2 border-b border-current/20 pb-2 mb-2">
                            <BookOpen size={16} />
                            <span className="font-bold text-sm tracking-widest">MANUAL_MODE</span>
                        </div>
                        <div className="overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-current scrollbar-track-transparent opacity-90">
                            <ol className="list-decimal list-inside space-y-2 text-xs font-mono leading-relaxed">
                                {tool.usage_instructions.map((step, idx) => (
                                    <li key={idx} className="pl-1">{step}</li>
                                ))}
                            </ol>
                        </div>
                    </div>
                )}

                {screenMode === 'capataz' && (
                     <div className="h-full animate-in fade-in zoom-in-95 duration-200">
                        <AICapataz 
                            toolName={tool.name}
                            context={getAIContext()}
                        />
                     </div>
                )}

                {screenMode === 'calc' && (
                    <div className="flex flex-col h-full animate-in fade-in duration-300">
                        <div className="flex-1 flex items-center justify-center p-2">
                            <Visualizer inputs={inputs} result={result} />
                        </div>
                        <div className="mt-auto text-right border-t border-current/20 pt-2 flex justify-between items-end">
                           <span className="text-[10px] opacity-50 font-mono tracking-widest">OUTPUT</span>
                           <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tighter truncate max-w-[200px]">
                              {result === null ? '---' : 
                                (typeof result === 'object' ? 'LISTO' : `${result} ${tool.calculation?.unit || ''}`)
                              }
                           </div>
                        </div>
                    </div>
                )}
            </div>
         </div>

         {/* Controls Section */}
         <div className="bg-black/5 rounded-2xl p-4 backdrop-blur-sm border border-white/10 shadow-sm">
           <div className="space-y-3 mb-5">
              {tool.inputs.map(input => (
                <div key={input.id} className="flex items-center gap-3">
                  <label className="w-16 text-[10px] font-black uppercase text-black/50 text-right leading-tight">{input.label}</label>
                  <div className="flex-1 relative group">
                      {input.type === 'select' ? (
                          <div className="relative">
                            <select
                                value={inputs[input.id] || ''}
                                onChange={(e) => handleInputChange(input.id, e.target.value)}
                                className={`w-full font-mono text-xl py-2 pl-3 pr-8 rounded-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] border border-black/5 focus:outline-none focus:ring-2 ring-black/20 ${theme.inputBg} text-gray-900 transition-all appearance-none uppercase`}
                            >
                                {input.options?.map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none opacity-50">
                                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                          </div>
                      ) : (
                          <input
                            type="number"
                            value={inputs[input.id] || ''}
                            onChange={(e) => handleInputChange(input.id, e.target.value)}
                            placeholder="0"
                            className={`w-full font-mono text-xl py-2 pl-3 pr-8 rounded-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] border border-black/5 focus:outline-none focus:ring-2 ring-black/20 ${theme.inputBg} text-gray-900 transition-all`}
                          />
                      )}
                      
                      {input.unit && <span className="absolute right-3 top-3 text-[10px] text-black/40 font-bold">{input.unit}</span>}
                  </div>
                </div>
              ))}
           </div>

           <div className="flex gap-3">
             <button 
                onClick={() => { 
                    setInputs({}); 
                    // Reset selects to defaults
                    const resets: Record<string, string> = {};
                    tool.inputs.forEach(i => {
                        if (i.type === 'select' && i.options) resets[i.id] = i.options[0];
                    });
                    setInputs(resets);
                    setResult(null); 
                    setScreenMode('calc'); 
                }}
                className={`w-14 h-14 rounded-xl shadow-[0_4px_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-1 transition-all flex items-center justify-center ${theme.buttonSecondary}`}
                title="Reset"
             >
               <RotateCcw size={20} />
             </button>
             <button 
                onClick={calculate}
                className={`flex-1 h-14 rounded-xl shadow-[0_4px_0_rgba(0,0,0,0.3)] active:shadow-none active:translate-y-1 transition-all flex items-center justify-center gap-2 font-black text-lg tracking-wide uppercase ${theme.buttonPrimary}`}
             >
               <Calculator size={20} />
               Calcular
             </button>
           </div>
         </div>

         {/* Grip & Footer */}
         <div className="mt-4 flex flex-col items-center gap-1 opacity-20 text-black">
             <GripHorizontal size={20} />
         </div>
      </div>
    </div>
  );
}