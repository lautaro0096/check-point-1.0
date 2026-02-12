import React from 'react';
import { BookOpen, Building2, HardHat, Folder, Settings } from 'lucide-react';

interface AdminSidebarProps {
    activeTab: 'overview' | 'projects' | 'users' | 'docs' | 'settings';
    setActiveTab: (tab: 'overview' | 'projects' | 'users' | 'docs' | 'settings') => void;
    onTabChange: () => void; // Combines the reset setters
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeTab, setActiveTab, onTabChange }) => {
    const tabs = [
        { id: 'overview', icon: <BookOpen className="w-5 h-5" />, color: 'bg-[#ef5350]', activeColor: 'bg-[#d32f2f]', label: 'General' },
        { id: 'projects', icon: <Building2 className="w-5 h-5" />, color: 'bg-[#42a5f5]', activeColor: 'bg-[#1976d2]', label: 'Obras' },
        { id: 'users', icon: <HardHat className="w-5 h-5" />, color: 'bg-[#fdd835]', activeColor: 'bg-[#fbc02d]', label: 'Personal' },
        { id: 'docs', icon: <Folder className="w-5 h-5" />, color: 'bg-[#66bb6a]', activeColor: 'bg-[#388e3c]', label: 'Documentos' },
        { id: 'settings', icon: <Settings className="w-5 h-5" />, color: 'bg-[#ab47bc]', activeColor: 'bg-[#8e24aa]', label: 'Empresa' }
    ];

    const handleTabClick = (tabId: string) => {
        setActiveTab(tabId as any);
        onTabChange();
    };

    return (
        <>
            {/* Mobile Tabs */}
            <div className="md:hidden flex w-full overflow-x-auto bg-slate-200 border-b border-slate-300 pt-2 px-2 gap-1 z-30 sticky top-0">
                {tabs.map(t => {
                    const isActive = activeTab === t.id;
                    return (
                        <button
                            key={t.id}
                            onClick={() => handleTabClick(t.id)}
                            className={`
                                flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-t-lg transition-all
                                ${isActive ? `${t.activeColor} text-white shadow-none mt-1` : `${t.color} text-slate-800 opacity-80 hover:opacity-100 mt-2`}
                            `}
                        >
                            {t.icon}
                            <span className="text-[10px] font-bold uppercase mt-1">{t.label}</span>
                        </button>
                    )
                })}
            </div>

            {/* Desktop Sidebar tabs */}
            <div className="hidden md:flex flex-col pt-16 gap-6 relative z-20 w-16 bg-[#e0e0e0] border-r border-slate-300">
                {tabs.map((t, idx) => {
                    const isActive = activeTab === t.id;
                    return (
                        <div key={t.id} className={idx === 0 ? "mt-4" : "mt-2"}>
                            <button
                                onClick={() => handleTabClick(t.id)}
                                className={`
                                relative w-14 h-12 flex items-center justify-center transition-all duration-200 z-10
                                ${isActive ? 'translate-x-3 shadow-none' : 'hover:translate-x-1 shadow-tab'}
                                ${isActive ? t.activeColor : t.color}
                                rounded-l-lg
                                `}
                                style={{ clipPath: 'polygon(10% 0, 100% 0, 100% 100%, 10% 100%, 0% 90%, 0% 10%)' }}
                            >
                                <div className={`transform ${isActive ? 'scale-110 text-slate-900' : 'scale-100 text-slate-800'}`}>
                                    {t.icon}
                                </div>
                            </button>
                        </div>
                    )
                })}
            </div>
        </>
    );
};
