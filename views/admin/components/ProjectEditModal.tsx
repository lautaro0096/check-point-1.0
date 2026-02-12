import React from 'react';
import { createPortal } from 'react-dom';
import { Project, ProjectStatus, User } from '../../../types';
import { Button } from '../../../components/Button';
import { GeoLocatorDevice } from '../../../components/ui/GeoLocatorDevice';
import {
    Map,
    MapPin,
    Navigation,
    Trash2,
    Save,
    X,
    Clock as ClockIcon
} from 'lucide-react';

interface ProjectEditModalProps {
    editingProject: Project | null;
    showLocator: boolean;
    setShowLocator: (show: boolean) => void;
    onClose: () => void;
    onSave: () => void;
    onDeleteClick: () => void;
    deleteConfirmId: string | null;
    setEditingProject: (project: Project | null) => void;
    toggleProjectWorkDay: (dayIndex: number) => void;
    toggleWorkerAssignment: (workerId: string) => void;
    users: User[];
    handleLocatorUpdate: (lat: number, lng: number, rad: number) => void;
}

const DAYS_OF_WEEK = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export const ProjectEditModal: React.FC<ProjectEditModalProps> = ({
    editingProject,
    showLocator,
    setShowLocator,
    onClose,
    onSave,
    onDeleteClick,
    deleteConfirmId,
    setEditingProject,
    toggleProjectWorkDay,
    toggleWorkerAssignment,
    users,
    handleLocatorUpdate
}) => {
    if (!editingProject) return null;

    const handleAttemptCloseProject = () => {
        onClose();
    };

    return createPortal(
        <div className="fixed inset-0 z-[9999]">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleAttemptCloseProject} />
            <div className="absolute inset-0 overflow-y-auto custom-scrollbar">
                <div className="min-h-full flex items-start justify-center p-4 pt-20 pb-24">

                    {/* FOLDER CONTAINER */}
                    <div
                        className={`
                            bg-[#b0bec5] p-1 max-w-lg w-full shadow-[20px_20px_40px_rgba(0,0,0,0.4)] relative border border-[#90a4ae] rounded-xl
                            animate-folder-open
                            ${showLocator ? 'translate-y-[120%] opacity-0 scale-75 blur-sm' : 'translate-y-0 opacity-100 scale-100'}
                        `}
                        onClick={e => e.stopPropagation()}
                    >

                        {/* Technical Label Tag */}
                        <div className="absolute -top-6 left-6 px-4 h-8 bg-[#263238] rounded-t-lg flex items-center z-0 shadow-lg border-t border-l border-r border-[#37474f]">
                            <span className="font-typewriter text-[9px] font-black text-white uppercase tracking-[0.3em]">
                                EXP. TÉCNICO: #{editingProject.id.substring(0, 6)}
                            </span>
                        </div>

                        {/* Clasp/String Closure Visuals */}
                        <div className="absolute top-1/2 -right-4 w-8 h-8 rounded-full bg-[#bcaaa4] border-2 border-[#8d6e63] shadow-md z-20 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#5d4037]"></div>
                        </div>
                        <div className="absolute top-1/2 -left-4 w-8 h-8 rounded-full bg-[#bcaaa4] border-2 border-[#8d6e63] shadow-md z-20 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#5d4037]"></div>
                        </div>

                        {/* CONTENT INSIDE FOLDER */}
                        <div className="bg-white p-6 shadow-inner rounded relative flex flex-col min-h-[500px]">
                            {/* Header */}
                            <div className="flex justify-between items-center mb-6 border-b-2 border-[#263238] pb-4">
                                <div className="flex gap-3 items-center">
                                    <div className="bg-[#263238] p-2 rounded shadow-md">
                                        <Map className="w-6 h-6 text-white" />
                                    </div>
                                    <h2 className="font-typewriter font-black text-xl uppercase tracking-tighter text-[#263238]">
                                        EDITAR OBRA
                                    </h2>
                                </div>
                                <button onClick={handleAttemptCloseProject} className="text-[#263238]/40 hover:text-[#263238] transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-6 relative z-10 flex-1 overflow-y-auto px-1 custom-scrollbar max-h-[65vh] pb-4">
                                {/* NAME FIELD */}
                                <div className="relative group">
                                    <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter mb-1">Nombre / Referencia</label>
                                    <input
                                        className="w-full bg-[#f5f7f8] border-b-2 border-[#cfd8dc] focus:border-[#263238] py-2 px-3 font-hand text-2xl text-[#263238] focus:outline-none transition-all placeholder-[#b0bec5]"
                                        value={editingProject.name}
                                        onChange={e => setEditingProject({ ...editingProject, name: e.target.value.toUpperCase() })}
                                    />
                                </div>

                                {/* STATUS AREA */}
                                <div className="p-3 bg-white border border-[#cfd8dc] rounded-lg">
                                    <label className="block text-[9px] font-black text-[#78909c] uppercase tracking-widest font-typewriter mb-3">Estado Operativo</label>
                                    <div className="flex flex-wrap gap-2">
                                        {(['ACTIVE', 'PAUSED', 'COMPLETED'] as ProjectStatus[]).map(status => (
                                            <button
                                                key={status}
                                                onClick={() => setEditingProject({ ...editingProject, status })}
                                                className={`
                                                    px-3 py-1.5 text-[9px] font-black border-2 rounded transition-all uppercase tracking-tighter
                                                    ${editingProject.status === status
                                                        ? (status === 'ACTIVE' ? 'border-[#1b5e20] text-[#1b5e20] bg-[#e8f5e9]' : status === 'PAUSED' ? 'border-[#ff9800] text-[#ff9800] bg-[#fff3e0]' : 'border-[#263238] text-[#263238] bg-[#eceff1]')
                                                        : 'border-[#cfd8dc] text-[#90a4ae] hover:border-[#b0bec5]'}
                                                `}
                                            >
                                                {status === 'ACTIVE' ? 'EN EJECUCIÓN' : status === 'PAUSED' ? 'PAUSADA' : 'FINALIZADA'}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* ESTIMATED HOURS FIELD */}
                                <div className="p-3 bg-[#e8eaf6] border border-[#c5cae9] rounded-lg">
                                    <label className="block text-[9px] font-black text-[#3949ab] uppercase tracking-widest font-typewriter mb-2 flex items-center gap-1">
                                        <ClockIcon size={10} /> Presupuesto de Horas (Objetivo)
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            className="w-full bg-white border border-[#cfd8dc] rounded px-3 py-1.5 font-mono text-lg text-[#263238] focus:outline-none focus:border-[#3949ab]"
                                            placeholder="ej. 1500"
                                            value={editingProject.estimatedTotalHours || ''}
                                            onChange={e => setEditingProject({ ...editingProject, estimatedTotalHours: parseInt(e.target.value) || 0 })}
                                        />
                                        <span className="font-hand font-bold text-slate-500 whitespace-nowrap">hs totales</span>
                                    </div>
                                    <p className="text-[8px] font-typewriter text-[#7986cb] mt-1 italic uppercase">
                                        Se usa para calcular el progreso porcentual real
                                    </p>
                                </div>

                                {/* LOCATION SECTION */}
                                <div className="bg-[#eceff1] p-4 border border-[#cfd8dc] rounded-lg">
                                    <div className="flex items-center gap-2 border-b border-[#cfd8dc] mb-4 pb-1">
                                        <Navigation className="w-3 h-3 text-[#546e7a]" />
                                        <span className="font-typewriter text-[9px] font-black text-[#546e7a] uppercase tracking-widest">Geolocalización</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 mb-6">
                                        <div>
                                            <label className="block text-[8px] font-black text-[#78909c] uppercase font-typewriter mb-1">Latitud</label>
                                            <div className="bg-white border border-[#cfd8dc] p-2 font-mono text-sm text-[#263238] font-bold rounded">
                                                {Number(editingProject.latitude || 0).toFixed(6)}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-[8px] font-black text-[#78909c] uppercase font-typewriter mb-1">Longitud</label>
                                            <div className="bg-white border border-[#cfd8dc] p-2 font-mono text-sm text-[#263238] font-bold rounded">
                                                {Number(editingProject.longitude || 0).toFixed(6)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <div className="flex items-center justify-between mb-2 px-1">
                                            <label className="block text-[9px] font-black text-[#546e7a] uppercase font-typewriter tracking-wider">Perímetro Operativo</label>
                                            <span className="font-mono text-xs text-[#283593] font-black bg-white px-2 py-0.5 rounded-full border border-[#cfd8dc]">{editingProject.radiusMeters}m</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="30"
                                            step="1"
                                            value={editingProject.radiusMeters}
                                            onChange={e => setEditingProject({ ...editingProject, radiusMeters: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-[#cfd8dc] rounded-lg appearance-none cursor-pointer accent-[#283593]"
                                        />
                                    </div>

                                    <button
                                        onClick={() => setShowLocator(true)}
                                        className="w-full px-4 py-2 bg-[#283593] text-white font-typewriter text-[10px] font-black rounded uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#1a237e] shadow shadow-[#1a237e]/30 active:scale-95 transition-all"
                                    >
                                        RE-CALIBRAR GPS
                                    </button>
                                </div>

                                {/* SCHEDULE & TEAM TABS */}
                                <div className="grid grid-cols-1 gap-6">
                                    <div className="bg-white p-4 border border-[#cfd8dc] rounded-lg">
                                        <label className="block text-[9px] font-black text-[#78909c] uppercase tracking-widest font-typewriter mb-3">Jornada Laboral</label>
                                        <div className="flex flex-wrap gap-1 mb-4">
                                            {DAYS_OF_WEEK.map((day, idx) => (
                                                <button
                                                    key={day}
                                                    onClick={() => toggleProjectWorkDay(idx)}
                                                    className={`
                                                        w-7 h-7 rounded flex items-center justify-center text-[10px] font-bold border transition-colors
                                                        ${editingProject.workDays.includes(idx)
                                                            ? 'bg-[#263238] text-white border-[#263238]'
                                                            : 'bg-white text-[#b0bec5] border-[#cfd8dc] hover:border-[#b0bec5]'}
                                                    `}
                                                >
                                                    {day.charAt(0)}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <label className="text-[8px] font-black text-[#78909c] uppercase block mb-1">Entrada</label>
                                                <input
                                                    type="time"
                                                    value={editingProject.dailyStartTime}
                                                    onChange={e => setEditingProject({ ...editingProject, dailyStartTime: e.target.value })}
                                                    className="w-full font-mono text-sm bg-[#eceff1] border border-[#cfd8dc] rounded px-2 py-1 text-[#263238]"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-[8px] font-black text-[#78909c] uppercase block mb-1">Salida</label>
                                                <input
                                                    type="time"
                                                    value={editingProject.dailyEndTime}
                                                    onChange={e => setEditingProject({ ...editingProject, dailyEndTime: e.target.value })}
                                                    className="w-full font-mono text-sm bg-[#eceff1] border border-[#cfd8dc] rounded px-2 py-1 text-[#263238]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-4 border border-[#cfd8dc] rounded-lg">
                                        <div className="flex justify-between items-center mb-3">
                                            <label className="block text-[9px] font-black text-[#78909c] uppercase tracking-widest font-typewriter">Personal Asignado</label>
                                            <span className="bg-[#263238] text-white px-2 py-0.5 rounded-full text-[9px] font-bold">{(editingProject.assignedWorkerIds || []).length}</span>
                                        </div>
                                        <div className="space-y-1 max-h-[150px] overflow-y-auto custom-scrollbar border border-[#eceff1] p-1 rounded">
                                            {users.filter(u => u.role === 'WORKER').map(worker => {
                                                const isAssigned = (editingProject.assignedWorkerIds || []).includes(worker.id);
                                                return (
                                                    <div
                                                        key={worker.id}
                                                        onClick={() => toggleWorkerAssignment(worker.id)}
                                                        className={`
                                                            p-2 rounded cursor-pointer flex items-center justify-between gap-3 transition-all
                                                            ${isAssigned ? 'bg-[#e8f5e9] border border-[#a5d6a7]' : 'bg-white border border-[#eceff1] opacity-60 hover:opacity-100'}
                                                        `}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-2 h-2 rounded-full ${isAssigned ? 'bg-[#2e7d32]' : 'bg-[#cfd8dc]'}`}></div>
                                                            <span className={`font-hand text-sm font-bold ${isAssigned ? 'text-[#1b5e20]' : 'text-stone-500'}`}>{worker.firstName} {worker.lastName}</span>
                                                        </div>
                                                        <span className="font-mono text-[8px] text-[#90a4ae]">{worker.jobTitle}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions Footer */}
                            <div className="pt-4 border-t border-[#cfd8dc] flex justify-between items-center mt-auto">
                                <button
                                    onClick={onDeleteClick}
                                    className={`
                                        flex items-center gap-2 px-3 py-2 rounded font-black text-[9px] uppercase tracking-widest transition-all
                                        ${deleteConfirmId === editingProject.id
                                            ? 'bg-red-600 text-white animate-pulse'
                                            : 'text-red-400 hover:text-red-600 hover:bg-red-50'}
                                    `}
                                >
                                    <Trash2 className="w-3 h-3" />
                                    {deleteConfirmId === editingProject.id ? '¿CONFIRMAR?' : 'ELIMINAR'}
                                </button>

                                <div className="flex gap-2">
                                    <button
                                        onClick={handleAttemptCloseProject}
                                        className="px-4 py-2 font-typewriter text-[10px] font-black uppercase tracking-widest text-[#546e7a] hover:text-[#263238]"
                                    >
                                        DESCARTAR
                                    </button>
                                    <button
                                        onClick={onSave}
                                        className="px-6 py-2 bg-[#1b5e20] text-white font-typewriter text-[10px] font-black uppercase tracking-widest rounded shadow-lg hover:bg-[#144316] transition-all flex items-center gap-2"
                                    >
                                        <Save size={14} /> ACTUALIZAR
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {/* Locator Device Layer */}
            {showLocator && (
                <div className="fixed inset-0 z-[11000] flex items-center justify-center pointer-events-auto">
                    <GeoLocatorDevice
                        latitude={editingProject.latitude}
                        longitude={editingProject.longitude}
                        radius={editingProject.radiusMeters}
                        onUpdate={handleLocatorUpdate}
                        onClose={() => setShowLocator(false)}
                    />
                </div>
            )}
        </div>,
        document.body
    );
};
