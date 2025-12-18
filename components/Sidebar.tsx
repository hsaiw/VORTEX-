
import React from 'react';
import { Plus, MessageSquare, History, Shield, Zap, Code, Terminal, ChevronLeft } from 'lucide-react';

interface SidebarProps {
  sessions: any[];
  currentSessionId: string;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sessions, currentSessionId, onNewChat, onSelectSession }) => {
  return (
    <div className="w-[340px] h-full bg-[#050508] border-l border-white/5 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,rgba(99,102,241,0.05),transparent)] pointer-events-none"></div>
      
      <div className="p-8 flex-1 flex flex-col">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 vortex-gradient rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/20">
            <Zap className="text-white fill-white" size={24} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-tight text-white leading-none">VORTEX</h1>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Chat Archives</span>
          </div>
        </div>

        <button 
          onClick={onNewChat}
          className="w-full py-4 px-6 rounded-2xl vortex-gradient hover:opacity-90 transition-all flex items-center justify-between gap-2 font-bold text-white shadow-xl shadow-indigo-500/20 mb-10 group"
        >
          <div className="flex items-center gap-3">
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            <span>محادثة جديدة</span>
          </div>
          <div className="bg-white/20 p-1 rounded-lg">
            <ChevronLeft size={14} />
          </div>
        </button>

        <div className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between px-2 mb-4">
            <div className="flex items-center gap-2 text-slate-500">
              <History size={14} className="text-indigo-500" />
              <span className="text-xs font-black uppercase tracking-widest">المحفوظات</span>
            </div>
            <span className="text-[10px] font-bold text-slate-700">{sessions.length} جلسة</span>
          </div>
          
          <div className="space-y-2">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`w-full text-right px-5 py-4 rounded-2xl transition-all flex items-center gap-4 group relative overflow-hidden ${
                  currentSessionId === session.id 
                  ? 'bg-indigo-500/10 text-white border border-indigo-500/30' 
                  : 'text-slate-500 hover:bg-white/5 hover:text-slate-300 border border-transparent'
                }`}
              >
                {currentSessionId === session.id && (
                  <div className="absolute right-0 top-0 w-1 h-full bg-indigo-500"></div>
                )}
                <div className={`p-2 rounded-xl transition-colors ${currentSessionId === session.id ? 'bg-indigo-500 text-white' : 'bg-slate-900 group-hover:bg-slate-800'}`}>
                  <MessageSquare size={16} />
                </div>
                <span className="truncate flex-1 text-sm font-bold">{session.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-8 mt-auto border-t border-white/5 bg-[#08080c]">
        <div className="bg-indigo-500/5 rounded-2xl p-5 border border-indigo-500/10 relative overflow-hidden group">
          <div className="absolute inset-0 bg-indigo-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <Shield className="text-emerald-400" size={16} />
              </div>
              <span className="text-xs font-black text-emerald-400 uppercase tracking-widest">أمان فورتيكس</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
              جميع الأكواد تخضع للفحص التلقائي ضد الثغرات والبرمجيات الخبيثة قبل العرض.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
