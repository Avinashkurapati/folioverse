import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  FileText,
  Sparkles,
  LayoutGrid,
  PenTool,
  BarChart3,
  Globe,
  Settings,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { ThemeName } from '../../types';
import { useAuthStore } from '../../store/authStore';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: any) => void;
  onSelectTheme?: (theme: ThemeName) => void;
  onToggleTheme?: () => void;
  onRequireAuth?: (reason?: string) => void;
  hasUploadedResume?: boolean;
  onRequireResume?: (msg?: string) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onSelectTheme,
  onToggleTheme,
  onRequireAuth,
  hasUploadedResume,
  onRequireResume,
}) => {
  const [query, setQuery] = useState('');
  const { user, isAuthenticated } = useAuthStore();
  const isAdmin = !!(isAuthenticated && user?.email?.toLowerCase() === 'avinashkurapati10@gmail.com');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickActions = [
    { id: 'home', label: 'Go to Home Dashboard', category: 'Navigation', icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
    { id: 'ai-builder', label: 'Upload Resume & AI Builder', category: 'Creator', icon: <FileText className="w-4 h-4 text-indigo-500" /> },
    { id: 'editor', label: 'Open 3D Visual Editor', category: 'Creator', icon: <PenTool className="w-4 h-4 text-purple-500" /> },
    { id: 'templates', label: 'Browse 3D Templates', category: 'Designs', icon: <LayoutGrid className="w-4 h-4 text-emerald-500" /> },
    { id: 'analytics', label: 'Visitor Analytics & Metrics', category: 'Insights', icon: <BarChart3 className="w-4 h-4 text-sky-500" /> },
    { id: 'hosting', label: 'Domain & Local Machine Sync', category: 'Deploy', icon: <Globe className="w-4 h-4 text-blue-500" /> },
    { id: 'settings', label: 'Account & App Settings', category: 'Preferences', icon: <Settings className="w-4 h-4 text-slate-500" /> },
    ...(isAdmin
      ? [{ id: 'admin', label: 'Admin Hub & Operations', category: 'Admin Only', icon: <ShieldAlert className="w-4 h-4 text-amber-500" /> }]
      : []),
  ];

  const filtered = quickActions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase()) ||
    a.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 p-2.5 sm:p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-3xl rounded-3xl border border-white/80 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates, features, or anything... (ESC to close)"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-2 max-h-80 overflow-y-auto space-y-1">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'editor') {
                    if (!isAuthenticated) {
                      onClose();
                      onRequireAuth?.('Please sign in to access the live 3D editor and customize your portfolio.');
                      return;
                    }
                    if (!hasUploadedResume) {
                      onClose();
                      onRequireResume?.('Please upload your resume first to open and customize your live 3D portfolio.');
                      return;
                    }
                  }
                  if (item.id === 'ai-builder' && !isAuthenticated) {
                    onClose();
                    onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                    return;
                  }
                  onNavigate(item.id);
                  onClose();
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/90 dark:hover:bg-slate-800/90 text-left transition cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                      {item.label}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {item.category}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-amber-500 group-hover:translate-x-0.5 transition" />
              </button>
            ))
          ) : (
            <div className="p-6 text-center text-xs text-slate-400">
              No results found for "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandPaletteModal;
