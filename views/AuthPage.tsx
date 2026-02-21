
import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft,
  ChevronRight, 
  Mail, 
  Lock, 
  User as UserIcon, 
  Stethoscope, 
  ShieldCheck, 
  ArrowRight, 
  Heart,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { UserRole, User as UserType } from '../types';
import { storageService } from '../services/storageService';

interface AuthPageProps {
  initialRole: UserRole | null;
  onBack: () => void;
  onSuccess: (user: UserType) => void;
}

const ADMIN_EMAIL = 'admin@priorcare.com';

const AuthPage: React.FC<AuthPageProps> = ({ initialRole, onBack, onSuccess }) => {
  const [role, setRole] = useState<UserRole | null>(initialRole);
  const [isLogin, setIsLogin] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialization: 'General Medicine',
  });

  useEffect(() => {
    if (initialRole) setRole(initialRole);
    setError(null);
  }, [initialRole, isLogin]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Admin restriction check
    if (role === UserRole.ADMIN && formData.email !== ADMIN_EMAIL) {
      setError("This email address is not authorized for the Admin Console.");
      return;
    }

    setIsTransitioning(true);
    
    // Simulate network delay for that "Google" auth feel
    setTimeout(() => {
      if (isLogin) {
        const existingUser = storageService.findUserByEmail(formData.email);
        if (existingUser && existingUser.role === role) {
          storageService.setCurrentUser(existingUser);
          onSuccess(existingUser);
        } else if (role === UserRole.ADMIN && formData.email === ADMIN_EMAIL) {
          // Special case for pre-configured Admin
          const adminUser: UserType = {
            id: 'admin-01',
            email: ADMIN_EMAIL,
            name: 'PriorCare Admin',
            role: UserRole.ADMIN,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
          };
          storageService.saveUser(adminUser);
          storageService.setCurrentUser(adminUser);
          onSuccess(adminUser);
        } else {
          setError("Incorrect email or password. Please try again.");
          setIsTransitioning(false);
        }
      } else {
        const existingUser = storageService.findUserByEmail(formData.email);
        if (existingUser) {
          setError("This email address is already registered.");
          setIsTransitioning(false);
          return;
        }

        const newUser: UserType = {
          id: Math.random().toString(36).substr(2, 9),
          email: formData.email,
          name: formData.name,
          role: role || UserRole.PATIENT,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.email}`,
          specialization: role === UserRole.DOCTOR ? formData.specialization : undefined,
          age: role === UserRole.PATIENT ? 28 : undefined 
        };

        storageService.saveUser(newUser);
        storageService.setCurrentUser(newUser);
        onSuccess(newUser);
      }
    }, 1200);
  };

  if (!role) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-5xl w-full flex flex-col items-center">
          <div className="mb-12 flex flex-col items-center gap-4">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100 transition-transform hover:scale-110 duration-300">
              <Heart className="w-8 h-8 fill-current" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter">PriorCare</h1>
            <p className="text-slate-500 font-medium">Select your portal to sign in</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
            {[
              { id: UserRole.PATIENT, label: 'Patient Portal', icon: UserIcon, desc: 'Manage your personal health profile and care.' },
              { id: UserRole.DOCTOR, label: 'Doctor Portal', icon: Stethoscope, desc: 'Clinical workflow and patient communication hub.' },
              { id: UserRole.ADMIN, label: 'Admin Console', icon: ShieldCheck, desc: 'System oversight, analytics, and infrastructure.' }
            ].map((config) => (
              <button 
                key={config.id} 
                onClick={() => setRole(config.id)} 
                className="group bg-white p-10 rounded-[2.5rem] border border-slate-100 hover:border-blue-300 transition-all duration-500 text-left flex flex-col hover:shadow-2xl hover:-translate-y-2"
              >
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-300">
                  <config.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-4">{config.label}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-10 font-medium">{config.desc}</p>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-blue-600 transition-colors mt-auto">
                  Access Portal <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
          
          <button onClick={onBack} className="mt-12 text-xs font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest flex items-center gap-2 transition-all">
            <ChevronLeft className="w-4 h-4" /> Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative">
      <div className="w-full max-w-[450px] space-y-4">
        {/* Back Button positioned above the card */}
        <button 
          onClick={() => setRole(null)}
          className="flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors font-black uppercase tracking-widest text-[10px] bg-transparent border-none outline-none group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Selection
        </button>

        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col transition-all duration-500">
          {isTransitioning && (
            <div className="h-1.5 w-full bg-slate-50 overflow-hidden relative">
              <div className="absolute inset-0 bg-blue-600 animate-progress-line" />
            </div>
          )}

          <div className="p-10 md:p-14">
            <div className="flex flex-col items-center mb-12">
              <div 
                className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg mb-6 cursor-pointer hover:scale-105 transition-transform" 
                onClick={() => setRole(null)}
              >
                <Heart className="w-6 h-6 fill-current" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
              <p className="text-slate-500 text-sm mt-2 font-medium">Continue to {role.toLowerCase()} portal</p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-xs text-red-600 font-bold animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-5">
              {!isLogin && (
                <div className="relative group">
                  <input 
                    type="text" 
                    required 
                    placeholder="Full Name" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    className="w-full px-5 py-4 bg-white border border-slate-300 rounded-xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all font-medium placeholder:text-slate-400 text-sm" 
                  />
                </div>
              )}
              
              <div className="relative group">
                <input 
                  type="email" 
                  required 
                  placeholder="Email address" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                  className="w-full px-5 py-4 bg-white border border-slate-300 rounded-xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all font-medium placeholder:text-slate-400 text-sm" 
                />
              </div>

              <div className="relative group">
                <input 
                  type={showPassword ? "text" : "password"} 
                  required 
                  placeholder="Password" 
                  value={formData.password} 
                  onChange={e => setFormData({...formData, password: e.target.value})} 
                  className="w-full px-5 py-4 bg-white border border-slate-300 rounded-xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all font-medium placeholder:text-slate-400 text-sm pr-14" 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {!isLogin && role === UserRole.DOCTOR && (
                <div className="pt-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Specialization</label>
                  <select 
                    value={formData.specialization} 
                    onChange={e => setFormData({...formData, specialization: e.target.value})} 
                    className="w-full px-5 py-4 bg-white border border-slate-300 rounded-xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all font-medium text-sm appearance-none cursor-pointer"
                  >
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Neurology</option>
                    <option>Dermatology</option>
                    <option>Pediatrics</option>
                  </select>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10">
                <button 
                  type="button" 
                  onClick={() => setIsLogin(!isLogin)} 
                  className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-all active:scale-95"
                >
                  {isLogin ? 'Create account' : 'Sign in instead'}
                </button>
                <button 
                  type="submit" 
                  disabled={isTransitioning} 
                  className="w-full sm:w-auto px-10 py-4 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 active:scale-95 transition-all shadow-xl shadow-blue-100 disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {isLogin ? 'Sign In' : 'Register'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes progress-line {
          0% { left: -40%; width: 40%; }
          100% { left: 100%; width: 40%; }
        }
        .animate-progress-line {
          animation: progress-line 1.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default AuthPage;
