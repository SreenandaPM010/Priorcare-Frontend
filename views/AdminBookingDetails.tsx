
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  Calendar, 
  User, 
  Hospital as HospitalIcon, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Plus, 
  ArrowRightLeft, 
  Ban, 
  Zap,
  MoreVertical,
  Activity,
  Globe,
  MapPin,
  X,
  Stethoscope,
  Info
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { Appointment, Severity, User as UserType } from '../types';
import { HOSPITALS, MOCK_DOCTORS } from '../constants';

const AdminBookingDetails: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(storageService.getAppointments());
  const [searchQuery, setSearchQuery] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [hospitalFilter, setHospitalFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'reassign' | 'reschedule' | null>(null);
  const [selectedApp, setSelectedApp] = useState<Appointment | null>(null);
  const [newVal, setNewVal] = useState('');

  // Calculations for summary cards
  const summary = useMemo(() => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const todayApps = appointments.filter(a => a.date === today);
    const highSeverity = appointments.filter(a => (a.severity === Severity.HIGH || a.severity === Severity.EMERGENCY) && a.status !== 'completed');
    const completedToday = todayApps.filter(a => a.status === 'completed');
    
    // Dynamic mock for avg wait time: 10 mins per pending appointment today
    const waitTime = Math.max(5, todayApps.filter(a => a.status !== 'completed').length * 8);
    
    return {
      totalToday: todayApps.length,
      highSeverity: highSeverity.length,
      completedToday: completedToday.length,
      avgWait: `${waitTime}m`
    };
  }, [appointments]);

  // Filtering logic
  const filteredAppointments = useMemo(() => {
    return appointments.filter(app => {
      const matchesSearch = app.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            app.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDoctor = doctorFilter ? app.doctorName === doctorFilter : true;
      const matchesHospital = hospitalFilter ? app.hospitalName === hospitalFilter : true;
      const matchesSeverity = severityFilter ? app.severity === severityFilter : true;
      const matchesDate = dateFilter ? app.date.includes(dateFilter) : true;
      
      return matchesSearch && matchesDoctor && matchesHospital && matchesSeverity && matchesDate;
    });
  }, [appointments, searchQuery, doctorFilter, hospitalFilter, severityFilter, dateFilter]);

  const handleUpdateStatus = (id: string, status: Appointment['status']) => {
    storageService.updateAppointmentStatus(id, status);
    setAppointments(storageService.getAppointments());
    setActionMenuId(null);
  };

  const handleUpdateSeverity = (id: string, severity: Severity) => {
    const app = appointments.find(a => a.id === id);
    if (app) {
      storageService.updateAppointment({ ...app, severity });
      setAppointments(storageService.getAppointments());
    }
    setActionMenuId(null);
  };

  const openModal = (app: Appointment, type: 'reassign' | 'reschedule') => {
    setSelectedApp(app);
    setModalType(type);
    setNewVal('');
    setActionMenuId(null);
  };

  const handleModalSubmit = () => {
    if (!selectedApp) return;

    if (modalType === 'reassign') {
      const doc = MOCK_DOCTORS.find(d => d.id === newVal);
      if (doc) {
        storageService.updateAppointment({ 
          ...selectedApp, 
          doctorId: doc.id, 
          doctorName: doc.name, 
          doctorSpecialization: doc.specialization 
        });
      }
    } else if (modalType === 'reschedule') {
      storageService.updateAppointment({ ...selectedApp, time: newVal });
    }

    setAppointments(storageService.getAppointments());
    setModalType(null);
    setSelectedApp(null);
  };

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case Severity.EMERGENCY: return 'bg-red-500';
      case Severity.HIGH: return 'bg-orange-500';
      case Severity.MEDIUM: return 'bg-yellow-500';
      case Severity.LOW: return 'bg-green-500';
      default: return 'bg-slate-400';
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-50 text-green-700 border-green-100';
      case 'cancelled': return 'bg-red-50 text-red-700 border-red-100';
      case 'in-progress': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Calendar className="w-8 h-8 text-blue-600" />
            Registry Command Center
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1 uppercase tracking-widest flex items-center gap-2">
            System Monitoring <Info className="w-3 h-3" /> Booking Control
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Active Today', value: summary.totalToday, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Critical Pending', value: summary.highSeverity, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Finalized Today', value: summary.completedToday, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Avg System Delay', value: summary.avgWait, icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        ].map((s, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{s.label}</p>
              <p className="text-3xl font-black text-slate-900">{s.value}</p>
            </div>
            <div className={`w-14 h-14 rounded-2xl ${s.bg} ${s.color} flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform`}>
              <s.icon className="w-7 h-7" />
            </div>
          </div>
        ))}
      </div>

      {/* FILTERS & SEARCH */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row gap-6 items-center">
          <div className="relative flex-1 group w-full">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by patient name or appointment identifier..."
              className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full lg:w-auto">
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Practitioner</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer focus:border-blue-600 transition-all"
                value={doctorFilter}
                onChange={e => setDoctorFilter(e.target.value)}
              >
                <option value="">All Staff</option>
                {MOCK_DOCTORS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Facility</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer focus:border-blue-600 transition-all"
                value={hospitalFilter}
                onChange={e => setHospitalFilter(e.target.value)}
              >
                <option value="">All Units</option>
                {HOSPITALS.map(h => <option key={h.id} value={h.name}>{h.name}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Triage</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer focus:border-blue-600 transition-all"
                value={severityFilter}
                onChange={e => setSeverityFilter(e.target.value)}
              >
                <option value="">All Levels</option>
                {Object.values(Severity).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Calendar</label>
              <input 
                type="date"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer focus:border-blue-600 transition-all"
                onChange={e => {
                  if (e.target.value) {
                    const [y, m, d] = e.target.value.split('-');
                    const date = new Date(Number(y), Number(m)-1, Number(d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    setDateFilter(date);
                  } else {
                    setDateFilter('');
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-slate-100 rounded-[3rem] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Case ID</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient Details</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Specialist</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Facility & Mode</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Priority</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Schedule</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-8 py-6">
                      <span className="text-[10px] font-black text-slate-300 font-mono tracking-tighter bg-slate-50 px-2 py-1 rounded border border-slate-100">#{app.id.toUpperCase()}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm shadow-sm">
                          {app.patientName.charAt(0)}
                        </div>
                        <span className="font-black text-slate-900 text-sm tracking-tight">{app.patientName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <p className="font-black text-slate-800 text-sm">{app.doctorName}</p>
                        <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{app.doctorSpecialization}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-[10px] font-bold">{app.hospitalName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {app.mode === 'Online' ? <Globe className="w-3.5 h-3.5 text-teal-500" /> : <User className="w-3.5 h-3.5 text-slate-400" />}
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">{app.mode}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm ${getSeverityColor(app.severity)}`} />
                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{app.severity}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <p className="text-[11px] font-black text-slate-900">{app.date}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight">{app.time}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border shadow-sm ${getStatusStyle(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right relative">
                      <button 
                        onClick={() => setActionMenuId(actionMenuId === app.id ? null : app.id)}
                        className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all active:scale-90"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      
                      {actionMenuId === app.id && (
                        <div className="absolute right-8 top-16 w-60 bg-white border border-slate-100 rounded-3xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 backdrop-blur-xl">
                          <div className="p-3 space-y-1.5">
                            <button 
                              onClick={() => handleUpdateStatus(app.id, 'cancelled')}
                              className="w-full flex items-center gap-3 px-5 py-3 text-[10px] font-black text-red-600 uppercase tracking-widest hover:bg-red-50 rounded-2xl transition-all"
                            >
                              <Ban className="w-4 h-4" /> Cancel Registry
                            </button>
                            <button 
                              onClick={() => openModal(app, 'reassign')}
                              className="w-full flex items-center gap-3 px-5 py-3 text-[10px] font-black text-slate-600 uppercase tracking-widest hover:bg-slate-50 rounded-2xl transition-all"
                            >
                              <ArrowRightLeft className="w-4 h-4" /> Reassign Specialist
                            </button>
                            <button 
                              onClick={() => openModal(app, 'reschedule')}
                              className="w-full flex items-center gap-3 px-5 py-3 text-[10px] font-black text-slate-600 uppercase tracking-widest hover:bg-slate-50 rounded-2xl transition-all"
                            >
                              <Clock className="w-4 h-4" /> Reschedule Session
                            </button>
                            <div className="h-px bg-slate-50 my-2" />
                            <div className="px-5 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">Override Priority</div>
                            <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                              {Object.values(Severity).map(s => (
                                <button 
                                  key={s}
                                  onClick={() => handleUpdateSeverity(app.id, s)}
                                  className={`px-2 py-2 text-[8px] font-black uppercase tracking-widest rounded-xl transition-all border ${
                                    app.severity === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-500 border-slate-100 hover:border-blue-200'
                                  }`}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                            <button 
                              onClick={() => handleUpdateSeverity(app.id, Severity.EMERGENCY)}
                              className="w-full flex items-center justify-center gap-3 px-5 py-3 bg-red-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-red-100 hover:bg-red-700 active:scale-95 transition-all mt-2"
                            >
                              <Zap className="w-4 h-4 fill-current" /> Mark Critical
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-8 py-32 text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                      <Calendar className="w-10 h-10 text-slate-200" />
                    </div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">No registry entries identified</p>
                    <p className="text-slate-400 text-sm mt-2 font-medium">Try adjusting your clinical filters or search query.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* REASSIGN / RESCHEDULE MODAL */}
      {modalType && selectedApp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-10 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-5">
                <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-white shadow-xl ${modalType === 'reassign' ? 'bg-blue-600' : 'bg-indigo-600'}`}>
                  {modalType === 'reassign' ? <ArrowRightLeft className="w-8 h-8" /> : <Clock className="w-8 h-8" />}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">{modalType === 'reassign' ? 'Reassign Case' : 'Reschedule'}</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                    <User className="w-3 h-3" /> {selectedApp.patientName}
                  </p>
                </div>
              </div>
              <button onClick={() => setModalType(null)} className="p-3 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-red-500">
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="p-10 space-y-10">
              {modalType === 'reassign' ? (
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Clinical Specialist</label>
                  <div className="grid grid-cols-1 gap-3">
                    {MOCK_DOCTORS.map(doc => (
                      <button 
                        key={doc.id}
                        onClick={() => setNewVal(doc.id)}
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group ${
                          newVal === doc.id ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-100' : 'bg-white border-slate-100 text-slate-600 hover:border-blue-200'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-50 border-2 border-white">
                          <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-black tracking-tight">{doc.name}</p>
                          <p className={`text-[10px] font-black uppercase tracking-widest ${newVal === doc.id ? 'text-blue-100' : 'text-slate-400'}`}>{doc.specialization}</p>
                        </div>
                        {newVal === doc.id && <CheckCircle className="w-5 h-5" />}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Priority Window</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['08:30 AM', '10:15 AM', '01:00 PM', '03:45 PM', '05:30 PM'].map(t => (
                        <button 
                          key={t}
                          onClick={() => setNewVal(t)}
                          className={`py-4 rounded-2xl border text-[11px] font-black uppercase tracking-widest transition-all ${
                            newVal === t ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-indigo-200'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-10 border-t border-slate-50 bg-slate-50/30 flex justify-end gap-6">
              <button onClick={() => setModalType(null)} className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors">
                Discard Changes
              </button>
              <button 
                onClick={handleModalSubmit}
                disabled={!newVal}
                className={`px-14 py-5 rounded-[2rem] font-black uppercase tracking-widest text-[10px] shadow-2xl transition-all active:scale-95 flex items-center gap-4 disabled:opacity-50 ${
                  modalType === 'reassign' ? 'bg-blue-600 text-white shadow-blue-100 hover:bg-blue-700' : 'bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700'
                }`}
              >
                <CheckCircle className="w-5 h-5" /> Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingDetails;
