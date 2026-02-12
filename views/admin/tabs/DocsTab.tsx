import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AdminDocument, DOC_CATEGORIES } from '../types';
import { Button } from '../../../components/Button';
import { ArrowUpLeft, FilePlus, Folder, FolderOpen, Search, PenTool, X, Save, FileText, Download, Volume2, Square } from 'lucide-react';
import { speechService } from '../../../services/speechService';

interface DocsTabProps {
    adminDocs: AdminDocument[];
    currentDocsCategory: AdminDocument['category'] | null;
    setCurrentDocsCategory: (category: AdminDocument['category'] | null) => void;
    // Handlers for creating docs
    onSaveNewDoc: (title: string, category: AdminDocument['category'], content: string) => void;
    // For document viewing we keep state local or passed if dashboard needs to know
    // But since it's a "Tab", it can handle its own modals if they are only relevant here.
    // However, if other tabs trigger doc viewing (like generated payslip), we might need it lifted.
    // Based on AdminDashboard, docViewer is lifted. So let's accept it as props.
    docViewer: { title: string; content: string } | null;
    setDocViewer: (val: { title: string; content: string } | null) => void;
    handleDownloadTxt: (title: string, content: string) => void;
}

export const DocsTab: React.FC<DocsTabProps> = ({
    adminDocs,
    currentDocsCategory,
    setCurrentDocsCategory,
    onSaveNewDoc,
    docViewer,
    setDocViewer,
    handleDownloadTxt
}) => {
    const [isCreatingDoc, setIsCreatingDoc] = useState(false);
    const [newDocForm, setNewDocForm] = useState({ title: '', category: 'GRAL' as AdminDocument['category'], content: '' });
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [docsFilter, setDocsFilter] = useState<'ALL' | 'RECIBO' | 'BAJA' | 'CONTRATO' | 'GRAL'>('ALL');

    // Stop speech on unmount or when modal closes
    React.useEffect(() => {
        if (!docViewer) {
            speechService.stop();
            setIsSpeaking(false);
        }
    }, [docViewer]);

    // Reset filters when category changes
    React.useEffect(() => {
        setDocsFilter('ALL');
        setSearchTerm('');
    }, [currentDocsCategory]);

    React.useEffect(() => {
        return () => {
            speechService.stop();
        };
    }, []);

    const handleInternalSave = () => {
        if (!newDocForm.title || !newDocForm.content) return;
        onSaveNewDoc(newDocForm.title, newDocForm.category, newDocForm.content);
        setIsCreatingDoc(false);
        setNewDocForm({ title: '', category: 'GRAL', content: '' });
    };

    const handleToggleSpeech = () => {
        if (isSpeaking) {
            speechService.stop();
            setIsSpeaking(false);
        } else if (docViewer) {
            setIsSpeaking(true);
            speechService.speak(docViewer.content, () => setIsSpeaking(false));
        }
    };

    return (
        <div className="space-y-6 md:pl-4 animate-in fade-in">
            {/* Header Actions */}
            <div className="flex justify-between items-center mb-6 border-b border-slate-300 pb-4">
                <div>
                    <h3 className="font-hand font-bold text-xl text-[#5d4037]">Archivo Central</h3>
                    <p className="font-typewriter text-xs text-slate-500">Documentos generados y plantillas.</p>
                </div>
                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
                    <div className="relative w-full max-w-xs ml-0">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-slate-500" />
                        </div>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-500 font-hand text-sm shadow-sm"
                            placeholder="Buscar carpeta..."
                        />
                    </div>
                    <Button variant="primary" onClick={() => setIsCreatingDoc(true)} className="shadow-md">
                        <FilePlus className="w-4 h-4 mr-2" /> Nuevo Documento
                    </Button>
                </div>
            </div>

            {/* ROOT VIEW: FOLDERS (OFFICE CARDBOARD STYLE) */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-8 transition-all duration-700 ${docViewer ? 'scale-95 blur-md opacity-20 pointer-events-none' : 'scale-100 blur-0 opacity-100'}`}>
                {Object.entries(DOC_CATEGORIES)
                    .filter(([key, config]) => {
                        if (config.isSubfolder) return false;
                        const matchesSearch = config.label.toLowerCase().includes(searchTerm.toLowerCase());
                        return matchesSearch;
                    })
                    .map(([key, config]) => {
                        const count = adminDocs.filter(d => d.category === key || (key === 'RECIBO' && d.category === 'BAJA')).length;
                        const Icon = config.icon;
                        return (
                            <div
                                key={key}
                                onClick={() => setCurrentDocsCategory(key as AdminDocument['category'])}
                                className="relative cursor-pointer group transition-all duration-300 hover:-translate-y-2"
                            >
                                <div className={`absolute top-[-10px] left-0 w-32 h-10 ${config.tabColor} rounded-t-lg shadow-sm border-t border-x border-white/20 z-0`}></div>
                                <div className={`
                                     ${config.cardboardColor} w-full h-48 rounded-r-lg rounded-bl-lg shadow-[2px_4px_8px_rgba(0,0,0,0.3)] relative z-10 
                                     flex flex-col justify-between overflow-hidden border-t border-white/20 border-b border-black/20
                                     bg-[url('https://www.transparenttextures.com/patterns/cardboard.png')] 
                                     group-hover:shadow-[4px_8px_16px_rgba(0,0,0,0.4)] transition-shadow
                                 `}>
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/5 pointer-events-none"></div>
                                    <div className="p-4 relative">
                                        <div className="bg-white/90 p-2 shadow-sm border border-slate-200 transform -rotate-1 relative max-w-[80%] mx-auto mt-2">
                                            <div className={`absolute top-0 left-0 w-full h-1 ${config.labelColor}`}></div>
                                            <span className={`block font-typewriter font-bold text-center text-xs uppercase tracking-widest ${config.textColor}`}>
                                                {config.label}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-4 flex justify-between items-end relative">
                                        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-zinc-300 to-zinc-500 shadow-inner border border-zinc-600 flex items-center justify-center">
                                            <div className="w-2 h-[1px] bg-zinc-700 transform rotate-45"></div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <Icon className="w-12 h-12 text-black/10 absolute bottom-4 right-4 transform rotate-12" />
                                            <span className="font-mono text-xs font-bold text-black/40 relative z-10">{count} EXPEDIENTES</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
            </div>

            {/* FOLDER VIEW MODAL: LEGAJO STYLE */}
            {currentDocsCategory && createPortal(
                <div className={`fixed inset-0 z-[8000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ${docViewer ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                    <div className="absolute inset-0" onClick={() => !docViewer && setCurrentDocsCategory(null)} />
                    <div className={`relative w-full max-w-5xl h-[85vh] flex flex-col pointer-events-auto mt-8 transition-transform duration-500 ${docViewer ? 'scale-[0.9] blur-sm translate-y-20' : 'scale-100 translate-y-0'}`}>
                        <div className="absolute -top-7 left-4 w-72 h-10 bg-[#e3d0b1] rounded-t-xl border-t border-l border-r border-[#cbb389] flex items-center px-6 z-0 shadow-sm">
                            <span className="font-typewriter text-xs font-bold text-[#8d6e63] uppercase tracking-widest truncate">
                                {DOC_CATEGORIES[currentDocsCategory].label}
                            </span>
                        </div>
                        <div className="bg-[#e3d0b1] p-1.5 rounded-r-xl rounded-bl-xl shadow-[30px_30px_60px_rgba(0,0,0,0.5)] flex-1 flex flex-col relative overflow-hidden border border-[#cbb389] transform sm:-rotate-1">
                            <div className="bg-[#fcf8f0] flex-1 rounded shadow-[inset_0_0_20px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden relative">
                                <div className="absolute inset-0 lined-paper opacity-30 pointer-events-none"></div>
                                <div className="p-6 border-b border-[#d7c9b1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-[#e3d0b1] p-3 rounded shadow-sm border border-[#cbb389]">
                                            <FolderOpen className="w-8 h-8 text-[#5d4037]" />
                                        </div>
                                        <div>
                                            <h2 className="font-typewriter font-black text-2xl uppercase tracking-widest text-[#2d1b19] leading-none mb-1">
                                                {DOC_CATEGORIES[currentDocsCategory].label}
                                            </h2>
                                            <p className="font-hand text-lg text-[#8d6e63]">Expedientes del Archivo Central</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
                                        <div className="relative w-full sm:w-64">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Search className="h-4 w-4 text-[#8d6e63]" />
                                            </div>
                                            <input
                                                autoFocus
                                                type="text"
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="block w-full pl-9 pr-3 py-1.5 bg-white/50 border-2 border-[#d7c9b1] rounded text-[#5d4037] placeholder-[#bcaaa4] focus:outline-none focus:border-[#8d6e63] font-hand text-lg"
                                                placeholder="Buscar..."
                                            />
                                        </div>
                                        <button onClick={() => setCurrentDocsCategory(null)} className="p-2 hover:bg-black/5 rounded-full transition-colors">
                                            <X className="w-6 h-6 text-[#5d4037]" />
                                        </button>
                                    </div>
                                </div>
                                <div className="px-6 py-4 bg-white/40 flex flex-col sm:flex-row justify-between items-center gap-4 relative z-10">
                                    {currentDocsCategory === 'RECIBO' ? (
                                        <div className="flex gap-1 bg-[#e3d0b1]/30 p-1 rounded border border-[#d7c9b1]">
                                            {(['ALL', 'RECIBO', 'BAJA'] as const).map(f => (
                                                <button
                                                    key={f}
                                                    onClick={() => setDocsFilter(f)}
                                                    className={`
                                                        px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition-all
                                                        ${docsFilter === f
                                                            ? 'bg-white text-[#5d4037] shadow-md border border-[#d7c9b1]'
                                                            : 'text-[#8d6e63] hover:bg-white/50'}
                                                    `}
                                                >
                                                    {f === 'ALL' ? 'Todos' : f === 'RECIBO' ? 'Nóminas' : 'Bajas'}
                                                </button>
                                            ))}
                                        </div>
                                    ) : <div />}
                                    <div className="font-typewriter text-[10px] text-[#bcaaa4] font-bold uppercase tracking-widest">
                                        Checkpoint Archives v1.0
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto p-6 relative z-10 custom-scrollbar">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                                        {adminDocs
                                            .filter(d => {
                                                const inFolder = d.category === currentDocsCategory || (currentDocsCategory === 'RECIBO' && d.category === 'BAJA');
                                                if (!inFolder) return false;
                                                if (docsFilter !== 'ALL' && d.category !== docsFilter) return false;
                                                const matchesSearch = d.title.toLowerCase().includes(searchTerm.toLowerCase()) || d.content.toLowerCase().includes(searchTerm.toLowerCase());
                                                return matchesSearch;
                                            })
                                            .map((doc, idx) => (
                                                <div
                                                    key={doc.id}
                                                    onClick={() => setDocViewer({ title: doc.title, content: doc.content })}
                                                    className={`
                                                        relative cursor-pointer group transition-all duration-300 hover:-translate-y-1
                                                        p-5 bg-[#fff9c4] shadow-[3px_4px_8px_rgba(0,0,0,0.1)] border border-[#eaddcf]
                                                        ${idx % 2 === 0 ? '-rotate-1' : 'rotate-1'}
                                                    `}
                                                    style={{ backgroundImage: 'linear-gradient(to bottom right, #fff9c4, #f7f3a8)' }}
                                                >
                                                    <div className="absolute inset-0 pointer-events-none z-0 mix-blend-multiply opacity-15 bg-[radial-gradient(circle_at_95%_95%,rgba(93,64,55,0.2)_0%,transparent_20%)]"></div>
                                                    <div className="relative z-10 flex flex-col h-full justify-between">
                                                        <div>
                                                            <div className="flex justify-between items-start mb-2">
                                                                <span className="font-typewriter text-[9px] font-bold text-[#8d6e63] tracking-widest uppercase">ID: {doc.id.substring(0, 8)}</span>
                                                                <span className={`px-1.5 py-0.5 text-[8px] font-typewriter font-bold uppercase rounded ${doc.category === 'BAJA' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{doc.category}</span>
                                                            </div>
                                                            <h4 className="font-hand font-bold text-xl text-[#5d4037] leading-tight mb-2 group-hover:text-black transition-colors">{doc.title}</h4>
                                                            <p className="font-hand text-xs text-[#8d6e63]/70 line-clamp-3 italic">{doc.content.substring(0, 80)}...</p>
                                                        </div>
                                                        <div className="flex justify-between items-end mt-6 pt-2 border-t border-[#eaddcf]/60">
                                                            <span className="font-mono text-[9px] text-[#bcaaa4]">{doc.date.toLocaleDateString()}</span>
                                                            <Search className="w-4 h-4 text-[#d7c9b1] group-hover:text-[#8d6e63]" />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                    {adminDocs.filter(d => (d.category === currentDocsCategory || (currentDocsCategory === 'RECIBO' && d.category === 'BAJA'))).length === 0 && (
                                        <div className="text-center py-20 opacity-30 flex flex-col items-center">
                                            <Folder className="w-20 h-20 mb-4" />
                                            <p className="font-hand text-2xl">Esta carpeta está archivada y vacía.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* NEW DOCUMENT MODAL */}
            {isCreatingDoc && createPortal(
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="absolute inset-0" onClick={() => setIsCreatingDoc(false)} />

                    <div className="relative w-full max-w-2xl flex flex-col pointer-events-auto animate-folder-open">
                        {/* Technical Label Tag */}
                        <div className="absolute -top-6 left-6 px-4 h-8 bg-[#263238] rounded-t-lg flex items-center z-0 shadow-lg border-t border-l border-r border-[#37474f]">
                            <span className="font-typewriter text-[9px] font-black text-white uppercase tracking-[0.3em]">
                                SISTEMA ARCHIVO-v1.0
                            </span>
                        </div>

                        {/* Folder Body */}
                        <div className="bg-[#cfd8dc] p-1 rounded-xl shadow-[20px_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden border border-[#b0bec5]">
                            <div className="bg-white p-6 shadow-inner rounded relative flex flex-col min-h-[500px]">
                                {/* Header Area */}
                                <div className="flex justify-between items-center mb-6 border-b-2 border-[#263238] pb-4">
                                    <div className="flex gap-3 items-center">
                                        <div className="bg-[#263238] p-2 rounded shadow-md">
                                            <PenTool className="w-6 h-6 text-white" />
                                        </div>
                                        <h2 className="font-typewriter font-black text-xl uppercase tracking-tighter text-[#263238]">
                                            GENERAR EXPEDIENTE
                                        </h2>
                                    </div>
                                    <button onClick={() => setIsCreatingDoc(false)} className="text-[#263238]/40 hover:text-[#263238] transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* Form Content */}
                                <div className="space-y-6 flex-1 flex flex-col overflow-y-auto px-1 custom-scrollbar max-h-[60vh]">
                                    <div className="absolute inset-0 lined-paper opacity-20 pointer-events-none"></div>
                                    <div className="relative z-10 space-y-6 flex-1 flex flex-col">
                                        <div className="flex flex-col sm:flex-row gap-6">
                                            <div className="flex-1 space-y-1">
                                                <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter">Título del Documento</label>
                                                <input
                                                    autoFocus
                                                    type="text"
                                                    className="w-full bg-[#f5f7f8] border-b-2 border-[#cfd8dc] focus:border-[#263238] py-2 px-3 font-hand text-2xl text-[#263238] focus:outline-none transition-all placeholder-[#b0bec5]"
                                                    placeholder="EJ: CONTRATO DE OBRA..."
                                                    value={newDocForm.title}
                                                    onChange={(e) => setNewDocForm({ ...newDocForm, title: e.target.value.toUpperCase() })}
                                                />
                                            </div>
                                            <div className="sm:w-48 space-y-1">
                                                <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter">Categoría</label>
                                                <select
                                                    className="w-full bg-[#f5f7f8] border border-[#cfd8dc] rounded px-3 py-2 font-hand text-xl text-[#263238] outline-none"
                                                    value={newDocForm.category}
                                                    onChange={(e) => setNewDocForm({ ...newDocForm, category: e.target.value as any })}
                                                >
                                                    <option value="GRAL">GENERAL</option>
                                                    <option value="CONTRATO">CONTRATO</option>
                                                    <option value="RECIBO">RECIBO (Personal)</option>
                                                    <option value="BAJA">BAJA (Despidos)</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="flex-1 flex flex-col space-y-1 min-h-[300px]">
                                            <label className="block text-[10px] font-black text-[#546e7a] uppercase tracking-widest font-typewriter">Contenido del Expediente</label>
                                            <textarea
                                                className="flex-1 w-full bg-[#fcfbf7] font-typewriter text-sm leading-relaxed text-[#263238] resize-none focus:outline-none p-6 border border-[#cfd8dc] shadow-inner custom-scrollbar"
                                                placeholder="Escriba aquí..."
                                                value={newDocForm.content}
                                                onChange={(e) => setNewDocForm({ ...newDocForm, content: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    {/* Actions Area */}
                                    <div className="pt-6 border-t border-[#cfd8dc] flex justify-end gap-4 mt-auto">
                                        <button
                                            onClick={() => setIsCreatingDoc(false)}
                                            type="button"
                                            className="px-6 py-2 font-typewriter text-[10px] font-black uppercase tracking-widest text-[#546e7a] hover:text-[#263238] transition-colors"
                                        >
                                            CANCELAR
                                        </button>
                                        <button
                                            onClick={handleInternalSave}
                                            disabled={!newDocForm.title || !newDocForm.content}
                                            className="px-8 py-2 bg-[#263238] text-white font-typewriter text-[10px] font-black uppercase tracking-widest rounded shadow-lg hover:bg-[#1a237e] transition-all disabled:opacity-50 disabled:grayscale flex items-center gap-2"
                                        >
                                            <Save size={14} /> ARCHIVAR DOCUMENTO
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* DOCUMENT VIEWER MODAL */}
            {docViewer && createPortal(
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="absolute inset-0" onClick={() => setDocViewer(null)} />

                    <div className="relative w-full max-w-2xl flex flex-col pointer-events-auto animate-folder-open">
                        {/* Technical Label Tag */}
                        <div className="absolute -top-6 left-6 px-4 h-8 bg-[#37474f] rounded-t-lg flex items-center z-0 shadow-lg border-t border-l border-r border-[#455a64]">
                            <span className="font-typewriter text-[9px] font-black text-white uppercase tracking-[0.3em]">
                                EXPEDIENTE OFICIAL: FINAL
                            </span>
                        </div>

                        {/* Portfolio Body */}
                        <div className="bg-[#b0bec5] p-1 rounded-xl shadow-[20px_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden border border-[#90a4ae]">
                            <div className="bg-white p-6 shadow-inner rounded relative flex flex-col min-h-[500px]">
                                {/* Header Area */}
                                <div className="flex justify-between items-center mb-6 border-b-2 border-red-900 pb-4">
                                    <div className="flex gap-3 items-center">
                                        <div className="bg-red-900 p-2 rounded shadow-md">
                                            <FileText className="w-6 h-6 text-white" />
                                        </div>
                                        <h2 className="font-typewriter font-black text-xl uppercase tracking-tighter text-red-900">
                                            {docViewer.title}
                                        </h2>
                                    </div>
                                    <button onClick={() => setDocViewer(null)} className="text-red-900/40 hover:text-red-900 transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* Doc Content */}
                                <div className="flex-1 overflow-y-auto p-8 font-typewriter text-sm leading-relaxed whitespace-pre-wrap text-[#263238] bg-[linear-gradient(transparent_29px,#e5e7eb_30px)] bg-[length:100%_30px] border-l-4 border-red-100 shadow-inner custom-scrollbar max-h-[60vh]">
                                    {docViewer.content}
                                </div>

                                {/* Actions Area */}
                                <div className="pt-6 border-t border-[#cfd8dc] flex flex-wrap justify-end gap-3 mt-auto">
                                    <button
                                        onClick={() => setDocViewer(null)}
                                        className="px-4 py-2 font-typewriter text-[10px] font-black uppercase tracking-widest text-[#546e7a] hover:text-[#37474f] transition-colors"
                                    >
                                        CERRAR
                                    </button>
                                    <button
                                        onClick={handleToggleSpeech}
                                        className={`px-6 py-2 font-typewriter text-[10px] font-black uppercase tracking-widest rounded border transition-all flex items-center gap-2 ${isSpeaking ? 'bg-red-50 border-red-500 text-red-600 animate-pulse' : 'bg-white border-[#cfd8dc] text-[#546e7a] hover:border-[#37474f]'}`}
                                    >
                                        {isSpeaking ? (
                                            <><Square className="w-4 h-4 mr-2" fill="currentColor" /> DETENER VOZ</>
                                        ) : (
                                            <><Volume2 className="w-4 h-4 mr-2" /> REPRODUCIR</>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => handleDownloadTxt(docViewer.title, docViewer.content)}
                                        className="px-6 py-2 bg-[#263238] text-white font-typewriter text-[10px] font-black uppercase tracking-widest rounded shadow-lg hover:bg-black transition-all flex items-center gap-2"
                                    >
                                        <Download size={14} /> DESCARGAR .TXT
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};
