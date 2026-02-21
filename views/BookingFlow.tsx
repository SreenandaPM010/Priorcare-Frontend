
import React, { useState } from 'react';
import { X, Upload, CheckCircle, ArrowRight, Loader2, BrainCircuit, Info, AlertTriangle, Zap, ShieldCheck, Activity, HeartPulse, Stethoscope } from 'lucide-react';
import { analyzeSeverity } from '../services/geminiService';
import { MOCK_DOCTORS, HOSPITALS } from '../constants';
import { Appointment, Severity } from '../types';

interface BookingFlowProps {
  onClose: () => void;
  onComplete: (app: Appointment) => void;
}

const BookingFlow: React.FC<BookingFlowProps> = ({ onClose, onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    symptoms: '',
    domain: '',
    doctorId: '',
    reportFile: null as File | null,
    reportText: ''
  });
  const [aiResult, setAiResult] = useState<any>(null);

  const handleNext = async () => {
    if (step === 1) {
      if (!formData.symptoms || !formData.domain) return;
      setStep(2);
    } else if (step === 2) {
      setLoading(true);
      const result = await analyzeSeverity(formData.symptoms, formData.reportText);
      setAiResult(result);
      setLoading(false);
      setStep(3);
    }
  };

  const handleFinish = () => {
    const doc = MOCK_DOCTORS.find(d => d.specialization === formData.domain) || MOCK_DOCTORS[0];
    const newApp: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: 'p1',
      patientName: 'John Doe',
      doctorId: doc.id,
      doctorName: doc.name,
      hospitalName: HOSPITALS[0].name,
      mode: 'In-person',
      date: new Date().toLocaleDateString(),
      time: 'TBD (Optimized by AI)',
      symptoms: formData.symptoms,
      severity: aiResult.severity as Severity,
      status: 'pending',
      aiInsights: {
        reasoning: aiResult.reasoning,
        suggestions: aiResult.suggestions,
        immediateActions: aiResult.immediateActions
      }
    };
    onComplete(newApp);
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'Emergency':
        return {
          container: 'bg-red-50 border-red-200 ring-4 ring-red-500/10',
          badge: 'bg-red-600 text-white',
          text: 'text-red-900',
          icon: AlertTriangle,
          accent: 'text-red-600'
        };
      case 'High':
        return {
          container: 'bg-orange-50 border-orange-200 ring-4 ring-orange-500/10',
          badge: 'bg-orange-600 text-white',
          text: 'text-orange-900',
          icon: Zap,
          accent: 'text-orange-600'
        };
      case 'Medium':
        return {
          container: 'bg-yellow-50 border-yellow-200 ring-4 ring-yellow-500/10',
          badge: 'bg-yellow-600 text-white',
          text: 'text-yellow-900',
          icon: Activity,
          accent: 'text-yellow-600'
        };
      case 'Low':
        return {
          container: 'bg-green-50 border-green-200 ring-4 ring-green-500/10',
          badge: 'bg-green-600 text-white',
          text: 'text-green-900',
          icon: ShieldCheck,
          accent: 'text-green-600'
        };
      default:
        return {
          container: 'bg-teal-50 border-teal-200',
          badge: 'bg-teal-600 text-white',
          text: 'text-teal-900',
          icon: Info,
          accent: 'text-teal-600'
        };
    }
  };

  const getSuggestionIcon = (index: number) => {
    const icons = [Stethoscope, Activity, HeartPulse, ShieldCheck];
    return icons[index % icons.length];
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full z-10 transition-colors">
          <X className="w-5 h-5 text-slate-500" />
        </button>

        {/* Header */}
        <div className="bg-slate-50 px-8 py-10 border-b border-slate-100">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-teal-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-teal-100">
              <BrainCircuit className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">AI Diagnostic Intake</h2>
              <p className="text-slate-500 text-sm font-medium">Analyzing symptoms for clinical prioritization.</p>
            </div>
          </div>
          
          <div className="flex gap-2 mt-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-1.5 rounded-full transition-all duration-500 ${step >= s ? 'w-16 bg-teal-600' : 'w-6 bg-slate-200'}`} />
            ))}
          </div>
        </div>

        <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Primary Health Concern</label>
                <textarea 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl h-40 focus:ring-4 focus:ring-teal-500/10 focus:border-teal-600 outline-none transition-all font-medium resize-none"
                  placeholder="Describe your symptoms in detail (e.g., chest pain, recurring headache, fever level)..."
                  value={formData.symptoms}
                  onChange={e => setFormData({...formData, symptoms: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Medical Specialization</label>
                <select 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-600 outline-none font-medium appearance-none"
                  value={formData.domain}
                  onChange={e => setFormData({...formData, domain: e.target.value})}
                >
                  <option value="">Select Domain</option>
                  {['General Medicine', 'Cardiology', 'ENT', 'Neurology', 'Orthopedics', 'Dermatology'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="p-10 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 flex flex-col items-center justify-center gap-6 text-center hover:border-teal-400 hover:bg-teal-50/20 transition-all cursor-pointer group">
                <div className="w-20 h-20 bg-white text-blue-600 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <Upload className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Medical Records (Optional)</h3>
                  <p className="text-sm text-slate-500 font-medium max-w-xs mx-auto mt-1">AI vision will scan reports for diagnostic indicators.</p>
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  id="reportUpload" 
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) setFormData({...formData, reportFile: file});
                  }}
                />
                <label 
                  htmlFor="reportUpload"
                  className="px-8 py-3 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-xs cursor-pointer hover:bg-slate-800 shadow-xl shadow-slate-200"
                >
                  Select Document
                </label>
                {formData.reportFile && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-teal-100 text-teal-700 rounded-lg text-xs font-black uppercase">
                    <CheckCircle className="w-4 h-4" />
                    {formData.reportFile.name}
                  </div>
                )}
              </div>
              <div className="flex gap-4 p-5 bg-blue-50 text-blue-700 rounded-2xl text-xs font-medium border border-blue-100">
                <Info className="w-5 h-5 flex-shrink-0" />
                <p>Our HIPAA-compliant engine processes text and vision data to flag critical markers automatically.</p>
              </div>
            </div>
          )}

          {step === 3 && aiResult && (
            <div className="space-y-10 animate-in slide-in-from-right-4">
              {(() => {
                const styles = getSeverityStyles(aiResult.severity);
                const SeverityIcon = styles.icon;
                return (
                  <div className={`p-8 rounded-2xl border-2 transition-all shadow-xl shadow-slate-100 ${styles.container}`}>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-white shadow-sm ${styles.accent}`}>
                          <SeverityIcon className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Triage Priority</p>
                          <h3 className={`text-2xl font-black ${styles.text}`}>{aiResult.severity}</h3>
                        </div>
                      </div>
                      <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${styles.badge}`}>
                        Clinical Alert
                      </div>
                    </div>
                    
                    <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-white/40">
                      <p className="text-slate-800 text-sm font-bold leading-relaxed italic">
                        "{aiResult.reasoning}"
                      </p>
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-black text-slate-900 flex items-center gap-3 uppercase tracking-tight">
                    <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                    Immediate Recommendations
                  </h4>
                  <div className="h-px bg-slate-100 flex-1 ml-6 hidden sm:block" />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {aiResult.suggestions.map((s: string, i: number) => {
                    const SuggestionIcon = getSuggestionIcon(i);
                    return (
                      <div key={i} className="group p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-teal-100 transition-all flex gap-4 items-start">
                        <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                          <SuggestionIcon className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-bold text-slate-600 leading-snug">{s}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {aiResult.severity === 'Emergency' && (
                <div className="flex flex-col sm:flex-row gap-6 p-8 bg-red-600 text-white rounded-2xl shadow-2xl shadow-red-200 border-2 border-red-500 items-center text-center sm:text-left">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center animate-pulse flex-shrink-0">
                    <AlertTriangle className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-black uppercase tracking-[0.2em] text-[10px] mb-2 text-red-100">Action Required Immediately</p>
                    <p className="text-lg font-black leading-tight">{aiResult.immediateActions}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
          {step > 1 ? (
            <button 
              onClick={() => setStep(step - 1)}
              className="px-6 py-2 font-black text-slate-400 hover:text-slate-900 transition-colors uppercase text-[10px] tracking-[0.2em]"
            >
              Go Back
            </button>
          ) : <div />}
          
          <div>
            {step < 3 ? (
              <button 
                onClick={handleNext}
                disabled={loading || (step === 1 && (!formData.symptoms || !formData.domain))}
                className="px-10 py-4 bg-teal-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-teal-100 active:scale-95"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : step === 2 ? 'Analyze Condition' : 'Continue'}
                {!loading && <ArrowRight className="w-5 h-5" />}
              </button>
            ) : (
              <button 
                onClick={handleFinish}
                className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 active:scale-95 flex items-center gap-3"
              >
                Confirm Appointment
                <CheckCircle className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingFlow;
