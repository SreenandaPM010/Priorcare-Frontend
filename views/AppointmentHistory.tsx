import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Clock, 
  User as UserIcon, 
  FileText, 
  MessageSquare, 
  Download, 
  History as HistoryIcon, 
  Stethoscope,
  Plus
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { Appointment, User as UserType } from '../types';

interface AppointmentHistoryProps {
  user: UserType;
  onNavigate: (tab: string) => void;
}

const AppointmentHistory: React.FC<AppointmentHistoryProps> = ({ user, onNavigate }) => {
  const [activeSubTab, setActiveSubTab] = useState<'scheduled' | 'past'>('scheduled');
  const appointments = storageService.getAppointments().filter(app => app.patientId === user.id);

  const scheduledApps = useMemo(() => 
    appointments.filter(app => 
      ['pending', 'waiting', 'confirmed', 'in-progress', 'rescheduled'].includes(app.status)
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
  [appointments]);

  const pastApps = useMemo(() => 
    appointments.filter(app => 
      ['completed', 'cancelled', 'no-show'].includes(app.status)
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
  [appointments]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-50 text-green-600 border-green-100';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-100';
      case 'confirmed': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'in-progress': return 'bg-indigo-50 text-indigo-600 border-indigo-100 animate-pulse';
      default: return 'bg-slate-50 text-slate-500 border-slate-100';
    }
  };

  const currentList = activeSubTab === 'scheduled' ? scheduledApps : pastApps;

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-slate-50 overflow-hidden animate-in fade-in duration-500">
      {/* Compact Header & Tab Switcher Row */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <HistoryIcon className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-semibold text-slate-900 tracking-tight">Your Medical Journey</h1>
        </div>

        <div className="flex p-1 bg-slate-100 rounded-xl">
          <button 
            onClick={() => setActiveSubTab('scheduled')}
            className={`px-5 py-2 rounded-lg text-[10px] font-semibold uppercase tracking-widest transition-all ${
              activeSubTab === 'scheduled' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Scheduled ({scheduledApps.length})
          </button>
          <button 
            onClick={() => setActiveSubTab('past')}
            className={`px-5 py-2 rounded-lg text-[10px] font-semibold uppercase tracking-widest transition-all ${
              activeSubTab === 'past' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Past ({pastApps.length})
          </button>
        </div>
      </header>

      {/* Scrollable Content Area */}
      <main className="flex-1 overflow-y-auto p-6 no-scrollbar">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {currentList.length > 0 ? (
            currentList.map((app) => (
              <div key={app.id} className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm hover:shadow-md transition-all flex flex-col gap-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
                      <UserIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-900 leading-tight">{app.doctorName}</h3>
                      <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-widest mt-1 flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5" /> {app.doctorSpecialization}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-xl text-[9px] font-semibold uppercase tracking-widest border ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-[0.2em] mb-1.5">Appointment Date</p>
                    <div className="flex items-center gap-2 text-slate-900">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span className="text-xs font-semibold">{app.date}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-[0.2em] mb-1.5">Time Window</p>
                    <div className="flex items-center gap-2 text-slate-900">
                      <Clock className="w-4 h-4 text-blue-500" />
                      <span className="text-xs font-semibold">{app.time}</span>
                    </div>
                  </div>
                </div>

                {activeSubTab === 'past' && (
                  <div className="bg-blue-50/40 p-4 rounded-2xl flex flex-col gap-2 border border-blue-100/50">
                    <p className="text-[9px] font-semibold text-blue-600 uppercase tracking-[0.15em] flex items-center gap-1.5">
                      <FileText className="w-3 h-3" /> Clinical Assessment
                    </p>
                    <p className="text-xs font-normal text-slate-600 leading-relaxed italic line-clamp-2">
                      "{app.aiInsights.reasoning}"
                    </p>
                  </div>
                )}

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-4">
                  {activeSubTab === 'scheduled' ? (
                    <>
                      <button className="flex-1 py-3 border border-slate-200 text-slate-500 rounded-xl text-[10px] font-semibold uppercase tracking-widest hover:bg-slate-50 transition-colors">
                        Reschedule
                      </button>
                      <button 
                        onClick={() => onNavigate('chat')}
                        className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-semibold uppercase tracking-widest hover:bg-blue-700 flex items-center justify-center gap-2 shadow-lg shadow-blue-100 transition-all"
                      >
                        <MessageSquare className="w-4 h-4" /> Join Chat
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="flex-1 py-3 border border-slate-200 text-blue-600 rounded-xl text-[10px] font-semibold uppercase tracking-widest hover:bg-blue-50 transition-colors">
                        Prescription
                      </button>
                      <button className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-semibold uppercase tracking-widest hover:brightness-110 flex items-center justify-center gap-2 shadow-lg transition-all">
                        <Download className="w-4 h-4" /> Summary
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full h-full flex flex-col items-center justify-center py-32 text-center opacity-50">
              <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mb-6 text-slate-300 shadow-inner">
                <HistoryIcon className="w-10 h-10" />
              </div>
              <p className="text-base font-semibold text-slate-900 uppercase tracking-[0.1em]">No records identified</p>
              <button 
                onClick={() => onNavigate('booking')}
                className="mt-6 px-8 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-semibold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> New Booking
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 px-6 py-4 flex justify-center">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.4em]">
          Medical Journey Log • System v2.6
        </p>
      </footer>
    </div>
  );
};

export default AppointmentHistory;