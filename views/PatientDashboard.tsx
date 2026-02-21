
import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Star,
  Users,
  ArrowUpRight,
  Filter,
  Clock,
  Calendar
} from 'lucide-react';
import { MEDICAL_DOMAINS } from '../constants';
import { Appointment, User } from '../types';
import { storageService } from '../services/storageService';
import BookingPage from './BookingPage';

interface PatientDashboardProps {
  user: User;
  onNavigate?: (tab: string) => void;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ user, onNavigate }) => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [doctors] = useState<User[]>(storageService.getDoctors());

  const handleBookingComplete = (newApp: Appointment) => {
    storageService.saveAppointment(newApp);
    setIsBookingOpen(false);
  };

  // Filter logic for the curated doctor registry
  const vettedDoctors = doctors.filter(doc => 
    doc.isTopRated && 
    (!selectedDomain || doc.specialization === selectedDomain) &&
    (doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
     doc.specialization?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (isBookingOpen) {
    return <BookingPage user={user} onBack={() => setIsBookingOpen(false)} onComplete={handleBookingComplete} onNavigate={onNavigate} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-10 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="flex-initial min-w-fit">
            <p className="text-slate-500 font-medium text-lg">Welcome back, {user.name}.</p>
          </div>
          
          <div className="flex flex-1 items-stretch w-full gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 w-6 h-6 group-focus-within:text-blue-600 transition-colors" />
              <input 
                type="text" 
                placeholder="Search verified specialists..."
                className="w-full pl-16 pr-14 py-6 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-0 focus:border-blue-600 outline-none transition-all font-bold text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="absolute right-5 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-50 rounded-xl text-slate-400">
                <Filter className="w-6 h-6" />
              </button>
            </div>
            <button 
              onClick={() => setIsBookingOpen(true)}
              className="group flex items-center gap-3 px-10 py-6 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 active:scale-95 whitespace-nowrap"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              New Appointment
            </button>
          </div>
        </div>

        {/* Specialization Domain Boxes - Single Row Horizontal Slide */}
        <div className="relative">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-4 scroll-smooth">
            <button 
              onClick={() => setSelectedDomain(null)}
              className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border whitespace-nowrap flex-shrink-0 ${
                !selectedDomain 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-200' 
                  : 'bg-white border-slate-200 text-slate-400 hover:border-blue-600 hover:text-blue-600'
              }`}
            >
              All Domains
            </button>
            {MEDICAL_DOMAINS.map((domain) => (
              <button 
                key={domain} 
                onClick={() => setSelectedDomain(domain)}
                className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border whitespace-nowrap flex-shrink-0 ${
                  selectedDomain === domain 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-100' 
                    : 'bg-white border-slate-200 text-slate-400 hover:border-blue-600 hover:text-blue-600'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
          <style>{`
            .no-scrollbar::-webkit-scrollbar { display: none; }
            .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          `}</style>
        </div>
      </div>

      {/* Specialist Registry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {vettedDoctors.length > 0 ? (
          vettedDoctors.map((doc) => (
            <div key={doc.id} className="bg-white border border-slate-100 p-8 rounded-2xl shadow-sm hover:shadow-2xl hover:border-blue-100 transition-all group relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex items-start justify-between mb-8 relative z-10">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-slate-50 shadow-md group-hover:scale-110 transition-transform duration-500 bg-slate-100">
                  <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100 shadow-sm">
                  <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-600" />
                  <span className="text-xs font-black text-amber-700">{doc.rating}</span>
                </div>
              </div>

              <div className="relative z-10 flex-1 space-y-4">
                <div>
                  <h4 className="font-black text-slate-900 leading-tight text-xl tracking-tight group-hover:text-blue-600 transition-colors">{doc.name}</h4>
                  <p className="text-[11px] font-black text-blue-600 uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {doc.specialization}
                  </p>
                </div>
                
                <div className="pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-3 text-slate-500">
                    <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center">
                      <Clock className="w-4.5 h-4.5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Next Available</p>
                      <p className="text-sm font-black text-slate-900">{doc.availableSlots?.[0] || 'Check Schedule'}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between pt-4">
                  <div className="flex -space-x-3">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-xl border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400 shadow-sm">
                        {i === 3 ? '+12' : <Users className="w-3 h-3" />}
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => setIsBookingOpen(true)}
                    className="p-4 bg-slate-900 text-white rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 hover:shadow-blue-200 group-hover:scale-105"
                  >
                    <ArrowUpRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white border border-slate-100 rounded-[2.5rem] p-24 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-slate-200 shadow-inner">
              <Search className="w-10 h-10" />
            </div>
            <p className="text-slate-400 font-black text-sm uppercase tracking-widest">No matching specialists identified.</p>
            <p className="text-slate-400 font-medium text-xs mt-2 italic">Try refining your search query or choosing a different domain.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
