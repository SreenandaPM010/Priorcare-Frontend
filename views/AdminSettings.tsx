
import React from 'react';
import { 
  Settings, 
  LogOut, 
  ShieldCheck, 
  Lock, 
  Bell, 
  Eye, 
  Globe, 
  Database, 
  Smartphone,
  ChevronRight,
  ShieldAlert,
  Server,
  Cloud
} from 'lucide-react';
import { User } from '../types';

interface AdminSettingsProps {
  user: User;
  onLogout: () => void;
}

const AdminSettings: React.FC<AdminSettingsProps> = ({ user, onLogout }) => {
  const settingsSections = [
    {
      title: 'Platform Security',
      icon: ShieldCheck,
      items: [
        { label: 'Two-Factor Authentication', desc: 'Enforce MFA for all medical staff', active: true },
        { label: 'IP White-listing', desc: 'Restrict admin access to trusted networks', active: false },
        { label: 'Session Timeout', desc: 'Automatically logout inactive users after 30m', active: true },
      ]
    },
    {
      title: 'Global Policies',
      icon: Globe,
      items: [
        { label: 'Public Registration', desc: 'Allow new patients to register via landing page', active: true },
        { label: 'Telehealth Engine', desc: 'Enable native video consultation features', active: true },
        { label: 'AI Auto-Triage', desc: 'Automatically assign severity on intake', active: true },
      ]
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-10 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Settings className="w-8 h-8 text-blue-600" />
            System Configuration
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1 uppercase tracking-widest flex items-center gap-2">
            Governance Portal <ChevronRight className="w-3 h-3" /> Global Parameters
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Settings Area */}
        <div className="md:col-span-2 space-y-8">
          {settingsSections.map((section, idx) => (
            <div key={idx} className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  <section.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">{section.title}</h3>
              </div>
              
              <div className="space-y-6">
                {section.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-slate-800">{item.label}</p>
                      <p className="text-xs text-slate-400 font-medium">{item.desc}</p>
                    </div>
                    <button className={`w-12 h-6 rounded-full transition-all relative ${item.active ? 'bg-blue-600' : 'bg-slate-200'}`}>
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${item.active ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar / Maintenance */}
        <div className="space-y-8">
          <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-200">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center mb-8">
              <Server className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black mb-4 tracking-tight">Cloud Health</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Latency</span>
                <span className="text-xs font-black text-green-400">14ms</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Uptime</span>
                <span className="text-xs font-black text-green-400">99.98%</span>
              </div>
              <div className="h-px bg-white/10" />
              <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                <Cloud className="w-4 h-4" /> System Audit
              </button>
            </div>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-[2.5rem] p-10 flex flex-col items-center text-center group">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-8 h-8 text-red-600" />
            </div>
            <p className="text-lg font-black text-red-900 mb-2">Registry Shutdown</p>
            <p className="text-xs text-red-700/60 leading-relaxed font-medium mb-8">
              Initiate emergency maintenance mode. This will suspend all active patient sessions.
            </p>
            <button className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-red-100 hover:bg-red-700 active:scale-95 transition-all">
              Enter Maint. Mode
            </button>
          </div>
        </div>
      </div>

      {/* Logout Footer Section */}
      <div className="pt-12 border-t border-slate-100 flex flex-col items-center gap-6">
        <button 
          onClick={onLogout}
          className="w-full md:w-auto px-16 py-5 bg-white text-red-600 border-2 border-red-100 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[10px] hover:bg-red-600 hover:text-white hover:border-red-600 transition-all flex items-center justify-center gap-4 active:scale-95 shadow-xl shadow-red-500/5 group"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" /> 
          Terminate Administrative Session
        </button>
        <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">
          Access Level: Level 4 Super-Admin • Logged in as {user.name}
        </p>
      </div>
    </div>
  );
};

export default AdminSettings;
