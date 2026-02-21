
import React, { useState, useEffect } from 'react';
import { HashRouter as Router } from 'react-router-dom';
import { Heart, Bell, User as UserIcon, Activity } from 'lucide-react';
import { UserRole, User } from './types';
import LandingPage from './views/LandingPage';
import PatientDashboard from './views/PatientDashboard';
import DoctorDashboard from './views/DoctorDashboard';
import DoctorAnalytics from './views/DoctorAnalytics';
import AdminDashboard from './views/AdminDashboard';
import AdminBookingDetails from './views/AdminBookingDetails';
import AdminDoctorRegistry from './views/AdminDoctorRegistry';
import AdminHospitalHub from './views/AdminHospitalHub';
import AdminSettings from './views/AdminSettings';
import AuthPage from './views/AuthPage';
import DoctorConnect from './views/DoctorConnect';
import MedicalRecords from './views/MedicalRecords';
import AppointmentHistory from './views/AppointmentHistory';
import ProfilePage from './views/ProfilePage';
import NavigationBar from './components/Sidebar';
import AIDock from './components/AIDock';
import { storageService } from './services/storageService';

type AppView = 'landing' | 'auth' | 'dashboard';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<AppView>('landing');
  const [activeTab, setActiveTab] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const savedUser = storageService.getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
      setView('dashboard');
      setDefaultTab(savedUser.role);
    }
  }, []);

  const setDefaultTab = (role: UserRole) => {
    switch (role) {
      case UserRole.PATIENT: setActiveTab('booking'); break;
      case UserRole.DOCTOR: setActiveTab('appointments'); break;
      case UserRole.ADMIN: setActiveTab('usage_analytics'); break;
    }
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setView('dashboard');
    setDefaultTab(loggedInUser.role);
  };

  const handleLogout = () => {
    storageService.setCurrentUser(null);
    setUser(null);
    setView('landing');
    setSelectedRole(null);
    setActiveTab('');
  };

  const navigateToAuth = (role?: UserRole) => {
    if (role) setSelectedRole(role);
    setView('auth');
  };

  if (view === 'landing' && !user) {
    return <LandingPage onLogin={(role) => navigateToAuth(role)} />;
  }

  if (view === 'auth' && !user) {
    return <AuthPage initialRole={selectedRole} onBack={() => setView('landing')} onSuccess={handleLoginSuccess} />;
  }

  const renderContent = () => {
    if (!user) return null;

    switch (user.role) {
      case UserRole.PATIENT:
        if (activeTab === 'booking' || activeTab === 'new_booking') return <PatientDashboard user={user} onNavigate={setActiveTab} />;
        if (activeTab === 'chat') return <DoctorConnect user={user} role="Patient" />;
        if (activeTab === 'history') return <AppointmentHistory user={user} onNavigate={setActiveTab} />;
        if (activeTab === 'records') return <MedicalRecords user={user} />;
        if (activeTab === 'profile') return <ProfilePage user={user} onLogout={handleLogout} />;
        break;
      case UserRole.DOCTOR:
        if (activeTab === 'appointments') return <DoctorDashboard />;
        if (activeTab === 'analytics') return <DoctorAnalytics />; 
        if (activeTab === 'chat') return <DoctorConnect user={user} role="Doctor" />;
        if (activeTab === 'profile') return <ProfilePage user={user} onLogout={handleLogout} />;
        break;
      case UserRole.ADMIN:
        if (activeTab === 'usage_analytics') return <AdminDashboard />;
        if (activeTab === 'patient_bookings') return <AdminBookingDetails />;
        if (activeTab === 'doctor_details') return <AdminDoctorRegistry />;
        if (activeTab === 'hospital_details') return <AdminHospitalHub />;
        if (activeTab === 'settings') return <AdminSettings user={user} onLogout={handleLogout} />;
        break;
    }
    return <div className="p-12 text-center text-slate-400">Section under construction</div>;
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-blue-100 selection:text-blue-900">
        <header className="h-16 bg-white border-b flex items-center px-6 fixed w-full z-30">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setDefaultTab(user!.role)}>
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform">
                <Heart className="w-5 h-5 fill-current" />
              </div>
              <span className="font-black text-slate-900 hidden sm:inline tracking-tighter text-2xl mr-4">PriorCare</span>
            </div>
          </div>
          
          {user && (
            <div className="flex-1 flex justify-center overflow-hidden h-full">
              <NavigationBar role={user.role} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} isHeaderMode />
            </div>
          )}

          <div className="flex items-center gap-5 flex-shrink-0 ml-4">
            <button className="relative p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
              <Bell className="w-5 h-5" /><span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-6 w-px bg-slate-100 hidden md:block" />
            <div className="flex items-center gap-4 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900 leading-none">{user?.name}</p>
                <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mt-1.5">{user?.role}</p>
              </div>
              <div 
                className="w-10 h-10 bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center hover:scale-105 transition-transform cursor-pointer" 
                onClick={() => setActiveTab(user?.role === UserRole.ADMIN ? 'settings' : 'profile')}
              >
                {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : <UserIcon className="w-5 h-5 text-slate-300" />}
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-col flex-1 pt-16">
          <main className="flex-1 transition-all duration-300 bg-slate-50/50">
            {renderContent()}
          </main>
        </div>
        <AIDock />
      </div>
    </Router>
  );
};

export default App;
