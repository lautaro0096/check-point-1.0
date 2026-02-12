import React, { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { Button } from '../../../components/Button';
import { User, BusinessConfig, AttendanceLog } from '../../../types';
import { UserForm } from '../components/UserForm';
import { UserList } from '../components/UserList';
import { UserDetailModal } from '../components/UserDetailModal';
import { UserEditModal } from '../components/UserEditModal';
import { UserDeleteConfirmation } from '../components/UserDeleteConfirmation';

interface UsersTabProps {
    users: User[];
    logs: AttendanceLog[];
    isAddingUser: boolean;
    setIsAddingUser: (value: boolean) => void;
    newUser: { firstName: string; lastName: string; jobTitle: string; baseRate: number; overtimeRate: number };
    setNewUser: (user: any) => void;
    handleSubmitUser: (e: React.FormEvent) => void;
    businessConfig: BusinessConfig;
    showAddEstimator: boolean;
    setShowAddEstimator: (value: boolean) => void;
    selectedUserProfile: User | null;
    setSelectedUserProfile: (user: User | null) => void;
    isEditingUser: boolean;
    setIsEditingUser: (value: boolean) => void;
    userToRemove: User | null;
    setUserToRemove: (user: User | null) => void;
    loadingAi: boolean;
    handleStartEditUser: (user: User) => void;
    handleGeneratePayslipDoc: (user: User) => void;
    // Edit Modal Props
    editUserFormData: User | null;
    setEditUserFormData: (user: User | null) => void;
    showEditEstimator: boolean;
    setShowEditEstimator: (value: boolean) => void;
    handleSaveEditUser: () => void;
    // Delete Modal Props
    generatedExitDoc: string | null;
    setGeneratedExitDoc: (doc: string | null) => void;
    handleGenerateExitDoc: (user: User) => void;
    onRemoveUser: (userId: string) => void;
    docViewer: any;
}

export const UsersTab: React.FC<UsersTabProps> = ({
    users, logs, isAddingUser, setIsAddingUser, newUser, setNewUser, handleSubmitUser,
    businessConfig, showAddEstimator, setShowAddEstimator,
    selectedUserProfile, setSelectedUserProfile, isEditingUser, setIsEditingUser,
    userToRemove, setUserToRemove, loadingAi, handleStartEditUser, handleGeneratePayslipDoc,
    editUserFormData, setEditUserFormData, showEditEstimator, setShowEditEstimator, handleSaveEditUser,
    generatedExitDoc, setGeneratedExitDoc, handleGenerateExitDoc, onRemoveUser, docViewer
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredUsers = users.filter(user => {
        const fullSearch = `${user.firstName} ${user.lastName} ${user.id}`.toLowerCase();
        return fullSearch.includes(searchTerm.toLowerCase());
    });

    return (
        <div className="space-y-6 md:pl-4">
            <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center mb-6 gap-4 border-b border-slate-300 pb-4">
                <div className="relative w-full max-w-sm ml-0">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-500" />
                    </div>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 bg-white border-2 border-slate-300 rounded-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-500 font-hand text-xl shadow-sm"
                        placeholder="Buscar por nombre o legajo..."
                    />
                </div>
                <Button onClick={() => { setIsAddingUser(true); setSelectedUserProfile(null); }} variant="primary" className="shadow-[4px_4px_0px_rgba(0,0,0,0.15)]">
                    <UserPlus className="w-5 h-5 mr-1" /> Nuevo Empleado
                </Button>
            </div>

            {isAddingUser && (
                <UserForm
                    newUser={newUser}
                    setNewUser={setNewUser}
                    handleSubmitUser={handleSubmitUser}
                    businessConfig={businessConfig}
                    showAddEstimator={showAddEstimator}
                    setShowAddEstimator={setShowAddEstimator}
                    onCancel={() => setIsAddingUser(false)}
                />
            )}

            <UserList users={filteredUsers} setSelectedUserProfile={setSelectedUserProfile} />

            {selectedUserProfile && (
                <UserDetailModal
                    selectedUserProfile={selectedUserProfile}
                    onClose={() => { setSelectedUserProfile(null); setIsEditingUser(false); setUserToRemove(null); }}
                    logs={logs}
                    isEditingUser={isEditingUser}
                    userToRemove={userToRemove}
                    setUserToRemove={setUserToRemove}
                    loadingAi={loadingAi}
                    handleStartEditUser={handleStartEditUser}
                    handleGeneratePayslipDoc={handleGeneratePayslipDoc}
                />
            )}

            {isEditingUser && (
                <UserEditModal
                    setIsEditingUser={setIsEditingUser}
                    editUserFormData={editUserFormData}
                    setEditUserFormData={setEditUserFormData}
                    businessConfig={businessConfig}
                    onSave={handleSaveEditUser}
                    onClose={() => setIsEditingUser(false)}
                    onRemoveUser={onRemoveUser}
                />
            )}

            <UserDeleteConfirmation
                userToRemove={userToRemove}
                setUserToRemove={setUserToRemove}
                generatedExitDoc={generatedExitDoc}
                setGeneratedExitDoc={setGeneratedExitDoc}
                handleGenerateExitDoc={handleGenerateExitDoc}
                onRemoveUser={onRemoveUser}
                setSelectedUserProfile={setSelectedUserProfile}
                loadingAi={loadingAi}
                docViewer={docViewer}
            />
        </div>
    );
};
