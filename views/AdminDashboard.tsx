import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { User, Project, AttendanceLog, UserRole, BusinessConfig, RateChangeLog } from '../types';
import { generateAdminReport, generateExitReport, generatePayslip } from '../services/geminiService';
import {
    AlertTriangle, CheckCircle
} from 'lucide-react';
import { AdminSidebar } from './admin/components/AdminSidebar';
import { OverviewTab } from './admin/tabs/OverviewTab';
import { ProjectsTab } from './admin/tabs/ProjectsTab';
import { UsersTab } from './admin/tabs/UsersTab';
import { CompanySettingsTab } from './admin/tabs/CompanySettingsTab';
import { DocsTab } from './admin/tabs/DocsTab';
import { ProjectEditModal } from './admin/components/ProjectEditModal';
import { AdminDocument } from './admin/types';

interface AdminDashboardProps {
    logs: AttendanceLog[];
    users: User[];
    projects: Project[];
    businessConfig: BusinessConfig;
    onUpdateBusinessConfig: (config: BusinessConfig) => void;
    onAddUser: (user: User) => void;
    onRemoveUser: (userId: string) => void;
    onUpdateUser: (user: User) => void;
    onAddProject: (project: Project) => void;
    onUpdateProject: (project: Project) => void;
    onDeleteProject: (projectId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
    logs, users, projects, businessConfig, onUpdateBusinessConfig,
    onAddUser, onRemoveUser, onUpdateUser,
    onAddProject, onUpdateProject, onDeleteProject
}) => {
    const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'users' | 'docs' | 'settings'>('overview');
    const [aiReport, setAiReport] = useState<string>("");
    const [loadingAi, setLoadingAi] = useState(false);
    const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    // -- STATES --
    const [isAddingUser, setIsAddingUser] = useState(false);
    const [showAddEstimator, setShowAddEstimator] = useState(false);

    const [newUser, setNewUser] = useState({ firstName: '', lastName: '', jobTitle: 'Peón', baseRate: 0, overtimeRate: 0 });

    const [selectedUserProfile, setSelectedUserProfile] = useState<User | null>(null); // View Mode
    const [isEditingUser, setIsEditingUser] = useState(false); // Edit Mode
    const [editUserFormData, setEditUserFormData] = useState<User | null>(null);

    const [showEditEstimator, setShowEditEstimator] = useState(false);

    const [userToRemove, setUserToRemove] = useState<User | null>(null);
    const [generatedExitDoc, setGeneratedExitDoc] = useState<string | null>(null);

    const [isAddingProject, setIsAddingProject] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [newProject, setNewProject] = useState({ name: '', latitude: '' as any, longitude: '' as any, radiusMeters: 100, assignedWorkerIds: [] as string[] });

    // New State for Locator Device (passed to ProjectEditModal)
    const [showLocator, setShowLocator] = useState(false);

    // --- NEW DOCS STATE ---
    const [adminDocs, setAdminDocs] = useState<AdminDocument[]>([
        { id: 'doc-001', title: 'Normas de Seguridad Básica', category: 'GRAL', content: '1. Usar Casco.\n2. Botas de seguridad obligatorias.', date: new Date(), relatedUserId: 'all' },
        { id: 'doc-002', title: 'Contrato Marco 2024', category: 'CONTRATO', content: 'MODELO DE CONTRATO DE TRABAJO TEMPORAL...', date: new Date() }
    ]);
    const [currentDocsCategory, setCurrentDocsCategory] = useState<AdminDocument['category'] | null>(null); // Navigation state for folders

    // -- DOC VIEWER STATE --
    const [docViewer, setDocViewer] = useState<{ title: string; content: string } | null>(null);

    // --- LOGIC HANDLERS ---
    const handleGenerateReport = async (period: 'daily' | 'weekly' | 'monthly' = 'monthly') => {
        setLoadingAi(true);
        setAiReport(await generateAdminReport(logs, users, projects, period));
        setLoadingAi(false);
    };

    const saveToDocuments = (title: string, content: string, category: AdminDocument['category'], userId?: string) => {
        const newDoc: AdminDocument = {
            id: Math.random().toString(36).substr(2, 9),
            title,
            category,
            content,
            date: new Date(),
            relatedUserId: userId
        };
        setAdminDocs(prev => [newDoc, ...prev]);
    };

    const handleGeneratePayslipDoc = async (user: User) => {
        setLoadingAi(true);
        const userLogs = logs.filter(l => l.userId === user.id);
        const report = await generatePayslip(user, userLogs);

        // Save to docs
        saveToDocuments(`Recibo: ${user.lastName}`, report, 'RECIBO', user.id);

        // Notification & No Viewer
        setNotification({ message: "Recibo generado y archivado en Documentos.", type: 'success' });
        setTimeout(() => setNotification(null), 3000);

        setLoadingAi(false);
    };

    const handleGenerateExitDoc = async (user: User) => {
        setLoadingAi(true);
        const userLogs = logs.filter(l => l.userId === user.id);
        const report = await generateExitReport(user, userLogs);

        // Save to docs silently
        saveToDocuments(`Baja Laboral: ${user.lastName}`, report, 'BAJA', user.id);

        setNotification({ message: "Reporte de Baja archivado en Documentos.", type: 'success' });
        setTimeout(() => setNotification(null), 3000);

        // Mark as saved but don't force preview
        setGeneratedExitDoc("SAVED");
        setLoadingAi(false);
    };

    const handleSaveNewDoc = (title: string, category: AdminDocument['category'], content: string) => {
        saveToDocuments(title, content, category);
    };

    const handleDownloadTxt = (filename: string, content: string) => {
        const element = document.createElement("a");
        const file = new Blob([content], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${filename.replace(/\s+/g, '_')}.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const handleSubmitUser = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUser.firstName || !newUser.lastName) return;

        const initials = `${newUser.firstName.charAt(0)}${newUser.lastName.charAt(0)}`.toUpperCase();
        let generatedId = '';
        let isUnique = false;

        let attempts = 0;
        while (!isUnique && attempts < 50) {
            const randomNum = Math.floor(Math.random() * 900) + 100;
            generatedId = `${initials}-${randomNum}`;
            if (!users.some(u => u.id === generatedId)) {
                isUnique = true;
            }
            attempts++;
        }
        if (!isUnique) {
            generatedId = `${initials}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
        }

        const email = `${newUser.firstName.toLowerCase()}.${newUser.lastName.toLowerCase()}@obra.local`.replace(/\s/g, '');
        const u: User = {
            id: generatedId,
            email: email,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            role: UserRole.WORKER,
            jobTitle: newUser.jobTitle,
            baseRatePerHour: newUser.baseRate,
            overtimeRatePerHour: newUser.overtimeRate,
            baseDailyHours: businessConfig.defaultDailyHours,
            paymentFrequency: 'Quincenal',
            rateHistory: []
        };
        onAddUser(u);
        setIsAddingUser(false);
        setNewUser({ firstName: '', lastName: '', jobTitle: 'Peón', baseRate: 0, overtimeRate: 0 });
    };

    const handleStartEditUser = (user: User) => {
        setEditUserFormData({ ...user });
        setIsEditingUser(true);
    };

    const handleSaveEditUser = () => {
        if (editUserFormData && selectedUserProfile) {
            const updatedUser = { ...editUserFormData };
            const newHistory: RateChangeLog[] = updatedUser.rateHistory ? [...updatedUser.rateHistory] : [];
            const now = new Date();
            if (editUserFormData.baseRatePerHour !== selectedUserProfile.baseRatePerHour) {
                newHistory.push({
                    id: Math.random().toString(),
                    date: now, type: 'Base',
                    oldValue: selectedUserProfile.baseRatePerHour,
                    newValue: editUserFormData.baseRatePerHour
                });
            }
            if (editUserFormData.overtimeRatePerHour !== selectedUserProfile.overtimeRatePerHour) {
                newHistory.push({
                    id: Math.random().toString(),
                    date: now, type: 'Extra',
                    oldValue: selectedUserProfile.overtimeRatePerHour,
                    newValue: editUserFormData.overtimeRatePerHour
                });
            }
            updatedUser.rateHistory = newHistory;
            onUpdateUser(updatedUser);
            setSelectedUserProfile(updatedUser);
            setIsEditingUser(false);
        }
    };

    // ... (Project Handlers using updated logic) ...
    const handleSubmitProject = (e: React.FormEvent) => {
        e.preventDefault();
        onAddProject({
            id: Math.random().toString(36).substr(2, 9),
            name: newProject.name,
            latitude: Number(newProject.latitude),
            longitude: Number(newProject.longitude),
            radiusMeters: newProject.radiusMeters,
            status: 'ACTIVE',
            workDays: [1, 2, 3, 4, 5],
            dailyStartTime: "08:00",
            dailyEndTime: "17:00",
            breakTimeMinutes: 60,
            assignedWorkerIds: []
        });
        setIsAddingProject(false);
        setNewProject({ name: '', latitude: '', longitude: '', radiusMeters: 100, assignedWorkerIds: [] });
    };

    const handleSaveProjectSettings = () => {
        if (editingProject) {
            onUpdateProject(editingProject);
            setEditingProject(null);
        }
    };

    const handleDeleteProjectClick = () => {
        if (!editingProject) return;
        if (deleteConfirmId === editingProject.id) {
            onDeleteProject(editingProject.id);
            setEditingProject(null);
            setDeleteConfirmId(null);
        } else {
            setDeleteConfirmId(editingProject.id);
            setTimeout(() => setDeleteConfirmId(null), 3000);
        }
    };

    const toggleProjectWorkDay = (dayIndex: number) => {
        if (!editingProject) return;
        const current = editingProject.workDays;
        const newDays = current.includes(dayIndex)
            ? current.filter(d => d !== dayIndex)
            : [...current, dayIndex].sort();
        setEditingProject({ ...editingProject, workDays: newDays });
    };

    const toggleWorkerAssignment = (workerId: string) => {
        if (!editingProject) return;
        const current = editingProject.assignedWorkerIds || [];
        const newAssignments = current.includes(workerId)
            ? current.filter(id => id !== workerId)
            : [...current, workerId];
        setEditingProject({ ...editingProject, assignedWorkerIds: newAssignments });
    };

    const handleGetCurrentLocation = () => {
        navigator.geolocation.getCurrentPosition(
            (pos) => setNewProject({ ...newProject, latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
            () => alert("No se pudo obtener la ubicación.")
        );
    };

    const handleLocatorUpdate = (lat: number, lng: number, rad: number) => {
        if (editingProject) {
            setEditingProject({
                ...editingProject,
                latitude: lat,
                longitude: lng,
                radiusMeters: rad
            });
        } else if (isAddingProject) {
            setNewProject({
                ...newProject,
                latitude: lat,
                longitude: lng,
                radiusMeters: rad
            });
        }
    };

    const handleTabChange = () => {
        setSelectedUserProfile(null);
        setEditingProject(null);
        setCurrentDocsCategory(null);
    };

    return (
        <div className="h-full w-full overflow-hidden relative bg-[#e0e0e0]">

            {/* Toast Notification */}
            {notification && createPortal(
                <div className="fixed top-4 right-4 z-[12000] animate-in slide-in-from-top-4 duration-300">
                    <div className="bg-white border-2 border-slate-800 shadow-[4px_4px_0_rgba(0,0,0,1)] p-4 flex items-center gap-3 rounded-sm max-w-sm">
                        {notification.type === 'success' ? <CheckCircle className="text-green-600 w-6 h-6" /> : <AlertTriangle className="text-red-500 w-6 h-6" />}
                        <span className="font-hand font-bold text-lg text-slate-800">{notification.message}</span>
                    </div>
                </div>,
                document.body
            )}

            {/* SPIRAL NOTEBOOK CONTAINER */}
            <div className="relative w-full h-full flex flex-col md:flex-row">
                <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} onTabChange={handleTabChange} />
                <div className="flex-1 bg-white shadow-none flex flex-col md:flex-row relative overflow-hidden">

                    {/* BINDINGS */}
                    <div className="md:hidden w-full h-8 bg-[#e0e0e0] border-b border-slate-300 relative flex items-center justify-center overflow-hidden shrink-0 z-20">
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-t from-black/10 to-transparent"></div>
                        <div className="flex w-full justify-evenly">
                            {[...Array(12)].map((_, i) => (
                                <div key={i} className="flex flex-col items-center">
                                    <div className="w-8 h-3 bg-gradient-to-r from-[#888] via-[#ddd] to-[#888] rounded-full shadow-sm transform -rotate-2"></div>
                                    <div className="w-2 h-2 bg-[#3e2723] rounded-full mt-[-6px] shadow-inner"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="hidden md:flex w-12 h-full bg-[#e0e0e0] border-r border-slate-300 relative flex-col items-center pt-8 overflow-hidden shrink-0">
                        {[...Array(20)].map((_, i) => (
                            <div key={i} className="relative w-full h-12 flex items-center justify-center">
                                <div className="spiral-hole"></div>
                                <div className="spiral-wire"></div>
                            </div>
                        ))}
                        <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-l from-black/10 to-transparent"></div>
                    </div>

                    {/* PAPER CONTENT AREA */}
                    <div className="flex-1 lined-paper relative overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:pl-10">
                        <div className="hidden md:block absolute top-0 bottom-0 left-8 w-px bg-red-300 pointer-events-none z-0 opacity-60"></div>
                        <div className="hidden md:block absolute top-0 bottom-0 left-9 w-px bg-red-300 pointer-events-none z-0 opacity-60"></div>

                        <div className="relative z-10 min-h-full pb-20">
                            {/* Header Title based on active tab */}
                            <div className="mb-4 md:mb-8 pl-0 md:pl-4">
                                <h1 className="font-typewriter font-bold text-2xl md:text-3xl text-slate-800 uppercase tracking-widest break-words">
                                    {activeTab === 'overview' && 'Panel General'}
                                    {activeTab === 'projects' && 'Obras Activas'}
                                    {activeTab === 'users' && 'Planilla Personal'}
                                    {activeTab === 'docs' && 'Archivo Documental'}
                                    {activeTab === 'settings' && 'Gestión de Empresa'}
                                </h1>
                                <div className="text-xs font-hand text-slate-500 mt-1 ml-1">
                                    Cuaderno de Obra v2.1 // {new Date().toLocaleDateString()}
                                </div>
                            </div>

                            {activeTab === 'overview' && (
                                <OverviewTab
                                    logs={logs}
                                    users={users}
                                    projects={projects}
                                    handleGenerateReport={handleGenerateReport}
                                    loadingAi={loadingAi}
                                    aiReport={aiReport}
                                />
                            )}

                            {activeTab === 'projects' && (
                                <ProjectsTab
                                    projects={projects}
                                    isAddingProject={isAddingProject}
                                    setIsAddingProject={setIsAddingProject}
                                    newProject={newProject}
                                    setNewProject={setNewProject}
                                    handleSubmitProject={handleSubmitProject}
                                    handleGetCurrentLocation={handleGetCurrentLocation}
                                    setEditingProject={setEditingProject}
                                    showLocator={showLocator}
                                    setShowLocator={setShowLocator}
                                    handleLocatorUpdate={handleLocatorUpdate}
                                />
                            )}

                            {activeTab === 'users' && (
                                <UsersTab
                                    users={users}
                                    logs={logs}
                                    isAddingUser={isAddingUser}
                                    setIsAddingUser={setIsAddingUser}
                                    newUser={newUser}
                                    setNewUser={setNewUser}
                                    handleSubmitUser={handleSubmitUser}
                                    businessConfig={businessConfig}
                                    showAddEstimator={showAddEstimator}
                                    setShowAddEstimator={setShowAddEstimator}
                                    selectedUserProfile={selectedUserProfile}
                                    setSelectedUserProfile={setSelectedUserProfile}
                                    isEditingUser={isEditingUser}
                                    setIsEditingUser={setIsEditingUser}
                                    userToRemove={userToRemove}
                                    setUserToRemove={setUserToRemove}
                                    loadingAi={loadingAi}
                                    handleStartEditUser={handleStartEditUser}
                                    handleGeneratePayslipDoc={handleGeneratePayslipDoc}
                                    editUserFormData={editUserFormData}
                                    setEditUserFormData={setEditUserFormData}
                                    showEditEstimator={showEditEstimator}
                                    setShowEditEstimator={setShowEditEstimator}
                                    handleSaveEditUser={handleSaveEditUser}
                                    generatedExitDoc={generatedExitDoc}
                                    setGeneratedExitDoc={setGeneratedExitDoc}
                                    handleGenerateExitDoc={handleGenerateExitDoc}
                                    onRemoveUser={onRemoveUser}
                                    docViewer={docViewer}
                                />
                            )}

                            {activeTab === 'docs' && (
                                <DocsTab
                                    adminDocs={adminDocs}
                                    currentDocsCategory={currentDocsCategory}
                                    setCurrentDocsCategory={setCurrentDocsCategory}
                                    onSaveNewDoc={handleSaveNewDoc}
                                    docViewer={docViewer}
                                    setDocViewer={setDocViewer}
                                    handleDownloadTxt={handleDownloadTxt}
                                />
                            )}

                            {activeTab === 'settings' && (
                                <CompanySettingsTab
                                    businessConfig={businessConfig}
                                    onUpdateBusinessConfig={onUpdateBusinessConfig}
                                />
                            )}
                        </div >

                    </div>
                </div>
            </div>

            {/* EDIT PROJECT MODAL - Now Modulized */}
            <ProjectEditModal
                editingProject={editingProject}
                setEditingProject={setEditingProject}
                showLocator={showLocator}
                setShowLocator={setShowLocator}
                onClose={() => setEditingProject(null)}
                onSave={handleSaveProjectSettings}
                onDeleteClick={handleDeleteProjectClick}
                deleteConfirmId={deleteConfirmId}
                toggleProjectWorkDay={toggleProjectWorkDay}
                toggleWorkerAssignment={toggleWorkerAssignment}
                users={users}
                handleLocatorUpdate={handleLocatorUpdate}
            />

        </div>
    );
};