import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  User,
  ExternalLink,
  LogOut,
  FolderKanban,
  Sparkles,
  ShieldAlert,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { usePortfolioStore } from '../../store/portfolioStore';

interface FolioVerseTopBarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenProfile?: () => void;
  onNavigate?: (tab: any) => void;
  userName?: string;
  avatarUrl?: string;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onOpenAuth?: (reason?: string) => void;
}

export const FolioVerseTopBar: React.FC<FolioVerseTopBarProps> = ({
  isDark,
  onToggleTheme,
  onOpenSearch,
  onOpenProfile,
  onNavigate,
  userName = '',
  avatarUrl = '',
  isSidebarOpen = true,
  onToggleSidebar,
  onOpenAuth,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const isAdmin = !!(isAuthenticated && user?.email?.toLowerCase() === 'avinashkurapati10@gmail.com');

  const displayName = user?.name || (isAuthenticated ? userName : 'Guest');
  const displayEmail = user?.email || '';
  const displayAvatar = user?.avatarUrl || avatarUrl;

  return (
    <header className="h-11 px-0 flex items-center justify-between gap-3 z-20 flex-shrink-0 select-none mb-2.5">
      {/* 0. Sidebar Toggle Button */}
      {onToggleSidebar && (
        <button
          type="button"
          onClick={onToggleSidebar}
          className={`flex items-center gap-2 px-3.5 py-1.5 h-9 rounded-full backdrop-blur-xl border transition-all text-xs font-bold cursor-pointer flex-shrink-0 group ${
            !isSidebarOpen
              ? 'bg-gradient-to-r from-amber-100 to-amber-200/90 dark:from-amber-950/80 dark:to-amber-900/60 border-amber-300 dark:border-amber-700/60 text-amber-950 dark:text-amber-200 shadow-[0_4px_12px_rgba(245,158,11,0.2)]'
              : 'bg-white/70 dark:bg-slate-800/80 border-white/80 dark:border-white/10 text-slate-700 dark:text-slate-300 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:bg-white/90'
          }`}
          title={isSidebarOpen ? 'Collapse Sidebar (Ctrl+B)' : 'Open Sidebar (Ctrl+B)'}
          aria-label={isSidebarOpen ? 'Collapse Sidebar' : 'Open Sidebar'}
        >
          {!isSidebarOpen && (
            <div className="w-5 h-5 rounded-lg bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-200 flex items-center justify-center text-white text-[11px] font-black shadow-xs flex-shrink-0">
              ✦
            </div>
          )}
          {isSidebarOpen ? (
            <PanelLeftClose className="w-4 h-4 text-slate-500 group-hover:text-amber-500 transition-colors" />
          ) : (
            <PanelLeftOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          )}
          <span className="hidden sm:inline">
            {isSidebarOpen ? 'Hide' : 'Menu'}
          </span>
        </button>
      )}

      {/* 1. Inset Pill Search Input (Reference Image top-left/center) */}
      <div className="flex-1 max-w-xl">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between px-4 py-2 rounded-full bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.02)] hover:bg-white/80 dark:hover:bg-slate-900/80 transition-all text-xs text-slate-500 dark:text-slate-400 cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-500 transition-colors" />
            <span className="font-medium truncate">Search templates, features, or anything...</span>
          </div>

          <div className="flex items-center gap-1.5">
            <kbd className="px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 shadow-xs">
              ⌘ K
            </kbd>
          </div>
        </button>
      </div>

      {/* 2. Right Controls: Theme Toggle, Notifications, User Capsule */}
      <div className="flex items-center gap-2.5">
        {/* Radiant Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="relative w-9 h-9 rounded-full bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer text-slate-700 dark:text-slate-300"
          title={isDark ? 'Switch to Light Silk Mode' : 'Switch to Smoked Dark Obsidian'}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Notification Bell with Red/Orange Indicator Dot */}
        <button
          className="relative w-9 h-9 rounded-full bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer text-slate-700 dark:text-slate-300"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
        </button>

        {/* User Capsule Pill or Sign In Button */}
        {isAuthenticated && user ? (
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2.5 py-1 px-1.5 pr-3 rounded-full bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[0_4px_14px_rgba(0,0,0,0.05)] hover:bg-white/90 dark:hover:bg-slate-800 transition-all cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden border border-white/90 dark:border-white/20 shadow-xs flex-shrink-0 bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-amber-500 to-amber-300 text-white font-black text-xs">
                    {(displayName || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="text-left flex flex-col">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {displayName}
                </span>
                {isAdmin && (
                  <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-tighter">
                    Admin
                  </span>
                )}
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${showUserDropdown ? 'rotate-180' : ''}`} />
            </button>

          {/* User Profile Dropdown Menu */}
          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-2xl p-1.5 space-y-1 text-xs z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800/80">
                <p className="font-bold text-slate-900 dark:text-white">{displayName}</p>
                <p className="text-[10px] text-slate-500 font-mono truncate">{displayEmail}</p>
              </div>

              {/* Settings Shortcut */}
              <button
                onClick={() => {
                  setShowUserDropdown(false);
                  if (onNavigate) onNavigate('settings');
                  else if (onOpenProfile) onOpenProfile();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium transition cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Account & App Settings</span>
              </button>

              {/* Admin Hub Shortcut (Only for avinashkurapati10@gmail.com) */}
              {isAdmin && (
                <button
                  onClick={() => {
                    setShowUserDropdown(false);
                    if (onNavigate) onNavigate('admin');
                  }}
                  className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold transition cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                    <span>Admin Operations</span>
                  </div>
                  <span className="text-[9px] uppercase font-black px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 shadow-xs">
                    ✦ Admin
                  </span>
                </button>
              )}

              <button
                onClick={() => {
                  setShowUserDropdown(false);
                  if (onNavigate) onNavigate('portfolios');
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium transition cursor-pointer"
              >
                <FolderKanban className="w-3.5 h-3.5 text-slate-400" />
                <span>My Portfolios</span>
              </button>

              <div className="pt-1 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={() => {
                    setShowUserDropdown(false);
                    logout();
                    usePortfolioStore.getState().resetPortfolio();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onOpenAuth?.('Please sign in to access your portfolio and dashboard.')}
          className="flex items-center gap-2 py-1.5 px-4 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer flex-shrink-0 group"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
          <span>Sign In</span>
        </button>
      )}
    </div>
    </header>
  );
};

export default FolioVerseTopBar;
