
import React, { useState } from 'react';
import { 
  Heart, 
  ArrowRight, 
  Star,
  Activity,
  Sparkles,
  PhoneCall,
  Mail,
  BrainCircuit,
  ShieldCheck,
  ListOrdered,
  MessageSquare,
  Clock,
  BellRing,
  LayoutDashboard,
  Send,
  CheckCircle,
  Quote,
  User as UserIcon
} from 'lucide-react';
import { UserRole } from '../types';

interface LandingPageProps {
  onLogin: (role?: UserRole) => void;
}

interface FeedbackEntry {
  id: string;
  name: string;
  role: 'Patient' | 'Doctor' | 'Visitor';
  rating: number;
  message: string;
  date: string;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  const [inquiry, setInquiry] = useState({ name: '', email: '', message: '' });
  
  // Feedback States
  const [feedbackForm, setFeedbackForm] = useState({
    name: '',
    role: 'Patient' as 'Patient' | 'Doctor' | 'Visitor',
    rating: 0,
    message: ''
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false);
  
  // Dynamic list of feedbacks provided during the session
  const [recentFeedbacks, setRecentFeedbacks] = useState<FeedbackEntry[]>([
    { id: 'ex1', name: 'Dr. Sarah Wilson', role: 'Doctor', rating: 5, message: 'The AI triage accuracy has significantly improved our emergency response times.', date: 'Today' },
    { id: 'ex2', name: 'Mark Stevens', role: 'Patient', rating: 4, message: 'User-friendly interface. Booking my cardiology follow-up was seamless.', date: 'Yesterday' }
  ]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thank you. Your inquiry has been received by our clinical team.");
    setInquiry({ name: '', email: '', message: '' });
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedbackForm.rating === 0) {
      alert("Please select a rating to provide feedback.");
      return;
    }

    const newEntry: FeedbackEntry = {
      id: Math.random().toString(36).substr(2, 9),
      ...feedbackForm,
      date: 'Just now'
    };

    setRecentFeedbacks([newEntry, ...recentFeedbacks.slice(0, 1)]); // Keep it concise, show latest
    setIsFeedbackSubmitted(true);
    setFeedbackForm({ name: '', role: 'Patient', rating: 0, message: '' });
  };

  const features = [
    {
      icon: BrainCircuit,
      title: 'AI Severity Triage',
      desc: 'Smart prioritization based on medical urgency to ensure critical cases are seen first.',
      accent: 'amber'
    },
    {
      icon: MessageSquare,
      title: 'Consultation Chat',
      desc: 'Secure, synchronized communication for seamless pre and post-consultation care.',
      accent: 'blue'
    },
    {
      icon: ListOrdered,
      title: 'Dynamic Queue',
      desc: 'Auto-sorted appointments with real-time updates for fluid clinic flow.',
      accent: 'blue'
    },
    {
      icon: ShieldCheck,
      title: 'Private Records',
      desc: 'Advanced encryption for reports. Patients maintain full control over data access.',
      accent: 'amber'
    },
    {
      icon: BellRing,
      title: 'Follow-Up Tracking',
      desc: 'Automated reminders for follow-ups and medication reviews after every visit.',
      accent: 'blue'
    },
    {
      icon: LayoutDashboard,
      title: 'Status Dashboard',
      desc: 'Live view of waiting patients and severity for faster clinical decision-making.',
      accent: 'amber'
    }
  ];

  return (
    <div className="bg-white min-h-screen selection:bg-blue-100 selection:text-blue-900 font-sans antialiased text-[#0F172A] overflow-x-hidden">
      {/* Navigation Header */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md z-[100] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="w-9 h-9 bg-[#2563EB] rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-100">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <span className="text-xl font-bold text-[#1E3A8A] tracking-tight">PriorCare</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 lg:gap-12">
            {['About', 'Features', 'Feedback', 'Contact'].map((item) => (
              <button 
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())} 
                className="relative text-[10px] font-black text-[#475569] hover:text-[#2563EB] uppercase tracking-widest transition-colors group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#2563EB] transition-all group-hover:w-full" />
              </button>
            ))}
          </div>

          <button 
            onClick={() => onLogin()}
            className="px-6 py-2.5 bg-[#1E3A8A] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#2563EB] transition-all shadow-md"
          >
            Access Portal
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-44 pb-20 overflow-hidden bg-gradient-to-b from-white to-slate-50 border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-[#E2E8F0] rounded-full text-[#2563EB] text-[9px] font-black uppercase tracking-[0.2em] shadow-sm mb-10">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Advanced Clinical Prioritization
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-black tracking-tighter leading-[1.05] mb-8">
            <span className="text-[#1E3A8A]">Care First.</span> <br />
            <span className="text-[#2563EB]">Time Optimized.</span>
          </h1>
          
          <p className="text-lg text-[#475569] max-w-[650px] mx-auto leading-relaxed font-medium mb-12">
            Intelligent healthcare scheduling that puts urgency where it matters. PriorCare leverages AI to streamline triage and optimize doctor workflow.
          </p>
          
          <button 
            onClick={() => onLogin()}
            className="group flex items-center gap-3 px-12 py-5 bg-[#2563EB] text-white rounded-2xl shadow-2xl shadow-blue-500/20 hover:bg-[#1E3A8A] transition-all active:scale-95 mx-auto"
          >
            <span className="text-base font-black uppercase tracking-widest">Get Started</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-28 bg-[#F8FAFC] relative z-20 border-b border-slate-200 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-6">
              <div className="inline-block px-3 py-1 bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest rounded-md border border-blue-100">
                Core Philosophy
              </div>
              <h2 className="text-4xl font-black text-[#1E3A8A] tracking-tight uppercase">Beyond First-Come, First-Served</h2>
              <div className="w-16 h-1 bg-[#2563EB] rounded-full" />
              <div className="space-y-6 text-base text-[#475569] font-medium leading-relaxed">
                <p>
                  PriorCare is an AI-powered platform designed to optimize clinical operations. Our system replaces traditional linear scheduling with a dynamic, severity-based model.
                </p>
                <p>
                  By analyzing symptoms and reports in real-time, we ensure that critical patients are identified and prioritized immediately, reducing risks and maximizing physician efficiency.
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               {[
                 { icon: Activity, label: "Urgency Based", desc: "AI-led triage" },
                 { icon: ShieldCheck, label: "HIPAA Ready", desc: "Private storage" },
                 { icon: BrainCircuit, label: "Deep Analysis", desc: "Pattern recognition" },
                 { icon: Clock, label: "Real-time Sync", desc: "Zero delay updates" }
               ].map((item, i) => (
                 <div key={i} className={`bg-white p-6 lg:p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-blue-400 transition-all ${i % 2 !== 0 ? 'lg:translate-y-6' : ''}`}>
                    <div className="w-12 h-12 bg-blue-50 text-[#2563EB] rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <p className="text-[11px] font-black text-[#1E3A8A] uppercase tracking-widest mb-1">{item.label}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.desc}</p>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-12 md:py-16 bg-white relative z-20 scroll-mt-20 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
            <div className="inline-block px-3 py-1 bg-amber-50 text-amber-600 text-[8px] font-black uppercase tracking-widest rounded-lg border border-amber-100">
              Clinical Hub
            </div>
            <h2 className="text-3xl font-black text-[#1E3A8A] tracking-tight uppercase">Intelligence at Scale</h2>
            <div className="w-12 h-1 bg-amber-400 mx-auto rounded-full" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className={`group relative p-5 bg-white rounded-[2rem] border-2 transition-all duration-300 flex flex-col items-start h-full hover:-translate-y-1 shadow-sm hover:shadow-xl ${
                  feature.accent === 'amber' 
                    ? 'border-amber-100 hover:border-amber-400 hover:shadow-amber-100/10' 
                    : 'border-blue-100 hover:border-blue-400 hover:shadow-blue-100/10'
                }`}
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 border shadow-inner mb-4 ${
                  feature.accent === 'amber' 
                    ? 'bg-amber-50 text-amber-500 border-amber-100 group-hover:bg-amber-500 group-hover:text-white' 
                    : 'bg-blue-50 text-blue-600 border-blue-100 group-hover:bg-blue-600 group-hover:text-white'
                }`}>
                  <feature.icon className="w-5 h-5" />
                </div>

                <div className="flex-grow space-y-2">
                  <h4 className="text-base font-black text-[#1E3A8A] tracking-tight group-hover:text-blue-900 transition-colors uppercase">
                    {feature.title}
                  </h4>
                  <p className="text-[11px] text-[#475569] leading-relaxed font-bold uppercase tracking-wide opacity-70">
                    {feature.desc}
                  </p>
                </div>

                <div className={`mt-5 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-all duration-300 opacity-0 group-hover:opacity-100 ${
                  feature.accent === 'amber' ? 'text-amber-500' : 'text-blue-500'
                }`}>
                  Learn More <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feedback Section - Concise & Single View */}
      <section id="feedback" className="py-16 bg-[#F8FAFC] border-b border-slate-100 relative z-20 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            
            {/* Left Column: Heading & Recent Testimonials */}
            <div className="space-y-8 lg:sticky lg:top-32">
              <div className="space-y-3">
                <div className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-[8px] font-black uppercase tracking-widest rounded-lg border border-blue-200">
                  Patient Success
                </div>
                <h2 className="text-4xl font-black text-[#1E3A8A] tracking-tighter uppercase leading-none">
                  Share Your Feedback
                </h2>
                <p className="text-slate-500 font-medium text-sm leading-relaxed max-w-sm">
                  Your experience matters to us. Help us improve our platform and deliver better healthcare services.
                </p>
                <div className="w-12 h-1 bg-blue-600 rounded-full" />
              </div>

              {/* Display recent feedback neatly below heading */}
              {recentFeedbacks.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Recent Insights</p>
                  <div className="grid grid-cols-1 gap-4">
                    {recentFeedbacks.map((item) => (
                      <div key={item.id} className="bg-white p-5 rounded-2xl border border-blue-50 shadow-sm flex flex-col gap-3 group hover:border-blue-200 transition-all">
                        <div className="flex justify-between items-center">
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map(s => (
                              <Star key={s} className={`w-3 h-3 ${s <= item.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-100'}`} />
                            ))}
                          </div>
                          <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{item.date}</span>
                        </div>
                        <p className="text-xs text-slate-600 font-bold leading-relaxed italic opacity-90 truncate">"{item.message}"</p>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-black text-[10px] border border-blue-100">
                            {item.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-black text-[#1E3A8A] text-[10px] leading-none">{item.name}</p>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">{item.role}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Compact Form Card */}
            <div className="bg-white border border-[#E2E8F0] rounded-[2.5rem] p-8 md:p-10 shadow-2xl shadow-blue-900/5 transition-all">
              {isFeedbackSubmitted ? (
                <div className="text-center py-12 animate-in fade-in zoom-in-95 duration-500">
                  <div className="w-16 h-16 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-black text-[#1E3A8A] mb-3 uppercase tracking-tight">Feedback Received</h3>
                  <p className="text-[#475569] font-medium text-sm leading-relaxed px-4">
                    Thank you for your feedback. We truly appreciate your time and valuable input.
                  </p>
                  <button 
                    onClick={() => setIsFeedbackSubmitted(false)}
                    className="mt-8 px-8 py-3 bg-slate-50 text-blue-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all border border-blue-100"
                  >
                    Submit New Entry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. John Doe" 
                        required
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] transition-all font-bold text-xs"
                        value={feedbackForm.name}
                        onChange={e => setFeedbackForm({...feedbackForm, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Role</label>
                      <select 
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] transition-all font-bold text-xs appearance-none cursor-pointer"
                        value={feedbackForm.role}
                        onChange={e => setFeedbackForm({...feedbackForm, role: e.target.value as any})}
                      >
                        <option value="Patient">Patient</option>
                        <option value="Doctor">Doctor</option>
                        <option value="Visitor">Visitor</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center block">Star Selection</label>
                    <div className="flex justify-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setFeedbackForm({...feedbackForm, rating: star})}
                          className="transition-transform active:scale-90"
                        >
                          <Star 
                            className={`w-7 h-7 transition-all duration-300 ${
                              (hoverRating || feedbackForm.rating) >= star 
                                ? 'fill-amber-400 text-amber-400 filter drop-shadow-[0_0_6px_rgba(251,191,36,0.3)]' 
                                : 'text-slate-100'
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Feedback Message</label>
                    <textarea 
                      rows={3} 
                      placeholder="Describe your clinical or platform experience..." 
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#2563EB] transition-all font-bold text-xs resize-none"
                      value={feedbackForm.message}
                      onChange={e => setFeedbackForm({...feedbackForm, message: e.target.value})}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full py-4 bg-[#2563EB] text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-[#1E3A8A] transition-all shadow-xl shadow-blue-500/10 active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit Feedback
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-white border-b border-slate-200 relative z-20 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-block px-3 py-1 bg-amber-50 text-amber-600 text-[9px] font-black uppercase tracking-widest rounded-md border border-amber-100">
                Support Registry
              </div>
              <h2 className="text-4xl font-black text-[#1E3A8A] tracking-tight uppercase">Connect with Administration</h2>
              <p className="text-[#475569] font-medium text-lg leading-relaxed max-w-md">
                Reach out for institutional integrations, technical support, or platform onboarding.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#2563EB] border border-blue-100">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-[#94A3B8] uppercase tracking-widest">Email</p>
                    <p className="text-xs font-black text-[#1E3A8A]">support@priorcare.ai</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-[#94A3B8] uppercase tracking-widest">Global</p>
                    <p className="text-xs font-black text-[#1E3A8A]">+1 (800) 247-9000</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-[#E2E8F0] rounded-[3rem] p-10 shadow-2xl shadow-slate-200/50">
              <h3 className="text-lg font-black text-[#1E3A8A] mb-8 uppercase tracking-widest text-center">Inquiry Dashboard</h3>
              <form onSubmit={handleSubmitInquiry} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Full Name" 
                    required
                    className="w-full px-5 py-4 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] transition-all font-bold text-xs"
                    value={inquiry.name}
                    onChange={e => setInquiry({...inquiry, name: e.target.value})}
                  />
                  <input 
                    type="email" 
                    placeholder="Clinical Email" 
                    required
                    className="w-full px-5 py-4 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] transition-all font-bold text-xs"
                    value={inquiry.email}
                    onChange={e => setInquiry({...inquiry, email: e.target.value})}
                  />
                </div>
                <textarea 
                  rows={4} 
                  placeholder="Clinical Integration or Technical Inquiry..." 
                  required
                  className="w-full px-5 py-4 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] transition-all font-bold text-xs resize-none"
                  value={inquiry.message}
                  onChange={e => setInquiry({...inquiry, message: e.target.value})}
                />
                <button type="submit" className="w-full py-5 bg-[#2563EB] text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-[#1E3A8A] transition-all shadow-xl shadow-blue-500/10 active:scale-95">
                  Send Clinical Inquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-slate-400 py-20 px-6 border-t border-slate-800 relative z-30">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">PriorCare</span>
          </div>
          
          <div className="flex gap-10 text-[10px] font-black uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">HIPAA Registry</a>
          </div>

          <p className="text-[10px] font-black opacity-40 uppercase tracking-[0.3em]">
            &copy; 2024 PriorCare Intelligent Healthcare.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
