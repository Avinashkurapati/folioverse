import React, { useState, useEffect, useRef } from 'react';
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
  CheckCheck,
  Trash2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { usePortfolioStore } from '../../store/portfolioStore';
import { API_BASE } from '../../services/api';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  unread: boolean;
  type: 'portfolio' | 'ai' | 'security' | 'system';
  tab?: string;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: '3D Portfolio Engine Ready',
    description: 'Your interactive 3D WebGL scenes and spatial materials are loaded and ready.',
    timestamp: 'Just now',
    unread: true,
    type: 'portfolio',
    tab: 'editor',
  },
  {
    id: 'notif-2',
    title: 'Multi-AI Gateway Active',
    description: 'Intelligent failover configured with Google Gemini, Groq & Cerebras.',
    timestamp: '15m ago',
    unread: true,
    type: 'ai',
    tab: 'ai-builder',
  },
  {
    id: 'notif-3',
    title: 'Cloud & Local Sync Ready',
    description: 'Save standalone bundles or sync directly to local disk directory.',
    timestamp: '1h ago',
    unread: false,
    type: 'system',
    tab: 'hosting',
  },
  {
    id: 'notif-4',
    title: 'New Spatial Themes Available',
    description: 'Explore the new Aether liquid glass and Nova spatial UI themes.',
    timestamp: '2h ago',
    unread: false,
    type: 'portfolio',
    tab: 'templates',
  },
];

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
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('folioverse_notifications');
      return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  });

  const notificationsRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Sync notifications from backend on mount
  useEffect(() => {
    fetch(`${API_BASE}/auth/notifications`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.notifications && Array.isArray(data.notifications) && data.notifications.length > 0) {
          setNotifications((prev) => {
            const existingIds = new Set(prev.map((n) => n.id));
            const newItems: NotificationItem[] = data.notifications
              .filter((n: any) => !existingIds.has(n.id))
              .map((n: any) => ({
                id: n.id,
                title: n.title,
                description: n.description,
                timestamp: 'Recent',
                unread: true,
                type: n.category === 'ai' ? 'ai' : n.category === 'security' ? 'security' : 'portfolio',
                tab: n.category === 'ai' ? 'ai-builder' : 'editor',
              }));
            if (newItems.length > 0) {
              const combined = [...newItems, ...prev].slice(0, 20);
              localStorage.setItem('folioverse_notifications', JSON.stringify(combined));
              return combined;
            }
            return prev;
          });
        }
      })
      .catch(() => {});
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setShowNotifications(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(target)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMarkAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, unread: false }));
    setNotifications(updated);
    localStorage.setItem('folioverse_notifications', JSON.stringify(updated));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    localStorage.setItem('folioverse_notifications', JSON.stringify([]));
  };

  const handleNotificationClick = (item: NotificationItem) => {
    const updated = notifications.map((n) => (n.id === item.id ? { ...n, unread: false } : n));
    setNotifications(updated);
    localStorage.setItem('folioverse_notifications', JSON.stringify(updated));
    if (item.tab && onNavigate) {
      onNavigate(item.tab);
      setShowNotifications(false);
    }
  };

  const { user, isAuthenticated, logout } = useAuthStore();
  const isAdmin = !!(isAuthenticated && user?.email?.toLowerCase() === 'avinashkurapati10@gmail.com');

  const displayName = user?.name || (isAuthenticated ? userName : 'Guest');
  const displayEmail = user?.email || '';
  const displayAvatar = user?.avatarUrl || avatarUrl;

  return (
    <header className="h-10 sm:h-11 px-0 flex items-center justify-between gap-1.5 sm:gap-3 z-20 flex-shrink-0 select-none mb-1.5 sm:mb-2.5">
      {/* 0. Sidebar Toggle Button */}
      {onToggleSidebar && (
        <button
          type="button"
          onClick={onToggleSidebar}
          className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3.5 py-1.5 h-8 sm:h-9 rounded-full backdrop-blur-xl border transition-all text-xs font-bold cursor-pointer flex-shrink-0 group ${
            !isSidebarOpen
              ? 'bg-gradient-to-r from-amber-100 to-amber-200/90 dark:from-amber-950/80 dark:to-amber-900/60 border-amber-300 dark:border-amber-700/60 text-amber-950 dark:text-amber-200 shadow-[0_4px_12px_rgba(245,158,11,0.2)]'
              : 'bg-white/70 dark:bg-slate-800/80 border-white/80 dark:border-white/10 text-slate-700 dark:text-slate-300 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:bg-white/90'
          }`}
          title={isSidebarOpen ? 'Collapse Sidebar (Ctrl+B)' : 'Open Sidebar (Ctrl+B)'}
          aria-label={isSidebarOpen ? 'Collapse Sidebar' : 'Open Sidebar'}
        >
          {!isSidebarOpen && (
            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-lg bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-200 flex items-center justify-center text-white text-[10px] sm:text-[11px] font-black shadow-xs flex-shrink-0">
              ✦
            </div>
          )}
          {isSidebarOpen ? (
            <PanelLeftClose className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 group-hover:text-amber-500 transition-colors" />
          ) : (
            <PanelLeftOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400" />
          )}
          <span className="hidden sm:inline">
            {isSidebarOpen ? 'Hide' : 'Menu'}
          </span>
        </button>
      )}

      {/* 1. Inset Pill Search Input (Reference Image top-left/center) */}
      <div className="flex-1 max-w-xl min-w-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.02)] hover:bg-white/80 dark:hover:bg-slate-900/80 transition-all text-xs text-slate-500 dark:text-slate-400 cursor-pointer group"
        >
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-500 transition-colors shrink-0" />
            <span className="font-medium truncate hidden sm:inline">Search templates, features, or anything...</span>
            <span className="font-medium truncate sm:hidden">Search...</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <kbd className="px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 shadow-xs">
              ⌘ K
            </kbd>
          </div>
        </button>
      </div>

      {/* 2. Right Controls: Theme Toggle, Notifications, User Capsule */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Radiant Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="relative w-8 sm:w-9 h-8 sm:h-9 rounded-full bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer text-slate-700 dark:text-slate-300"
          title={isDark ? 'Switch to Light Silk Mode' : 'Switch to Smoked Dark Obsidian'}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-amber-400" /> : <Sun className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-700" />}
        </button>

        {/* Notification Bell with Red/Orange Indicator Dot & Interactive Popover */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserDropdown(false);
            }}
            className={`relative w-8 sm:w-9 h-8 sm:h-9 rounded-full backdrop-blur-xl border transition-all flex items-center justify-center cursor-pointer ${
              showNotifications
                ? 'bg-amber-100 dark:bg-amber-950/80 border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-200 shadow-md'
                : 'bg-white/70 dark:bg-slate-800/80 border-white/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:scale-105 active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.04)]'
            }`}
            title="Notifications"
            aria-label="View notifications"
          >
            <Bell className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown Popover */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 max-w-[calc(100vw-20px)] rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl border border-white/90 dark:border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.25)] p-3 text-xs z-50 animate-in fade-in zoom-in-95 flex flex-col max-h-[460px]">
              {/* Popover Header */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 shadow-xs">
                      {unreadCount} New
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline px-2 py-1 rounded-lg hover:bg-amber-500/10 transition cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="flex-1 overflow-y-auto p-1 space-y-1.5 no-scrollbar scrollbar-none my-1">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleNotificationClick(item)}
                      className={`p-2.5 rounded-2xl flex items-start gap-2.5 transition cursor-pointer border ${
                        item.unread
                          ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-800/40 text-slate-900 dark:text-white'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-transparent text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {/* Icon */}
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-xs ${
                        item.type === 'ai'
                          ? 'bg-gradient-to-tr from-purple-500 to-indigo-500 text-white'
                          : item.type === 'portfolio'
                          ? 'bg-gradient-to-tr from-amber-400 to-orange-400 text-slate-950 font-bold'
                          : item.type === 'security'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}>
                        {item.type === 'ai' ? <Sparkles className="w-4 h-4" /> :
                         item.type === 'portfolio' ? <FolderKanban className="w-4 h-4" /> :
                         item.type === 'security' ? <ShieldCheck className="w-4 h-4" /> :
                         <Bell className="w-4 h-4" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs truncate">{item.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono shrink-0">{item.timestamp}</span>
                        </div>
                        <p className="text-[11px] opacity-80 leading-snug line-clamp-2 mt-0.5">
                          {item.description}
                        </p>
                      </div>

                      {item.unread && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-2" />
                      )}
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-slate-400 space-y-1">
                    <p className="font-bold text-xs text-slate-600 dark:text-slate-300">You're all caught up! 🎉</p>
                    <p className="text-[11px]">No unread alerts or notifications right now.</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between px-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleClearNotifications}
                    className="text-[11px] text-slate-400 hover:text-rose-500 transition cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear all</span>
                  </button>
                  <span className="text-[10px] text-slate-400 font-mono">FolioVerse Alerts</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Capsule Pill or Sign In Button */}
        {isAuthenticated && user ? (
          <div className="relative" ref={userDropdownRef}>
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-1.5 sm:gap-2 py-1 px-1.5 sm:pr-3 rounded-full bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[0_4px_14px_rgba(0,0,0,0.05)] hover:bg-white/90 dark:hover:bg-slate-800 transition-all cursor-pointer group"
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
              <div className="text-left hidden sm:flex flex-col">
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
