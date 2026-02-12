import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User, Project, AttendanceLog, GeoLocation, Tool } from '../types';
import { TOOLBOX_DATA } from '../constants';
import { ToolView } from '../components/ToolView';
import { AICapataz } from '../components/AICapataz'; // Import the Foreman
import { Button } from '../components/Button';
import { EmployeeHistory } from './employee/EmployeeHistory';
import { calculateDistanceMeters, isWithinPerimeter } from '../utils/geo';
import { calculateSessionMetrics, generateN8nPayload } from '../utils/finance';
import {
  MapPin, Clock, Play, Square, Volume2, HelpCircle,
  Loader2, Lock, Navigation, CheckCircle2, XCircle, UserX,
  Wrench, Ruler, Calculator, Hash, Lightbulb, X, RotateCcw, ArrowRightLeft, Triangle, Box, Hammer, ArrowUpRight,
  LayoutGrid, PaintBucket, TrendingDown, Truck, ArrowDownRight, CornerDownRight, HardHat, Home, History
} from 'lucide-react';

const DigitalToolbox = ({ onClose }: { onClose: () => void }) => {
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);

  const getIconForTool = (toolId: string) => {
    // 1. Escuadra (90°) -> "L" (Representada por CornerDownRight)
    if (toolId.includes('escuadra')) return <CornerDownRight className="text-orange-500" size={24} />;

    // 2. Hormigonera -> Balde (Mezcladora)
    if (toolId.includes('hormigon')) return <PaintBucket className="text-slate-400" size={24} />;

    // 3. Pendiente -> Flecha Inclinada Recta (Caída)
    if (toolId.includes('pendiente')) return <ArrowDownRight className="text-green-500" size={24} />;

    // 4. Metros Cúbicos -> Cubo (Volumen)
    if (toolId.includes('cubicos')) return <Box className="text-purple-500" size={24} />;

    // 5. Metros Cuadrados -> Cuadrado (Superficie)
    if (toolId.includes('cuadrados')) return <Square className="text-blue-500" size={24} />;

    return <Wrench className="text-slate-500" size={24} />;
  };

  const selectedTool = TOOLBOX_DATA.tools.find(t => t.tool_id === selectedToolId);

  // If a tool is selected, return the Full Screen ToolView immediately, bypassing the Toolbox UI
  if (selectedTool) {
    return <ToolView tool={selectedTool} onBack={() => setSelectedToolId(null)} />;
  }

  // Otherwise, show the Toolbox Selector
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end pointer-events-none">
      {/* Background Dim */}
      <div className="absolute inset-0 bg-black/50 pointer-events-auto backdrop-blur-sm" onClick={onClose}></div>

      {/* Toolbox Container */}
      <div className="bg-red-800 w-full rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] transform transition-transform duration-300 pointer-events-auto relative max-h-[85vh] flex flex-col border-t-4 border-red-600">

        {/* Handle Visual */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-32 h-8 bg-gradient-to-b from-slate-300 to-slate-500 rounded-t-lg shadow-lg border-x-4 border-t-4 border-slate-600"></div>

        {/* Header */}
        <div className="bg-red-900 p-4 rounded-t-[20px] flex justify-between items-center border-b border-red-950 shadow-md z-10 relative">
          <h2 className="text-white font-black uppercase tracking-widest text-lg flex items-center gap-2">
            <Wrench className="text-slate-400" /> Caja de Herramientas
          </h2>
          <button onClick={onClose} className="bg-red-950/50 p-2 rounded-full text-red-300 hover:text-white hover:bg-red-700 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Scratched Metal Texture Overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://www.transparenttextures.com/patterns/scratched-metal.png')] mix-blend-overlay z-0 rounded-t-3xl"></div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto bg-gradient-to-b from-red-800 to-red-900 min-h-[300px] relative z-10">

          <div className="grid grid-cols-2 gap-4">
            {TOOLBOX_DATA.tools.map(tool => (
              <button
                key={tool.tool_id}
                onClick={() => setSelectedToolId(tool.tool_id)}
                className="bg-red-950/40 rounded-xl border-2 border-red-700 hover:bg-red-700 hover:border-red-500 hover:scale-105 transition-all flex flex-col items-center justify-center p-4 gap-3 group shadow-lg active:scale-95 text-center h-32"
              >
                <div className="bg-white/10 p-3 rounded-full shadow-inner group-hover:bg-white/20 transition-colors">
                  {getIconForTool(tool.tool_id)}
                </div>
                <div>
                  <span className="text-xs font-bold text-red-100 uppercase tracking-tight group-hover:text-white block">{tool.name}</span>
                  <span className="text-[10px] text-red-300 block mt-1 opacity-70 group-hover:opacity-100">{tool.category}</span>
                </div>
              </button>
            ))}
          </div>

        </div>

        {/* Bottom Logo */}
        <div className="p-2 text-center border-t border-red-950 bg-red-950/30">
          <span className="text-[10px] text-red-500/50 font-black uppercase tracking-[0.3em]">{TOOLBOX_DATA.name} v{TOOLBOX_DATA.version}</span>
        </div>
      </div>
    </div>
  );
};

interface EmployeeDashboardProps {
  user: User;
  projects: Project[];
  logs: AttendanceLog[];
  onCheckIn: (log: AttendanceLog) => void;
  onCheckOut: (logId: string, log: AttendanceLog) => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({
  user,
  projects,
  logs,
  onCheckIn,
  onCheckOut
}) => {
  const [currentLocation, setCurrentLocation] = useState<GeoLocation | null>(null);
  const [nearbyProject, setNearbyProject] = useState<Project | null>(null);
  const [distanceToProject, setDistanceToProject] = useState<number>(0);
  const [activeSession, setActiveSession] = useState<AttendanceLog | null>(null);
  const [elapsedTime, setElapsedTime] = useState<string>("00:00:00");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [simulatedOffset, setSimulatedOffset] = useState(0);

  // --- TOOLBOX & CAPATAZ STATE ---
  const [showToolbox, setShowToolbox] = useState(false);
  const [showCapataz, setShowCapataz] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'history'>('home');

  useEffect(() => {
    const active = logs.find(log => !log.checkOutTime && log.userId === user.id);
    setActiveSession(active || null);
  }, [logs, user.id]);

  const updateLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setErrorMsg("GPS Apagado");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude + (simulatedOffset * 0.0001);
        const lng = position.coords.longitude;
        const loc = { lat, lng };
        setCurrentLocation(loc);
        setErrorMsg(null);

        if (projects.length > 0) {
          // If active session, lock to that project. 
          // Otherwise find closest project.
          let targetProject: Project | undefined;

          if (activeSession) {
            targetProject = projects.find(p => p.id === activeSession.projectId);
          } else {
            // Find closest project regardless of assignment first to show status
            // Simple closest logic
            let minDesc = Infinity;
            projects.forEach(p => {
              const d = calculateDistanceMeters(loc, { lat: p.latitude, lng: p.longitude });
              if (d < minDesc) {
                minDesc = d;
                targetProject = p;
              }
            });
          }

          if (targetProject) {
            const dist = calculateDistanceMeters(loc, { lat: targetProject.latitude, lng: targetProject.longitude });
            setDistanceToProject(dist);
            setNearbyProject(targetProject);
          }
        }
      },
      (error) => {
        setErrorMsg("Buscando GPS...");
      },
      { enableHighAccuracy: true }
    );
  }, [projects, activeSession, simulatedOffset]);

  useEffect(() => {
    const interval = setInterval(updateLocation, 5000);
    updateLocation();
    return () => clearInterval(interval);
  }, [updateLocation]);

  useEffect(() => {
    if (!activeSession) return;
    const timer = setInterval(() => {
      const start = activeSession.checkInTime.getTime();
      const now = new Date().getTime();
      const diff = now - start;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setElapsedTime(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSession]);

  const isInside = nearbyProject && currentLocation
    ? isWithinPerimeter(currentLocation, { lat: nearbyProject.latitude, lng: nearbyProject.longitude }, nearbyProject.radiusMeters)
    : false;

  const isProjectActive = nearbyProject?.status === 'ACTIVE';

  // New Logic: Check Assignment
  const isAssigned = nearbyProject
    ? (nearbyProject.assignedWorkerIds?.includes(user.id) ?? false)
    : false;

  // --- HELPER: Minutes Conversion ---
  const timeToMinutes = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  // --- DYNAMIC AI CONTEXT GENERATION ---
  const getCapatazContext = () => {
    let ctx = `SITUACIÓN ACTUAL DEL EMPLEADO:\n`;
    ctx += `- Nombre: ${user.firstName} ${user.lastName}\n`;
    ctx += `- Cargo: ${user.jobTitle || 'Obrero'}\n`;

    if (nearbyProject) {
      // --- SCHEDULE & TIME AWARENESS LOGIC ---
      const now = new Date();
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const currentDayIndex = now.getDay();
      const currentDayName = days[currentDayIndex];
      // Generate HH:MM string padded
      const currentHour = now.getHours().toString().padStart(2, '0');
      const currentMinute = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${currentHour}:${currentMinute}`;

      const isDayAllowed = nearbyProject.workDays.includes(currentDayIndex);
      const isTooLate = currentTime > nearbyProject.dailyEndTime;

      // --- PUNTUALITY CHECK ---
      const startMinutes = timeToMinutes(nearbyProject.dailyStartTime);
      const currentMinutes = timeToMinutes(currentTime);
      const diffMinutes = currentMinutes - startMinutes; // Negative = Early, Positive = Late

      ctx += `\n--- ESTADO DE LA OBRA "${nearbyProject.name}" ---\n`;
      ctx += `DATOS DE HOY: Día ${currentDayName}, Hora ${currentTime}.\n`;
      ctx += `REGLAS DE OBRA: Abre ${nearbyProject.dailyStartTime}, Cierra ${nearbyProject.dailyEndTime}.\n`;

      // Status Logic for AI
      if (!isAssigned) {
        ctx += `STATUS CRÍTICO: EL EMPLEADO NO ESTÁ ASIGNADO A ESTA OBRA.\n`;
        ctx += `INSTRUCCIÓN PARA CAPATAZ: "No te tengo en la lista para esta obra, pibe. ¿Qué hacés acá? No te puedo dejar entrar."\n`;
      } else if (!isDayAllowed) {
        ctx += `STATUS CRÍTICO: HOY ESTÁ CERRADO. La configuración dice que hoy ${currentDayName} NO se trabaja.\n`;
        ctx += `INSTRUCCIÓN PARA CAPATAZ: "Hoy es ${currentDayName} y acá no se labura, fiera. Andá a descansar o volvé cuando toque."\n`;
      } else if (isTooLate) {
        ctx += `STATUS CRÍTICO: YA CERRÓ. La obra cerró a las ${nearbyProject.dailyEndTime}.\n`;
        ctx += `INSTRUCCIÓN PARA CAPATAZ: "Llegaste tardísimo maestro, ya cerramos el boliche. Pegá la vuelta."\n`;
      } else {
        // Check Entry Timing Nuances
        const EARLY_TOLERANCE = 15;
        if (diffMinutes < -EARLY_TOLERANCE) {
          // Too early (> 15 mins before)
          ctx += `STATUS: DEMASIADO TEMPRANO. Faltan ${Math.abs(diffMinutes)} minutos para que habilitemos entrada.\n`;
          ctx += `INSTRUCCIÓN: "Bajá un poco la ansiedad que todavía no abrimos. Esperá ${Math.abs(diffMinutes) - EARLY_TOLERANCE} min más afuera."\n`;
        } else if (diffMinutes >= -EARLY_TOLERANCE && diffMinutes <= 0) {
          // Early (Within 15 mins tolerance) -> Praise
          ctx += `STATUS: LLEGADA TEMPRANA (Excelente). Faltan ${Math.abs(diffMinutes)} minutos para el inicio formal.\n`;
          ctx += `INSTRUCCIÓN: FELICITALO. "Eso es compromiso. Llegando temprano como un campeón. Mandale mecha."\n`;
        } else if (diffMinutes > 0 && diffMinutes <= 10) {
          // On Time / Slight delay -> Neutral
          ctx += `STATUS: EN HORARIO (Retraso leve de ${diffMinutes} min).\n`;
          ctx += `INSTRUCCIÓN: Saludalo normal, medio seco. "Dale, metele que ya arrancamos."\n`;
        } else if (diffMinutes > 10 && diffMinutes <= 30) {
          // Late (10-30 min) -> Mild Scold
          ctx += `STATUS: LLEGADA TARDE (${diffMinutes} min). REGAÑO LEVE.\n`;
          ctx += `INSTRUCCIÓN: RÉTALO. "Che, se te pegaron las sábanas. Movete que ya perdimos tiempo."\n`;
        } else if (diffMinutes > 30) {
          // Very Late (> 30 min) -> Severe Scold
          ctx += `STATUS: LLEGADA MUY TARDE (${diffMinutes} min). REGAÑO FUERTE.\n`;
          ctx += `INSTRUCCIÓN: LLAMADA DE ATENCIÓN SEVERA. "¡¿A esta hora venís?! Es una falta de respeto total. Que sea la última vez o no entrás más."\n`;
        }
      }

      ctx += `- Distancia a obra: ${Math.round(distanceToProject)} metros.\n`;
      ctx += `- Asignación: ${isAssigned ? 'ESTÁ EN LA LISTA' : 'NO ESTÁ EN LA LISTA DE ESTA OBRA'}.\n`;
      ctx += `- GPS: ${isInside ? 'ADENTRO' : 'AFUERA'}.\n`;

    } else {
      ctx += `- Ubicación: Lejos de cualquier obra registrada.\n`;
    }

    if (activeSession) {
      ctx += `\n- ESTADO LABORAL: TRABAJANDO (Jornada Activa).\n`;
      ctx += `- Tiempo transcurrido hoy: ${elapsedTime}.\n`;
    } else {
      ctx += `\n- ESTADO LABORAL: DESCANSANDO (Jornada No Iniciada).\n`;
    }

    ctx += `\nTU OBJETIVO: Asistir al empleado y comentar sobre su puntualidad según las reglas de arriba.`;
    return ctx;
  };

  const handleCheckIn = () => {
    if (!currentLocation || !nearbyProject) return;

    // 1. Basic Validations
    if (!isAssigned) { alert("No estás asignado a esta obra."); return; }
    if (!isProjectActive) { alert("Obra cerrada por Administración."); return; }
    if (!isInside) { alert("No estás dentro del perímetro de la obra."); return; }

    // 2. Schedule Validations (Day & Time)
    const now = new Date();
    const currentDayIndex = now.getDay(); // 0-6
    const currentHour = now.getHours().toString().padStart(2, '0');
    const currentMinute = now.getMinutes().toString().padStart(2, '0');
    const currentTime = `${currentHour}:${currentMinute}`;

    // 2a. Validate Day of Week
    if (!nearbyProject.workDays.includes(currentDayIndex)) {
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      alert(`Ingreso bloqueado: Hoy ${days[currentDayIndex]} la obra permanece cerrada.`);
      return;
    }

    // 2b. Validate Start Time (ALLOW 15 MIN EARLY ACCESS)
    const startMinutes = timeToMinutes(nearbyProject.dailyStartTime);
    const currentMinutes = timeToMinutes(currentTime);
    const EARLY_TOLERANCE_MINUTES = 15;

    // e.g. Start 08:00 (480m). Current 07:30 (450m). 450 < 480 - 15 (465). Block.
    // e.g. Start 08:00 (480m). Current 07:45 (465m). 465 >= 465. Allow.

    if (currentMinutes < startMinutes - EARLY_TOLERANCE_MINUTES) {
      alert(`Muy temprano. El ingreso se habilita 15 minutos antes de la apertura (${nearbyProject.dailyStartTime} hs).`);
      return;
    }

    // 2c. Validate End Time
    if (currentTime > nearbyProject.dailyEndTime) {
      alert(`Ingreso bloqueado: La obra cerró a las ${nearbyProject.dailyEndTime} hs.`);
      return;
    }

    const newLog: AttendanceLog = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      projectId: nearbyProject.id,
      checkInTime: new Date(),
      checkInLocation: currentLocation,
      regularHours: 0,
      overtimeHours: 0,
      totalPay: 0
    };

    onCheckIn(newLog);
  };

  const handleCheckOut = () => {
    if (!activeSession || !currentLocation) return;
    const checkOutTime = new Date();
    const metrics = calculateSessionMetrics(activeSession.checkInTime, checkOutTime, user);

    const completedLog: AttendanceLog = {
      ...activeSession,
      checkOutTime,
      checkOutLocation: currentLocation,
      regularHours: metrics.regularHours,
      overtimeHours: metrics.overtimeHours,
      totalPay: metrics.totalPay,
      appliedBaseRate: user.baseRatePerHour,
      appliedOvertimeRate: user.overtimeRatePerHour
    };

    onCheckOut(activeSession.id, completedLog);
    generateN8nPayload(completedLog, user);
  };

  // --- INFOGRAPHIC VISUALS ---
  const renderStatusCard = () => {
    if (!nearbyProject) {
      return (
        <div className="bg-slate-200 dark:bg-slate-700 p-8 rounded-3xl flex flex-col items-center justify-center gap-4 text-center w-full max-w-sm">
          <Loader2 className="w-16 h-16 text-slate-400 animate-spin" />
          <h3 className="text-xl font-bold text-slate-500 dark:text-slate-300">Buscando GPS...</h3>
        </div>
      )
    }

    if (activeSession) {
      return (
        <div className="bg-emerald-50 dark:bg-emerald-900/30 border-4 border-emerald-500 rounded-3xl p-8 w-full max-w-sm shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-4 h-4 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-widest text-sm">Turno En Curso</span>
          </div>
          <div className="text-center space-y-2">
            <div className="text-6xl font-mono font-black text-slate-900 dark:text-white tracking-tighter">
              {elapsedTime}
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Horas : Minutos : Segundos</p>
          </div>
        </div>
      )
    }

    // CHECK ASSIGNMENT FIRST
    if (!isAssigned) {
      return (
        <div className="bg-red-50 dark:bg-red-900/30 border-4 border-red-500 rounded-3xl p-8 w-full max-w-sm text-center space-y-4">
          <div className="bg-red-100 dark:bg-red-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <UserX className="w-10 h-10 text-red-600 dark:text-red-300" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-red-800 dark:text-red-200">ACCESO DENEGADO</h2>
            <p className="text-red-700 dark:text-red-400 font-medium">No estás asignado a la cuadrilla de esta obra.</p>
          </div>
        </div>
      )
    }

    if (!isProjectActive) {
      return (
        <div className="bg-amber-50 dark:bg-amber-900/30 border-4 border-amber-500 rounded-3xl p-8 w-full max-w-sm text-center space-y-4">
          <div className="bg-amber-100 dark:bg-amber-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <Lock className="w-10 h-10 text-amber-600 dark:text-amber-300" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-amber-800 dark:text-amber-200">OBRA CERRADA</h2>
            <p className="text-amber-700 dark:text-amber-400 font-medium">No se permite fichar ahora.</p>
          </div>
        </div>
      )
    }

    if (isInside) {
      return (
        <div className="bg-white dark:bg-slate-800 border-4 border-emerald-500 rounded-3xl p-8 w-full max-w-sm text-center space-y-6 shadow-2xl">
          <div className="bg-emerald-100 dark:bg-emerald-900/50 w-24 h-24 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-200 dark:border-emerald-700">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">ESTÁS EN ZONA</h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg mt-2 font-medium">Listo para entrar</p>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
            <div className="bg-emerald-500 h-full w-full"></div>
          </div>
        </div>
      )
    }

    // Outside
    const meters = Math.round(distanceToProject - nearbyProject.radiusMeters);
    return (
      <div className="bg-white dark:bg-slate-800 border-4 border-slate-200 dark:border-slate-600 rounded-3xl p-8 w-full max-w-sm text-center space-y-6 opacity-75 grayscale">
        <div className="bg-slate-100 dark:bg-slate-700 w-24 h-24 rounded-full flex items-center justify-center mx-auto">
          <XCircle className="w-12 h-12 text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-700 dark:text-slate-300">FUERA DE ZONA</h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg mt-2 font-bold">
            Acércate {meters} metros
          </p>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
          <div className="bg-slate-400 h-full w-[10%]"></div>
        </div>
      </div>
    )
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden relative bg-slate-50 dark:bg-night-950">

      {/* 1. PERSISTENT TOP HEADER */}
      <div className="bg-white dark:bg-slate-800 px-4 sm:px-6 py-4 sm:py-6 shadow-sm border-b border-slate-200 dark:border-slate-700 flex justify-between items-center z-30 shrink-0">
        <div className="flex-1 min-w-0 mr-2 sm:mr-4">
          <div className="text-[9px] sm:text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-0.5 sm:mb-1">Ubicación Actual</div>
          <div className="flex items-center gap-2 sm:gap-2.5 text-slate-900 dark:text-white font-black text-lg sm:text-xl leading-none">
            <div className={`p-1.5 sm:p-2 rounded-xl hidden xs:flex ${isInside && isAssigned ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 dark:bg-slate-700 text-slate-300'}`}>
              <MapPin size={18} />
            </div>
            <span className="truncate">{nearbyProject ? nearbyProject.name : "Localizando..."}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Main Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700/50 p-1 sm:p-1.5 rounded-[1.2rem] sm:rounded-[1.5rem]">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl transition-all duration-300 ${activeTab === 'home' ? 'bg-white dark:bg-slate-800 text-emerald-500 shadow-sm scale-105' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
            >
              <Home size={20} strokeWidth={2.5} />
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider hidden lg:block">Inicio</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl transition-all duration-300 ${activeTab === 'history' ? 'bg-white dark:bg-slate-800 text-emerald-500 shadow-sm scale-105' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
            >
              <History size={20} strokeWidth={2.5} />
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider hidden lg:block">Historial</span>
            </button>
          </div>

          <div className="w-px h-6 sm:h-8 bg-slate-200 dark:bg-slate-700/50 mx-0.5 sm:mx-1"></div>

          <button
            onClick={() => setShowToolbox(true)}
            className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 transition-colors shadow-sm"
          >
            <Wrench size={20} />
          </button>
          <button
            onClick={() => setShowCapataz(true)}
            className={`p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl transition-all ${showCapataz ? 'bg-amber-400 text-slate-900 shadow-lg scale-105' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-300'} hover:bg-amber-100 dark:hover:bg-amber-900/30 hover:text-amber-600`}
          >
            <HardHat size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative flex flex-col items-center">
        <div className="w-full max-w-4xl h-full flex flex-col">
          {activeTab === 'home' ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* 2. VISUAL CENTER */}
              <div className="flex-1 flex flex-col items-center justify-center p-6 relative bg-slate-50 dark:bg-night-900">
                {renderStatusCard()}
              </div>

              {/* 3. BIG ACTIONS */}
              <div className="bg-white dark:bg-slate-800 p-6 pb-10 sm:pb-8 rounded-t-[2.5rem] shadow-[0_-4px_30px_rgba(0,0,0,0.08)] z-20 border-t border-slate-100 dark:border-slate-700 flex flex-col items-center">
                <div className="w-full max-w-md">
                  {!activeSession ? (
                    <Button
                      variant="primary"
                      size="2xl"
                      onClick={handleCheckIn}
                      disabled={!isInside || !isProjectActive || !isAssigned}
                      className={`w-full py-8 !rounded-[2rem] ${!isInside || !isProjectActive || !isAssigned ? "opacity-40 grayscale cursor-not-allowed bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-400 shadow-none" : "shadow-2xl shadow-emerald-500/30"}`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <Play className="w-10 sm:w-12 h-10 sm:h-12 fill-current" />
                        <div className="text-center">
                          <span className="block text-3xl sm:text-4xl font-display font-black tracking-widest mb-1">ENTRAR</span>
                          <span className="block text-sm sm:text-lg opacity-90 font-medium normal-case">Iniciar mi jornada</span>
                        </div>
                      </div>
                    </Button>
                  ) : (
                    <Button
                      variant="danger"
                      size="2xl"
                      onClick={handleCheckOut}
                      className="w-full py-8 !rounded-[2rem] shadow-2xl shadow-rose-500/30"
                    >
                      <div className="flex flex-col items-center gap-3">
                        <Square className="w-10 sm:w-12 h-10 sm:h-12 fill-current" />
                        <div className="text-center">
                          <span className="block text-3xl sm:text-4xl font-display font-black tracking-widest mb-1">SALIR</span>
                          <span className="block text-sm sm:text-lg opacity-90 font-medium normal-case">Terminar por hoy</span>
                        </div>
                      </div>
                    </Button>
                  )}
                </div>

                {/* Dev Slider */}
                <div className="mt-8 flex justify-center opacity-0 hover:opacity-100">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={simulatedOffset}
                    onChange={(e) => setSimulatedOffset(parseInt(e.target.value))}
                    className="w-48 h-3 bg-slate-200 rounded-full appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ) : (
            <EmployeeHistory
              user={user}
              logs={logs}
              projects={projects}
            />
          )}
        </div>
      </div>

      {/* --- TOOLBOX OVERLAY --- */}
      {showToolbox && <DigitalToolbox onClose={() => setShowToolbox(false)} />}

      {/* --- CAPATAZ OVERLAY --- */}
      {showCapataz && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity animate-in fade-in" onClick={() => setShowCapataz(false)}></div>

          {/* Radio Unit Container */}
          <div className="relative w-full max-w-md h-[550px] bg-slate-800 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-700 animate-in zoom-in-95 duration-200 flex flex-col">

            {/* Top Speaker Grille & Brand */}
            <div className="h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6 shrink-0 relative z-10">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="w-1 h-8 bg-black/50 rounded-full"></div>)}
              </div>
              <div className="flex items-center gap-2">
                <HardHat className="text-yellow-500" />
                <span className="font-black text-slate-500 tracking-widest text-xs uppercase">CAPATAZ RADIO</span>
              </div>
            </div>

            {/* Screen Area */}
            <div className="flex-1 bg-black/40 relative">
              <AICapataz
                toolName="Radio General de Obra"
                context={getCapatazContext()}
              />
              <button
                onClick={() => setShowCapataz(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white bg-black/20 hover:bg-red-500/80 rounded-full p-2 transition-all"
              >
                <X size={24} />
              </button>
            </div>

            {/* Bottom Grip Area */}
            <div className="h-12 bg-slate-900 border-t border-slate-700 flex items-center justify-center shrink-0">
              <div className="w-16 h-1 rounded-full bg-slate-700"></div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};