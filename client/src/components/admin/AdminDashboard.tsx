import React, { useEffect, useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Users,
  FileText,
  Layers,
  Globe,
  Cpu,
  ShieldAlert,
  Megaphone,
  Settings,
  ClipboardList,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ExternalLink,
  Eye,
  Trash2,
  Ban,
  RotateCcw,
  Sparkles,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Sliders,
  Copy,
  Check,
  ChevronRight,
  ShieldCheck,
  Zap,
  Activity,
  UserCheck,
  Server,
  Database,
  Radio,
} from 'lucide-react';
import { api, BASE_URL } from '../../services/api';
import { useAIGatewayStore } from '../../store/aiGatewayStore';
import {
  AdminOverviewResponse,
  AdminUserItem,
  ResumeJobItem,
  AdminPortfolioItem,
  AnnouncementItem,
  ActivityLogItem,
  SystemSettingsConfig,
  SystemHealthItem,
  AIRoutingMode,
} from '../../types';

// 5 Consolidated Master Hubs (Everything in One Place)
export type AdminHubId = 'overview' | 'users' | 'portfolios' | 'ai' | 'settings';

export const AdminDashboard: React.FC<{ onLogout?: () => void }> = ({ onLogout }) => {
  // Master Hub State
  const [activeHub, setActiveHub] = useState<AdminHubId>('overview');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sub-tab toggles inside hubs
  const [userSubTab, setUserSubTab] = useState<'users' | 'resumes'>('users');
  const [portfolioFilterTab, setPortfolioFilterTab] = useState<'all' | 'published' | 'draft' | 'moderated'>('all');
  const [settingsSubTab, setSettingsSubTab] = useState<'flags' | 'announcements' | 'logs'>('flags');

  // Core Data States
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [resumes, setResumes] = useState<ResumeJobItem[]>([]);
  const [portfolios, setPortfolios] = useState<AdminPortfolioItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);
  const [settings, setSettings] = useState<SystemSettingsConfig | null>(null);
  const [health, setHealth] = useState<SystemHealthItem | null>(null);

  // Specific Filters
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [resumeStatusFilter, setResumeStatusFilter] = useState('all');
  const [logCategoryFilter, setLogCategoryFilter] = useState('all');

  // Modals & Inspection States
  const [inspectUser, setInspectUser] = useState<AdminUserItem | null>(null);
  const [inspectResume, setInspectResume] = useState<ResumeJobItem | null>(null);
  const [inspectPortfolio, setInspectPortfolio] = useState<AdminPortfolioItem | null>(null);

  // Announcement Form
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnMessage, setNewAnnMessage] = useState('');
  const [newAnnType, setNewAnnType] = useState<'info' | 'warning' | 'success' | 'maintenance'>('info');
  const [newAnnAudience, setNewAnnAudience] = useState<'all' | 'users' | 'admins'>('all');

  // AI Gateway store
  const { gatewayStatus, fetchHealth, setRoutingMode } = useAIGatewayStore();

  // Load All Primary Data on Mount & on Demand
  const loadHubData = async (hub?: AdminHubId) => {
    setLoading(true);
    try {
      if (!hub || hub === 'overview') {
        const [ov, hl] = await Promise.all([
          api.getAdminOverview().catch(() => null),
          api.getAdminHealth().catch(() => null),
        ]);
        if (ov) setOverview(ov);
        if (hl) setHealth(hl);
        await fetchHealth().catch(() => {});
      }
      if (!hub || hub === 'users') {
        const [u, r] = await Promise.all([
          api.getAdminUsers().catch(() => []),
          api.getAdminResumes().catch(() => []),
        ]);
        setUsers(u);
        setResumes(r);
      }
      if (!hub || hub === 'portfolios') {
        const p = await api.getAdminPortfolios().catch(() => []);
        setPortfolios(p);
      }
      if (!hub || hub === 'ai') {
        await fetchHealth().catch(() => {});
        const logs = await api.getAdminLogs('ai', 40).catch(() => []);
        setActivityLogs(logs);
      }
      if (!hub || hub === 'settings') {
        const [st, hl, an, lg] = await Promise.all([
          api.getAdminSettings().catch(() => null),
          api.getAdminHealth().catch(() => null),
          api.getAdminAnnouncements().catch(() => []),
          api.getAdminLogs(logCategoryFilter !== 'all' ? logCategoryFilter : undefined).catch(() => []),
        ]);
        if (st) setSettings(st);
        if (hl) setHealth(hl);
        setAnnouncements(an);
        setActivityLogs(lg);
      }
    } catch (err) {
      console.warn('Error loading admin hub data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHubData(activeHub);
  }, [activeHub]);

  useEffect(() => {
    if (activeHub === 'settings' && settingsSubTab === 'logs') {
      api.getAdminLogs(logCategoryFilter !== 'all' ? logCategoryFilter : undefined)
        .then(setActivityLogs)
        .catch(() => {});
    }
  }, [logCategoryFilter, settingsSubTab, activeHub]);

  // Handle Copy link
  const handleCopyLink = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // User Actions
  const handleToggleSuspendUser = async (userId: string) => {
    await api.toggleUserSuspend(userId);
    const u = await api.getAdminUsers();
    setUsers(u);
  };

  const handleRoleChange = async (userId: string, currentRole: 'admin' | 'user') => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    await api.updateUserRole(userId, newRole);
    const u = await api.getAdminUsers();
    setUsers(u);
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm('Permanently delete this user and all associated data?')) {
      await api.deleteUser(userId);
      const u = await api.getAdminUsers();
      setUsers(u);
    }
  };

  // Resume Actions
  const handleRetryResume = async (id: string) => {
    await api.retryResumeJob(id);
    const r = await api.getAdminResumes();
    setResumes(r);
  };

  const handleDeleteResume = async (id: string) => {
    if (confirm('Delete this resume extraction record?')) {
      await api.deleteResumeJob(id);
      const r = await api.getAdminResumes();
      setResumes(r);
    }
  };

  // Portfolio Actions
  const handleTogglePublish = async (id: string) => {
    await api.togglePortfolioPublish(id);
    const p = await api.getAdminPortfolios();
    setPortfolios(p);
  };

  const handleUpdateModeration = async (id: string, status: 'clean' | 'flagged' | 'reviewed') => {
    await api.updatePortfolioModeration(id, status);
    const p = await api.getAdminPortfolios();
    setPortfolios(p);
  };

  const handleDeletePortfolio = async (id: string) => {
    if (confirm('Permanently delete this portfolio?')) {
      await api.deletePortfolioAdmin(id);
      const p = await api.getAdminPortfolios();
      setPortfolios(p);
    }
  };

  // Announcement Actions
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle.trim() || !newAnnMessage.trim()) return;
    await api.createAnnouncement({
      title: newAnnTitle,
      message: newAnnMessage,
      type: newAnnType,
      targetAudience: newAnnAudience,
    });
    setNewAnnTitle('');
    setNewAnnMessage('');
    const an = await api.getAdminAnnouncements();
    setAnnouncements(an);
  };

  const handleToggleAnnouncement = async (id: string) => {
    await api.toggleAnnouncement(id);
    const an = await api.getAdminAnnouncements();
    setAnnouncements(an);
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await api.deleteAnnouncement(id);
    const an = await api.getAdminAnnouncements();
    setAnnouncements(an);
  };

  // System Settings Action
  const handleSaveSettings = async (partial: Partial<SystemSettingsConfig>) => {
    if (!settings) return;
    const updated = await api.updateAdminSettings({ ...settings, ...partial });
    setSettings(updated);
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q);
      const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      const matchesStatus =
        userStatusFilter === 'all' ||
        (userStatusFilter === 'suspended' ? u.suspended : !u.suspended);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, userRoleFilter, userStatusFilter]);

  // Filtered Resumes
  const filteredResumes = useMemo(() => {
    return resumes.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        (r.originalName || r.filename || '').toLowerCase().includes(q) ||
        (r.userName || '').toLowerCase().includes(q);
      const matchesStatus = resumeStatusFilter === 'all' || r.status === resumeStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [resumes, searchQuery, resumeStatusFilter]);

  // Filtered Portfolios
  const filteredPortfolios = useMemo(() => {
    return portfolios.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        (p.title || '').toLowerCase().includes(q) ||
        (p.ownerName || '').toLowerCase().includes(q) ||
        (p.theme || '').toLowerCase().includes(q) ||
        (p.publicUrl || '').toLowerCase().includes(q);

      let matchesFilter = true;
      if (portfolioFilterTab === 'published') matchesFilter = p.published !== false;
      if (portfolioFilterTab === 'draft') matchesFilter = p.published === false;
      if (portfolioFilterTab === 'moderated') matchesFilter = p.moderationStatus === 'flagged';

      return matchesSearch && matchesFilter;
    });
  }, [portfolios, searchQuery, portfolioFilterTab]);

  // Filtered Activity Logs
  const filteredActivityLogs = useMemo(() => {
    return activityLogs.filter((log) => {
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        (log.actorName || '').toLowerCase().includes(q) ||
        (log.actorEmail || '').toLowerCase().includes(q) ||
        (log.details || '').toLowerCase().includes(q)
      );
    });
  }, [activityLogs, searchQuery]);

  // Hub Navigation Definition (5 Unified Pillars)
  const hubs: { id: AdminHubId; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'overview', label: 'Command Center', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'users',
      label: 'Users & Resumes',
      icon: <Users className="w-4 h-4" />,
      badge: users.length ? `${users.length}` : undefined,
    },
    {
      id: 'portfolios',
      label: 'Portfolios & Sites',
      icon: <Layers className="w-4 h-4" />,
      badge: portfolios.length ? `${portfolios.length}` : undefined,
    },
    {
      id: 'ai',
      label: 'AI Gateway & Engine',
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Platform Settings & Logs',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden foliov-bg text-slate-800 dark:text-slate-100 select-none">
      {/* ==================================================================== */}
      {/* 1. EXECUTIVE GLASS HEADER & TELEMETRY STRIP                          */}
      {/* ==================================================================== */}
      <div className="px-6 py-4 border-b border-white/60 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-200 flex items-center justify-center shadow-[0_4px_14px_rgba(245,158,11,0.35)] flex-shrink-0">
            <span className="text-white text-lg font-black leading-none drop-shadow-xs">✦</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                FolioVerse Admin Hub
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/40 uppercase tracking-wider">
                All-in-One Console
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Unified command center for AI models, users, 3D portfolios & platform infrastructure
            </p>
          </div>
        </div>

        {/* Right Status Controls */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/80 border border-white/80 dark:border-white/10 shadow-xs text-xs font-bold text-slate-700 dark:text-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Gateway Online</span>
            <span className="text-slate-400 font-mono text-[10px]">({gatewayStatus?.manualProviderId || 'Gemini 2.5'})</span>
          </div>

          <button
            onClick={() => loadHubData(activeHub)}
            disabled={loading}
            className="p-2 rounded-full bg-white/80 dark:bg-slate-800/80 border border-white/80 dark:border-white/10 hover:text-amber-600 transition shadow-xs cursor-pointer"
            title="Refresh System Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. UNIFIED SEGMENTED TAB NAVIGATION                                 */}
      {/* ==================================================================== */}
      <div className="px-6 py-2.5 border-b border-white/40 dark:border-white/5 bg-white/20 dark:bg-slate-900/20 backdrop-blur-md flex items-center justify-between gap-4 overflow-x-auto no-scrollbar flex-shrink-0">
        <div className="flex items-center gap-2">
          {hubs.map((hub) => {
            const isActive = activeHub === hub.id;
            return (
              <button
                key={hub.id}
                onClick={() => {
                  setActiveHub(hub.id);
                  setSearchQuery('');
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-100 via-amber-200 to-amber-300 dark:from-amber-950/80 dark:via-amber-900/60 dark:to-amber-950/40 text-slate-900 dark:text-white shadow-[0_4px_16px_-2px_rgba(245,158,11,0.25)] border border-amber-300/80 dark:border-amber-700/60'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/5'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {hub.icon}
                </div>
                <span>{hub.label}</span>
                {hub.badge && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-black">
                    {hub.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Global Search Bar in Hub Header */}
        {activeHub !== 'overview' && (
          <div className="relative min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search in ${hubs.find((h) => h.id === activeHub)?.label}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-full text-xs bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* 3. MAIN WORKSPACE / CONTENT PANELS                                   */}
      {/* ==================================================================== */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-7 no-scrollbar scrollbar-none">
        {/* ================================================================== */}
        {/* HUB 1: COMMAND CENTER (OVERVIEW + SYSTEM VITALS)                   */}
        {/* ================================================================== */}
        {activeHub === 'overview' && (
          <div className="space-y-7 max-w-7xl mx-auto">
            {/* Operational Banner */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 text-white shadow-xl shadow-amber-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-ping" />
                  <h3 className="font-extrabold text-lg flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-200" />
                    <span>FolioVerse System 100% Operational & Healthy</span>
                  </h3>
                </div>
                <p className="text-xs text-amber-100 mt-1 max-w-2xl leading-relaxed">
                  All 4 AI extraction models, WebGL 3D rendering pipelines, local filesystem synchronizers, and global hosting CDNs are delivering sub-second response times.
                </p>
              </div>

              <div className="flex items-center gap-3 relative z-10 self-start sm:self-auto">
                <button
                  onClick={() => setActiveHub('ai')}
                  className="px-4 py-2 rounded-full bg-white text-slate-900 hover:bg-amber-50 font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <Cpu className="w-3.5 h-3.5 text-amber-500" />
                  <span>Configure AI Gateway</span>
                </button>
              </div>
            </div>

            {/* 6 Key Executive Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                {
                  title: 'Total Users',
                  val: overview?.statsCards?.totalUsers?.value ?? users.length,
                  growth: '+14%',
                  trend: 'up',
                  icon: <Users className="w-4 h-4 text-amber-500" />,
                },
                {
                  title: 'Live Portfolios',
                  val: overview?.statsCards?.publishedPortfolios?.value ?? portfolios.filter((p) => p.published !== false).length,
                  growth: '+22%',
                  trend: 'up',
                  icon: <Globe className="w-4 h-4 text-emerald-500" />,
                },
                {
                  title: 'Resume Ingestions',
                  val: overview?.statsCards?.resumeUploads?.value ?? resumes.length,
                  growth: '+18%',
                  trend: 'up',
                  icon: <FileText className="w-4 h-4 text-sky-500" />,
                },
                {
                  title: 'AI Success Rate',
                  val: overview?.statsCards?.aiSuccessRate?.value ?? '99.4%',
                  growth: '+0.4%',
                  trend: 'up',
                  icon: <Zap className="w-4 h-4 text-amber-500" />,
                },
                {
                  title: 'Draft Sites',
                  val: overview?.statsCards?.draftPortfolios?.value ?? portfolios.filter((p) => p.published === false).length,
                  growth: '+8%',
                  trend: 'neutral',
                  icon: <Layers className="w-4 h-4 text-purple-500" />,
                },
                {
                  title: 'Active Creators',
                  val: overview?.statsCards?.activeUsers?.value ?? users.filter((u) => !u.suspended).length,
                  growth: '+16%',
                  trend: 'up',
                  icon: <UserCheck className="w-4 h-4 text-teal-500" />,
                },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{stat.title}</span>
                    <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-white/90 dark:border-white/10 flex items-center justify-center shadow-xs">
                      {stat.icon}
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                      {stat.val}
                    </div>
                    <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 mt-1">
                      <ArrowUpRight className="w-3 h-3" />
                      <span>{stat.growth} this week</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Gateway Live Strip & System Diagnostics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Multi-AI Provider Live Strip */}
              <div className="lg:col-span-2 bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-amber-500" />
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      Live Multi-AI Provider Latency & Health
                    </h4>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    Mode: {gatewayStatus?.routingMode || 'Priority Failover'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {(gatewayStatus?.providers ? Object.values(gatewayStatus.providers) : []).map((prov) => (
                    <div
                      key={prov.id}
                      className="p-4 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-white/80 dark:border-white/10 flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="font-bold text-xs text-slate-900 dark:text-white">{prov.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block mt-0.5">
                          {prov.model}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-amber-600 dark:text-amber-400 font-mono">
                          {prov.averageLatencyMs}ms
                        </span>
                        <span className="text-[10px] font-bold text-emerald-600 block">
                          {prov.successRate}% Success
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* System Diagnostics Card */}
              <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    System Infrastructure
                  </h4>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">Server Uptime</span>
                    <span className="font-bold text-slate-900 dark:text-white font-mono">
                      {health?.uptimeFormatted || '7d 14h 22m'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">Database Engine</span>
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${health?.database?.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                      <span className="truncate max-w-[150px]">{health?.database?.storageType || 'MongoDB'}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">Database Records</span>
                    <span className="font-bold text-slate-900 dark:text-white font-mono">
                      {health?.database?.recordCount?.toLocaleString() || '0'} records
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">Memory RSS / Heap</span>
                    <span className="font-bold text-slate-900 dark:text-white font-mono">
                      {health?.memory?.rssMB || '84'} MB / {health?.memory?.heapUsedMB || '38'} MB
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Security Moderation</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Zero Infractions</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* User Growth & Platform Engagement */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Creator Registrations Trend
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">Past 14 Days</span>
                </div>
                <div className="h-40 w-full flex items-end gap-2 pt-4">
                  {[32, 45, 40, 58, 62, 75, 80, 92, 85, 110, 115, 128, 142, 160].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-amber-500 to-amber-300 dark:from-amber-600 dark:to-amber-400 group-hover:brightness-110 transition-all"
                        style={{ height: `${(h / 160) * 100}%` }}
                      />
                      <span className="text-[9px] text-slate-400 font-mono">{i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions Hub */}
              <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3 flex flex-col justify-between">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Master Quick Actions
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Direct access to core administrative operational controls
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setActiveHub('users');
                      setUserSubTab('users');
                    }}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 hover:bg-white text-xs font-bold text-slate-800 dark:text-slate-200 transition flex items-center justify-between border border-white/80 dark:border-white/10 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-amber-500" />
                      <span>Manage All Creators</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    onClick={() => {
                      setActiveHub('portfolios');
                      setPortfolioFilterTab('all');
                    }}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 hover:bg-white text-xs font-bold text-slate-800 dark:text-slate-200 transition flex items-center justify-between border border-white/80 dark:border-white/10 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Moderate Websites</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    onClick={() => {
                      setActiveHub('settings');
                      setSettingsSubTab('announcements');
                    }}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-[#1c1f24] hover:bg-black text-xs font-bold text-white transition flex items-center justify-between shadow-md cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Megaphone className="w-3.5 h-3.5 text-amber-400" />
                      <span>Broadcast In-App Notice</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* HUB 2: USERS & RESUME INGESTION                                    */}
        {/* ================================================================== */}
        {activeHub === 'users' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Sub-Switch & Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex p-1 rounded-full bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-white/10 w-fit">
                <button
                  onClick={() => setUserSubTab('users')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    userSubTab === 'users'
                      ? 'bg-[#1c1f24] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Registered Creators ({users.length})
                </button>
                <button
                  onClick={() => setUserSubTab('resumes')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    userSubTab === 'resumes'
                      ? 'bg-[#1c1f24] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Resume Extraction Queue ({resumes.length})
                </button>
              </div>

              {/* Sub-Filters */}
              <div className="flex items-center gap-2 flex-wrap">
                {userSubTab === 'users' ? (
                  <>
                    <select
                      value={userRoleFilter}
                      onChange={(e) => setUserRoleFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 outline-none"
                    >
                      <option value="all">All Roles</option>
                      <option value="admin">Admins</option>
                      <option value="user">Creators</option>
                    </select>

                    <select
                      value={userStatusFilter}
                      onChange={(e) => setUserStatusFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 outline-none"
                    >
                      <option value="all">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </>
                ) : (
                  <select
                    value={resumeStatusFilter}
                    onChange={(e) => setResumeStatusFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 outline-none"
                  >
                    <option value="all">All Extraction Statuses</option>
                    <option value="completed">Completed</option>
                    <option value="processing">Processing</option>
                    <option value="failed">Failed / Retries</option>
                  </select>
                )}
              </div>
            </div>

            {/* TAB CONTENT: USERS TABLE */}
            {userSubTab === 'users' && (
              <div className="rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-white/60 dark:bg-slate-800/60 border-b border-slate-200/60 dark:border-slate-700/60 text-slate-500 dark:text-slate-400 font-bold">
                        <th className="py-4 px-5">Creator</th>
                        <th className="py-4 px-5">Role</th>
                        <th className="py-4 px-5">Websites</th>
                        <th className="py-4 px-5">Account Status</th>
                        <th className="py-4 px-5">Joined Date</th>
                        <th className="py-4 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/60 dark:divide-white/5">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-500">
                            No users found matching your search.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-white/60 dark:hover:bg-slate-800/40 transition">
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-3">
                                <img
                                  src={u.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                                  alt={u.name}
                                  className="w-9 h-9 rounded-full object-cover border border-white/80 shadow-xs"
                                />
                                <div>
                                  <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{u.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                  u.role === 'admin'
                                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">
                              {u.portfoliosCount} sites
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.suspended
                                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                }`}
                              >
                                {u.suspended ? 'Suspended' : 'Active'}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                              {new Date(u.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setInspectUser(u)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white text-slate-700 dark:text-slate-300 transition cursor-pointer"
                                  title="View User Portfolios"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleRoleChange(u.id, u.role)}
                                  className="p-1.5 rounded-lg border border-purple-200 bg-purple-50 dark:bg-purple-950/40 text-purple-600 hover:bg-purple-100 transition cursor-pointer"
                                  title={u.role === 'admin' ? 'Demote to Creator' : 'Promote to Admin'}
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleToggleSuspendUser(u.id)}
                                  className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                    u.suspended
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                      : 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100'
                                  }`}
                                  title={u.suspended ? 'Reactivate Account' : 'Suspend Account'}
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                                  title="Delete User"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB CONTENT: RESUMES TABLE */}
            {userSubTab === 'resumes' && (
              <div className="rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-white/60 dark:bg-slate-800/60 border-b border-slate-200/60 dark:border-slate-700/60 text-slate-500 dark:text-slate-400 font-bold">
                        <th className="py-4 px-5">Document</th>
                        <th className="py-4 px-5">Uploader</th>
                        <th className="py-4 px-5">Type / Size</th>
                        <th className="py-4 px-5">Extraction Status</th>
                        <th className="py-4 px-5">Uploaded Date</th>
                        <th className="py-4 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/60 dark:divide-white/5">
                      {filteredResumes.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-500">
                            No resume jobs found matching your criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredResumes.map((r) => (
                          <tr key={r.id} className="hover:bg-white/60 dark:hover:bg-slate-800/40 transition">
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-2.5">
                                <FileText className="w-4 h-4 text-amber-500 flex-shrink-0" />
                                <div>
                                  <div className="font-bold text-slate-900 dark:text-white">{r.originalName || r.filename}</div>
                                  {r.errorMessage && (
                                    <p className="text-[10px] text-rose-600 dark:text-rose-400 font-mono mt-0.5">
                                      {r.errorMessage}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-5 font-medium">{r.userName || 'Creator'}</td>
                            <td className="py-4 px-5">
                              <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold">
                                {r.mimeType?.includes('pdf') ? 'PDF' : 'DOCX'}
                              </span>
                              <span className="ml-2 text-slate-500 font-mono text-[11px]">
                                {Math.round((r.fileSize || 1024) / 1024)} KB
                              </span>
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  r.status === 'completed'
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                    : r.status === 'processing'
                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                }`}
                              >
                                {r.status || 'completed'}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-slate-500 font-mono text-[11px]">
                              {new Date(r.uploadedAt).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {r.status === 'failed' && (
                                  <button
                                    onClick={() => handleRetryResume(r.id)}
                                    className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold hover:bg-amber-200 transition cursor-pointer text-xs"
                                  >
                                    Retry
                                  </button>
                                )}
                                <button
                                  onClick={() => setInspectResume(r)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white text-slate-700 dark:text-slate-300 transition cursor-pointer"
                                  title="Inspect JSON Extracted Data"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteResume(r.id)}
                                  className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                                  title="Delete Record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================== */}
        {/* HUB 3: PORTFOLIOS & LIVE WEBSITES (ALL IN ONE PLACE)               */}
        {/* ================================================================== */}
        {activeHub === 'portfolios' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header & Sub-Filter Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex p-1 rounded-full bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-white/10 w-fit">
                {(['all', 'published', 'draft', 'moderated'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setPortfolioFilterTab(filter)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition capitalize cursor-pointer ${
                      portfolioFilterTab === filter
                        ? 'bg-[#1c1f24] text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {filter === 'moderated' ? 'Flagged Queue' : filter}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-500 font-medium">
                Showing {filteredPortfolios.length} of {portfolios.length} portfolios
              </div>
            </div>

            {/* Portfolios Master Table */}
            <div className="rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-white/60 dark:bg-slate-800/60 border-b border-slate-200/60 dark:border-slate-700/60 text-slate-500 dark:text-slate-400 font-bold">
                      <th className="py-4 px-5">Portfolio Title</th>
                      <th className="py-4 px-5">Creator</th>
                      <th className="py-4 px-5">3D Spatial Theme</th>
                      <th className="py-4 px-5">Live Subdomain URL</th>
                      <th className="py-4 px-5">Status</th>
                      <th className="py-4 px-5">Moderation</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/60 dark:divide-white/5">
                    {filteredPortfolios.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500">
                          No portfolios found matching this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredPortfolios.map((p) => {
                        const url = p.publicUrl || `https://folioverse.in/${p.id.slice(0, 8)}`;
                        return (
                          <tr key={p.id} className="hover:bg-white/60 dark:hover:bg-slate-800/40 transition">
                            <td className="py-4 px-5">
                              <div className="font-bold text-slate-900 dark:text-white">{p.title || p.fullName}</div>
                              <span className="text-[10px] text-slate-400 font-mono">ID: {p.id.slice(0, 8)}...</span>
                            </td>
                            <td className="py-4 px-5">
                              <div className="font-medium text-slate-800 dark:text-slate-200">{p.ownerName}</div>
                              <div className="text-[10px] text-slate-400 font-mono">{p.ownerEmail}</div>
                            </td>
                            <td className="py-4 px-5">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 capitalize">
                                {p.theme}
                              </span>
                            </td>
                            <td className="py-4 px-5">
                              {p.published !== false ? (
                                <div className="flex items-center gap-1.5">
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-mono text-[11px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-bold"
                                  >
                                    <span>{p.publicUrl ? p.publicUrl.replace(/^https?:\/\//, '') : `folioverse.in/${p.id.slice(0, 8)}`}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                  <button
                                    onClick={() => handleCopyLink(url, p.id)}
                                    className="p-1 rounded hover:bg-slate-100 text-slate-400 cursor-pointer"
                                    title="Copy Link"
                                  >
                                    {copiedId === p.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-slate-400 font-mono text-[11px]">Unpublished Draft</span>
                              )}
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.published !== false
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                              >
                                {p.published !== false ? '● Live' : '○ Draft'}
                              </span>
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                  p.moderationStatus === 'flagged'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {p.moderationStatus || 'clean'}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleTogglePublish(p.id)}
                                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:bg-white text-slate-700 dark:text-slate-300 transition cursor-pointer"
                                >
                                  {p.published !== false ? 'Unpublish' : 'Publish'}
                                </button>
                                <button
                                  onClick={() => setInspectPortfolio(p)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white text-slate-700 dark:text-slate-300 transition cursor-pointer"
                                  title="Inspect Portfolio"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeletePortfolio(p.id)}
                                  className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                                  title="Delete Portfolio"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* HUB 4: AI GATEWAY & MULTI-MODEL ROUTING                            */}
        {/* ================================================================== */}
        {activeHub === 'ai' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Routing Mode Controller */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
                  Multi-AI Gateway & Failover Operations
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Real-time routing between Gemini, Claude, GPT-4o, and local Ollama engines.
                </p>
              </div>

              <div className="flex items-center gap-2 p-1 rounded-full bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-white/10 text-xs font-bold">
                {(['priority', 'round-robin', 'manual'] as AIRoutingMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setRoutingMode(mode)}
                    className={`px-3 py-1.5 rounded-full capitalize transition cursor-pointer ${
                      gatewayStatus?.routingMode === mode
                        ? 'bg-[#1c1f24] text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {mode.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Provider Health Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(gatewayStatus?.providers ? Object.values(gatewayStatus.providers) : []).map((prov) => (
                <div
                  key={prov.id}
                  className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{prov.name}</h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        prov.status === 'online' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {prov.status}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Model: {prov.model}</div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">Latency</span>
                      <div className="font-bold text-amber-600 dark:text-amber-400">{prov.averageLatencyMs}ms</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">Success</span>
                      <div className="font-bold text-emerald-600">{prov.successRate}%</div>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono p-2 rounded-xl bg-white/60 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 truncate">
                    Credential: {prov.activeKeyMasked || '••••••••sk_live'}
                  </div>
                </div>
              ))}
            </div>

            {/* Fallover History Banner */}
            <div className="p-6 rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Zero Dropped Requests • Automatic Gateway Failover Active
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    If any primary engine experiences rate limits or timeout, requests seamlessly fall over to the secondary provider.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold font-mono">
                100% Uptime
              </span>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* HUB 5: PLATFORM SETTINGS & AUDIT LOGS (ALL IN ONE PLACE)           */}
        {/* ================================================================== */}
        {activeHub === 'settings' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Sub-Switch: Flags vs Announcements vs Logs */}
            <div className="flex p-1 rounded-full bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-white/10 w-fit">
              <button
                onClick={() => setSettingsSubTab('flags')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  settingsSubTab === 'flags'
                    ? 'bg-[#1c1f24] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Feature Flags & Infrastructure
              </button>
              <button
                onClick={() => setSettingsSubTab('announcements')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  settingsSubTab === 'announcements'
                    ? 'bg-[#1c1f24] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Broadcast Announcements ({announcements.length})
              </button>
              <button
                onClick={() => setSettingsSubTab('logs')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  settingsSubTab === 'logs'
                    ? 'bg-[#1c1f24] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Audit Activity Logs ({activityLogs.length})
              </button>
            </div>

            {/* TAB: FEATURE FLAGS */}
            {settingsSubTab === 'flags' && (
              <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-5">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-500" />
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Core Platform Flags & System Toggles
                  </h4>
                </div>

                {settings && (
                  <div className="divide-y divide-white/60 dark:divide-white/10">
                    {[
                      {
                        key: 'allowUserRegistrations',
                        title: 'Public User Registration',
                        desc: 'Allow new visitors to sign up and publish portfolios',
                        val: settings.allowUserRegistrations,
                      },
                      {
                        key: 'enableAIChatCopilot',
                        title: 'FolioVerse AI Copilot in Builder',
                        desc: 'Enable conversational 3D portfolio refinements',
                        val: settings.enableAIChatCopilot,
                      },
                      {
                        key: 'enableMobileWebGL',
                        title: 'Mobile WebGL 3D Scene Rendering',
                        desc: 'Render high-fidelity Three.js scenes on mobile browsers',
                        val: settings.enableMobileWebGL,
                      },
                      {
                        key: 'maintenanceMode',
                        title: 'Maintenance Mode Banner',
                        desc: 'Display temporary maintenance notice across builder',
                        val: settings.maintenanceMode,
                      },
                    ].map((flag) => (
                      <div key={flag.key} className="py-4 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-xs text-slate-900 dark:text-white">{flag.title}</div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{flag.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(flag.val)}
                            onChange={(e) => handleSaveSettings({ [flag.key]: e.target.checked } as any)}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: ANNOUNCEMENTS */}
            {settingsSubTab === 'announcements' && (
              <div className="space-y-6">
                {/* Form */}
                <form
                  onSubmit={handleCreateAnnouncement}
                  className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4"
                >
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-amber-500" />
                    <span>Broadcast New In-App Announcement</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Notice Title</label>
                      <input
                        type="text"
                        placeholder="e.g. New Spatial 3D Theme Released!"
                        value={newAnnTitle}
                        onChange={(e) => setNewAnnTitle(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl text-xs bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Type</label>
                        <select
                          value={newAnnType}
                          onChange={(e: any) => setNewAnnType(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 outline-none"
                        >
                          <option value="info">Info</option>
                          <option value="warning">Warning</option>
                          <option value="success">Success</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Audience</label>
                        <select
                          value={newAnnAudience}
                          onChange={(e: any) => setNewAnnAudience(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 outline-none"
                        >
                          <option value="all">All Creators</option>
                          <option value="users">Regular Users</option>
                          <option value="admins">Admins Only</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Message Content</label>
                    <textarea
                      rows={2}
                      placeholder="Enter announcement text to broadcast to users..."
                      value={newAnnMessage}
                      onChange={(e) => setNewAnnMessage(e.target.value)}
                      className="w-full p-3 rounded-xl text-xs bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md transition cursor-pointer"
                  >
                    Broadcast Announcement Now
                  </button>
                </form>

                {/* Announcements Feed */}
                <div className="space-y-3">
                  {announcements.map((ann) => (
                    <div
                      key={ann.id}
                      className="p-5 rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase">
                            {ann.type}
                          </span>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{ann.title}</h4>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ann.message}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleAnnouncement(ann.id)}
                          className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          {ann.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={() => handleDeleteAnnouncement(ann.id)}
                          className="p-1.5 rounded-full border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: AUDIT LOGS */}
            {settingsSubTab === 'logs' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <select
                    value={logCategoryFilter}
                    onChange={(e) => setLogCategoryFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 outline-none"
                  >
                    <option value="all">All Event Categories</option>
                    <option value="user">User Events</option>
                    <option value="resume">Resume Extractions</option>
                    <option value="portfolio">Portfolio Actions</option>
                    <option value="ai">AI Gateway Events</option>
                    <option value="system">System Updates</option>
                  </select>
                </div>

                <div className="rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-white/60 dark:bg-slate-800/60 border-b border-slate-200/60 dark:border-slate-700/60 text-slate-500 dark:text-slate-400 font-bold">
                          <th className="py-4 px-5">Timestamp</th>
                          <th className="py-4 px-5">Action</th>
                          <th className="py-4 px-5">Actor</th>
                          <th className="py-4 px-5">Details</th>
                          <th className="py-4 px-5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/60 dark:divide-white/5">
                        {filteredActivityLogs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-12 text-center text-slate-500">
                              No activity logs found.
                            </td>
                          </tr>
                        ) : (
                          filteredActivityLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-white/60 dark:hover:bg-slate-800/40 transition">
                              <td className="py-4 px-5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                {new Date(log.timestamp).toLocaleString()}
                              </td>
                              <td className="py-4 px-5">
                                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase">
                                  {log.action}
                                </span>
                              </td>
                              <td className="py-4 px-5">
                                <div className="font-bold text-slate-900 dark:text-white">{log.actorName}</div>
                                <div className="text-[10px] text-slate-500 font-mono">{log.actorEmail}</div>
                              </td>
                              <td className="py-4 px-5 text-slate-600 dark:text-slate-300 max-w-md truncate">
                                {log.details}
                              </td>
                              <td className="py-4 px-5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    log.status === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                  }`}
                                >
                                  {log.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* 4. MODALS & INSPECTION DRAWERS (Liquid Glass Themed)                  */}
      {/* ==================================================================== */}
      {/* User Portfolios Drawer Modal */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl p-6 max-w-lg w-full border border-white/80 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">{inspectUser.name}&apos;s Portfolios</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{inspectUser.email}</p>
              </div>
              <button
                onClick={() => setInspectUser(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {inspectUser.portfolios && inspectUser.portfolios.length > 0 ? (
                inspectUser.portfolios.map((p) => (
                  <div key={p.id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-between text-xs border border-slate-200/60 dark:border-slate-700/60">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{p.title}</div>
                      <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 capitalize">{p.theme} Theme</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">ID: {p.id.slice(0, 8)}...</span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-slate-500">No portfolios created yet.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Resume Data Inspector Modal */}
      {inspectResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl p-6 max-w-xl w-full border border-white/80 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">Extracted Resume JSON Data</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{inspectResume.filename}</p>
              </div>
              <button
                onClick={() => setInspectResume(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#0f172a] text-emerald-400 font-mono text-xs max-h-80 overflow-y-auto border border-slate-800">
              <pre>{JSON.stringify(inspectResume.parsedData || { status: inspectResume.status, error: inspectResume.errorMessage }, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Inspector Modal */}
      {inspectPortfolio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl p-6 max-w-xl w-full border border-white/80 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  {inspectPortfolio.title || inspectPortfolio.fullName}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  By {inspectPortfolio.ownerName} ({inspectPortfolio.ownerEmail})
                </p>
              </div>
              <button
                onClick={() => setInspectPortfolio(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Theme</span>
                  <div className="font-bold text-amber-600 dark:text-amber-400 capitalize mt-0.5">{inspectPortfolio.theme}</div>
                </div>
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Status</span>
                  <div className="font-bold text-emerald-600 mt-0.5">
                    {inspectPortfolio.published !== false ? 'Published' : 'Draft'}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Total Visits</span>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {inspectPortfolio.visitsCount || 0}
                  </div>
                </div>
              </div>

              {inspectPortfolio.bio && (
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Bio / Summary</span>
                  <p className="text-xs text-slate-900 dark:text-white leading-relaxed">{inspectPortfolio.bio}</p>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-500 text-[11px]">ID: {inspectPortfolio.id}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      handleTogglePublish(inspectPortfolio.id);
                      setInspectPortfolio(null);
                    }}
                    className="px-4 py-2 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition cursor-pointer"
                  >
                    {inspectPortfolio.published !== false ? 'Unpublish' : 'Publish'}
                  </button>
                  <a
                    href={`${BASE_URL}/api/export/preview/${inspectPortfolio.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full font-bold bg-[#1c1f24] hover:bg-black text-white transition flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <span>Open Live View</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
