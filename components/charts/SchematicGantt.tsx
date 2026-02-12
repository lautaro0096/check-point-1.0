import React from 'react';
import { Project, AttendanceLog } from '../../types';
import { Map } from 'lucide-react';

export const SchematicGantt = ({ projects, logs }: { projects: Project[], logs: AttendanceLog[] }) => {
    const calculateProgress = (project: Project) => {
        if (project.status === 'COMPLETED') return 100;
        if (!project.estimatedTotalHours || project.estimatedTotalHours === 0) {
            return project.status === 'ACTIVE' ? 30 : 0; // Default mock progress if no estimation
        }

        const projectLogs = logs.filter(l => l.projectId === project.id);
        const totalWorked = projectLogs.reduce((sum, log) => sum + (log.regularHours || 0) + (log.overtimeHours || 0), 0);

        const progress = (totalWorked / project.estimatedTotalHours) * 100;
        return Math.min(Math.round(progress), 100);
    };

    return (
        <div className="p-4 bg-blue-50 border-2 border-blue-200 transform -rotate-1 shadow-sm relative w-full">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-blue-200/30 rotate-1"></div>
            <h4 className="font-hand text-lg mb-2 text-blue-800 flex items-center gap-2">
                <Map className="w-4 h-4" /> Progreso de Obras
            </h4>
            <div className="space-y-3">
                {projects.map(p => {
                    const progress = calculateProgress(p);
                    return (
                        <div key={p.id} className="relative">
                            <div className="flex justify-between text-xs font-typewriter mb-1">
                                <span className="truncate max-w-[150px]">{p.name}</span>
                                <span className="text-[10px] font-bold">
                                    {p.status === 'ACTIVE' ? <span className="text-green-600">{progress}% - EN PROGRESO</span> : <span className="text-slate-500">{p.status}</span>}
                                </span>
                            </div>
                            <div className="h-4 w-full border-2 border-slate-800 rounded-sm bg-white overflow-hidden relative">
                                <div
                                    className={`h-full border-r-2 border-slate-800 ${p.status === 'ACTIVE' ? 'bg-green-200' : 'bg-slate-200'}`}
                                    style={{ width: `${progress}%` }}
                                >
                                    <div className="w-full h-full bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAIklEQVQIW2NkQAKrVq36zwjjgzhhZWGMYAEYB8RmROaABADeOQ8CXl/xfgAAAABJRU5ErkJggg==')] opacity-20"></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
