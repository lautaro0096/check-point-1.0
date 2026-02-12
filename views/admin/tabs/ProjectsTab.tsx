import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Locate, Map, MapPin, Clock, Edit3, Search, X, Construction, Save, MapPinned, Navigation } from 'lucide-react';
import { Button } from '../../../components/Button';
import { Project, ProjectStatus } from '../../../types';
import { GeoLocatorDevice } from '../../../components/ui/GeoLocatorDevice';

interface ProjectsTabProps {
    projects: Project[];
    isAddingProject: boolean;
    setIsAddingProject: (value: boolean) => void;
    newProject: { name: string; latitude: any; longitude: any; radiusMeters: number; assignedWorkerIds: string[] };
    setNewProject: (project: any) => void;
    handleSubmitProject: (e: React.FormEvent) => void;
    handleGetCurrentLocation: () => void;
    setEditingProject: (project: Project | null) => void;
    showLocator: boolean;
    setShowLocator: (show: boolean) => void;
    handleLocatorUpdate: (lat: number, lng: number, rad: number) => void;
}

export const ProjectsTab: React.FC<ProjectsTabProps> = ({
    projects,
    isAddingProject,
    setIsAddingProject,
    newProject,
    setNewProject,
    handleSubmitProject,
    setEditingProject,
    showLocator,
    setShowLocator,
    handleLocatorUpdate
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-stone-200">
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                        type="text"
                        placeholder="Buscar obra..."
                        className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stone-500/20"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <button
                    onClick={() => setIsAddingProject(true)}
                    className="w-full sm:w-auto px-4 py-2 bg-stone-900 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-stone-800 transition-colors shadow-lg shadow-stone-200"
                >
                    <Plus className="w-4 h-4" /> NUEVA OBRA
                </button>
            </div>

            {/* NEW PROJECT MODAL: FICHA TÉCNICA STYLE */}
            {isAddingProject && createPortal(
                <div className="fixed inset-0 z-[8000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="absolute inset-0" onClick={() => setIsAddingProject(false)} />

                    <div className="relative w-full max-w-lg flex flex-col pointer-events-auto animate-folder-open">
                        {/* Technical Label Tag */}
                        <div className="absolute -top-6 left-6 px-4 h-8 bg-[#263238] rounded-t-lg flex items-center z-0 shadow-lg border-t border-l border-r border-[#37474f]">
                            <span className="font-typewriter text-[9px] font-black text-white uppercase tracking-[0.3em]">
                                PROTOCOLO OBRA-v2.0
                            </span>
                        </div>

                        {/* Main Body: Technical Sheet Style */}
                        <div className="bg-[#cfd8dc] p-1 rounded-xl shadow-[20px_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden border border-[#b0bec5]">
                            <div className="bg-white p-6 shadow-inner rounded relative flex flex-col min-h-[450px]">
                                {/* Header Area */}
                                <div className="flex justify-between items-center mb-6 border-b-2 border-[#263238] pb-4">
                                    <div className="flex gap-3 items-center">
                                        <div className="bg-[#263238] p-2 rounded shadow-md">
                                            <Construction className="w-6 h-6 text-white" />
                                        </div>
                                        <h2 className="font-typewriter font-black text-xl uppercase tracking-tighter text-[#263238]">
                                            FICHA TÉCNICA
                                        </h2>
                                    </div>
                                    <button onClick={() => setIsAddingProject(false)} className="text-[#263238]/40 hover:text-[#263238] transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* Form Content */}
                                <form onSubmit={handleSubmitProject} className="space-y-6 relative z-10 flex-1 flex flex-col overflow-y-auto px-1 custom-scrollbar max-h-[60vh]">
                                    <div className="space-y-6 flex-1">
                                        {/* Field: Name */}
                                        <div className="relative group">
                                            <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter mb-1">Referencia / Nombre de Obra</label>
                                            <input
                                                autoFocus
                                                autoComplete="off"
                                                className="w-full bg-[#f5f7f8] border-b-2 border-[#cfd8dc] focus:border-[#263238] py-2 px-3 font-hand text-2xl text-[#263238] focus:outline-none transition-all placeholder-[#b0bec5]"
                                                value={newProject.name}
                                                onChange={e => setNewProject({ ...newProject, name: e.target.value.toUpperCase() })}
                                                placeholder="..."
                                            />
                                        </div>

                                        {/* Field: Location Section */}
                                        <div className="bg-[#eceff1] p-4 border border-[#cfd8dc] rounded-lg relative">
                                            <div className="flex items-center gap-2 border-b border-[#cfd8dc] mb-4 pb-1">
                                                <Navigation className="w-3 h-3 text-[#546e7a]" />
                                                <span className="font-typewriter text-[9px] font-black text-[#546e7a] uppercase tracking-widest">Geolocalización Requerida</span>
                                            </div>

                                            <div className="flex flex-col sm:flex-row gap-4">
                                                <div className="flex-1 grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-[8px] font-black text-[#78909c] uppercase font-typewriter mb-1">Latitud</label>
                                                        <div className="bg-white border border-[#cfd8dc] p-2 font-mono text-sm text-[#263238] font-bold rounded shadow-sm">
                                                            {newProject.latitude !== '' ? Number(newProject.latitude).toFixed(6) : '0.000000'}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-[8px] font-black text-[#78909c] uppercase font-typewriter mb-1">Longitud</label>
                                                        <div className="bg-white border border-[#cfd8dc] p-2 font-mono text-sm text-[#263238] font-bold rounded shadow-sm">
                                                            {newProject.longitude !== '' ? Number(newProject.longitude).toFixed(6) : '0.000000'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="shrink-0 flex items-end">
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowLocator(true)}
                                                        className="w-full sm:w-auto px-4 py-2 bg-[#283593] text-white font-typewriter text-[10px] font-black rounded uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#1a237e] shadow shadow-[#1a237e]/30 active:scale-95 transition-all"
                                                    >
                                                        CALIBRAR
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mt-6 pt-4 border-t border-[#cfd8dc]">
                                                <div className="flex items-center justify-between mb-2 px-1">
                                                    <label className="block text-[9px] font-black text-[#546e7a] uppercase font-typewriter tracking-wider">Perímetro Operativo</label>
                                                    <span className="font-mono text-xs text-[#283593] font-black bg-white px-2 py-0.5 rounded-full border border-[#cfd8dc]">{newProject.radiusMeters}m</span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="5"
                                                    max="30"
                                                    step="1"
                                                    className="w-full h-2 bg-[#cfd8dc] rounded-lg appearance-none cursor-pointer accent-[#283593]"
                                                    value={newProject.radiusMeters}
                                                    onChange={e => setNewProject({ ...newProject, radiusMeters: parseInt(e.target.value) })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Footer Actions */}
                                    <div className="pt-4 border-t border-[#cfd8dc] flex justify-between items-center mt-auto">
                                        <div className="flex items-center gap-2 opacity-30 grayscale overflow-hidden">
                                            <MapPinned className="w-4 h-4 text-[#263238]" />
                                            <span className="font-typewriter text-[8px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">DOCUMENTACIÓN OFICIAL</span>
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => setIsAddingProject(false)}
                                                type="button"
                                                className="px-4 py-2 font-typewriter text-[10px] font-black uppercase tracking-widest text-[#546e7a] hover:text-[#263238] transition-colors"
                                            >
                                                DESCARTAR
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-6 py-2 bg-[#1b5e20] text-white font-typewriter text-[10px] font-black uppercase tracking-widest rounded shadow-lg hover:bg-[#144316] transition-all disabled:opacity-50 disabled:grayscale flex items-center gap-2"
                                                disabled={!newProject.name || newProject.latitude === ''}
                                            >
                                                <Save size={14} /> ARCHIVAR OBRA
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Locator Device Layer for New Project */}
            {isAddingProject && showLocator && (
                <div className="fixed inset-0 z-[11000] flex items-center justify-center pointer-events-auto">
                    <GeoLocatorDevice
                        latitude={newProject.latitude || 0}
                        longitude={newProject.longitude || 0}
                        radius={newProject.radiusMeters}
                        onUpdate={handleLocatorUpdate}
                        onClose={() => setShowLocator(false)}
                    />
                </div>
            )}

            <div className="md:pl-4">
                <div className="grid grid-cols-1 gap-6 relative z-10 max-w-4xl mx-auto">
                    {filteredProjects.map((p, index) => (
                        <div
                            key={p.id}
                            onClick={() => setEditingProject(p)}
                            className={`
                                group relative cursor-pointer 
                                flex flex-col sm:flex-row items-start sm:items-center gap-4 
                                p-5 sm:p-6 mb-4
                                transition-all duration-300 
                                hover:shadow-xl hover:-translate-y-1 
                                bg-[#fcfbf7]
                                shadow-md border border-stone-200
                                ${index % 2 === 0 ? 'rotate-1' : '-rotate-1'}
                            `}
                            style={{
                                backgroundImage: 'linear-gradient(to bottom right, #fcfbf7, #f4f0ec)',
                            }}
                        >
                            <div className="absolute inset-0 pointer-events-none z-0 mix-blend-multiply opacity-30 bg-[radial-gradient(circle_at_80%_20%,rgba(120,113,108,0.15)_0%,transparent_30%),radial-gradient(circle_at_10%_80%,rgba(120,113,108,0.1)_0%,transparent_30%)]"></div>
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-stone-200/40 shadow-sm transform -rotate-2 backdrop-blur-[1px] border-l border-r border-white/40"></div>

                            <div className="relative z-10 flex flex-col sm:flex-row gap-4 w-full">
                                <div className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 bg-stone-100 p-2 shadow-inner border border-stone-300 flex flex-col items-center justify-center relative overflow-hidden rounded-sm`}>
                                    <Map className="w-8 h-8 text-stone-500 opacity-60" />
                                    <div className="absolute bottom-1 right-1 text-[8px] font-mono text-stone-400">PLAN_V1</div>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-baseline gap-2 mb-2">
                                        <span className="font-typewriter text-[10px] font-bold text-stone-500 tracking-widest uppercase bg-stone-200/50 px-1 rounded">
                                            REF: {p.id.substring(0, 6)}
                                        </span>
                                        <span className={`px-2 py-0.5 text-[9px] font-typewriter font-bold uppercase tracking-widest border rounded-sm ${p.status === 'ACTIVE' ? 'border-green-800/30 text-green-800 bg-green-50/50' :
                                            p.status === 'PAUSED' ? 'border-amber-800/30 text-amber-800 bg-amber-50/50' :
                                                'border-stone-600 text-stone-600 bg-stone-100 line-through'
                                            }`}>
                                            {p.status === 'ACTIVE' ? 'EN EJECUCIÓN' :
                                                p.status === 'PAUSED' ? 'PAUSADO' : 'COMPLETADO'}
                                        </span>
                                    </div>
                                    <h3 className="font-hand font-bold text-2xl sm:text-3xl text-stone-800 truncate leading-none mb-2 group-hover:text-black transition-colors">
                                        {p.name}
                                    </h3>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs font-typewriter text-stone-500">
                                        <span className="flex items-center gap-1"><MapPin size={12} className="text-stone-400" /> {(p.latitude || 0).toFixed(4)}, {(p.longitude || 0).toFixed(4)}</span>
                                        <span className="hidden sm:block w-px h-3 bg-stone-300"></span>
                                        <span className="flex items-center gap-1"><Clock size={12} className="text-stone-400" /> {p.dailyStartTime} - {p.dailyEndTime}</span>
                                    </div>
                                </div>

                                <div className="flex flex-row sm:flex-col items-center sm:items-end gap-4 sm:gap-1 w-full sm:w-auto mt-2 sm:mt-0 justify-between sm:justify-end border-t sm:border-none border-stone-200/60 pt-3 sm:pt-0">
                                    <div className="text-left sm:text-right">
                                        <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider font-typewriter">Personal</span>
                                        <span className="font-mono font-bold text-lg text-stone-700 bg-stone-100 px-2 rounded">
                                            {(p.assignedWorkerIds || []).length}
                                        </span>
                                    </div>
                                    <div className="text-stone-300 group-hover:text-stone-600 transition-colors">
                                        <Edit3 className="w-5 h-5" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="text-center mt-8 opacity-50">
                    <span className="font-hand text-sm text-stone-400">--- Fin del Archivo de Obras ---</span>
                </div>
            </div>
        </div>
    );
};
