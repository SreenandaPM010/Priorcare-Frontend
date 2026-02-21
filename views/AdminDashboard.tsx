
import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Users, 
  Hospital, 
  TrendingUp, 
  ShieldCheck, 
  MessageSquare,
  AlertCircle,
  Activity,
  Star,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { storageService } from '../services/storageService';
import { User } from '../types';

const AdminDashboard: React.FC = () => {
  const [doctors, setDoctors] = useState<User[]>(storageService.getDoctors());
  
  const stats = [
    { label: 'Active Patients', value: '1,248', change: '+12%', icon: Users },
    { label: 'Licensed Doctors', value: doctors.length.toString(), change: '+2', icon: ShieldCheck },
    { label: 'Network Hospitals', value: '8', change: 'Stable', icon: Hospital },
    { label: 'AI Accuracy', value: '98.4%', change: '+0.5%', icon: TrendingUp },
  ];

  const usageData = [
    { month: 'Jan', patients: 400, bookings: 240 },
    { month: 'Feb', patients: 520, bookings: 310 },
    { month: 'Mar', patients: 680, bookings: 450 },
    { month: 'Apr', patients: 800, bookings: 600 },
    { month: 'May', patients: 1100, bookings: 950 },
  ];

  const roleDistribution = [
    { name: 'Patients', value: 75 },
    { name: 'Doctors', value: 20 },
    { name: 'Admins', value: 5 },
  ];

  const COLORS = ['#0d9488', '#3b82f6', '#64748b'];

  const toggleTopRated = (doctorId: string, current: boolean) => {
    storageService.updateDoctorStatus(doctorId, !current);
    setDoctors(storageService.getDoctors());
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">System Administration</h1>
          <p className="text-slate-500 font-medium">Global overview and infrastructure control.</p>
        </div>
        <button className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
          <Settings className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-slate-50 rounded-xl text-teal-600">
                <s.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900">{s.value}</p>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.change.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-500'}`}>
              {s.change} vs last month
            </span>
          </div>
        ))}
      </div>

      {/* Doctor Management Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              Doctor Registry & Promotion
            </h3>
            <p className="text-slate-400 text-xs font-medium mt-1">Manage featured doctors for the patient discovery portal.</p>
          </div>
          <span className="text-[10px] bg-teal-50 text-teal-600 px-3 py-1 rounded-full font-black uppercase tracking-widest">
            {doctors.filter(d => d.isTopRated).length} Featured
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Physician</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Specialization</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rating</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Promotion Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {doctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100">
                        <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-black text-slate-900">{doc.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{doc.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black uppercase text-slate-500 tracking-widest">
                      {doc.specialization}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      <span className="font-bold text-slate-700 text-sm">{doc.rating || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4 text-right">
                    <button 
                      onClick={() => toggleTopRated(doc.id, !!doc.isTopRated)}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        doc.isTopRated 
                        ? 'bg-amber-100 text-amber-700 hover:bg-red-50 hover:text-red-600' 
                        : 'bg-slate-100 text-slate-400 hover:bg-teal-600 hover:text-white'
                      }`}
                    >
                      {doc.isTopRated ? 'Remove Featured' : 'Feature Doctor'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 className="font-black text-slate-900 mb-8 flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" />
            Platform Growth Metrics
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageData}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="patients" fill="#0d9488" radius={[6, 6, 0, 0]} barSize={24} />
                <Bar dataKey="bookings" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center">
          <h3 className="font-black text-slate-900 mb-8 w-full">User Composition</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {roleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4 w-full mt-4">
            {roleDistribution.map((r, i) => (
              <div key={i} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i]}} />
                  <span className="text-slate-500 font-bold">{r.name}</span>
                </div>
                <span className="font-black text-slate-900">{r.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
