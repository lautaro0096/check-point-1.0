import React from 'react';
import { createPortal } from 'react-dom';
import { Check, FileText } from 'lucide-react';
import { Button } from '../../../components/Button';
import { User } from '../../../types';

interface UserDeleteConfirmationProps {
    userToRemove: User | null;
    setUserToRemove: (user: User | null) => void;
    generatedExitDoc: string | null;
    setGeneratedExitDoc: (doc: string | null) => void;
    handleGenerateExitDoc: (user: User) => void;
    onRemoveUser: (userId: string) => void;
    setSelectedUserProfile: (user: User | null) => void;
    loadingAi: boolean;
    docViewer: any; // Using any for now to simplify, or pass boolean if only existence check matters
}

export const UserDeleteConfirmation: React.FC<UserDeleteConfirmationProps> = ({
    userToRemove, setUserToRemove, generatedExitDoc, setGeneratedExitDoc,
    handleGenerateExitDoc, onRemoveUser, setSelectedUserProfile, loadingAi, docViewer
}) => {
    if (!userToRemove) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9900] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={() => setUserToRemove(null)} />

            <div
                className={`
                    bg-white p-6 transform rotate-2 max-w-sm w-full border-4 border-red-800 shadow-2xl relative animate-in zoom-in-95 duration-200 transition-all
                    ${docViewer && generatedExitDoc ? 'translate-y-[150%] opacity-0 scale-75 blur-sm' : 'translate-y-0 opacity-100 scale-100'}
                `}
            >
                <div className="absolute top-2 right-2 border-4 border-red-500 rounded-full p-2 transform -rotate-12 opacity-30 pointer-events-none"><span className="text-red-500 font-black text-xs uppercase">CONFIDENCIAL</span></div>
                <h3 className="font-typewriter font-bold text-xl text-red-900 mb-4 border-b-2 border-red-100 pb-2">¿CONFIRMAR BAJA?</h3>
                <p className="font-hand text-lg mb-6 text-slate-700">Se archivará permanentemente a <strong>{userToRemove.lastName}</strong>.</p>
                <div className="flex flex-col gap-3">
                    {generatedExitDoc === "SAVED" ? (
                        <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 p-2 rounded text-center mb-2">
                            <span className="font-bold text-sm flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Documento en Archivo</span>
                        </div>
                    ) : (
                        <Button variant="secondary" onClick={() => handleGenerateExitDoc(userToRemove)} isLoading={loadingAi} className="w-full"><FileText className="w-4 h-4 mr-2" /> Generar Documento Salida</Button>
                    )}

                    <div className="flex gap-2 mt-2"><Button variant="ghost" onClick={() => { setUserToRemove(null); setGeneratedExitDoc(null); }} className="flex-1">Cancelar</Button><Button variant="danger" onClick={() => { onRemoveUser(userToRemove.id); setUserToRemove(null); setSelectedUserProfile(null); setGeneratedExitDoc(null); }} className="flex-1">CONFIRMAR</Button></div>
                </div>
            </div>
        </div>,
        document.body
    );
};
