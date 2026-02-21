
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight,
  Filter,
  BarChart,
  Activity,
  UserCheck,
  Info,
  Search,
  Play,
  FileText,
  MessageSquare,
  Clock,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Stethoscope,
  Plus,
  XCircle,
  FileEdit,
  UserPlus,
  Sparkles,
  BrainCircuit,
  Zap
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { Severity, Appointment, UserRole } from '../types';

const DoctorDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(storageService.getAppointments());
  const [filterType, setFilterType] = useState<'today' | 'upcoming' | 'completed'>('today');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [manualOrder, setManualOrder] = useState<string[]>([]);
  const [showConsultModal, setShowConsultModal] = useState<Appointment | null>(null);
  const [consultNotes, setConsultNotes] = useState('');

  useEffect(() => {
    const data = storageService.getAppointments();
    setAppointments(data);
  }, []);

  // Fixed: Added explicit type Record<Severity, number> to severityOrder to ensure index access returns numbers for sorting logic
  const severityOrder: Record<Severity, number> = {
    [Severity.EMERGENCY]: 0,
    [Severity.HIGH]: 1,
    [Severity.MEDIUM]: 2,
    [Severity.LOW]: 3,
    [Severity.FOLLOWUP]: 4
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter(app => {
      const matchesSearch = app.patientName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSeverity = severityFilter === 'All' || app.severity === severityFilter;
      const matchesType = 
        filterType === 'completed' ? app.status === 'completed' : 
        filterType === 'today' ? app.status !== 'completed' : true;
      return matchesSearch && matchesSeverity && matchesType;
    });
  }, [appointments, filterType, severityFilter, searchQuery]);

  const aiSorted = useMemo(() => {
    return [...filteredAppointments].sort((a, b) => {
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }, [filteredAppointments]);

  const sortedQueue = useMemo(() => {
    if (filterType === 'completed') return filteredAppointments;

    if (manualOrder.length > 0) {
      // Fixed: Explicitly typed Map to ensure values are recognized as numbers for arithmetic operations on line 85
      const orderMap = new Map<string, number>(manualOrder.map((id, i) => [id, i]));
      return [...filteredAppointments].sort((a, b) => {
        const indexA = orderMap.get(a.id) ?? 999;
        const indexB = orderMap.get(b.id) ?? 999;
        return indexA - indexB;
      });
    }

    return aiSorted;
  }, [filteredAppointments, manualOrder, aiSorted, filterType]);

  const stats = useMemo(() => {
    const today = appointments.filter(a => a.status !== 'completed');
    const emergency = today.filter(a => a.severity === Severity.EMERGENCY).length;
    const avgDuration = 15; 
    return {
      total: today.length,
      emergency,
      avgDuration,
      delay: today.length > 5 ? 12 : 5 
    };
  }, [appointments]);

  const handleMove = (id: string, direction: 'up' | 'down') => {
    const currentOrder = sortedQueue.map(a => a.id);
    const index = currentOrder.indexOf(id);
    if (index === -1) return;

    const newOrder = [...currentOrder];
    if (direction === 'up' && index > 0) {
      [newOrder[index], newOrder[index - 1]] = [newOrder[index - 1], newOrder[index]];
    } else if (direction === 'down' && index < newOrder.length - 1) {
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    }
    setManualOrder(newOrder);
  };

  const updateStatus = (id: string, status: Appointment['status']) => {
    const app = appointments.find(a => a.id === id);
    if (app) {
      const updated = { ...app, status };
      storageService.updateAppointment(updated);
      setAppointments(storageService.getAppointments());
    }
  };

  const startConsultation = (app: Appointment) => {
    updateStatus(app.id, 'in-progress');
    setShowConsultModal(app);
  };

  const handleFinishConsult = () => {
    if (showConsultModal) {
      const updated = { ...showConsultModal, status: 'completed' as const, clinicalNotes: consultNotes };
      storageService.updateAppointment(updated);
      setAppointments(storageService.getAppointments());
      setShowConsultModal(null);
      setConsultNotes('');
    }
  };

  const getSeverityStyles = (s: Severity) => {
    switch(s) {
      case Severity.EMERGENCY: return 'bg-red-500 text-white border-red-600';
      case Severity.HIGH: return 'bg-orange-500 text-white border-orange-600';
      case Severity.MEDIUM: return 'bg-yellow-500 text-white border-yellow-600';
      case Severity.LOW: return 'bg-green-500 text-white border-green-600';
      default: return 'bg-blue-500 text-white border-blue-600';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-in fade-in duration-500">
      
      {/* 1. TOP SUMMARY BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Today\'s Registry', value: stats.total, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Critical Cases', value: stats.emergency, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Avg Duration', value: `${stats.avgDuration}m`, icon: Clock, color: 'text-teal-600', bg: 'bg-teal-50' },
          { label: 'System Delay', value: `${stats.delay}m`, icon: Activity, color: stats.delay > 10 ? 'text-orange-600' : 'text-slate-400', bg: stats.delay > 10 ? 'bg-orange-50' : 'bg-slate-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 px-6 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-xl font-black text-slate-900 mt-0.5">{stat.value}</p>
            </div>
            <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* 2. HEADER & ADVANCED FILTERS */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="flex-1">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Stethoscope className="w-6 h-6 text-blue-600" />
            Clinical Management Hub
          </h1>
          <div className="flex gap-2 mt-4">
            {(['today', 'upcoming', 'completed'] as const).map(t => (
              <button 
                key={t}
                onClick={() => { setFilterType(t); setManualOrder([]); }}
                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${filterType === t ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-slate-50 text-slate-400 hover:text-slate-600'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          <div className="relative w-full sm:w-64 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-blue-600 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by patient name..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-600 transition-all shadow-inner"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <select 
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value as any)}
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer hover:bg-white transition-all shadow-inner"
          >
            <option value="All">All Severity</option>
            {Object.keys(severityOrder).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 3. MAIN QUEUE LIST */}
        <div className="lg:col-span-2 space-y-4">
          {sortedQueue.length > 0 ? (
            sortedQueue.map((app, index) => {
              const isExpanded = expandedId === app.id;
              const isManual = manualOrder.length > 0 && manualOrder[index] !== aiSorted[index]?.id;

              return (
                <div key={app.id} className={`bg-white rounded-3xl border transition-all ${isExpanded ? 'border-blue-200 shadow-xl' : 'border-slate-100 shadow-sm hover:border-blue-100'}`}>
                  <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex gap-4 flex-1 min-w-0">
                      <div className="flex flex-col items-center gap-1 flex-shrink-0">
                         <span className="text-[10px] font-black text-slate-300">Q#{index + 1}</span>
                         <div className={`w-14 h-14 rounded-2xl flex-shrink-0 flex items-center justify-center font-black text-lg border-2 shadow-sm ${getSeverityStyles(app.severity)}`}>
                          {app.patientName[0]}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-black text-slate-900 truncate text-lg tracking-tight">{app.patientName}</h4>
                          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getSeverityStyles(app.severity)}`}>
                            {app.severity}
                          </span>
                          {isManual && (
                            <span className="flex items-center gap-1.5 text-[8px] font-black text-blue-500 uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                              <Info className="w-3 h-3" /> Priority Manually Adjusted
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-slate-500 mt-2 line-clamp-1 flex items-center gap-2">
                          <Activity className="w-4 h-4 text-blue-400" />
                          {app.symptoms}
                        </p>
                        <div className="mt-2 flex items-center gap-2 bg-slate-50/50 p-2 rounded-xl border border-slate-100/50">
                          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                          <p className="text-[10px] text-slate-400 font-bold line-clamp-1 italic tracking-tight">
                            AI Reasoning: {app.aiInsights.reasoning}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0">
                      <div className="text-right px-4">
                        <p className="text-sm font-black text-slate-900 tracking-tighter">{app.time}</p>
                        <p className={`text-[9px] font-black uppercase tracking-[0.2em] mt-1 ${app.status === 'in-progress' ? 'text-green-500 animate-pulse' : 'text-slate-400'}`}>
                          {app.status === 'in-progress' ? 'In Progress' : app.status}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col gap-1">
                          <button onClick={() => handleMove(app.id, 'up')} className="p-1.5 hover:text-blue-600 text-slate-200 transition-all bg-slate-50 rounded-lg"><ChevronUp className="w-4 h-4" /></button>
                          <button onClick={() => handleMove(app.id, 'down')} className="p-1.5 hover:text-blue-600 text-slate-200 transition-all bg-slate-50 rounded-lg"><ChevronDown className="w-4 h-4" /></button>
                        </div>
                        
                        <div className="h-10 w-px bg-slate-100 mx-2" />
                        
                        <button onClick={() => startConsultation(app)} title="Start Consultation" className="p-4 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all"><Play className="w-4 h-4 fill-current" /></button>
                        <button onClick={() => setExpandedId(isExpanded ? null : app.id)} title="View Summary" className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all">{isExpanded ? <ChevronUp className="w-4 h-4" /> : <FileText className="w-4 h-4" />}</button>
                        <button title="Open Chat" className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all"><MessageSquare className="w-4 h-4" /></button>
                        <button title="Mark as Emergency" className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all"><AlertTriangle className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-8 pb-8 animate-in slide-in-from-top-4 duration-300">
                      <div className="pt-8 border-t border-slate-50 grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <div>
                          <div className="flex items-center gap-2 mb-6">
                            <UserCheck className="w-4 h-4 text-blue-600" />
                            <h5 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Medical History Context</h5>
                          </div>
                          <div className="space-y-4">
                            <div className="flex justify-between items-center py-2.5 border-b border-slate-50">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Blood Group / RH</span>
                              <span className="text-xs font-black text-slate-900">O+ Positive</span>
                            </div>
                            <div className="flex justify-between items-center py-2.5 border-b border-slate-50">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Biological Profile</span>
                              <span className="text-xs font-black text-slate-900">28 Years • Male</span>
                            </div>
                            <div className="flex justify-between items-center py-2.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clinical Registry Since</span>
                              <span className="text-xs font-black text-slate-900">Jan 2023</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-6">
                            <FileText className="w-4 h-4 text-blue-600" />
                            <h5 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Digital Health Vault</h5>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {app.sharedRecordIds && app.sharedRecordIds.length > 0 ? (
                               app.sharedRecordIds.map(id => (
                                <div key={id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3 group cursor-pointer hover:border-blue-400 hover:bg-white transition-all shadow-sm">
                                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                                    <FileText className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[10px] font-black text-slate-900 truncate">Clinical Report #{id.slice(0, 4)}</p>
                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Shared Record</p>
                                  </div>
                                </div>
                               ))
                            ) : (
                              <div className="col-span-2 py-8 flex flex-col items-center justify-center bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[2rem] text-slate-300">
                                <FileText className="w-8 h-8 mb-2 opacity-20" />
                                <p className="text-[9px] font-black uppercase tracking-widest">No Document Vault Access Shared</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="mt-10 p-6 bg-blue-50/40 rounded-[2rem] border border-blue-100 relative overflow-hidden">
                         <div className="absolute top-0 right-0 p-4 opacity-5">
                            <BrainCircuit className="w-16 h-16 text-blue-600" />
                         </div>
                         <h5 className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                           <Sparkles className="w-3.5 h-3.5" /> Comprehensive AI Assessment
                         </h5>
                         <p className="text-xs font-bold text-slate-700 leading-relaxed italic pr-12">
                           "{app.aiInsights.reasoning} Initial suggestions include {app.aiInsights.suggestions.join(', ')}."
                         </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="bg-white rounded-[3rem] p-24 border border-slate-100 text-center space-y-6 shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-200">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Queue Synchronized</p>
                <p className="text-slate-500 font-medium text-sm">No clinical appointments identified in this segment.</p>
              </div>
            </div>
          )}
        </div>

        {/* 4. SIDEBAR: REDESIGNED QUEUE STATUS OVERVIEW */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm">
            <div className="flex items-center gap-3 mb-10 pb-6 border-b border-slate-50">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
                <BarChart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Live Performance</h3>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">System Throughput</p>
              </div>
            </div>
            
            <div className="space-y-10">
              {[
                { label: 'Completed Consults', count: appointments.filter(a => a.status === 'completed').length, color: 'bg-blue-600', total: appointments.length, icon: CheckCircle2 },
                { label: 'Active Sessions', count: appointments.filter(a => a.status === 'in-progress').length, color: 'bg-teal-500', total: appointments.length, icon: Activity },
                { label: 'Registry Queue', count: appointments.filter(a => a.status === 'waiting' || a.status === 'pending' || a.status === 'confirmed').length, color: 'bg-slate-200', total: appointments.length, icon: Clock },
              ].map((stat, i) => (
                <div key={i} className="group">
                  <div className="flex justify-between items-end mb-3 px-1">
                    <div className="flex items-center gap-2">
                      <stat.icon className={`w-3.5 h-3.5 ${stat.color.includes('blue') ? 'text-blue-600' : stat.color.includes('teal') ? 'text-teal-600' : 'text-slate-400'}`} />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</span>
                    </div>
                    <span className="text-xs font-black text-slate-900">{stat.count} <span className="text-[9px] text-slate-400 font-bold ml-1">/{stat.total}</span></span>
                  </div>
                  <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden border border-slate-100 p-0.5">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${stat.color} shadow-sm`}
                      style={{ width: `${(stat.count / (stat.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-10 border-t border-slate-50 flex flex-col items-center gap-6">
              <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-2xl border-2 border-white bg-slate-50 flex items-center justify-center text-[10px] font-black text-slate-300">
                    {i === 4 ? '+8' : 'P'}
                  </div>
                ))}
              </div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] text-center max-w-[180px] leading-relaxed">
                PriorCare Multi-Agent Clinical Support Active
              </p>
            </div>
          </div>

          <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-100 relative overflow-hidden group cursor-pointer hover:bg-blue-700 transition-all">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-110 transition-transform" />
            <h3 className="text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Next Directive
            </h3>
            <p className="text-sm font-bold leading-relaxed mb-6">
              Shift analysis shows a 15% volume increase in 2 hours.
            </p>
            <button className="w-full py-3 bg-white text-blue-600 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">
              Optimize Workspace
            </button>
          </div>
        </div>
      </div>

      {/* 5. CLINICAL SESSION MODAL */}
      {showConsultModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${getSeverityStyles(showConsultModal.severity)}`}>
                  <UserCheck className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">{showConsultModal.patientName}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Clinical Registry Session</p>
                  </div>
                </div>
              </div>
              <button onClick={() => setShowConsultModal(null)} className="p-2.5 hover:bg-slate-100 rounded-full transition-all text-slate-300 hover:text-red-500">
                <XCircle className="w-7 h-7" />
              </button>
            </div>

            <div className="p-8 space-y-8">
              <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                 <h5 className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                   <Activity className="w-3 h-3" /> Reported Clinical Complaint
                 </h5>
                 <p className="text-xs font-bold text-slate-700 leading-relaxed italic pr-12">
                   "{showConsultModal.symptoms}"
                 </p>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                   <FileEdit className="w-3.5 h-3.5" /> Post-Consultation Notes & Directives
                </label>
                <textarea 
                  rows={6}
                  value={consultNotes}
                  onChange={e => setConsultNotes(e.target.value)}
                  placeholder="Analyze interaction, specify diagnosis, and outline recovery directives..."
                  className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all resize-none shadow-inner"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <button className="flex items-center justify-center gap-3 py-5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all group">
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> Issue Clinical Prescription
                 </button>
                 <button className="flex items-center justify-center gap-3 py-5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all group">
                  <UserPlus className="w-4 h-4 group-hover:scale-110 transition-transform" /> Schedule Follow-up Session
                 </button>
              </div>
            </div>

            <div className="p-8 border-t border-slate-50 bg-slate-50/30 flex justify-end gap-4">
              <button onClick={() => setShowConsultModal(null)} className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors">
                Save & Suspend Session
              </button>
              <button 
                onClick={handleFinishConsult}
                className="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-3"
              >
                <CheckCircle2 className="w-4 h-4" /> Finalize Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
