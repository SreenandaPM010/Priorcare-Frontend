import React, { useState, useMemo } from 'react';
import { 
  User as UserIcon, 
  MapPin, 
  ShieldCheck, 
  Phone, 
  Calendar,
  CreditCard,
  Heart,
  Siren,
  Activity,
  Fingerprint,
  Globe,
  Clock,
  Trash2,
  X,
  Bell,
  Languages,
  Moon,
  Sun,
  LogOut,
  AlertCircle,
  Lock,
  Download,
  LifeBuoy,
  FileText,
  Type,
  Eye,
  Smartphone,
  ShieldAlert,
  Key,
  SmartphoneNfc,
  ExternalLink
} from 'lucide-react';
import { User } from '../types';

interface ProfilePageProps {
  user: User;
  onLogout: () => void;
}

type TabType = 'personal' | 'medical' | 'settings';

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<TabType>('personal');
  const [isEditing, setIsEditing] = useState(false);
  
  // Settings States
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [twoFactor, setTwoFactor] = useState(true);
  const [aiConsent, setAiConsent] = useState(true);
  const [notifications, setNotifications] = useState({ 
    appointments: true, 
    messages: true,
    prescriptions: true,
    followUps: true 
  });
  
  const [profileData, setProfileData] = useState({
    name: user.name,
    dob: '1995-06-12',
    gender: 'Male',
    bloodGroup: user.bloodGroup || 'O+',
    phone: '+1 (555) 012-3456',
    email: user.email,
    address: '123 Medical Way',
    city: 'San Francisco',
    state: 'CA',
    pin: '94107',
    emergencyName: 'Mary Doe',
    emergencyPhone: '+1 (555) 999-8888',
    emergencyRelation: 'Spouse',
  });

  const [tempData, setTempData] = useState({ ...profileData });
  const patientId = useMemo(() => `PC-ID-${user.id.toUpperCase().slice(0, 6)}`, [user.id]);

  const handleEditToggle = () => {
    if (!isEditing) setTempData({ ...profileData });
    setIsEditing(!isEditing);
  };

  const handleCancel = () => {
    setProfileData({ ...tempData });
    setIsEditing(false);
  };

  const handleSave = () => setIsEditing(false);

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const InfoRow = ({ label, value, name, icon: Icon, editable = true }: { label: string, value: string, name: string, icon: any, editable?: boolean }) => (
    <div className="flex items-center justify-between py-1 border-b border-[#f1f3f4] last:border-0 min-h-[36px]">
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-[12px] font-medium text-slate-500 whitespace-nowrap">{label}:</span>
      </div>
      {isEditing && editable ? (
        <input
          type="text"
          value={value}
          onChange={(e) => handleInputChange(name, e.target.value)}
          className="text-[12px] font-normal text-slate-900 bg-white border border-[#dadce0] rounded px-2 py-0.5 w-1/2 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
        />
      ) : (
        <span className="text-[12px] font-normal text-slate-900 truncate max-w-[180px]">{value}</span>
      )}
    </div>
  );

  const Card: React.FC<{ title: string; icon: any; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
    <div className="bg-white border border-[#dadce0] rounded-lg p-3 flex flex-col h-full shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-2 border-b border-[#f8f9fa] pb-1.5">
        <Icon className="w-3.5 h-3.5 text-blue-600" />
        <h3 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">{title}</h3>
      </div>
      <div className="flex-1 space-y-0.5">
        {children}
      </div>
    </div>
  );

  const Toggle = ({ active, onToggle }: { active: boolean, onToggle: () => void }) => (
    <button 
      type="button"
      onClick={(e) => { 
        e.preventDefault();
        e.stopPropagation(); 
        onToggle(); 
      }}
      className={`w-10 h-6 rounded-full transition-colors relative shrink-0 focus:outline-none flex items-center ${active ? 'bg-blue-600' : 'bg-slate-300'}`}
    >
      <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 shadow-sm transform ${active ? 'translate-x-4' : 'translate-x-0'}`} />
    </button>
  );

  const ActionRow = ({ label, icon: Icon, action, danger = false }: { label: string, icon: any, action: string, danger?: boolean }) => (
    <div className="flex items-center justify-between py-1 border-b border-[#f1f3f4] last:border-0 min-h-[36px]">
      <div className="flex items-center gap-2">
        <Icon className={`w-3.5 h-3.5 ${danger ? 'text-red-400' : 'text-slate-400'}`} />
        <span className="text-[12px] font-medium text-slate-500">{label}</span>
      </div>
      <button className={`text-[10px] font-bold ${danger ? 'text-red-600' : 'text-blue-600'} hover:underline uppercase tracking-widest`}>
        {action}
      </button>
    </div>
  );

  const ToggleRow = ({ label, icon: Icon, active, onToggle }: { label: string, icon: any, active: boolean, onToggle: () => void }) => (
    <div className="flex items-center justify-between py-1 border-b border-[#f1f3f4] last:border-0 min-h-[36px]">
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-[12px] font-medium text-slate-500">{label}</span>
      </div>
      <Toggle active={active} onToggle={onToggle} />
    </div>
  );

  return (
    <div className="h-[calc(100vh-64px)] bg-[#f8f9fa] font-['Inter'] animate-in fade-in duration-500 flex flex-col overflow-hidden">
      
      {/* Integrated Tab Navigation & Global Actions Bar */}
      <div className="bg-white border-b border-[#dadce0] px-8 shrink-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex gap-10">
            {(['personal', 'medical', 'settings'] as TabType[]).map((tab) => (
              <button
                key={tab}
                disabled={isEditing && activeTab !== tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 text-[13px] font-bold transition-all relative ${
                  activeTab === tab ? 'text-blue-600' : 'text-slate-400 hover:text-slate-700'
                } ${isEditing && activeTab !== tab ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {tab === 'personal' ? 'Personal Info' : tab === 'medical' ? 'Medical History' : 'Settings'}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full shadow-[0_-2px_6px_rgba(37,99,235,0.3)]" />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {activeTab !== 'settings' && (
              isEditing ? (
                <>
                  <button 
                    onClick={handleSave} 
                    className="px-4 py-1.5 bg-blue-600 text-white rounded-md text-[12px] font-bold hover:bg-blue-700 transition-all border border-blue-600 shadow-sm"
                  >
                    Save Changes
                  </button>
                  <button 
                    onClick={handleCancel} 
                    className="px-4 py-1.5 bg-white border border-[#dadce0] text-slate-600 rounded-md text-[12px] font-bold hover:bg-slate-50 transition-all flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </>
              ) : (
                <button 
                  onClick={handleEditToggle} 
                  className="px-4 py-1.5 bg-white border border-blue-600 text-blue-600 rounded-md text-[12px] font-bold hover:bg-blue-50 transition-all"
                >
                  Update Profile
                </button>
              )
            )}
            
            <button 
              onClick={onLogout} 
              className="px-4 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-md text-[12px] font-bold hover:bg-slate-50 transition-all flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#f8f9fa]">
        <div className="max-w-6xl mx-auto px-8 py-4">
          <div className={`grid grid-cols-1 md:grid-cols-2 ${activeTab === 'settings' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-4`}>
            
            {activeTab === 'personal' && (
              <>
                <Card title="Account Details" icon={Fingerprint}>
                  <InfoRow label="Patient ID" value={patientId} name="id" icon={ShieldCheck} editable={false} />
                  <InfoRow label="Phone" value={profileData.phone} name="phone" icon={Phone} />
                  <InfoRow label="Birth Date" value={profileData.dob} name="dob" icon={Calendar} />
                  <InfoRow label="Gender" value={profileData.gender} name="gender" icon={UserIcon} />
                </Card>

                <Card title="Clinical Identity" icon={CreditCard}>
                  <InfoRow label="Blood Group" value={profileData.bloodGroup} name="bloodGroup" icon={Activity} />
                  <InfoRow label="Last Checkup" value="May 10, 2024" name="lastCheckup" icon={Clock} editable={false} />
                  <InfoRow label="Allergies" value="Penicillin" name="allergies" icon={AlertCircle} />
                  <InfoRow label="Insurance" value="HealthGuard Premium" name="insurance" icon={ShieldCheck} />
                </Card>

                <Card title="Residential Address" icon={MapPin}>
                  <InfoRow label="Street" value={profileData.address} name="address" icon={MapPin} />
                  <InfoRow label="City" value={profileData.city} name="city" icon={Globe} />
                  <InfoRow label="State" value={profileData.state} name="state" icon={MapPin} />
                  <InfoRow label="Pin code" value={profileData.pin} name="pin" icon={MapPin} />
                </Card>

                <Card title="In Case of Emergency" icon={Siren}>
                  <InfoRow label="Name" value={profileData.emergencyName} name="emergencyName" icon={UserIcon} />
                  <InfoRow label="Relationship" value={profileData.emergencyRelation} name="emergencyRelation" icon={Heart} />
                  <InfoRow label="Phone" value={profileData.emergencyPhone} name="emergencyPhone" icon={Phone} />
                </Card>
              </>
            )}

            {activeTab === 'medical' && (
              <>
                <Card title="Ongoing Treatment" icon={Activity}>
                  <InfoRow label="Therapy" value="Respiratory Therapy" name="therapy" icon={Calendar} />
                  <InfoRow label="Clinician" value="Dr. Marcus Chen" name="clinician" icon={UserIcon} />
                  <InfoRow label="Session" value="4 of 12" name="session" icon={Clock} />
                </Card>
                <Card title="Recent Prescriptions" icon={Activity}>
                  <InfoRow label="Albuterol" value="Daily (Inhaler)" name="p1" icon={Activity} />
                  <InfoRow label="Amoxicillin" value="Twice Daily" name="p2" icon={Activity} />
                  <InfoRow label="Vitamins" value="Multivitamin D3" name="p3" icon={Heart} />
                </Card>
              </>
            )}

            {activeTab === 'settings' && (
              <>
                <Card title="Account Settings" icon={Lock}>
                  <ActionRow label="Change password" icon={Key} action="Update" />
                  <ActionRow label="Update email / mobile number" icon={Smartphone} action="Edit" />
                  <ActionRow label="Logout from all devices" icon={LogOut} action="Terminate" danger />
                </Card>

                <Card title="Privacy & Data Control" icon={ShieldCheck}>
                  <ActionRow label="Control doc access" icon={Eye} action="Manage" />
                  <ActionRow label="Manage sharing permissions" icon={Globe} action="Edit" />
                  <ActionRow label="Download my data" icon={Download} action="Export" />
                  <ActionRow label="Revoke doctor access" icon={ShieldAlert} action="Review" danger />
                  <ToggleRow 
                    label="AI assessment" 
                    icon={Activity} 
                    active={aiConsent} 
                    onToggle={() => setAiConsent(!aiConsent)} 
                  />
                </Card>

                <Card title="Notifications" icon={Bell}>
                  <ToggleRow 
                    label="Appointments" 
                    icon={Calendar} 
                    active={notifications.appointments} 
                    onToggle={() => setNotifications(n => ({...n, appointments: !n.appointments}))} 
                  />
                  <ToggleRow 
                    label="Messages" 
                    icon={SmartphoneNfc} 
                    active={notifications.messages} 
                    onToggle={() => setNotifications(n => ({...n, messages: !n.messages}))} 
                  />
                  <ToggleRow 
                    label="Prescriptions" 
                    icon={FileText} 
                    active={notifications.prescriptions} 
                    onToggle={() => setNotifications(n => ({...n, prescriptions: !n.prescriptions}))} 
                  />
                  <ToggleRow 
                    label="Follow-ups" 
                    icon={Clock} 
                    active={notifications.followUps} 
                    onToggle={() => setNotifications(n => ({...n, followUps: !n.followUps}))} 
                  />
                </Card>

                <Card title="Security" icon={ShieldCheck}>
                  <ToggleRow 
                    label="Two-factor auth" 
                    icon={Smartphone} 
                    active={twoFactor} 
                    onToggle={() => setTwoFactor(!twoFactor)} 
                  />
                  <ActionRow label="Active sessions" icon={Activity} action="View" />
                  <div className="flex items-center justify-between py-1 last:border-0 min-h-[36px]">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[12px] font-medium text-slate-500">Last login</span>
                    </div>
                    <span className="text-[11px] text-slate-400">10:42 AM</span>
                  </div>
                </Card>

                <Card title="Accessibility" icon={Type}>
                  <div className="flex items-center justify-between py-1 border-b border-[#f1f3f4] min-h-[36px]">
                    <div className="flex items-center gap-2">
                      <Type className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[12px] font-medium text-slate-500">Font size</span>
                    </div>
                    <select className="text-[11px] font-bold text-blue-600 bg-transparent border-none outline-none cursor-pointer">
                      <option value="Standard">Standard</option>
                      <option>Large</option>
                    </select>
                  </div>
                  <ToggleRow 
                    label="High contrast" 
                    icon={Eye} 
                    active={highContrast} 
                    onToggle={() => setHighContrast(!highContrast)} 
                  />
                  <ToggleRow 
                    label="Dark mode" 
                    icon={Moon} 
                    active={isDarkMode} 
                    onToggle={() => setIsDarkMode(!isDarkMode)} 
                  />
                </Card>

                <Card title="Support" icon={LifeBuoy}>
                  <ActionRow label="Technical issue" icon={AlertCircle} action="Open" />
                  <ActionRow label="Contact support" icon={Phone} action="Call" />
                  <ActionRow label="FAQ" icon={LifeBuoy} action="Visit" />
                  <div className="flex items-center justify-between py-1 last:border-0 min-h-[36px]">
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[12px] font-medium text-slate-500">Policy</span>
                    </div>
                    <button className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1 uppercase">
                      View <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </Card>

                {/* Prominent Red Deactivate Button Centered at the Bottom */}
                <div className="col-span-full flex flex-col items-center justify-center pt-6 pb-2">
                  <button className="bg-red-600 text-white px-10 py-3.5 rounded-xl text-[12px] font-bold hover:bg-red-700 transition-all flex items-center gap-2 shadow-xl shadow-red-100 active:scale-95 group uppercase tracking-widest">
                    <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" /> 
                    Deactivate account
                  </button>
                  <p className="text-[10px] text-slate-400 mt-3 italic px-4 leading-relaxed max-w-sm text-center">
                    Deactivating archives your clinical history. 30-day reversible window applies.
                  </p>
                </div>
              </>
            )}

          </div>

          {/* Secure Note Footer */}
          <div className="mt-6 pt-4 border-t border-[#dadce0] flex flex-col items-center pb-8 opacity-30">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em]">
              PriorCare Clinical Registry • HIPAA Compliant
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;