
import React, { useState, useEffect } from 'react';
import { Copy, Check, Terminal, Zap, Code2 } from 'lucide-react';

interface CodeDisplayProps {
  code: string;
  isStreaming?: boolean;
}

const CodeDisplay: React.FC<CodeDisplayProps> = ({ code, isStreaming }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-3xl overflow-hidden border border-indigo-500/20 bg-[#05050a] shadow-[0_0_50px_-12px_rgba(99,102,241,0.3)] animate-in fade-in zoom-in duration-500">
      <div className="bg-indigo-950/20 px-6 py-3 flex items-center justify-between border-b border-indigo-500/10">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          <div className="h-4 w-[1px] bg-slate-800 mx-2"></div>
          <div className="flex items-center gap-2">
            <Code2 size={16} className="text-indigo-400" />
            <span className="text-xs font-bold font-mono text-slate-400 uppercase tracking-tighter">source_code.luau</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {isStreaming && (
            <div className="flex items-center gap-2 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20">
              <Zap size={12} className="text-indigo-400 animate-pulse" />
              <span className="text-[10px] font-bold text-indigo-400 animate-pulse">جاري الكتابة...</span>
            </div>
          )}
          <button 
            onClick={handleCopy}
            className="p-2 hover:bg-slate-800 rounded-xl transition-all text-slate-400 hover:text-white flex items-center gap-2 group"
          >
            {copied ? (
              <>
                <Check size={16} className="text-emerald-400" />
                <span className="text-xs font-bold text-emerald-400">تم!</span>
              </>
            ) : (
              <>
                <Copy size={16} className="group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold">نسخ</span>
              </>
            )}
          </button>
        </div>
      </div>
      <div className="p-6 overflow-x-auto no-scrollbar max-h-[600px] relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.05),transparent)] pointer-events-none"></div>
        <pre className="code-font text-[13px] leading-relaxed text-indigo-100/90 selection:bg-indigo-500/30">
          <code>{code}</code>
        </pre>
        {isStreaming && (
          <span className="inline-block w-2 h-4 bg-indigo-500 animate-pulse ml-1 align-middle"></span>
        )}
      </div>
    </div>
  );
};

export default CodeDisplay;
