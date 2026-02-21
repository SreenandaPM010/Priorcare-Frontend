
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Send, 
  MoreVertical, 
  Info,
  Calendar,
  Clock,
  User as UserIcon,
  MessageSquare,
  Video,
  Paperclip,
  Check,
  CheckCheck,
  FileText,
  ChevronLeft,
  Activity,
  X,
  Share2,
  ArrowLeft
} from 'lucide-react';
import { Appointment, Severity, User, ChatMessage, MedicalRecord } from '../types';
import { storageService } from '../services/storageService';

interface DoctorConnectProps {
  user: User;
  role: 'Patient' | 'Doctor';
}

const DoctorConnect: React.FC<DoctorConnectProps> = ({ user, role }) => {
  const [appointments, setAppointments] = useState<Appointment[]>(storageService.getAppointments());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);
  const [showRecordPicker, setShowRecordPicker] = useState(false);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const updatedApps = storageService.getAppointments();
      setAppointments(updatedApps);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (user.role === 'PATIENT') {
      setRecords(storageService.getMedicalRecords(user.id));
    }
  }, [user.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [selectedChatId, appointments]);

  const relevantAppointments = appointments.filter(app => 
    role === 'Patient' ? app.patientId === user.id : app.doctorId === user.id
  );

  const sortedAppointments = [...relevantAppointments].sort((a, b) => {
    if (a.status === 'confirmed' && b.status !== 'confirmed') return -1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  // FIX: Make selectedChat strictly dependent on selectedChatId so that setting it to null correctly shows the empty state
  const selectedChat = selectedChatId ? sortedAppointments.find(a => a.id === selectedChatId) : null;

  const handleSendMessage = (textOverride?: string) => {
    const textToSend = textOverride || messageText;
    if (!textToSend.trim() || !selectedChat) return;

    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    storageService.saveChatMessage(selectedChat.id, newMessage);
    setMessageText('');
    setShowAttachments(false);
    setAppointments(storageService.getAppointments());
  };

  const shareRecord = (record: MedicalRecord) => {
    const shareText = `[Shared Record] ${record.title} (${record.category})\nUploaded: ${record.uploadDate}\nNotes: ${record.notes || 'No extra notes'}`;
    handleSendMessage(shareText);
    setShowRecordPicker(false);
  };

  const getSeverityColor = (s: Severity) => {
    switch(s) {
      case Severity.EMERGENCY: return 'bg-red-500';
      case Severity.HIGH: return 'bg-orange-500';
      case Severity.MEDIUM: return 'bg-yellow-400';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-white overflow-hidden animate-in fade-in duration-500">
      {/* Sidebar: Conversations List (30% width) */}
      <div className={`w-full md:w-[30%] border-r border-gray-200 flex flex-col bg-gray-50 ${selectedChatId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 flex flex-col gap-4 bg-gray-50">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Messages</h2>
            <div className="flex gap-2">
              <button className="p-2 bg-white rounded-xl text-slate-400 border border-gray-100 hover:text-blue-600 transition-all shadow-sm"><MoreVertical className="w-5 h-5" /></button>
            </div>
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-blue-600 transition-colors" />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-xs font-bold focus:ring-2 focus:ring-blue-500/10 outline-none transition-all shadow-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {sortedAppointments.length > 0 ? (
            sortedAppointments.map((app) => {
              const isSelected = selectedChatId === app.id;
              const lastMsg = app.messages && app.messages.length > 0 
                ? app.messages[app.messages.length - 1] 
                : null;
              
              return (
                <button
                  key={app.id}
                  onClick={() => setSelectedChatId(app.id)}
                  className={`w-full px-6 py-5 flex items-center gap-4 transition-all relative border-b border-gray-100 ${
                    isSelected ? 'bg-blue-50/70 border-r-4 border-r-blue-600 shadow-inner' : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-sm bg-slate-100 flex items-center justify-center">
                      <UserIcon className="w-7 h-7 text-slate-300" />
                    </div>
                    <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white shadow-sm ${getSeverityColor(app.severity)}`} />
                  </div>
                  
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="text-sm font-black text-slate-900 truncate tracking-tight">
                        {role === 'Patient' ? app.doctorName : app.patientName}
                      </h4>
                      <span className="text-[9px] font-black text-slate-400 whitespace-nowrap ml-2">
                        {lastMsg ? lastMsg.timestamp : app.time}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {lastMsg && lastMsg.senderId === user.id && (
                          <CheckCheck className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                        )}
                        <p className="text-[11px] text-slate-500 truncate leading-relaxed">
                          {lastMsg ? lastMsg.text : 'Active clinical registry...'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 ml-2">
                        {!lastMsg && (
                          <span className="bg-yellow-400 text-slate-900 text-[8px] font-black px-1.5 py-0.5 rounded-full">
                            NEW
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="px-10 py-20 text-center opacity-40">
              <MessageSquare className="w-12 h-12 mx-auto mb-4" />
              <p className="text-[10px] font-black uppercase tracking-widest">No Active Chats</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area (70% width) */}
      <div className={`flex-1 flex flex-col bg-white relative ${!selectedChatId ? 'hidden md:flex' : 'flex'}`}>
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#2563EB 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }} />

        {selectedChat ? (
          <>
            <div className="px-6 py-4 bg-blue-600 text-white flex items-center justify-between z-20 shadow-lg">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSelectedChatId(null)} 
                  className="p-1.5 hover:bg-white/10 rounded-full transition-all group flex items-center justify-center"
                  title="Close chat"
                >
                  <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center border border-white/20">
                    <UserIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-black leading-none tracking-tight">
                      {role === 'Patient' ? selectedChat.doctorName : selectedChat.patientName}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                      <span className="text-[9px] text-blue-100 font-black uppercase tracking-widest">Online</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2.5 hover:bg-white/10 rounded-xl transition-all" title="Video Call"><Video className="w-5 h-5" /></button>
                <button className="p-2.5 hover:bg-white/10 rounded-xl transition-all" title="Case Info"><Info className="w-5 h-5" /></button>
                <button className="p-2.5 hover:bg-white/10 rounded-xl transition-all"><MoreVertical className="w-5 h-5" /></button>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto no-scrollbar flex flex-col gap-3 z-10">
              <div className="flex justify-center my-8 relative z-10">
                <div className="bg-slate-50 px-5 py-2 rounded-full border border-slate-200 shadow-sm flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Today</span>
                </div>
              </div>

              {selectedChat.messages?.map((msg) => {
                const isMe = msg.senderId === user.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-2`}>
                    <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm relative group transition-all ${
                      isMe 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                    }`}>
                      <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      <div className={`mt-2 flex items-center justify-end gap-1.5 text-[8px] font-black uppercase tracking-widest ${isMe ? 'text-blue-100/70' : 'text-slate-400'}`}>
                        {msg.timestamp}
                        {isMe && <CheckCheck className="w-3.5 h-3.5 text-yellow-400" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-5 bg-white border-t border-slate-100 z-20">
              <div className="max-w-4xl mx-auto flex items-center gap-3 relative">
                {showAttachments && (
                  <div className="absolute bottom-full left-0 mb-4 bg-white border border-slate-100 rounded-3xl shadow-2xl p-4 w-72 animate-in slide-in-from-bottom-2 flex flex-col gap-2">
                    <button 
                      onClick={() => { setShowRecordPicker(true); setShowAttachments(false); }}
                      className="w-full flex items-center gap-4 px-4 py-3 hover:bg-blue-50 text-slate-700 rounded-2xl transition-all group"
                    >
                      <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <FileText className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-black uppercase tracking-widest">Share Medical Record</span>
                    </button>
                    <button className="w-full flex items-center gap-4 px-4 py-3 hover:bg-slate-50 text-slate-400 rounded-2xl transition-all group">
                      <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center group-hover:bg-slate-200 group-hover:text-slate-600 transition-all">
                        <Paperclip className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-black uppercase tracking-widest">Attach File</span>
                    </button>
                  </div>
                )}

                <button 
                  onClick={() => setShowAttachments(!showAttachments)}
                  className={`p-3.5 rounded-full transition-all ${showAttachments ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 hover:text-blue-600'}`}
                >
                  <Paperclip className={`w-6 h-6 transition-transform ${showAttachments ? 'rotate-45' : ''}`} />
                </button>
                
                <input 
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type clinical inquiry..."
                  className="flex-1 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-600/5 focus:bg-white focus:border-blue-600 transition-all font-bold text-sm shadow-inner"
                />

                <button 
                  onClick={() => handleSendMessage()}
                  disabled={!messageText.trim()}
                  className="w-14 h-14 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-90 transition-all disabled:opacity-30 flex items-center justify-center"
                >
                  <Send className="w-6 h-6" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-30">
            <MessageSquare className="w-20 h-20 mb-6 text-blue-600" />
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">Clinical Connect</h3>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-3">Choose a dialogue to start care</p>
          </div>
        )}
      </div>

      {showRecordPicker && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                  <Share2 className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-slate-900">Share Record</h3>
              </div>
              <button onClick={() => setShowRecordPicker(false)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                <X className="w-8 h-8" />
              </button>
            </div>
            <div className="p-8 max-h-[400px] overflow-y-auto no-scrollbar space-y-4">
              {records.length > 0 ? (
                records.map(rec => (
                  <button 
                    key={rec.id}
                    onClick={() => shareRecord(rec)}
                    className="w-full flex items-center gap-5 p-5 border border-slate-100 rounded-3xl hover:border-blue-600 hover:bg-blue-50/50 hover:shadow-lg hover:shadow-blue-600/5 transition-all text-left group"
                  >
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-slate-900 truncate">{rec.title}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">{rec.category} • {rec.uploadDate}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-300 group-hover:border-blue-600 group-hover:text-blue-600 transition-all">
                      <Send className="w-5 h-5" />
                    </div>
                  </button>
                ))
              ) : (
                <div className="py-16 text-center text-slate-300">
                  <FileText className="w-14 h-14 mx-auto mb-4 opacity-10" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No medical records found</p>
                </div>
              )}
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button onClick={() => setShowRecordPicker(false)} className="px-10 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorConnect;
