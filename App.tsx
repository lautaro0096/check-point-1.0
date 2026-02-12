import React, { useState, useEffect } from 'react';
import { User, UserRole, Project, AttendanceLog, BusinessConfig } from './types';
import { EmployeeDashboard } from './views/EmployeeDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { Button } from './components/Button';
import { HardHat, Briefcase, LogOut, User as UserIcon } from 'lucide-react';
import { usePersistence } from './hooks/usePersistence';
import { PaymentWall } from './views/admin/components/PaymentWall';
import { dataService } from './services/dataService';

// --- MOCK DATA ---
const MOCK_PROJECTS: Project[] = [];

const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    email: 'admin@construct.com',
    firstName: 'Gerente',
    lastName: 'Obra',
    role: UserRole.ADMIN,
    jobTitle: 'Arquitecto / Jefe',
    baseRatePerHour: 0,
    overtimeRatePerHour: 0,
    baseDailyHours: 8,
    paymentFrequency: 'Mensual',
    rateHistory: [],
    isPaidSubscriber: false,
    company_id: 'default-company-id'
  },
  {
    id: 'new-admin',
    email: 'nuevo@empresa.com',
    firstName: 'Nuevo',
    lastName: 'Admin',
    role: UserRole.ADMIN,
    jobTitle: 'Cuentapropista',
    baseRatePerHour: 0,
    overtimeRatePerHour: 0,
    baseDailyHours: 8,
    paymentFrequency: 'Mensual',
    rateHistory: [],
    isPaidSubscriber: false,
    company_id: 'new-company-id'
  }
];

// Generamos algunos logs históricos para que el dashboard no se vea vacío
const INITIAL_LOGS: AttendanceLog[] = [];

// --- APP COMPONENT ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = usePersistence<User[]>('construct_track_users', INITIAL_USERS);
  const [logs, setLogs] = usePersistence<AttendanceLog[]>('construct_track_logs', INITIAL_LOGS);
  const [projects, setProjects] = usePersistence<Project[]>('construct_track_projects', MOCK_PROJECTS);

  // Business Settings State
  const [businessConfig, setBusinessConfig] = usePersistence<BusinessConfig>('construct_track_config', {
    companyName: 'ConstructTrack S.A.',
    defaultDailyHours: 8,
    defaultBreakTimeMinutes: 60,
    workingPolicies: {
      workOnRainyDays: false,
      workOnHolidays: false,
      nightShiftExtraPercentage: 20,
      holidayExtraPercentage: 100
    }
  });

  // Login State
  const [loginId, setLoginId] = useState('');
  const [loginError, setLoginError] = useState('');

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);

  // --- FORCED DATA RESET (One-time cleanup of mock data in localStorage) ---
  useEffect(() => {
    // Incrementamos la versión del reset para forzar la restauración si el usuario borró el admin
    const isReset = window.localStorage.getItem('construct_track_reset_v3');
    if (!isReset) {
      console.log('🧹 Restaurando acceso administrativo y limpiando datos...');
      setAllUsers(INITIAL_USERS);
      setProjects([]);
      setLogs([]);
      window.localStorage.setItem('construct_track_reset_v3', 'true');
    }
  }, []);

  // --- SUPABASE SYNC ---
  useEffect(() => {
    const syncData = async () => {
      // For now, we only sync if we have a company_id (which we'll add to user profile)
      // If no real Auth yet, we look for a flag or simply try if user is ADMIN
      if (user && user.role === UserRole.ADMIN) {
        try {
          // This is where real multi-tenant ID will come from profiles in Phase 2
          const companyId = (user as any).company_id || 'default-company-id';

          // Try to fetch from Supabase (fails gracefully if no keys)
          const [dbProjects, dbLogs, dbEmployees] = await Promise.all([
            dataService.getProjects(companyId).catch(() => null),
            dataService.getLogs(companyId).catch(() => null),
            dataService.getEmployees(companyId).catch(() => null)
          ]);

          if (dbProjects) setProjects(dbProjects);
          if (dbLogs) setLogs(dbLogs);
          // If we have employees in DB, we could merge them into allUsers
          // For now we keep it simple until Auth is fully real
        } catch (e) {
          console.error('Supabase sync failed:', e);
        }
      }
    };
    syncData();
  }, [user]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // Login Handler (ID Based)
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = allUsers.find(u => u.id.toLowerCase() === loginId.trim().toLowerCase());

    if (foundUser) {
      setUser(foundUser);
      setLoginError('');
      setLoginId('');
    } else {
      setLoginError('ID de legajo no encontrado.');
    }
  };

  const handleLogout = () => {
    setUser(null);
  };

  // Data Handlers
  const handleAddUser = (newUser: User) => setAllUsers(prev => [...prev, newUser]);
  const handleUpdateUser = (updatedUser: User) => {
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (user && user.id === updatedUser.id) setUser(updatedUser);
  };
  const handleRemoveUser = (userId: string) => setAllUsers(prev => prev.filter(u => u.id !== userId));

  const handleAddProject = async (newProject: Project) => {
    setProjects(prev => [...prev, newProject]);
    if (user && (user as any).company_id) {
      await dataService.createProject(newProject, (user as any).company_id).catch(console.error);
    }
  };

  const handleUpdateProject = async (updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
    if (user && (user as any).company_id) {
      await dataService.updateProject(updatedProject.id, updatedProject).catch(console.error);
    }
  };

  const handleDeleteProject = (projectId: string) => setProjects(prev => prev.filter(p => p.id !== projectId));

  const handleCheckIn = async (newLog: AttendanceLog) => {
    setLogs(prev => [...prev, newLog]);
    if (user && (user as any).company_id) {
      await dataService.createLog(newLog, (user as any).company_id).catch(console.error);
    }
  };

  const handleCheckOut = (logId: string, updatedLog: AttendanceLog) => {
    setLogs(prev => prev.map(log => log.id === logId ? updatedLog : log));
    // Check out could also sync to DB here in the future
  };

  // Simulate Google Login
  const handleGoogleLogin = () => {
    // Simulated Google Auth Flow
    const googleUser: User = {
      id: 'google-user-' + Math.random().toString(36).substr(2, 5),
      email: 'admin.pro@gmail.com',
      firstName: 'Admin',
      lastName: 'Google',
      role: UserRole.ADMIN,
      jobTitle: 'Usuario Premium',
      baseRatePerHour: 0,
      overtimeRatePerHour: 0,
      baseDailyHours: 8,
      paymentFrequency: 'Mensual',
      isPaidSubscriber: false, // Initially unpaid
      company_id: 'default-company-id'
    };

    // Check if we already have this email locally (optional, for simulation)
    const existing = allUsers.find(u => u.email === googleUser.email);
    if (existing) {
      setUser(existing);
    } else {
      setAllUsers(prev => [...prev, googleUser]);
      setUser(googleUser);
    }
  };

  const handlePaymentSuccess = () => {
    if (user) {
      const updatedUser = { ...user, isPaidSubscriber: true };
      handleUpdateUser(updatedUser);
    }
  };

  // --- LOGIN SCREEN (CLIPBOARD STYLE) ---
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 wood-texture relative">

        {/* Desk Objects decoration */}
        <div className="absolute top-10 left-10 w-48 h-64 bg-white shadow-2xl rotate-[-5deg] p-4 hidden md:block">
          <div className="w-full h-full border-2 border-slate-200 border-dashed flex items-center justify-center text-slate-300 font-hand text-2xl">Planos</div>
        </div>

        {/* Main Clipboard Login */}
        <div className="relative w-full max-w-md bg-[#8d6e63] rounded-lg shadow-2xl p-1 z-10">
          {/* Metal Clip */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-32 h-12 bg-gradient-to-b from-slate-300 to-slate-400 rounded-t-lg shadow-md z-20 flex justify-center items-end pb-2">
            <div className="w-20 h-4 bg-slate-800 rounded-full opacity-20"></div>
          </div>

          {/* Paper */}
          <div className="bg-[#fffdf0] w-full h-full min-h-[550px] p-8 pt-12 shadow-inner relative lined-paper flex flex-col">

            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="font-typewriter font-bold text-3xl text-slate-800 tracking-widest uppercase mb-2 border-b-4 border-slate-800 inline-block pb-1">
                ConstructTrack
              </h1>
              <p className="font-hand text-slate-500 text-xl mt-2 rotate-[-2deg]">Sistema de Control de Obra</p>
            </div>

            {/* Login Form */}
            <div className="space-y-6 flex-1">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="relative">
                  <label className="block font-typewriter text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Ingresar con Legajo
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-slate-800 font-typewriter text-2xl text-slate-900 pb-2 focus:outline-none focus:border-blue-600 transition-colors placeholder-slate-300"
                      placeholder="u1"
                    />
                    <UserIcon className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 pointer-events-none" />
                  </div>
                  {loginError && (
                    <p className="font-hand text-red-500 mt-2 text-sm animate-pulse">⚠ {loginError}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full shadow-lg"
                >
                  INGRESAR
                </Button>
              </form>

              <div className="relative flex items-center justify-center py-2">
                <div className="flex-grow border-t border-slate-300"></div>
                <span className="flex-shrink mx-4 text-[10px] font-black font-typewriter text-slate-400 uppercase">o también</span>
                <div className="flex-grow border-t border-slate-300"></div>
              </div>

              <button
                onClick={handleGoogleLogin}
                className="w-full bg-white border border-slate-300 p-3 rounded-lg flex items-center justify-center gap-3 shadow-md hover:bg-slate-50 active:scale-95 transition-all"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
                <span className="font-typewriter text-xs font-black text-slate-700 tracking-tight uppercase">Ingresar con Google</span>
              </button>
            </div>

            {/* Sticky Note with Test Users */}
            <div className="mt-10 relative">
              {/* Tape */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-white/40 border border-white/20 shadow-sm rotate-2 z-20 backdrop-blur-sm"></div>

              <div className="bg-yellow-100 p-4 shadow-paper border border-yellow-200 transform rotate-1 relative">
                <h4 className="font-hand font-bold text-slate-600 border-b border-yellow-300 pb-1 mb-2 text-sm text-center">
                  IDs de Prueba (Click para usar)
                </h4>

                <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-3">

                  {/* ADMIN SECTION */}
                  <div>
                    <h5 className="font-typewriter text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Administración</h5>
                    {allUsers.filter(u => u.role === UserRole.ADMIN).map(u => (
                      <div
                        key={u.id}
                        onClick={() => setLoginId(u.id)}
                        className="flex items-center justify-between group cursor-pointer bg-orange-100 hover:bg-orange-200 p-1.5 rounded border border-orange-200 transition-colors shadow-sm"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <Briefcase className="w-4 h-4 text-orange-700" />
                          <span className="font-hand font-bold text-base text-orange-900 truncate">
                            {u.lastName}, {u.firstName}
                          </span>
                        </div>
                        <span className="font-typewriter text-xs font-bold text-orange-800 bg-white/50 px-1 rounded border border-orange-300">
                          {u.id}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* WORKER SECTION */}
                  <div className="border-t border-yellow-300 pt-2">
                    <h5 className="font-typewriter text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Cuadrilla / Obreros</h5>
                    <div className="space-y-1">
                      {allUsers.filter(u => u.role === UserRole.WORKER).map(u => (
                        <div
                          key={u.id}
                          onClick={() => setLoginId(u.id)}
                          className="flex items-center justify-between group cursor-pointer hover:bg-yellow-200 p-1 rounded transition-colors"
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            <HardHat className="w-3 h-3 text-slate-500" />
                            <span className="font-hand text-sm text-slate-700 truncate">
                              {u.lastName}, {u.firstName}
                            </span>
                          </div>
                          <span className="font-typewriter text-xs font-bold text-slate-400 bg-white px-1 rounded border border-yellow-300 group-hover:text-blue-600 group-hover:border-blue-300">
                            {u.id}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <p className="font-typewriter text-[10px] text-slate-300">SECURE ACCESS // v2.1</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN APP ---
  return (
    <div className="h-screen flex flex-col wood-texture overflow-hidden">
      {/* Navbar Paper Strip */}
      <nav className="bg-[#f0f0f0] px-4 py-2 shadow-md border-b border-slate-300 flex justify-between items-center relative z-50">

        <div className="flex items-center gap-2">
          <div className="bg-yellow-400 p-1.5 border-2 border-slate-800 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
            <HardHat className="w-5 h-5 text-slate-900" />
          </div>
          <span className={`font-typewriter font-bold text-lg tracking-tighter text-slate-800 ${user.role === UserRole.WORKER ? 'hidden sm:block' : 'block'}`}>
            {businessConfig.companyName.toUpperCase()} <span className="text-red-600">TRACK</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user.role === UserRole.ADMIN && (
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-[10px] font-bold font-typewriter text-slate-500 uppercase">Sesión</span>
              <span className="font-hand font-bold text-slate-900 text-lg leading-none">{user.lastName}</span>
            </div>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleLogout}
            className="shadow-sm"
          >
            <LogOut className="w-4 h-4 mr-1" /> Salir
          </Button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col relative z-0 overflow-hidden">
        {user.role === UserRole.WORKER ? (
          <EmployeeDashboard
            user={user}
            projects={projects}
            logs={logs}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
          />
        ) : (
          !user.isPaidSubscriber ? (
            <PaymentWall user={user} onPaymentSuccess={handlePaymentSuccess} />
          ) : (
            <AdminDashboard
              logs={logs}
              users={allUsers}
              projects={projects}
              businessConfig={businessConfig}
              onUpdateBusinessConfig={setBusinessConfig}
              onAddUser={handleAddUser}
              onRemoveUser={handleRemoveUser}
              onUpdateUser={handleUpdateUser}
              onAddProject={handleAddProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
            />
          )
        )}
      </main>
    </div>
  );
}