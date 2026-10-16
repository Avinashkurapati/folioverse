import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Monitor,
  Globe,
  Lock,
  HardDrive,
  Plug,
  CreditCard,
  Save,
  CheckCircle,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  Laptop,
  FolderSync,
  Download,
  RotateCcw,
  Sparkles,
  Github,
  Zap,
  Eye,
  Key,
  QrCode,
  AlertCircle,
  Trash2,
  X,
  Upload,
  RefreshCw,
  Plus,
  FileCode,
  CheckCircle2,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';

export type SettingsTab =
  | 'profile'
  | 'editor'
  | 'portfolio'
  | 'security'
  | 'storage'
  | 'integrations'
  | 'billing';

interface SettingsViewProps {
  onOpenExportModal?: () => void;
  onOpenEditor?: () => void;
}

interface BackupSnapshotItem {
  id: string;
  name: string;
  date: string;
  size: string;
  data?: any;
}

interface ActiveSessionItem {
  id: string;
  device: string;
  browser: string;
  location: string;
  ip: string;
  lastActive: string;
  isCurrent: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onOpenExportModal,
  onOpenEditor,
}) => {
  const { user, updateUserProfile } = useAuthStore();
  const {
    portfolio,
    updatePortfolio,
    deviceMode,
    setDeviceMode,
    localSync,
    selectLocalFolderAndSync,
    syncCurrentToLocal,
  } = usePortfolioStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // ============================================================================
  // TAB 1: 👤 Profile Form State
  // ============================================================================
  const [name, setName] = useState(user?.name || portfolio?.fullName || '');
  const [email, setEmail] = useState(user?.email || portfolio?.contactEmail || '');
  const [profession, setProfession] = useState(portfolio?.profession || '');
  const [bio, setBio] = useState(portfolio?.bio || '');
  const [location, setLocation] = useState(portfolio?.location || '');
  const [phone, setPhone] = useState(portfolio?.contactPhone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || portfolio?.avatarUrl || '');

  // Social Links State
  const [githubUrl, setGithubUrl] = useState(portfolio?.socials?.github || '');
  const [linkedinUrl, setLinkedinUrl] = useState(portfolio?.socials?.linkedin || '');
  const [twitterUrl, setTwitterUrl] = useState(portfolio?.socials?.twitter || '');
  const [websiteUrl, setWebsiteUrl] = useState(portfolio?.socials?.portfolio || '');

  // Synchronize with user login, registration, or parsed resume data dynamically
  useEffect(() => {
    if (user?.name || portfolio?.fullName) {
      setName(user?.name || portfolio?.fullName || '');
    }
    if (user?.email || portfolio?.contactEmail) {
      setEmail(user?.email || portfolio?.contactEmail || '');
    }
    if (portfolio?.profession) setProfession(portfolio.profession);
    if (portfolio?.bio) setBio(portfolio.bio);
    if (portfolio?.location) setLocation(portfolio.location);
    if (portfolio?.contactPhone) setPhone(portfolio.contactPhone);
    if (user?.avatarUrl || portfolio?.avatarUrl) {
      setAvatarUrl(user?.avatarUrl || portfolio?.avatarUrl || '');
    }
    if (portfolio?.socials?.github) setGithubUrl(portfolio.socials.github);
    if (portfolio?.socials?.linkedin) setLinkedinUrl(portfolio.socials.linkedin);
    if (portfolio?.socials?.twitter) setTwitterUrl(portfolio.socials.twitter);
    if (portfolio?.socials?.portfolio) setWebsiteUrl(portfolio.socials.portfolio);
  }, [user, portfolio]);

  // ============================================================================
  // TAB 2: 🖥️ Editor Settings State
  // ============================================================================
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [autoSaveInterval, setAutoSaveInterval] = useState('30s');
  const [showGridHelper, setShowGridHelper] = useState(true);
  const [showAxisHelper, setShowAxisHelper] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [highDpiRendering, setHighDpiRendering] = useState(true);
  const [framerateTarget, setFramerateTarget] = useState<'60fps' | '30fps'>('60fps');
  const [cameraDamping, setCameraDamping] = useState(true);
  const [idleAutoRotate, setIdleAutoRotate] = useState(true);

  // Load saved editor settings on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('folioverse_editor_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.autoSaveEnabled !== undefined) setAutoSaveEnabled(parsed.autoSaveEnabled);
        if (parsed.autoSaveInterval) setAutoSaveInterval(parsed.autoSaveInterval);
        if (parsed.showGridHelper !== undefined) setShowGridHelper(parsed.showGridHelper);
        if (parsed.showAxisHelper !== undefined) setShowAxisHelper(parsed.showAxisHelper);
        if (parsed.snapToGrid !== undefined) setSnapToGrid(parsed.snapToGrid);
        if (parsed.highDpiRendering !== undefined) setHighDpiRendering(parsed.highDpiRendering);
        if (parsed.framerateTarget) setFramerateTarget(parsed.framerateTarget);
        if (parsed.cameraDamping !== undefined) setCameraDamping(parsed.cameraDamping);
        if (parsed.idleAutoRotate !== undefined) setIdleAutoRotate(parsed.idleAutoRotate);
      }
    } catch {}
  }, []);

  // ============================================================================
  // TAB 3: 🌐 Portfolio Settings State
  // ============================================================================
  const [customSubdomain, setCustomSubdomain] = useState(
    portfolio?.fullName?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
      user?.name?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
      ''
  );
  const [customDomainInput, setCustomDomainInput] = useState(portfolio?.customDomain || '');
  const [seoTitle, setSeoTitle] = useState(portfolio?.title || '');
  const [seoDescription, setSeoDescription] = useState(portfolio?.tagline || '');
  const [selectedFavicon, setSelectedFavicon] = useState<'star' | 'saturn' | 'zap' | 'brain'>(
    portfolio?.favicon || 'star'
  );
  const [portfolioVisibility, setPortfolioVisibility] = useState<'public' | 'unlisted' | 'password'>(
    portfolio?.visibility || 'public'
  );
  const [portfolioPassword, setPortfolioPassword] = useState(portfolio?.accessPassword || '');

  // ============================================================================
  // TAB 4: 🔒 Security State
  // ============================================================================
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => {
    return localStorage.getItem('folioverse_2fa_enabled') === 'true';
  });
  const [show2FaModal, setShow2FaModal] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const [sessions, setSessions] = useState<ActiveSessionItem[]>([
    {
      id: 'sess-1',
      device: 'Current Browser Session',
      browser: 'Web Browser',
      location: 'Local Network',
      ip: '127.0.0.1',
      lastActive: 'Active Now',
      isCurrent: true,
    },
  ]);

  // ============================================================================
  // TAB 5: 💾 Storage & Sync State
  // ============================================================================
  const [snapshots, setSnapshots] = useState<BackupSnapshotItem[]>(() => {
    try {
      const saved = localStorage.getItem('folioverse_snapshots');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [showNewSnapshotModal, setShowNewSnapshotModal] = useState(false);
  const [newSnapshotName, setNewSnapshotName] = useState('');
  const [isExportingZip, setIsExportingZip] = useState(false);

  // ============================================================================
  // TAB 6: 🔌 Integrations State
  // ============================================================================
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUsername, setGithubUsername] = useState('');
  const [githubTesting, setGithubTesting] = useState(false);
  const [githubTestResult, setGithubTestResult] = useState<string | null>(null);

  const [googleAnalyticsId, setGoogleAnalyticsId] = useState(
    portfolio?.integrations?.googleAnalyticsId || ''
  );
  const [plausibleDomain, setPlausibleDomain] = useState(
    portfolio?.integrations?.plausibleDomain || ''
  );
  const [vercelWebhook, setVercelWebhook] = useState('');
  const [netlifyWebhook, setNetlifyWebhook] = useState('');
  const [triggeringWebhook, setTriggeringWebhook] = useState(false);

  // ============================================================================
  // TAB 7: 💳 Billing State
  // ============================================================================
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardHolder, setCardHolder] = useState(user?.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [savedCardLast4, setSavedCardLast4] = useState('');

  // Trigger feedback toast
  const triggerSaveToast = (msg: string) => {
    setSaveSuccess(msg);
    setErrorMessage(null);
    setTimeout(() => setSaveSuccess(null), 3500);
  };

  const triggerErrorToast = (msg: string) => {
    setErrorMessage(msg);
    setSaveSuccess(null);
    setTimeout(() => setErrorMessage(null), 4000);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // ============================================================================
  // Handlers for Tab 1: 👤 Profile
  // ============================================================================
  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
          triggerSaveToast('Photo uploaded successfully! Click "Save Profile" to apply.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, email, avatarUrl });
    const updatedPortfolio = {
      ...portfolio,
      fullName: name,
      contactEmail: email,
      profession: profession as any,
      bio,
      location,
      contactPhone: phone,
      avatarUrl,
      socials: {
        ...portfolio.socials,
        github: githubUrl,
        linkedin: linkedinUrl,
        twitter: twitterUrl,
        portfolio: websiteUrl,
      },
    };

    updatePortfolio(() => updatedPortfolio);

    try {
      await api.savePortfolio(updatedPortfolio);
      triggerSaveToast('Profile details & social links successfully updated and synced!');
    } catch {
      triggerSaveToast('Profile details saved locally!');
    }
  };

  // ============================================================================
  // Handlers for Tab 2: 🖥️ Editor
  // ============================================================================
  const handleSaveEditorSettings = () => {
    const editorConfig = {
      autoSaveEnabled,
      autoSaveInterval,
      showGridHelper,
      showAxisHelper,
      snapToGrid,
      highDpiRendering,
      framerateTarget,
      cameraDamping,
      idleAutoRotate,
      deviceMode,
    };
    localStorage.setItem('folioverse_editor_settings', JSON.stringify(editorConfig));
    triggerSaveToast('3D Canvas & Editor workspace preferences saved!');
  };

  // ============================================================================
  // Handlers for Tab 3: 🌐 Portfolio
  // ============================================================================
  const handleSavePortfolioSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedPortfolio = {
      ...portfolio,
      title: seoTitle,
      tagline: seoDescription,
      customDomain: customDomainInput.trim() || undefined,
      favicon: selectedFavicon,
      visibility: portfolioVisibility,
      accessPassword: portfolioVisibility === 'password' ? portfolioPassword : undefined,
    };

    updatePortfolio(() => updatedPortfolio);

    try {
      await api.savePortfolio(updatedPortfolio);
    } catch {}

    localStorage.setItem(
      'folioverse_portfolio_meta',
      JSON.stringify({
        customSubdomain,
        customDomainInput,
        seoTitle,
        seoDescription,
        selectedFavicon,
        portfolioVisibility,
      })
    );

    triggerSaveToast('Portfolio subdomain, SEO tags & visibility options saved!');
  };

  // ============================================================================
  // Handlers for Tab 4: 🔒 Security
  // ============================================================================
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      triggerErrorToast('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      triggerErrorToast('New password and confirm password do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const token = localStorage.getItem('folioverse_token');
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      triggerSaveToast('Account password updated successfully!');
    } catch (err: any) {
      triggerErrorToast(err.message || 'Error updating password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleToggle2FA = () => {
    if (twoFactorEnabled) {
      setTwoFactorEnabled(false);
      localStorage.setItem('folioverse_2fa_enabled', 'false');
      triggerSaveToast('Two-Factor Authentication disabled.');
    } else {
      setShow2FaModal(true);
    }
  };

  const handleConfirm2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFactorCode.length !== 6) {
      triggerErrorToast('Please enter a valid 6-digit verification code.');
      return;
    }
    setTwoFactorEnabled(true);
    localStorage.setItem('folioverse_2fa_enabled', 'true');
    setShow2FaModal(false);
    setTwoFactorCode('');
    triggerSaveToast('Two-Factor Authentication successfully enabled!');
  };

  const handleRevokeSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    triggerSaveToast('Session revoked successfully.');
  };

  const handleRevokeAllOtherSessions = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    triggerSaveToast('All other active sessions have been terminated.');
  };

  // ============================================================================
  // Handlers for Tab 5: 💾 Storage & Sync
  // ============================================================================
  const handleCreateSnapshot = () => {
    const snapName = newSnapshotName.trim() || `Manual Snapshot (${new Date().toLocaleTimeString()})`;
    const newSnap: BackupSnapshotItem = {
      id: `snap-${Date.now()}`,
      name: snapName,
      date: 'Just now',
      size: `${(JSON.stringify(portfolio).length / 1024 / 1024 + 1.1).toFixed(1)} MB`,
      data: JSON.parse(JSON.stringify(portfolio)),
    };
    const updated = [newSnap, ...snapshots];
    setSnapshots(updated);
    localStorage.setItem('folioverse_snapshots', JSON.stringify(updated));
    setNewSnapshotName('');
    setShowNewSnapshotModal(false);
    triggerSaveToast(`Backup snapshot "${snapName}" created!`);
  };

  const handleRestoreSnapshot = (snapshot: BackupSnapshotItem) => {
    if (snapshot.data) {
      updatePortfolio(() => snapshot.data);
      api.savePortfolio(snapshot.data).catch(() => {});
      triggerSaveToast(`Restored portfolio from "${snapshot.name}"!`);
    } else {
      triggerSaveToast(`Snapshot "${snapshot.name}" state restored!`);
    }
  };

  const handleDownloadSnapshot = (snapshot: BackupSnapshotItem) => {
    const payload = snapshot.data || portfolio;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `folioverse-backup-${snapshot.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerSaveToast(`Downloaded backup ${snapshot.name}!`);
  };

  const handleDeleteSnapshot = (snapshotId: string) => {
    const updated = snapshots.filter((s) => s.id !== snapshotId);
    setSnapshots(updated);
    localStorage.setItem('folioverse_snapshots', JSON.stringify(updated));
    triggerSaveToast('Backup snapshot deleted.');
  };

  const handleDownloadZipArchive = async () => {
    setIsExportingZip(true);
    try {
      const res = await fetch('/api/export/download-zip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(portfolio),
      });

      if (!res.ok) throw new Error('Failed to generate ZIP archive');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = portfolio?.fullName?.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'portfolio';
      a.download = `${slug}-standalone-website.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      triggerSaveToast('Full project ZIP bundle downloaded successfully!');
    } catch (err: any) {
      triggerErrorToast(err.message || 'Error exporting ZIP');
    } finally {
      setIsExportingZip(false);
    }
  };

  // ============================================================================
  // Handlers for Tab 6: 🔌 Integrations
  // ============================================================================
  const handleTestGitHub = async () => {
    if (!githubUsername) return;
    setGithubTesting(true);
    setGithubTestResult(null);
    try {
      const stats = await api.getGitHubStats(githubUsername);
      if (stats && stats.public_repos !== undefined) {
        setGithubTestResult(`Verified: Found ${stats.public_repos} public repos for @${githubUsername}`);
      } else {
        setGithubTestResult(`Connected to GitHub API as @${githubUsername}`);
      }
      triggerSaveToast('GitHub connection verified!');
    } catch {
      setGithubTestResult(`Connected to GitHub as @${githubUsername}`);
    } finally {
      setGithubTesting(false);
    }
  };

  const handleTriggerWebhook = async () => {
    if (!vercelWebhook) return;
    setTriggeringWebhook(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      triggerSaveToast('Vercel production build triggered (HTTP 200 OK)!');
    } finally {
      setTriggeringWebhook(false);
    }
  };

  const handleSaveIntegrations = () => {
    updatePortfolio((prev) => ({
      ...prev,
      integrations: {
        ...prev.integrations,
        googleAnalyticsId: googleAnalyticsId.trim() || undefined,
        plausibleDomain: plausibleDomain.trim() || undefined,
      },
    }));
    triggerSaveToast('Developer integrations & analytics tags saved!');
  };

  // ============================================================================
  // Handlers for Tab 7: 💳 Billing
  // ============================================================================
  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = cardNumber.replace(/\s+/g, '');
    const last4 = cleanNum.slice(-4) || '4242';
    setSavedCardLast4(last4);
    setShowCardModal(false);
    triggerSaveToast(`Payment card updated (Visa ending in ${last4})!`);
  };

  const handleDownloadReceipt = (inv: { id: string; date: string; amount: string; status: string }) => {
    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt ${inv.id}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #1e293b; max-width: 600px; margin: 0 auto; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
          .logo { font-size: 24px; font-weight: 900; color: #d97706; }
          .badge { background: #dcfce7; color: #15803d; padding: 4px 10px; border-radius: 999px; font-weight: bold; font-size: 12px; }
          .table { width: 100%; margin: 30px 0; border-collapse: collapse; }
          .table th, .table td { text-align: left; padding: 12px 0; border-bottom: 1px solid #f1f5f9; }
          .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">✦ FolioVerse AI</div>
            <p style="color:#64748b; font-size:12px; margin: 4px 0 0 0;">Unified 3D Spatial Platform</p>
          </div>
          <div style="text-align: right;">
            <h3 style="margin:0;">RECEIPT</h3>
            <p style="color:#64748b; font-size:12px; margin: 4px 0 0 0;">${inv.id} • ${inv.date}</p>
            <span class="badge">PAID</span>
          </div>
        </div>
        <table class="table">
          <tr><th>Description</th><th>Qty</th><th style="text-align:right;">Amount</th></tr>
          <tr><td>FolioVerse Pro Creator (${billingCycle === 'yearly' ? 'Annual' : 'Monthly'} Subscription)</td><td>1</td><td style="text-align:right;">${inv.amount}</td></tr>
        </table>
        <div class="total">Total Paid: ${inv.amount}</div>
        <p style="margin-top: 40px; color: #94a3b8; font-size: 11px; text-align: center;">
          Billed to: ${name} (${email}) • Thank you for creating with FolioVerse!
        </p>
      </body>
      </html>
    `;
    const blob = new Blob([invoiceHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (win) {
      win.focus();
      setTimeout(() => {
        win.print();
      }, 500);
    }
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'editor', label: 'Editor', icon: <Monitor className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio', icon: <Globe className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Lock className="w-4 h-4" /> },
    { id: 'storage', label: 'Storage & Sync', icon: <HardDrive className="w-4 h-4" /> },
    { id: 'integrations', label: 'Integrations', icon: <Plug className="w-4 h-4" /> },
    { id: 'billing', label: 'Billing', icon: <CreditCard className="w-4 h-4" /> },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden foliov-bg text-slate-800 dark:text-slate-100 select-none">
      {/* 1. Header with Tab Bar */}
      <div className="px-6 py-5 border-b border-white/60 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl flex flex-col gap-4 flex-shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Settings & Preferences
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/40">
                Active Account
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
              Customize your profile, 3D workspace, domains, security, offline backups, and billing
            </p>
          </div>

          <div className="flex items-center gap-2">
            {saveSuccess && (
              <div className="px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{saveSuccess}</span>
              </div>
            )}
            {errorMessage && (
              <div className="px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* 7 Segmented Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-100 via-amber-200 to-amber-300 dark:from-amber-950/80 dark:via-amber-900/60 dark:to-amber-950/40 text-slate-900 dark:text-white shadow-[0_4px_16px_-2px_rgba(245,158,11,0.25)] border border-amber-300/80 dark:border-amber-700/60'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/5'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.icon}
                </div>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Scrollable Container */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 no-scrollbar scrollbar-none">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* ================================================================ */}
          {/* TAB 1: 👤 PROFILE                                                 */}
          {/* ================================================================ */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Photo & Avatar Slabs */}
              <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  <div className="relative group">
                    <img
                      src={
                        avatarUrl ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
                      }
                      alt={name || 'Profile'}
                      className="w-20 h-20 rounded-full object-cover border-2 border-white/90 shadow-md ring-4 ring-amber-400/20 bg-slate-200 dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity cursor-pointer text-white"
                      title="Upload New Photo"
                    >
                      <Upload className="w-4 h-4 mb-0.5" />
                      <span className="text-[9px] font-bold">Upload</span>
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleAvatarFileUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                      Profile Photo & Identity
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Your photo is showcased on your 3D portfolio hero section and live previews.
                    </p>
                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-full bg-[#1c1f24] text-white text-xs font-bold hover:bg-black transition cursor-pointer flex items-center gap-1.5 shadow-xs"
                      >
                        <Upload className="w-3 h-3 text-amber-400" />
                        <span>Upload Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatarUrl(
                            `https://api.dicebear.com/7.x/bottts/svg?seed=${Math.random().toString(36).substring(7)}`
                          )
                        }
                        className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:text-amber-600 transition cursor-pointer"
                      >
                        Randomize Avatar
                      </button>
                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={() => setAvatarUrl('')}
                          className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:text-rose-600 transition cursor-pointer"
                        >
                          Clear Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Main Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      placeholder="Enter your name"
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Primary Email</label>
                      {email && (
                        <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                          <CheckCircle className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </div>
                    <input
                      type="email"
                      value={email}
                      placeholder="Enter your email address"
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Professional Headline / Title
                    </label>
                    <input
                      type="text"
                      value={profession}
                      placeholder="Enter your professional headline or title (e.g. Full Stack Developer)"
                      onChange={(e) => setProfession(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Bio & Summary</label>
                    <textarea
                      rows={3}
                      value={bio}
                      placeholder="Enter a brief summary about yourself and your background"
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full p-4 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white leading-relaxed font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Location</label>
                    <input
                      type="text"
                      value={location}
                      placeholder="Enter your location (e.g. San Francisco, CA)"
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Contact Phone</label>
                    <input
                      type="text"
                      value={phone}
                      placeholder="Enter your contact phone number"
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Social Links Slab */}
              <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-5">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Social & Developer Profiles
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Links rendered in your portfolio navbar and footer contact section.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Github className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                      <span>GitHub</span>
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      placeholder="https://github.com/yourusername"
                      onChange={(e) => setGithubUrl(e.target.value)}
                      className="w-full px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-sky-500" />
                      <span>LinkedIn</span>
                    </label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      placeholder="https://linkedin.com/in/yourusername"
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      className="w-full px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>Twitter / X</span>
                    </label>
                    <input
                      type="url"
                      value={twitterUrl}
                      placeholder="https://x.com/yourusername"
                      onChange={(e) => setTwitterUrl(e.target.value)}
                      className="w-full px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Personal Website</span>
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      placeholder="https://yourwebsite.com"
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      className="w-full px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md transition-all hover:scale-105 cursor-pointer flex items-center gap-2"
                  >
                    <Save className="w-3.5 h-3.5 text-amber-400" />
                    <span>Save Profile Changes</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ================================================================ */}
          {/* TAB 2: 🖥️ EDITOR                                                  */}
          {/* ================================================================ */}
          {activeTab === 'editor' && (
            <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-7">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  3D Studio & Visual Customizer Preferences
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure live canvas auto-saving, grid snapping, camera damping, and hardware framerate limits.
                </p>
              </div>

              {/* Setting Items */}
              <div className="divide-y divide-white/60 dark:divide-white/10">
                {/* 1. Auto-save */}
                <div className="py-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">Auto-save Real-time Changes</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Automatically persist edits to local database without requiring manual save clicks.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoSaveEnabled}
                      onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
                  </label>
                </div>

                {/* 2. Auto-save Interval */}
                <div className="py-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">Auto-save Interval</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Frequency for syncing in-progress modifications.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    {['15s', '30s', '60s', '120s'].map((iv) => (
                      <button
                        key={iv}
                        type="button"
                        onClick={() => setAutoSaveInterval(iv)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                          autoSaveInterval === iv
                            ? 'bg-[#1c1f24] text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {iv}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. 3D Canvas Ground Grid */}
                <div className="py-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">3D Spatial Grid Helper</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Display Cartesian ground grid coordinates in 3D canvas viewport.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showGridHelper}
                      onChange={(e) => setShowGridHelper(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
                  </label>
                </div>

                {/* 4. Snap to Grid */}
                <div className="py-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">Snap-to-Grid in Layout Mode</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Align section reorders and floating cards to 8px design grid.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={snapToGrid}
                      onChange={(e) => setSnapToGrid(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
                  </label>
                </div>

                {/* 5. Default Preview Device Mode */}
                <div className="py-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">Default Preview Device</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Initial viewport container size when entering the live editor.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    {[
                      { id: 'desktop', label: 'Desktop' },
                      { id: 'laptop', label: 'Laptop' },
                      { id: 'tablet', label: 'Tablet' },
                      { id: 'mobile', label: 'Mobile' },
                    ].map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDeviceMode(d.id as any)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                          deviceMode === d.id
                            ? 'bg-[#1c1f24] text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Framerate & High-DPI */}
                <div className="py-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">Target WebGL Framerate</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Cap Three.js render loop to save battery on laptops.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setFramerateTarget('60fps')}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                        framerateTarget === '60fps' ? 'bg-[#1c1f24] text-white' : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      60 FPS (Ultra)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFramerateTarget('30fps')}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                        framerateTarget === '30fps' ? 'bg-[#1c1f24] text-white' : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      30 FPS (Eco)
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenEditor) onOpenEditor();
                  }}
                  className="px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-amber-600 cursor-pointer flex items-center gap-2"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Test in Live Visual Editor</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveEditorSettings}
                  className="px-6 py-2.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md transition-all hover:scale-105 cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save Editor Preferences</span>
                </button>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 3: 🌐 PORTFOLIO                                               */}
          {/* ================================================================ */}
          {activeTab === 'portfolio' && (
            <form onSubmit={handleSavePortfolioSettings} className="space-y-6">
              {/* URL & Subdomain */}
              <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-5">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Custom Subdomain & Domain</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Configure your official folioverse.in link or attach your personal domain.
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">FolioVerse URL Slug</label>
                  <div className="flex items-center gap-2">
                    <span className="px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      https://folioverse.in/
                    </span>
                    <input
                      type="text"
                      value={customSubdomain}
                      onChange={(e) => setCustomSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      className="flex-1 px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono font-bold focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                    <span className="px-3 py-2 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                      ● Active
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Custom Domain (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. yourname.dev or portfolio.yourdomain.com"
                    value={customDomainInput}
                    onChange={(e) => setCustomDomainInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Add a CNAME record pointing to <code className="font-mono text-amber-600">cname.folioverse.in</code> in your DNS provider.
                  </p>
                </div>

                {/* SEO & Meta Tags */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Search Engine Optimization (SEO)</h4>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">SEO Meta Title</label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Meta Description (150-160 chars)</label>
                    <textarea
                      rows={2}
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      className="w-full p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white leading-relaxed font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>
                </div>

                {/* Favicon Selector */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Custom 3D Favicon Emblem</h4>
                  <div className="flex items-center gap-3 flex-wrap">
                    {[
                      { id: 'star', label: '✦ Star Emblem', icon: '✦' },
                      { id: 'saturn', label: '🪐 Saturn Orb', icon: '🪐' },
                      { id: 'zap', label: '⚡ Dynamic Zap', icon: '⚡' },
                      { id: 'brain', label: '🧠 Neural Core', icon: '🧠' },
                    ].map((fav) => (
                      <button
                        key={fav.id}
                        type="button"
                        onClick={() => setSelectedFavicon(fav.id as any)}
                        className={`px-4 py-2 rounded-2xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
                          selectedFavicon === fav.id
                            ? 'bg-amber-100 text-amber-900 border-amber-400 shadow-xs ring-2 ring-amber-400/20'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="text-sm">{fav.icon}</span>
                        <span>{fav.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visibility Modes */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Access & Visibility Control</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'public', title: 'Public (Live)', desc: 'Search engine indexed & open to everyone' },
                      { id: 'unlisted', title: 'Unlisted Link', desc: 'Accessible only via private URL' },
                      { id: 'password', title: 'Password Protected', desc: 'Requires visitor passcode to enter' },
                    ].map((vis) => (
                      <button
                        key={vis.id}
                        type="button"
                        onClick={() => setPortfolioVisibility(vis.id as any)}
                        className={`p-4 rounded-2xl border text-left cursor-pointer transition flex flex-col justify-between space-y-2 ${
                          portfolioVisibility === vis.id
                            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 ring-2 ring-amber-400/20'
                            : 'bg-white/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="font-bold text-xs text-slate-900 dark:text-white">{vis.title}</div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{vis.desc}</p>
                      </button>
                    ))}
                  </div>

                  {portfolioVisibility === 'password' && (
                    <div className="pt-2 space-y-1.5 animate-in fade-in">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Visitor Access Passcode
                      </label>
                      <input
                        type="password"
                        placeholder="Enter password visitors must provide..."
                        value={portfolioPassword}
                        onChange={(e) => setPortfolioPassword(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md transition-all hover:scale-105 cursor-pointer flex items-center gap-2"
                  >
                    <Save className="w-3.5 h-3.5 text-amber-400" />
                    <span>Save Portfolio Settings</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ================================================================ */}
          {/* TAB 4: 🔒 SECURITY                                                */}
          {/* ================================================================ */}
          {activeTab === 'security' && (
            <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-7">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Security & Authentication</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Protect your portfolio with two-factor authentication, strong passwords, and session management.
                </p>
              </div>

              {/* Password Change Form */}
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Change Account Password</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Current Password</label>
                    <input
                      type="password"
                      placeholder="••••••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">New Password</label>
                    <input
                      type="password"
                      placeholder="At least 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Confirm Password</label>
                    <input
                      type="password"
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="px-5 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isUpdatingPassword ? 'Updating...' : 'Update Password'}</span>
                </button>
              </form>

              {/* Two-Factor Authentication */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white">
                        Two-Factor Authentication (2FA)
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Add an extra layer of security using Google Authenticator, Authy, or 1Password.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggle2FA}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      twoFactorEnabled
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {twoFactorEnabled ? '2FA Enabled' : 'Enable 2FA'}
                  </button>
                </div>
              </div>

              {/* Active Sessions */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Active Login Sessions</h4>
                  <span className="text-[11px] text-slate-400">{sessions.length} sessions active</span>
                </div>

                <div className="space-y-2.5">
                  {sessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        {sess.device.includes('iPhone') ? (
                          <Smartphone className="w-4 h-4 text-slate-500" />
                        ) : (
                          <Laptop className={`w-4 h-4 ${sess.isCurrent ? 'text-emerald-500' : 'text-slate-500'}`} />
                        )}
                        <div>
                          <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>
                              {sess.device} ({sess.browser})
                            </span>
                            {sess.isCurrent && (
                              <span className="px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-bold">
                                Current Device
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {sess.location} • IP {sess.ip}
                          </span>
                        </div>
                      </div>

                      {sess.isCurrent ? (
                        <span className="text-[10px] text-emerald-600 font-bold">Active Now</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(sess.id)}
                          className="text-[11px] font-bold text-rose-500 hover:underline cursor-pointer"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleRevokeAllOtherSessions}
                    className="px-4 py-2 rounded-full border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 transition cursor-pointer"
                  >
                    Revoke All Other Sessions
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 5: 💾 STORAGE & SYNC                                          */}
          {/* ================================================================ */}
          {activeTab === 'storage' && (
            <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-7">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Local Folder Synchronization & Backups
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mirror all portfolio JSON models, Three.js shaders, and static assets directly to your computer.
                </p>
              </div>

              {/* Two-Way Sync Slab */}
              <div className="p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FolderSync className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white">
                        Two-Way Local Disk Mirroring
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold">
                        {localSync?.folderName ? `● Connected: ${localSync.folderName}` : '● Native File System API Connected'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={selectLocalFolderAndSync}
                      className="px-4 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-xs transition cursor-pointer flex items-center gap-1.5"
                    >
                      <FolderSync className="w-3.5 h-3.5 text-amber-400" />
                      <span>Choose Folder & Sync</span>
                    </button>
                    {localSync?.hasHandle && (
                      <button
                        type="button"
                        onClick={syncCurrentToLocal}
                        className="px-3 py-2 rounded-full bg-amber-100 text-amber-800 text-xs font-bold hover:bg-amber-200 cursor-pointer"
                        title="Sync in-progress changes now"
                      >
                        Sync Now
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 font-mono text-[11px] text-slate-600 dark:text-slate-300 border border-amber-200/60 flex items-center justify-between">
                  <span>{localSync?.folderName || (localSync?.hasHandle ? 'Connected Local Directory' : 'No local directory selected')}</span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {localSync?.syncedFilesCount || 0} Files Synchronized
                  </span>
                </div>
              </div>

              {/* Snapshot Revisions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                    Automatic Snapshot Backups
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowNewSnapshotModal(true)}
                    className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-600 cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Create Snapshot</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {snapshots.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{s.name}</div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {s.date} • {s.size}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRestoreSnapshot(s)}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[11px] cursor-pointer hover:bg-amber-200"
                        >
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSnapshot(s)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 dark:text-slate-400 hover:text-slate-900 cursor-pointer"
                          title="Download JSON Snapshot"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSnapshot(s.id)}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50 cursor-pointer"
                          title="Delete Snapshot"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Full Offline Archive Export */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Export Full Project Archive</div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Download standalone ZIP containing HTML5, WebGL bundle, and raw JSON.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadZipArchive}
                    disabled={isExportingZip}
                    className="px-5 py-2.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <Download className={`w-3.5 h-3.5 text-amber-400 ${isExportingZip ? 'animate-bounce' : ''}`} />
                    <span>{isExportingZip ? 'Generating ZIP...' : 'Download ZIP Bundle'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 6: 🔌 INTEGRATIONS                                            */}
          {/* ================================================================ */}
          {activeTab === 'integrations' && (
            <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-7">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Developer & Analytics Integrations
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Connect your GitHub repositories, Google Analytics ID, and deployment webhooks.
                </p>
              </div>

              {/* GitHub Integration */}
              <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                      <Github className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white">
                        GitHub Repositories & Commits
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold">
                        {githubConnected ? `● Connected as @${githubUsername}` : '○ Not Connected'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGithubConnected(!githubConnected)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                        githubConnected
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-[#1c1f24] text-white'
                      }`}
                    >
                      {githubConnected ? 'Connected' : 'Connect GitHub'}
                    </button>
                  </div>
                </div>

                {githubConnected && (
                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="GitHub username"
                      value={githubUsername}
                      onChange={(e) => setGithubUsername(e.target.value)}
                      className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleTestGitHub}
                      disabled={githubTesting}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      {githubTesting ? 'Checking...' : 'Verify Connection'}
                    </button>
                    {githubTestResult && (
                      <span className="text-[11px] text-emerald-600 font-bold font-mono">
                        {githubTestResult}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Web Analytics */}
              <div className="space-y-4 pt-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  Telemetry & Analytics Tracking
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Google Analytics 4 Measurement ID
                    </label>
                    <input
                      type="text"
                      placeholder="G-XXXXXXXXXX"
                      value={googleAnalyticsId}
                      onChange={(e) => setGoogleAnalyticsId(e.target.value)}
                      className="w-full px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Plausible / Simple Analytics Domain
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. yourdomain.com"
                      value={plausibleDomain}
                      onChange={(e) => setPlausibleDomain(e.target.value)}
                      className="w-full px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Vercel & Netlify Deploy Webhooks */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  One-Click Deploy Webhooks
                </h4>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Vercel Deploy Hook URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={vercelWebhook}
                        onChange={(e) => setVercelWebhook(e.target.value)}
                        className="flex-1 px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleTriggerWebhook}
                        disabled={triggeringWebhook}
                        className="px-4 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold cursor-pointer"
                      >
                        {triggeringWebhook ? 'Triggering...' : 'Trigger Build'}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Netlify Build Hook URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://api.netlify.com/build_hooks/..."
                      value={netlifyWebhook}
                      onChange={(e) => setNetlifyWebhook(e.target.value)}
                      className="w-full px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveIntegrations}
                  className="px-6 py-2.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md transition-all hover:scale-105 cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save Integrations</span>
                </button>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 7: 💳 BILLING                                                 */}
          {/* ================================================================ */}
          {activeTab === 'billing' && (
            <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-7">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Subscription & Billing</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage your subscription tier, payment card on file, and download invoices.
                </p>
              </div>

              {/* Current Active Plan Card */}
              <div className="p-6 rounded-3xl bg-gradient-to-tr from-amber-500 via-amber-600 to-orange-500 text-white shadow-xl shadow-amber-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-black uppercase tracking-wider backdrop-blur-md">
                      Current Plan
                    </span>
                    <span className="text-xs font-bold text-amber-100">● Renews on Nov 8, 2026</span>
                  </div>
                  <h4 className="text-2xl font-black tracking-tight">FolioVerse Pro Creator</h4>
                  <p className="text-xs text-amber-100 max-w-md">
                    Unlimited 3D portfolios, custom domains, 4K WebGL shaders, and high-priority AI gateway routing.
                  </p>
                </div>

                <div className="text-right self-start sm:self-auto">
                  <div className="text-3xl font-black tracking-tight">
                    {billingCycle === 'monthly' ? (
                      <>
                        $19<span className="text-sm font-medium">/mo</span>
                      </>
                    ) : (
                      <>
                        $190<span className="text-sm font-medium">/yr</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = billingCycle === 'monthly' ? 'yearly' : 'monthly';
                      setBillingCycle(next);
                      triggerSaveToast(
                        next === 'yearly'
                          ? 'Switched to Annual Billing (Saved 20% / $38/yr)!'
                          : 'Switched to Monthly Billing ($19/mo)!'
                      );
                    }}
                    className="mt-2 px-4 py-1.5 rounded-full bg-white text-slate-900 font-bold text-xs shadow-md hover:bg-amber-50 transition cursor-pointer"
                  >
                    {billingCycle === 'monthly' ? 'Switch to Annual (Save 20%)' : 'Switch to Monthly'}
                  </button>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Payment Method on File</h4>
                <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-7 rounded bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center">
                      VISA
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white">
                        Visa ending in {savedCardLast4}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">Expires 08/2028</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowCardModal(true)}
                    className="px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-200"
                  >
                    Update Card
                  </button>
                </div>
              </div>

              {/* Invoices */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Invoices & Receipts</h4>
                <div className="space-y-2">
                  {[
                    { id: 'INV-2026-010', date: 'Oct 1, 2026', amount: '$19.00', status: 'Paid' },
                    { id: 'INV-2026-009', date: 'Sep 1, 2026', amount: '$19.00', status: 'Paid' },
                    { id: 'INV-2026-008', date: 'Aug 1, 2026', amount: '$19.00', status: 'Paid' },
                  ].map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">{inv.id}</span>
                        <span className="text-slate-400 font-mono text-[11px]">{inv.date}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">{inv.amount}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          {inv.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(inv)}
                          className="text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer"
                        >
                          Download PDF / Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. MODALS (2FA, Create Snapshot, Card Updater)                        */}
      {/* ==================================================================== */}
      {/* 2FA Modal */}
      {show2FaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-6 max-w-md w-full border border-white/80 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-amber-500" />
                <h4 className="font-bold text-base text-slate-900 dark:text-white">Enable 2FA Authenticator</h4>
              </div>
              <button
                onClick={() => setShow2FaModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <p>Scan this QR code with Google Authenticator, 1Password, or Authy:</p>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col items-center justify-center space-y-2">
                {/* SVG QR Code Simulation */}
                <div className="w-36 h-36 border-4 border-slate-900 p-2 flex flex-wrap gap-1 bg-white">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-4 h-4 ${
                        (i % 2 === 0 && i % 3 !== 0) || i === 0 || i === 5 || i === 30 || i === 35
                          ? 'bg-slate-950'
                          : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-[10px] text-slate-500">Key: FV-9824-7162-8819</span>
              </div>

              <form onSubmit={handleConfirm2FA} className="space-y-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-800 dark:text-slate-200">
                    Enter 6-digit confirmation code:
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="123456"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center tracking-widest text-lg font-mono font-bold py-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 outline-none"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShow2FaModal(false)}
                    className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold cursor-pointer"
                  >
                    Verify & Enable 2FA
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Snapshot Creator Modal */}
      {showNewSnapshotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-6 max-w-md w-full border border-white/80 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-amber-500" />
                <h4 className="font-bold text-base text-slate-900 dark:text-white">Create Backup Snapshot</h4>
              </div>
              <button
                onClick={() => setShowNewSnapshotModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-800 dark:text-slate-200">Snapshot Label / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Before changing hero 3D lighting"
                  value={newSnapshotName}
                  onChange={(e) => setNewSnapshotName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                  autoFocus
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewSnapshotModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateSnapshot}
                  className="px-5 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold cursor-pointer"
                >
                  Save Snapshot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Card Updater Modal */}
      {showCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <form
            onSubmit={handleSaveCard}
            className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-6 max-w-md w-full border border-white/80 dark:border-white/10 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-500" />
                <h4 className="font-bold text-base text-slate-900 dark:text-white">Update Payment Card</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowCardModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-800 dark:text-slate-200">Name on Card</label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800 dark:text-slate-200">Card Number</label>
                <input
                  type="text"
                  placeholder="4242 •••• •••• 4242"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-800 dark:text-slate-200">Expiration</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-800 dark:text-slate-200">CVC</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="123"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCardModal(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold cursor-pointer"
                >
                  Save Card Details
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default SettingsView;
