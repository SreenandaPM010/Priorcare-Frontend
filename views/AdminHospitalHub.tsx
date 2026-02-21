
import React, { useState, useMemo } from 'react';
import { 
  Hospital as HospitalIcon, 
  MapPin, 
  Users, 
  Activity, 
  Clock, 
  ShieldAlert, 
  Search, 
  Plus, 
  MoreVertical, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  ChevronRight,
  Filter,
  ArrowUpRight,
  Settings,
  Edit2,
  Trash2,
  Phone,
  Building2,
  HeartPulse
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { Hospital, User, Severity } from '../types';
import { HOSPITALS, MEDICAL_DOMAINS } from '../constants';

const AdminHospitalHub: React.FC = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>(HOSPITALS);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHospital, setEditingHospital] = useState<Hospital | null>(null);

  const appointments = storageService.getAppointments();
  const doctors = storageService.getDoctors();

  const filteredHospitals = useMemo(() => {
    return hospitals.filter(h => {
      const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLocation = locationFilter ? h.location.city === locationFilter : true;
      return matchesSearch && matchesLocation;
    });
  }, [hospitals, searchQuery, locationFilter]);

  const stats = useMemo(() => {
    return {
      totalHospitals: hospitals.length,
      totalDoctors: doctors.length,
      emergencyReady: hospitals.filter(h => h.emergencySupport).length,
      avgLoad: Math.round((appointments.length / (hospitals.reduce((acc, h) => acc + h.capacity, 0))) * 100)
    };
  }, [hospitals, doctors, appointments]);

  const getHospitalLoad = (hospitalName: string) => {
    const hospitalApps = appointments.filter(a => a.hospitalName === hospitalName && a.status !== 'completed').length;
    const hospital = hospitals.find(h => h.name === hospitalName);
    if (!hospital) return { count: 0, percentage: 0, highSeverity: 0 };
    
    const highSeverityCount = appointments.filter(a => 
      a.hospitalName === hospitalName && 
      (a.severity === Severity.HIGH || a.severity === Severity.EMERGENCY) &&
      a.status !== 'completed'
    ).length;

    return {
      count: hospitalApps,
      percentage: Math.min(100, Math.round((hospitalApps / hospital.capacity) * 100)),
      highSeverity: highSeverityCount
    };
  };

  const openEditModal = (hospital: Hospital) => {
    setEditingHospital(hospital);
    setIsModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-10 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Building2 className="w-8 h-8 text-blue-600" />
            Hospital Hub
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1 uppercase tracking-widest flex items-center gap-2">
            Infrastructure Registry <ChevronRight className="w-3 h-3" /> Facility Control
          </p>
        </div>
        <button 
          onClick={() => { setEditingHospital(null); setIsModalOpen(true); }}
          className="px-8 py-3.5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add New Facility
        </button>
      </div>

      {/* SUMMARY DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Facilities', value: stats.totalHospitals, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Staff Allocated', value: stats.totalDoctors, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Emergency Ready', value: stats.emergencyReady, icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Network Load', value: `${stats.avgLoad}%`, icon: Activity, color: 'text-teal-600', bg: 'bg-teal-50' },
        ].map((s, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:border-blue-200 transition-all">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
              <div className={`p-2 rounded-xl ${s.bg} ${s.color}`}>
                <s.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* FILTERS */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 group w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-blue-600 transition-colors" />
          <input 
            type="text" 
            placeholder="Search facility name or identifier..."
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <select 
          className="w-full md:w-64 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer hover:border-blue-600 transition-all"
          value={locationFilter}
          onChange={e => setLocationFilter(e.target.value)}
        >
          <option value="">All Locations</option>
          {Array.from(new Set(hospitals.map(h => h.location.city))).map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      {/* HOSPITAL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredHospitals.map((hospital) => {
          const load = getHospitalLoad(hospital.name);
          const isOverloaded = load.percentage > 85;

          return (
            <div key={hospital.id} className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all group flex flex-col">
              <div className="p-10 pb-6">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-[1.5rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                      <HospitalIcon className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tight">{hospital.name}</h3>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-blue-500" /> {hospital.location.city}, {hospital.location.state}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => openEditModal(hospital)} className="p-3 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all">
                    <Settings className="w-6 h-6" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Staffing</p>
                    <div className="flex items-center gap-2 text-slate-900">
                      <Users className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-black">{hospital.doctorIds.length} Physicians</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Daily Cap.</p>
                    <div className="flex items-center gap-2 text-slate-900">
                      <Activity className="w-4 h-4 text-teal-500" />
                      <span className="text-sm font-black">{hospital.capacity} Apps</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Active Registry Load</span>
                      </div>
                      <span className={`text-[10px] font-black ${isOverloaded ? 'text-red-600' : 'text-slate-900'}`}>{load.percentage}%</span>
                    </div>
                    <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                      <div 
                        className={`h-full transition-all duration-1000 ${isOverloaded ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-blue-600'}`}
                        style={{ width: `${load.percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {hospital.departments.map(dept => (
                      <span key={dept} className="px-3 py-1 bg-white border border-slate-100 text-[9px] font-black text-slate-400 uppercase tracking-widest rounded-lg">
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-auto p-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[9px] font-black uppercase tracking-widest ${
                    hospital.emergencySupport ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}>
                    {hospital.emergencySupport ? <HeartPulse className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    Emergency Unit
                  </div>
                  {load.highSeverity > 0 && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 text-orange-600 border border-orange-100 rounded-xl text-[9px] font-black uppercase tracking-widest animate-pulse">
                      <AlertTriangle className="w-3.5 h-3.5" /> {load.highSeverity} Critical
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-[10px] font-bold">{hospital.workingHours}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: ADD / EDIT HOSPITAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                  {editingHospital ? <Settings className="w-7 h-7" /> : <Plus className="w-8 h-8" />}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    {editingHospital ? 'Facility Configuration' : 'Facility Deployment'}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                    PriorCare Infrastructure Control
                  </p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-full transition-all text-slate-300">
                <XCircle className="w-8 h-8" />
              </button>
            </div>

            <div className="p-10 grid grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto no-scrollbar">
              <div className="space-y-4 col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hospital Official Name</label>
                <input 
                  type="text" 
                  defaultValue={editingHospital?.name}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-600 outline-none font-bold text-sm shadow-inner"
                  placeholder="e.g. Health Heights General"
                />
              </div>
              
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location (City)</label>
                <input 
                  type="text" 
                  defaultValue={editingHospital?.location.city}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-600 outline-none font-bold text-sm shadow-inner"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Daily Capacity</label>
                <input 
                  type="number" 
                  defaultValue={editingHospital?.capacity}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-600 outline-none font-bold text-sm shadow-inner"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Working Hours</label>
                <select className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-sm appearance-none">
                  <option>24/7</option>
                  <option>08:00 AM - 10:00 PM</option>
                  <option>09:00 AM - 06:00 PM</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Emergency Support</label>
                <div className="flex gap-2">
                   {['Enabled', 'Disabled'].map(opt => (
                     <button 
                       key={opt}
                       className={`flex-1 py-4 border rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                         (editingHospital?.emergencySupport && opt === 'Enabled') || (!editingHospital?.emergencySupport && opt === 'Disabled') 
                           ? 'bg-red-600 text-white border-red-600' 
                           : 'bg-slate-50 border-slate-200 text-slate-400'
                       }`}
                     >
                       {opt}
                     </button>
                   ))}
                </div>
              </div>

              <div className="col-span-2 pt-6 border-t border-slate-50">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-4 block">Medical Departments</label>
                <div className="grid grid-cols-3 gap-3">
                  {MEDICAL_DOMAINS.map(domain => (
                    <div key={domain} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                       <input 
                         type="checkbox" 
                         defaultChecked={editingHospital?.departments.includes(domain)}
                         className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                       />
                       <span className="text-[10px] font-bold text-slate-600 truncate">{domain}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-10 border-t border-slate-50 bg-slate-50/50 flex justify-end gap-4">
              <button onClick={() => setIsModalOpen(false)} className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">
                Discard Changes
              </button>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-14 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl hover:brightness-110 active:scale-95 transition-all"
              >
                {editingHospital ? 'Commit Updates' : 'Deploy Facility'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHospitalHub;
