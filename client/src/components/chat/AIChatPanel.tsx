import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, Wand2, RefreshCw, X } from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { api } from '../../services/api';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actionApplied?: boolean;
}

const QUICK_ACTIONS = [
  'Make hero more attractive',
  'Use modern light theme',
  'Move skills above experience',
  'Emerald & teal color accents',
  'Improve project bullet points',
  'Highlight education & degrees',
];

export const AIChatPanel: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { portfolio, setPortfolio, appTheme } = usePortfolioStore();
  const isLight = appTheme === 'light';

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "👋 I'm your FolioVerse AI Copilot! Tell me how you'd like to refine your 3D portfolio — change themes, rewrite project bullets, reorder sections, adjust colors, or fine-tune education details.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (userPrompt: string) => {
    const textToSend = userPrompt.trim();
    if (!textToSend || !portfolio || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.aiChat(textToSend, portfolio);

      if (response.updatedPortfolio) {
        setPortfolio(response.updatedPortfolio);
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionApplied: response.actionApplied,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: `Error processing AI copilot instruction: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex flex-col h-full border-l shadow-2xl w-full ${
        isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
      }`}
    >
      {/* Chat Header */}
      <div
        className={`p-4 border-b flex items-center justify-between ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className={`font-bold text-sm flex items-center gap-1.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              <span>FolioVerse AI Copilot</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </h3>
            <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Multi-AI Gateway Assisted</p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Action Chips */}
      <div
        className={`p-2.5 border-b flex items-center gap-1.5 overflow-x-auto ${
          isLight ? 'bg-slate-50/50 border-slate-200' : 'bg-slate-950/30 border-slate-800/80'
        }`}
      >
        {QUICK_ACTIONS.map((action, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(action)}
            className={`whitespace-nowrap px-2.5 py-1 rounded-full border text-[11px] font-medium transition flex items-center gap-1 ${
              isLight
                ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700'
                : 'bg-emerald-500/10 hover:bg-emerald-500/25 border-emerald-500/20 text-emerald-300'
            }`}
          >
            <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>{action}</span>
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                m.sender === 'user'
                  ? 'bg-emerald-600 text-white rounded-br-none'
                  : isLight
                  ? 'bg-slate-100 text-slate-800 border border-slate-200 rounded-bl-none'
                  : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-bl-none'
              }`}
            >
              {m.text}
              {m.actionApplied && (
                <div className="mt-2 pt-2 border-t border-emerald-500/20 flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  <Wand2 className="w-3 h-3" />
                  <span>Portfolio state updated live!</span>
                </div>
              )}
            </div>
            <span className="text-[9px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
          </div>
        ))}
        {loading && (
          <div
            className={`flex items-center gap-2 text-xs px-3 py-2 rounded-2xl w-fit border ${
              isLight ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-slate-800/50 text-slate-400 border-slate-700/40'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-500" />
            <span>AI Gateway executing request...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Box */}
      <div
        className={`p-3 border-t ${isLight ? 'bg-white border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Type a design or content request..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs outline-none focus:border-emerald-500 transition ${
              isLight ? 'bg-slate-50 border-slate-300 text-slate-800 placeholder-slate-400' : 'bg-slate-900 border-slate-800 text-white placeholder-slate-500'
            }`}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white shadow-md shadow-emerald-600/20 transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
