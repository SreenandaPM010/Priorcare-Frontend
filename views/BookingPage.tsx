import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  ChevronRight, 
  Loader2, 
  Clock, 
  Sparkles, 
  FileText, 
  ShieldCheck,
  User as UserIcon,
  Activity,
  CheckCircle,
  History,
  CloudUpload,
  X
} from 'lucide-react';
import { MOCK_DOCTORS, HOSPITALS, MEDICAL_DOMAINS } from '../constants';
import { Appointment, Severity, User as UserType, MedicalRecord } from '../types';
import { analyzeSeverity } from '../services/geminiService';
import { storageService } from '../services/storageService';

interface BookingPageProps {
  user: UserType;
  onBack: () => void;
  onComplete: (app: Appointment) => void;
  onNavigate?: (tab: string) => void;
}

const BookingPage: React.FC<BookingPageProps> = ({ user, onBack, onComplete, onNavigate }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [finalApp, setFinalApp] = useState<Appointment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: user.name,
    age: user.age || '',
    gender: '',
    contact: user.email,
    symptoms: '',
    duration: '',
    intensity: 'Mild',
    domain: '',
    doctorId: '',
    timeSlot: '',
    hospitalName: HOSPITALS[0].name,
    mode: 'In-person' as 'Online' | 'In-person',
    sharedFiles: [] as { name: string, id: string }[]
  });
  
  const [aiResult, setAiResult] = useState<any>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newFiles = Array.from(files).map((f: File) => ({ name: f.name, id: Math.random().toString(36).substr(2, 9) }));
      setFormData(prev => ({ ...prev, sharedFiles: [...prev.sharedFiles, ...newFiles] }));
    }
  };

  const removeFile = (id: string) => {
    setFormData(prev => ({ ...prev, sharedFiles: prev.sharedFiles.filter(f => f.id !== id) }));
  };

  const handleRunAI = async () => {
    if (!formData.symptoms || !formData.domain) return;
    setLoading(true);
    try {
      const triageContext = `Patient experiencing ${formData.symptoms} for ${formData.duration}. Intensity is ${formData.intensity}. Specialist category: ${formData.domain}.`;
      const result = await analyzeSeverity(triageContext);
      setAiResult(result);
      setStep(3);
    } catch (err) {
      console.error(err);
      setAiResult({
        severity: Severity.MEDIUM,
        reasoning: "Professional review recommended for reported symptoms.",
        suggestions: ["Monitor changes", "Hydrate"],
        immediateActions: "Visit clinic if condition worsens."
      });
      setStep(3);
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    const matchedDoctors = MOCK_DOCTORS.filter(d => d.specialization === formData.domain);
    const selectedDoc = MOCK_DOCTORS.find(d => d.id === formData.doctorId) || 
                       matchedDoctors[0] || 
                       MOCK_DOCTORS[0];
                
    const newApp: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: user.id,
      patientName: user.name,
      doctorId: selectedDoc.id,
      doctorName: selectedDoc.name,
      doctorSpecialization: selectedDoc.specialization,
      hospitalName: formData.hospitalName,
      mode: formData.mode,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: formData.timeSlot || '10:00 AM',
      symptoms: formData.symptoms,
      severity: (aiResult?.severity as Severity) || Severity.MEDIUM,
      status: 'confirmed',
      messages: [],
      sharedRecordIds: formData.sharedFiles.map(f => f.id),
      aiInsights: {
        reasoning: aiResult?.reasoning || "Professional consultation recommended.",
        suggestions: aiResult?.suggestions || ["Follow doctor advice"],
        immediateActions: aiResult?.immediateActions || "Consult your physician."
      }
    };
    
    setFinalApp(newApp);
    setShowSuccess(true);
  };

  const handleFinalRedirect = (target?: string) => {
    if (finalApp) {
      onComplete(finalApp);
      if (target && onNavigate) {
        onNavigate(target);
      }
    }
  };

  const getStepTitle = () => {
    switch(step) {
      case 1: return "Patient Profile Identification";
      case 2: return "Clinical Symptoms Intake";
      case 3: return "Clinical Care Confirmation";
      default: return "";
    }
  };

  const steps = [
    { id: 1, label: 'Profile' },
    { id: 2, label: 'Intake' },
    { id: 3, label: 'Confirm' }
  ];

  const focusClass = "focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:border-blue-600 outline-none transition-all";
  const selectClass = `w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 cursor-pointer hover:border-blue-400 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20d%3D%22M19%209l-7%207-7-7%22%20%2F%3E%3C%2Fsvg%3E')] bg-[length:1.1rem] bg-[right_1rem_center] bg-no-repeat pr-10 shadow-sm ${focusClass}`;

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-slate-50 animate-in fade-in duration-500 overflow-hidden relative">
      <header className="bg-white border-b border-slate-200 px-8 py-3 flex items-center flex-shrink-0 shadow-sm">
        <div className="w-1/3 flex items-center gap-6">
          <button 
            onClick={onBack} 
            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-semibold text-[10px] uppercase tracking-widest transition-all group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="hidden lg:inline">Back</span>
          </button>
          <div className="h-6 w-px bg-slate-200 hidden lg:block" />
          <h1 className="text-base font-semibold text-slate-900 tracking-tight leading-none hidden lg:block">
            {getStepTitle()}
          </h1>
        </div>

        <div className="w-1/3 flex justify-center">
          <div className="flex items-center gap-4">
            {steps.map((s, idx) => (
              <div key={s.id} className="flex items-center">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-semibold transition-all duration-300 border ${
                  step === s.id ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200' : 
                  step > s.id ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}>
                  {step > s.id ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                </div>
                {idx < steps.length - 1 && (
                  <div className={`w-8 h-0.5 ml-4 rounded-full ${step > s.id ? 'bg-blue-600' : 'bg-slate-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="w-1/3" />
      </header>

      <main className="flex-1 flex flex-col justify-center items-center p-4 lg:p-6 overflow-hidden">
        <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-[2.5rem] shadow-xl flex flex-col overflow-hidden max-h-[95vh]">
          <div className="p-6 md:p-8 space-y-4 bg-white/60 backdrop-blur-md flex-1 overflow-y-auto no-scrollbar">
            {step === 1 && (
              <div className="grid grid-cols-2 gap-5 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Full Legal Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" value={formData.name} readOnly className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-semibold text-sm cursor-not-allowed shadow-inner" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Current Age</label>
                  <input 
                    type="number" 
                    value={formData.age} 
                    onChange={e => setFormData({...formData, age: e.target.value})} 
                    className={`w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 shadow-sm ${focusClass}`} 
                    placeholder="e.g. 28"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Gender Identification</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['Male', 'Female', 'Other'].map((g) => (
                      <button
                        key={g}
                        onClick={() => setFormData({...formData, gender: g})}
                        className={`py-2.5 rounded-xl font-semibold text-sm border transition-all ${
                          formData.gender === g 
                            ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm ring-2 ring-blue-600 ring-offset-2' 
                            : 'bg-white border-slate-200 text-slate-500 hover:border-blue-300'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-span-2 space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Contact Email</label>
                  <input type="email" value={formData.contact} readOnly className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-semibold text-sm cursor-not-allowed shadow-inner" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Describe Primary Symptoms</label>
                  <textarea 
                    rows={2} 
                    value={formData.symptoms} 
                    onChange={e => setFormData({...formData, symptoms: e.target.value})} 
                    placeholder="Provide details for clinical triage..." 
                    className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 resize-none placeholder:text-slate-300 shadow-sm ${focusClass}`} 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Specialization</label>
                    <select 
                      value={formData.domain} 
                      onChange={e => setFormData({...formData, domain: e.target.value})} 
                      className={selectClass}
                    >
                      <option value="">Clinical area</option>
                      {MEDICAL_DOMAINS.map(spec => <option key={spec} value={spec}>{spec}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Duration</label>
                    <input 
                      type="text" 
                      value={formData.duration} 
                      onChange={e => setFormData({...formData, duration: e.target.value})} 
                      className={`w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 shadow-sm ${focusClass}`} 
                      placeholder="e.g. 2 days" 
                    />
                  </div>
                </div>
                
                <div className="space-y-2 pt-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Upload Medical Reports (Optional)</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/20 transition-all group"
                  >
                    <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileUpload} />
                    <CloudUpload className="w-6 h-6 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900 leading-none">Click to upload or drag and drop</p>
                      <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mt-1">PDF, JPG (Max 5MB per file)</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {formData.sharedFiles.map(file => (
                      <div key={file.id} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1 rounded-full shadow-sm animate-in zoom-in-95">
                        <FileText className="w-3 h-3" />
                        <span className="text-[10px] font-semibold truncate max-w-[120px]">{file.name}</span>
                        <button onClick={(e) => { e.stopPropagation(); removeFile(file.id); }} className="hover:text-red-200 transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5 animate-in slide-in-from-right-4 duration-300">
                <div className={`p-5 rounded-2xl border flex flex-col gap-3 shadow-md ${aiResult?.severity === 'Emergency' ? 'bg-red-50 border-red-200' : 'bg-blue-50/70 border-blue-200'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className={`w-4 h-4 ${aiResult?.severity === 'Emergency' ? 'text-red-500' : 'text-blue-500'}`} />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Clinical AI Analysis</span>
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-semibold uppercase tracking-widest shadow-sm ${aiResult?.severity === 'Emergency' ? 'bg-red-600 text-white shadow-red-200' : 'bg-blue-600 text-white shadow-blue-200'}`}>
                      {aiResult?.severity} Priority
                    </span>
                  </div>
                  <p className="text-sm font-medium italic text-slate-700 leading-relaxed bg-white/40 p-3 rounded-xl border border-white/40">
                    "{aiResult?.reasoning}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Medical Practitioner</label>
                    <select 
                      value={formData.doctorId} 
                      onChange={e => setFormData({...formData, doctorId: e.target.value})} 
                      className={selectClass}
                    >
                      <option value="">Select Specialist</option>
                      {MOCK_DOCTORS.filter(d => !formData.domain || d.specialization === formData.domain).map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em] ml-1">Consultation Time Slot</label>
                    <select 
                      value={formData.timeSlot} 
                      onChange={e => setFormData({...formData, timeSlot: e.target.value})} 
                      className={selectClass}
                    >
                      <option value="">Select Window</option>
                      <option>09:00 AM - 10:00 AM</option><option>11:30 AM - 12:30 PM</option><option>02:00 PM - 03:00 PM</option><option>04:30 PM - 05:30 PM</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          <footer className="px-8 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <button 
              onClick={() => step > 1 ? setStep(step - 1) : onBack()} 
              className="text-[10px] font-semibold text-slate-400 hover:text-slate-900 uppercase tracking-[0.2em] transition-colors"
            >
              {step > 1 ? 'Go Back' : 'Cancel Session'}
            </button>
            <button 
              onClick={step === 2 ? handleRunAI : step === 3 ? handleFinish : () => setStep(step + 1)} 
              disabled={loading || (step === 1 && (!formData.age || !formData.gender)) || (step === 2 && (!formData.symptoms || !formData.domain))}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold uppercase tracking-widest text-[10px] shadow-2xl shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center gap-3 active:scale-[0.98]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : step === 2 ? 'Run Triage Logic' : step === 3 ? 'Finalize Booking' : 'Continue'}
              {!loading && <ChevronRight className="w-4 h-4" />}
            </button>
          </footer>
        </div>
      </main>

      {showSuccess && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[3rem] shadow-2xl p-10 flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 border border-green-200 shadow-sm">
              <CheckCircle className="w-10 h-10" />
            </div>
            
            <h2 className="text-xl font-semibold text-slate-900 tracking-tight mb-2">Appointment Confirmed!</h2>
            <p className="text-slate-500 font-medium text-sm leading-relaxed mb-10 px-2">
              Your request has been successfully processed.
            </p>

            <div className="w-full flex flex-col gap-3">
              <button 
                onClick={() => handleFinalRedirect()}
                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-semibold uppercase tracking-widest text-[10px] shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all"
              >
                Back to Dashboard
              </button>
              <button 
                onClick={() => handleFinalRedirect('history')}
                className="w-full py-4 bg-white border-2 border-blue-600 text-blue-600 rounded-2xl font-semibold uppercase tracking-widest text-[10px] hover:bg-blue-50 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <History className="w-4 h-4" />
                View History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingPage;