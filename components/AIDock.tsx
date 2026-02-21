
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Stethoscope, Sparkles, Bot } from 'lucide-react';
import { getChatResponse } from '../services/geminiService';

const AIDock: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: 'Hello! I am Dock, your PriorCare Assistant. How can I help you with your health concerns today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);

    try {
      const history = messages.map(m => ({
        role: (m.role === 'ai' ? 'model' : 'user') as 'user' | 'model',
        parts: [{ text: m.text }]
      }));
      
      const response = await getChatResponse(userMsg, history);
      setMessages(prev => [...prev, { role: 'ai', text: response || "I'm sorry, I couldn't process that." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "Service error. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {isOpen ? (
        <div className="bg-white w-[380px] h-[600px] rounded-[2.5rem] shadow-2xl border border-blue-100 flex flex-col animate-in slide-in-from-bottom-6 duration-300 overflow-hidden">
          <div className="p-6 border-b bg-blue-600 text-white flex justify-between items-center relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -mr-12 -mt-12" />
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/20">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div>
                <span className="font-black text-lg block leading-none tracking-tight">Dock</span>
                <span className="text-[10px] text-blue-100 font-black uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  Clinical AI Active
                </span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors relative z-10">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-blue-50/20 no-scrollbar">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none shadow-md' 
                    : 'bg-white text-slate-800 rounded-tl-none border border-blue-100 shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-blue-100 p-5 rounded-3xl rounded-tl-none text-sm flex gap-2 shadow-sm">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
          </div>

          <div className="p-6 bg-white border-t">
            <div className="flex gap-3">
              <input 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Message Dock..." 
                className="flex-1 text-sm border-blue-100 border rounded-2xl px-5 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all font-medium placeholder:text-slate-400 bg-slate-50"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim()}
                className="w-14 h-14 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all active:scale-90 disabled:opacity-50 flex items-center justify-center shadow-lg shadow-blue-100"
              >
                <Send className="w-6 h-6" />
              </button>
            </div>
            <div className="mt-4 text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] text-center italic">
              AI Support Hub • Non-Diagnostic
            </div>
          </div>
        </div>
      ) : (
        <div className="relative group">
          {/* Tooltip - Updated per requirements */}
          <div className="absolute bottom-full right-0 mb-4 px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 pointer-events-none whitespace-nowrap">
            Need assistance? Ask Dock.
          </div>
          
          <button 
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 bg-blue-600 text-white rounded-[1.5rem] shadow-xl flex items-center justify-center hover:bg-blue-700 transition-all hover:scale-105 active:scale-95 group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <Stethoscope className="w-8 h-8 group-hover:rotate-12 transition-transform" />
          </button>
        </div>
      )}
    </div>
  );
};

export default AIDock;
