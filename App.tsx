
import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import CodeDisplay from './components/CodeDisplay';
import { streamLuauResponse, generateSessionTitle } from './services/geminiService';
import { Message, ChatSession } from './types';
import { Send, Sparkles, ExternalLink, Bot, User, Loader2, Search, Zap, Command, Menu } from 'lucide-react';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [sessions, currentSessionId]);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  const handleNewChat = () => {
    const id = Date.now().toString();
    const newSession: ChatSession = {
      id,
      title: 'محادثة جديدة',
      messages: [],
      createdAt: new Date()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(id);
    setIsSidebarOpen(false);
  };

  useEffect(() => {
    if (sessions.length === 0) {
      handleNewChat();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    const targetSessionId = currentSessionId;
    
    setSessions(prev => prev.map(s => 
      s.id === targetSessionId ? { ...s, messages: [...s.messages, userMsg] } : s
    ));
    
    const userInput = input;
    setInput('');

    // Generate dynamic title if it's the first message
    if (currentSession?.messages.length === 0) {
      generateSessionTitle(userInput).then(title => {
        setSessions(prev => prev.map(s => s.id === targetSessionId ? { ...s, title } : s));
      });
    }

    const aiMsgId = (Date.now() + 1).toString();
    const aiPlaceholder: Message = {
      id: aiMsgId,
      role: 'assistant',
      text: '',
      isStreaming: true,
      timestamp: new Date()
    };

    setSessions(prev => prev.map(s => 
      s.id === targetSessionId ? { ...s, messages: [...s.messages, aiPlaceholder] } : s
    ));

    try {
      await streamLuauResponse(userInput, (chunk) => {
        setSessions(prev => prev.map(s => {
          if (s.id === targetSessionId) {
            return {
              ...s,
              messages: s.messages.map(m => 
                m.id === aiMsgId 
                  ? { ...m, text: chunk.text, code: chunk.code, sources: chunk.sources } 
                  : m
              )
            };
          }
          return s;
        }));
      });

      setSessions(prev => prev.map(s => {
        if (s.id === targetSessionId) {
          return {
            ...s,
            messages: s.messages.map(m => m.id === aiMsgId ? { ...m, isStreaming: false } : m)
          };
        }
        return s;
      }));
    } catch (error) {
      console.error(error);
      setSessions(prev => prev.map(s => {
        if (s.id === targetSessionId) {
          return {
            ...s,
            messages: s.messages.map(m => 
              m.id === aiMsgId 
                ? { ...m, text: "يا واد سار غلط في الاتصال، معليش جرب ثاني بالله.", isStreaming: false } 
                : m
            )
          };
        }
        return s;
      }));
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#020205] text-slate-100 font-['IBM_Plex_Sans_Arabic'] relative">
      <div className="scanline"></div>
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} md:translate-x-0 transition-transform duration-300 fixed md:static inset-y-0 right-0 z-50`}>
        <Sidebar 
          sessions={sessions}
          currentSessionId={currentSessionId}
          onNewChat={handleNewChat}
          onSelectSession={(id) => { setCurrentSessionId(id); setIsSidebarOpen(false); }}
        />
      </div>

      <main className="flex-1 flex flex-col h-full relative z-10">
        {/* Header */}
        <header className="glass h-20 border-b border-white/5 flex items-center justify-between px-6 lg:px-12">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 hover:bg-white/5 rounded-xl transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 vortex-gradient rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                <Zap size={28} className="text-white fill-white" />
              </div>
              <div className="flex flex-col">
                <h2 className="font-black text-xl tracking-tight text-white">VORTEX</h2>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Engine v3.5 Alpha</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-3 bg-indigo-500/10 px-4 py-2 rounded-2xl border border-indigo-500/20">
              <div className="flex -space-x-1.5">
                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
              </div>
              <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-widest">متصل بالنظام</span>
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 lg:px-20 py-10 space-y-12">
          {currentSession?.messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-3xl mx-auto space-y-12 animate-in fade-in zoom-in duration-700">
              <div className="relative">
                <div className="absolute inset-0 bg-indigo-500 blur-[100px] opacity-20"></div>
                <div className="w-32 h-32 vortex-gradient rounded-[2.5rem] rotate-[15deg] flex items-center justify-center shadow-2xl relative">
                  <Bot size={64} className="text-white -rotate-[15deg]" />
                </div>
              </div>
              
              <div className="space-y-4">
                <h1 className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                  أهلاً بك في فورتيكس
                </h1>
                <p className="text-slate-400 text-xl font-medium leading-relaxed">
                  يا واد أنا هنا عشان أظبطلك أحلى سكربتات في روبلوكس.. إيش في خاطرك اليوم؟
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {[
                  "سوي لي نظام ليدربورد (Leaderboard) احترافي",
                  "أبغى سكربت يخلي اللاعب يختفي لمن يضغط حرف Q",
                  "ابحث لي عن سكربتات Speed في ScriptBlox",
                  "كيف أسوي نظام حماية للعبة من الهاكات؟"
                ].map((hint, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setInput(hint)}
                    className="p-6 rounded-[2rem] glass border-white/5 hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all text-right group relative overflow-hidden"
                  >
                    <div className="absolute left-0 top-0 w-1 h-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <span className="text-[15px] font-semibold text-slate-300 group-hover:text-indigo-300 transition-colors block">{hint}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentSession?.messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-4 duration-500`}
            >
              <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-lg transition-transform hover:scale-110 ${
                msg.role === 'assistant' 
                ? 'vortex-gradient text-white' 
                : 'bg-slate-900 border border-white/10 text-slate-400'
              }`}>
                {msg.role === 'assistant' ? <Bot size={24} /> : <User size={24} />}
              </div>

              <div className={`max-w-[90%] lg:max-w-[80%] space-y-6 ${msg.role === 'user' ? 'text-left' : 'text-right'}`}>
                <div className={`rounded-[2rem] px-8 py-6 shadow-2xl ${
                  msg.role === 'user' 
                  ? 'bg-indigo-600 text-white font-semibold' 
                  : 'glass text-slate-200 border-white/5'
                }`}>
                  <p className="text-lg leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>

                {msg.code && <CodeDisplay code={msg.code} isStreaming={msg.isStreaming} />}

                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-4 border-t border-white/5">
                    <div className="w-full flex items-center gap-2 text-[11px] text-indigo-400 font-black uppercase tracking-widest mb-2">
                      <Search size={14} />
                      مصادر البحث الفوري:
                    </div>
                    {msg.sources.map((src, i) => (
                      <a 
                        key={i}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 bg-white/5 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/30 px-5 py-2.5 rounded-2xl text-sm text-slate-300 hover:text-white transition-all group"
                      >
                        <ExternalLink size={14} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                        <span className="font-bold">{src.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} className="h-10" />
        </div>

        {/* Input Area */}
        <div className="p-6 lg:p-12 pt-0 bg-gradient-to-t from-[#020205] via-[#020205]/95 to-transparent">
          <form 
            onSubmit={handleSubmit}
            className="max-w-5xl mx-auto relative group"
          >
            <div className="absolute -inset-1 vortex-gradient rounded-[2.5rem] opacity-20 blur-xl group-focus-within:opacity-40 transition-opacity"></div>
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="يا واد اكتب اللي تبغاه هنا..."
                className="w-full bg-[#0a0a0f]/90 border border-white/10 focus:border-indigo-500/50 focus:ring-[12px] focus:ring-indigo-500/5 rounded-[2.2rem] py-6 px-10 pr-20 text-xl outline-none transition-all placeholder:text-slate-600 shadow-2xl backdrop-blur-md"
              />
              <button 
                type="submit"
                disabled={!input.trim()}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 vortex-gradient text-white rounded-[1.5rem] shadow-xl disabled:opacity-30 disabled:grayscale transition-all hover:scale-105 active:scale-95 flex items-center justify-center group"
              >
                <Send size={28} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </div>
            
            <div className="flex items-center justify-between mt-6 px-4">
              <div className="flex items-center gap-4 text-[11px] font-black text-slate-600 uppercase tracking-[0.3em]">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                  <span>AI VORTEX</span>
                </div>
                <div className="h-3 w-[1px] bg-slate-800"></div>
                <div className="flex items-center gap-1.5">
                  <Command size={12} />
                  <span>CTRL + ENTER</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-700 font-bold uppercase">
                بواسطة مطورين عرب لأفضل تجربة برمجية
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default App;
