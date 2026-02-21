
import React from 'react';
import { 
  Calendar, 
  User as UserIcon, 
  BarChart3, 
  MessageSquare,
  Hospital,
  Settings,
  ClipboardList,
  Activity,
  Stethoscope,
  FileText,
  Clock
} from 'lucide-react';
import { UserRole } from '../types';

interface NavigationBarProps {
  role: UserRole;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  isHeaderMode?: boolean;
}

const NavigationBar: React.FC<NavigationBarProps> = ({ role, activeTab, setActiveTab, isHeaderMode }) => {
  const menuItems = {
    [UserRole.PATIENT]: [
      { id: 'booking', label: 'Booking Page', icon: Calendar },
      { id: 'chat', label: 'Doctor Connect', icon: MessageSquare },
      { id: 'records', label: 'Medical Records', icon: FileText },
      { id: 'history', label: 'History', icon: Clock },
      { id: 'profile', label: 'Profile', icon: UserIcon },
    ],
    [UserRole.DOCTOR]: [
      { id: 'appointments', label: 'Appointment Manager', icon: ClipboardList },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'chat', label: 'Consult Chat', icon: MessageSquare },
      { id: 'profile', label: 'Profile', icon: UserIcon },
    ],
    [UserRole.ADMIN]: [
      { id: 'usage_analytics', label: 'Usage Analytics', icon: Activity },
      { id: 'patient_bookings', label: 'Booking Details', icon: Calendar },
      { id: 'doctor_details', label: 'Doctor Registry', icon: Stethoscope },
      { id: 'hospital_details', label: 'Hospital Hub', icon: Hospital },
      { id: 'settings', label: 'Settings', icon: Settings },
    ]
  };

  const items = menuItems[role] || [];
  
  const getTheme = () => {
    switch(role) {
      case UserRole.PATIENT: return { active: 'text-blue-600', indicator: 'bg-blue-600' };
      case UserRole.DOCTOR: return { active: 'text-blue-600', indicator: 'bg-blue-600' };
      default: return { active: 'text-slate-900', indicator: 'bg-slate-900' };
    }
  };

  const theme = getTheme();

  if (isHeaderMode) {
    return (
      <nav className="flex items-center justify-center gap-2 h-full overflow-x-auto no-scrollbar">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`relative flex items-center h-full px-5 text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === item.id || (activeTab === 'new_booking' && item.id === 'booking')
                ? theme.active
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <item.icon className="w-3.5 h-3.5 mr-2.5" />
            <span className="hidden lg:inline">{item.label}</span>
            {(activeTab === item.id || (activeTab === 'new_booking' && item.id === 'booking')) && (
              <div className={`absolute bottom-0 left-2 right-2 h-1 ${theme.indicator} rounded-t-full`} />
            )}
          </button>
        ))}
      </nav>
    );
  }

  return (
    <div className="w-full bg-white border-b sticky top-16 z-20 shadow-sm overflow-x-auto no-scrollbar">
      <div className="max-w-7xl mx-auto px-6 flex justify-center">
        <nav className="flex items-center gap-2">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex items-center px-8 py-5 text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === item.id || (activeTab === 'new_booking' && item.id === 'booking')
                  ? theme.active
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <item.icon className="w-4 h-4 mr-3" />
              {item.label}
              {(activeTab === item.id || (activeTab === 'new_booking' && item.id === 'booking')) && (
                <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 ${theme.indicator} rounded-t-full`} />
              )}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default NavigationBar;
