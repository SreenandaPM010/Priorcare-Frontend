
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Star, 
  Stethoscope, 
  Hospital, 
  Activity, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileCheck,
  Award,
  Filter,
  ChevronRight,
  ShieldCheck,
  UserPlus,
  Trash2,
  Edit2,
  Upload,
  BarChart3,
  ExternalLink
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { User, UserRole } from '../types';
import { MEDICAL_DOMAINS, HOSPITALS } from '../constants';

const AdminDoctorRegistry: React.FC = () => {
  const [doctors, setDoctors] = useState<User[]>(storageService.getDoctors());
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [hospitalFilter, setHospitalFilter] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<'grid' | 'table'>('grid');

  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            doc.specialization?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDomain = domainFilter ? doc.specialization === domainFilter : true;
      const matchesStatus = statusFilter ? doc.status === statusFilter : true;
      const matchesHospital = hospitalFilter ? doc.hospitalAffiliation === hospitalFilter : true;
      return matchesSearch && matchesDomain && matchesStatus && matchesHospital;
    });
  }, [doctors, searchQuery, domainFilter, statusFilter, hospitalFilter]);

  const handleUpdateStatus = (id: string, status: User['status']) => {
    const updated = doctors.map(d => d.id === id ? { ...d, status } : d);
    setDoctors(updated);
    // Persist logic would go here if backend existed
  };

  const openAddModal = () => {
    setEditingDoctor(null);
    setIsModalOpen(true);
  };

  const openEditModal = (doc: User) => {
    setEditingDoctor(doc);
    setIsModalOpen(true);
  };

  const getStatusColor = (status?: string) => {
    switch(status) {
      case 'Active': return 'bg-green-100 text-green-700 border-green-200';
      case 'On Leave': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Suspended': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Stethoscope className="w-8 h-8 text-blue-600" />
            Doctor Registry
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1 uppercase tracking-widest flex items-center gap-2">
            Professional Management <ChevronRight className="w-3 h-3" /> Credentials & Performance
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-slate-100 p-1 rounded-xl flex">
             <button 
               onClick={() => setActiveView('grid')}
               className={`p-2 rounded-lg transition-all ${activeView === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
             >
               <BarChart3 className="w-5 h-5" />
             </button>
             <button 
               onClick={() => setActiveView('table')}
               className={`p-2 rounded-lg transition-all ${activeView === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
             >
               <Filter className="w-5 h-5" />
             </button>
          </div>
          <button 
            onClick={openAddModal}
            className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" /> Add New Physician
          </button>
        </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-blue-600 transition-colors" />
          <input 
            type="text" 
            placeholder="Search by name or clinical area..."
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <select 
            className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
            value={domainFilter}
            onChange={e => setDomainFilter(e.target.value)}
          >
            <option value="">All Specializations</option>
            {MEDICAL_DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select 
            className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
            value={hospitalFilter}
            onChange={e => setHospitalFilter(e.target.value)}
          >
            <option value="">All Hospitals</option>
            {HOSPITALS.map(h => <option key={h.id} value={h.name}>{h.name}</option>)}
          </select>
          <select 
            className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {activeView === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDoctors.map(doc => (
            <div key={doc.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all flex flex-col group">
              <div className="p-8 pb-0">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-3xl overflow-hidden border-2 border-slate-50 shadow-sm">
                      <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">{doc.name}</h3>
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1.5 mt-1">
                        <Award className="w-3.5 h-3.5" /> {doc.specialization}
                      </p>
                    </div>
                  </div>
                  <div className="relative group/menu">
                    <button className="p-2.5 text-slate-300 hover:text-slate-900 bg-slate-50 rounded-xl transition-all">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    <div className="absolute right-0 top-12 w-48 bg-white border border-slate-100 rounded-2xl shadow-2xl z-20 opacity-0 group-hover/menu:opacity-100 pointer-events-none group-hover/menu:pointer-events-auto transition-all p-2">
                      <button onClick={() => openEditModal(doc)} className="w-full flex items-center gap-3 px-4 py-2.5 text-[10px] font-black text-slate-600 uppercase tracking-widest hover:bg-slate-50 rounded-xl">
                        <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                      </button>
                      <button className="w-full flex items-center gap-3 px-4 py-2.5 text-[10px] font-black text-slate-600 uppercase tracking-widest hover:bg-slate-50 rounded-xl">
                        <Clock className="w-3.5 h-3.5" /> Manage Slots
                      </button>
                      <div className="h-px bg-slate-50 my-1" />
                      <button 
                        onClick={() => handleUpdateStatus(doc.id, 'Suspended')}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-[10px] font-black text-red-600 uppercase tracking-widest hover:bg-red-50 rounded-xl"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Suspend
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                   <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Affiliation</p>
                      <p className="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
                        <Hospital className="w-3 h-3 text-blue-500" /> {doc.hospitalAffiliation}
                      </p>
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getStatusColor(doc.status)}`}>
                        {doc.status}
                      </span>
                   </div>
                </div>

                {/* Performance Metrics Section */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-blue-500" />
                      Performance Audit
                    </h4>
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                      {doc.totalConsultations} Cases
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Satisfaction</span>
                        <span className="text-[10px] font-black text-slate-900">{doc.performance?.patientSatisfaction}/5</span>
                      </div>
                      <div className="w-full bg-slate-50 h-1 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-400 rounded-full" 
                          style={{ width: `${(doc.performance?.patientSatisfaction || 0) * 20}%` }} 
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">High Severity</span>
                        <span className="text-[10px] font-black text-slate-900">{doc.performance?.highSeverityHandling}%</span>
                      </div>
                      <div className="w-full bg-slate-50 h-1 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full" 
                          style={{ width: `${doc.performance?.highSeverityHandling}%` }} 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between gap-2 pt-2">
                    <div className="text-center flex-1">
                      <p className="text-[10px] font-black text-slate-900">{doc.performance?.avgResponseTime}</p>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Resp. Time</p>
                    </div>
                    <div className="w-px h-8 bg-slate-100" />
                    <div className="text-center flex-1">
                      <p className="text-[10px] font-black text-slate-900">{doc.performance?.avgConsultationDuration}</p>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Duration</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-auto p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                   {doc.licenseVerified ? (
                     <div className="flex items-center gap-1.5 text-teal-600 text-[10px] font-black uppercase tracking-widest">
                       <ShieldCheck className="w-4 h-4" /> Verified
                     </div>
                   ) : (
                     <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                       <AlertCircle className="w-4 h-4" /> Pending
                     </div>
                   )}
                </div>
                <button 
                  onClick={() => openEditModal(doc)}
                  className="px-4 py-2 bg-white border border-slate-200 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all flex items-center gap-2"
                >
                  Deep Audit <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Physician Identity</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit & Domain</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Satisfaction</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Registry Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredDoctors.map(doc => (
                <tr key={doc.id} className="group hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-100 shadow-sm">
                        <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 tracking-tight">{doc.name}</p>
                        <p className="text-[10px] font-bold text-slate-400">{doc.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{doc.specialization}</p>
                      <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5">
                        <Hospital className="w-3 h-3" /> {doc.hospitalAffiliation}
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${getStatusColor(doc.status)}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-1.5">
                       <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                       <span className="text-sm font-black text-slate-700">{doc.rating}</span>
                       <span className="text-[9px] font-bold text-slate-400">/5.0</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => openEditModal(doc)}
                      className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL: ADD / EDIT DOCTOR */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                  {editingDoctor ? <Edit2 className="w-6 h-6" /> : <Plus className="w-8 h-8" />}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    {editingDoctor ? 'Update Registry Entry' : 'New Physician Enrollment'}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                    Platform Credentialing System
                  </p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-full transition-all text-slate-300">
                <XCircle className="w-8 h-8" />
              </button>
            </div>

            <div className="p-10 grid grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto no-scrollbar">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
                <input 
                  type="text" 
                  defaultValue={editingDoctor?.name}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-600 outline-none font-bold text-sm shadow-inner"
                  placeholder="e.g. Dr. Thomas Stark"
                />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Specialization</label>
                <select 
                  defaultValue={editingDoctor?.specialization}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-600 outline-none font-bold text-sm appearance-none"
                >
                  {MEDICAL_DOMAINS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hospital Affiliation</label>
                <select 
                  defaultValue={editingDoctor?.hospitalAffiliation}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-600 outline-none font-bold text-sm appearance-none"
                >
                  {HOSPITALS.map(h => <option key={h.id} value={h.name}>{h.name}</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Consultation Mode</label>
                <div className="flex gap-2">
                   {['Online', 'In-person', 'Both'].map(mode => (
                     <button 
                       key={mode}
                       className="flex-1 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-blue-600 transition-all"
                     >
                       {mode}
                     </button>
                   ))}
                </div>
              </div>

              {/* License Upload Simulation */}
              <div className="col-span-2 pt-6 border-t border-slate-50">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-4 block">Medical License & Credentials</label>
                 <div className="p-8 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 flex flex-col items-center justify-center gap-4 group cursor-pointer hover:border-blue-300 hover:bg-white transition-all">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm group-hover:text-blue-600 transition-colors">
                       <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-center">
                       <p className="text-xs font-black text-slate-900 tracking-tight">Drop medical certification files here</p>
                       <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">PDF, JPG (Max 5MB)</p>
                    </div>
                    {editingDoctor?.licenseVerified && (
                      <div className="mt-2 flex items-center gap-2 px-3 py-1 bg-teal-50 text-teal-600 rounded-lg text-[10px] font-black uppercase border border-teal-100 animate-in zoom-in-95">
                        <FileCheck className="w-4 h-4" /> Credentials Verified
                      </div>
                    )}
                 </div>
              </div>
            </div>

            <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex justify-end gap-4">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900"
              >
                Discard Registry Changes
              </button>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl hover:brightness-110 active:scale-95 transition-all"
              >
                {editingDoctor ? 'Sync Profile' : 'Finalize Enrollment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctorRegistry;
