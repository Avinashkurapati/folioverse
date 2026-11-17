import React from 'react';
import {
  Home,
  FolderKanban,
  LayoutGrid,
  Sparkles,
  PenTool,
  BarChart3,
  Globe,
  Settings,
  ShieldAlert,
  ArrowRight,
  X,
} from 'lucide-react';
import { SaturnOrbCanvas } from '../3d/SaturnOrbCanvas';
import { useAuthStore } from '../../store/authStore';

export type SidebarTab =
  | 'home'
  | 'portfolios'
  | 'templates'
  | 'ai-builder'
  | 'editor'
  | 'analytics'
  | 'hosting'
  | 'settings'
  | 'admin';

interface FolioVerseSidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  onGetStarted: () => void;
  isOpen?: boolean;
  onToggleSidebar?: () => void;
  onRequireAuth?: (reason?: string) => void;
  hasUploadedResume?: boolean;
  onRequireResume?: (msg?: string) => void;
}

export const FolioVerseSidebar: React.FC<FolioVerseSidebarProps> = ({
  activeTab,
  onTabChange,
  onGetStarted,
  isOpen = true,
  onToggleSidebar,
  onRequireAuth,
  hasUploadedResume,
  onRequireResume,
}) => {
  const { user, isAuthenticated } = useAuthStore();
  const isAdmin = !!(isAuthenticated && user?.email?.toLowerCase() === 'avinashkurapati10@gmail.com');

  const handleItemClick = (id: SidebarTab) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && onToggleSidebar) {
      onToggleSidebar();
    }
    if (id === 'editor') {
      if (!isAuthenticated) {
        onRequireAuth?.('Please sign in to access the live 3D editor and customize your portfolio.');
        return;
      }
      if (!hasUploadedResume) {
        onRequireResume?.('Please upload your resume first to open and customize your live 3D portfolio.');
        return;
      }
    }
    if (id === 'ai-builder' && !isAuthenticated) {
      onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
      return;
    }
    onTabChange(id);
  };

  const baseNavItems: { id: SidebarTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'portfolios', label: 'My Portfolios', icon: <FolderKanban className="w-3.5 h-3.5" /> },
    { id: 'templates', label: 'Templates', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
    { id: 'ai-builder', label: 'AI Builder', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'editor', label: 'Editor', icon: <PenTool className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'hosting', label: 'Domain & Hosting', icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  const navItems = isAdmin
    ? [
        ...baseNavItems,
        {
          id: 'admin' as SidebarTab,
          label: 'Admin Hub',
          icon: <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />,
          badge: 'Admin',
        },
      ]
    : baseNavItems;

  return (
    <aside
      className={`h-full flex flex-col justify-between flex-shrink-0 select-none bg-white/85 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl border border-white/80 dark:border-white/10 shadow-[0_16px_36px_-10px_rgba(120,90,50,0.12)] transition-all duration-300 ease-in-out overflow-hidden ${
        /* Responsive: overlay on mobile (< lg), standard side column on desktop (lg+) */
        isOpen
          ? 'fixed inset-y-2 left-2 z-50 w-64 max-w-[calc(100vw-16px)] p-3 sm:p-3.5 opacity-100 translate-x-0 lg:relative lg:inset-auto lg:z-auto lg:w-56 xl:w-64'
          : 'fixed -translate-x-full opacity-0 pointer-events-none lg:relative lg:w-0 lg:p-0 lg:border-0 lg:-translate-x-6 lg:pointer-events-none lg:-mr-2.5 sm:lg:-mr-3 lg:-mr-4'
      }`}
    >
      <div className="w-full flex flex-col justify-between h-full overflow-y-auto no-scrollbar scrollbar-none gap-3">
        <div className="space-y-3 sm:space-y-4">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 pt-1">
            <div
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 1024 && onToggleSidebar) {
                  onToggleSidebar();
                }
                onTabChange('home');
              }}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              {/* 4-point Golden Star Logo Emblem */}
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-200 flex items-center justify-center shadow-[0_4px_14px_rgba(245,158,11,0.35)] group-hover:scale-105 transition-transform flex-shrink-0">
                <span className="text-white text-base font-black leading-none drop-shadow-xs">✦</span>
              </div>
              <div>
                <h1 className="font-black text-base tracking-tight text-slate-900 dark:text-white leading-tight">
                  FolioVerse
                </h1>
                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 font-mono tracking-wider">
                  Your Story. 3D.
                </p>
              </div>
            </div>

            {/* Mobile close button visible only on mobile/tablet */}
            {onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="lg:hidden p-2 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-800/80 text-slate-500 dark:text-slate-400 transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                title="Close Sidebar"
                aria-label="Close Sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 sm:py-1.5 min-h-[40px] rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-white/95 via-amber-50/90 to-amber-100/90 dark:from-slate-800 dark:via-slate-800/90 dark:to-amber-950/40 text-slate-900 dark:text-white shadow-[0_4px_16px_-2px_rgba(245,158,11,0.25)] border border-white/90 dark:border-white/10 font-bold translate-x-1'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/5'
                }`}
              >
                {/* Icon wrapper with active dark circular container */}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.icon}
                </div>
                <span>{item.label}</span>

                {item.badge && (
                  <span className="ml-auto text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow-xs">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Floating 3D Callout Card (Reference Image bottom left) */}
      <div className="pt-2">
        <div className="relative rounded-2xl p-3 text-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[0_12px_28px_-8px_rgba(120,90,50,0.1)] space-y-2 overflow-hidden group">
          {/* Ambient golden glow behind orb */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 w-16 h-16 bg-amber-400/20 rounded-full blur-xl pointer-events-none" />

          {/* 3D Saturn Planet Orb */}
          <div className="relative z-10 flex justify-center py-0.5">
            <SaturnOrbCanvas className="w-14 h-14" />
          </div>

          <p className="relative z-10 text-[10px] font-semibold text-slate-700 dark:text-slate-300 leading-snug px-1">
            Turn your resume into a stunning 3D portfolio website.
          </p>

          <button
            onClick={() => {
              if (!isAuthenticated) {
                onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                return;
              }
              onGetStarted();
            }}
            className="relative z-10 w-full py-2 px-3 rounded-full bg-gradient-to-r from-[#fef3c7] via-[#fde68a] to-[#fcd34d] dark:from-amber-500 dark:to-orange-500 text-amber-950 dark:text-white text-[11px] font-bold shadow-[0_4px_12px_rgba(245,158,11,0.22)] border border-white/80 dark:border-white/20 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  </aside>
);
};

export default FolioVerseSidebar;
