
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  Activity, 
  Stethoscope, 
  ChevronRight, 
  Calendar,
  ShieldCheck,
  AlertTriangle,
  Award
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { Severity } from '../types';

const DoctorAnalytics: React.FC = () => {
  const appointments = storageService.getAppointments();

  const workloadData = [
    { name: '8AM', count: 4 }, { name: '10AM', count: 12 }, { name: '12PM', count: 8 }, { name: '2PM', count: 14 }, { name: '4PM', count: 6 }
  ];

  const distributionData = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(Severity).forEach(s => counts[s] = 0);
    appointments.forEach(a => counts[a.severity]++);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [appointments]);

  const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            Clinical Insights
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1 uppercase tracking-widest flex items-center gap-2">
            Performance Registry <ChevronRight className="w-3 h-3" /> May 2024
          </p>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-600 hover:border-blue-600 transition-all shadow-sm">
            Export Dataset
          </button>
          <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
            Full Audit
          </button>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Patient Retention', value: '94.2%', icon: Users, color: 'text-blue-600', trend: '+2.4%' },
          { label: 'Avg Consult Time', value: '18m', icon: Clock, color: 'text-teal-600', trend: '-1.5m' },
          { label: 'Clinical Accuracy', value: '99.8%', icon: ShieldCheck, color: 'text-indigo-600', trend: 'Stable' },
          { label: 'Session Intensity', value: 'High', icon: Activity, color: 'text-orange-600', trend: '+12%' },
        ].map((m, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
              <m.icon className="w-12 h-12" />
            </div>
            <div className="flex items-center gap-3 mb-6">
               <div className={`p-2.5 rounded-xl bg-slate-50 ${m.color}`}>
                  <m.icon className="w-5 h-5" />
               </div>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.label}</span>
            </div>
            <div className="flex items-end justify-between">
              <p className="text-3xl font-black text-slate-900">{m.value}</p>
              <span className={`text-[9px] font-black px-2 py-1 rounded-lg ${m.trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'}`}>
                {m.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* WORKLOAD HUB (Moved from dashboard) */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-600" />
                Registry Workload Hub
              </h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5">Consultation Density Projection</p>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={workloadData}>
                <defs>
                  <linearGradient id="colorWorkload" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase' }}
                />
                <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorWorkload)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CASE DISTRIBUTION */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center">
          <div className="w-full mb-8">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              Case Priority
            </h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5">Severity Distribution Index</p>
          </div>
          <div className="h-64 w-full relative">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-900">{appointments.length}</span>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total Cases</span>
            </div>
          </div>
          <div className="w-full space-y-3 mt-8">
            {distributionData.map((r, i) => (
              <div key={i} className="flex justify-between items-center px-4 py-2 bg-slate-50/50 rounded-xl border border-slate-100/50">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}} />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{r.name}</span>
                </div>
                <span className="text-xs font-black text-slate-900">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: CLINICAL EFFICIENCY */}
      <div className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-slate-200">
        <div className="absolute bottom-0 right-0 p-12 opacity-5">
           <Award className="w-64 h-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 relative z-10">
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase tracking-[0.3em] text-blue-400">Clinical Leadership</h4>
            <h2 className="text-3xl font-black tracking-tight">System-Wide Performance Benchmarks</h2>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              PriorCare analytics engine aggregates anonymized patient data to provide comparative efficiency markers against network averages.
            </p>
          </div>
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-2 gap-8">
             {[
               { label: 'Patient Satisfaction', val: '4.9/5', desc: 'Registry average' },
               { label: 'Wait Time Reduction', val: '22%', desc: 'Post-AI integration' },
               { label: 'Emergency Handover', val: '< 4m', desc: 'Critical threshold' },
               { label: 'Care Continuity', val: '88%', desc: 'Follow-up success' },
             ].map((b, i) => (
               <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all">
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">{b.label}</p>
                  <p className="text-2xl font-black text-blue-400">{b.val}</p>
                  <p className="text-[9px] font-bold text-slate-600 mt-2 italic">{b.desc}</p>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorAnalytics;
