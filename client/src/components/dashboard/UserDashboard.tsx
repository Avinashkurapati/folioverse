import React, { useEffect, useState } from 'react';
import {
  History,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Trash2,
  Calendar,
  Layers,
  FileText,
  UserCheck,
  ArrowRight,
  FolderKanban,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { RevisionSnapshot, PortfolioData } from '../../types';

export const UserDashboard: React.FC<{
  onOpenEditor: () => void;
  onRequireAuth?: (reason?: string) => void;
  hasUploadedResume?: boolean;
  onRequireResume?: (msg?: string) => void;
}> = ({ onOpenEditor, onRequireAuth, hasUploadedResume, onRequireResume }) => {
  const { portfolio, setPortfolio } = usePortfolioStore();
  const { user, isAuthenticated } = useAuthStore();
  const [revisions, setRevisions] = useState<RevisionSnapshot[]>([]);
  const [myPortfolios, setMyPortfolios] = useState<PortfolioData[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      if (portfolio?.id) {
        const revs = await api.getRevisions(portfolio.id);
        setRevisions(revs);
      }
      const ports = await api.getMyPortfolios();
      setMyPortfolios(ports);
    } catch (err) {
      console.warn('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [portfolio?.id]);

  const handleRestoreRevision = (rev: RevisionSnapshot) => {
    if (!isAuthenticated) {
      onRequireAuth?.('Please sign in to access the live 3D editor and customize your portfolio.');
      return;
    }
    if (confirm(`Restore to ${rev.title}? Any unsaved edits in the current session will be replaced.`)) {
      setPortfolio(rev.data);
      onOpenEditor();
    }
  };

  const handleDeletePortfolio = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}"?`)) return;
    try {
      await api.deletePortfolio(id);
      setMyPortfolios((prev) => prev.filter((p) => p.id !== id));
      if (portfolio?.id === id) {
        const remaining = myPortfolios.filter((p) => p.id !== id);
        if (remaining.length > 0) {
          setPortfolio(remaining[0]);
        }
      }
    } catch (err) {
      console.error('Failed to delete portfolio:', err);
      alert('Failed to delete portfolio.');
    }
  };

  const userName = user?.name || (isAuthenticated ? portfolio?.fullName || 'Creator' : 'Guest Creator');
  const userEmail = user?.email || (isAuthenticated ? portfolio?.contactEmail || '' : 'Sign in to access your portfolios');
  const avatarUrl = user?.avatarUrl || portfolio?.avatarUrl || '';
  const userSlug = (portfolio?.fullName || user?.name || 'yourname').toLowerCase().replace(/[^a-z0-9]/g, '') || 'yourname';

  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-6 lg:p-8 space-y-5 sm:space-y-7 foliov-bg text-slate-800 dark:text-slate-100 transition-colors duration-200 scrollbar-none no-scrollbar select-none">
      {/* User Header in Frosted Liquid Glass Slab */}
      <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-4 sm:p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white/90 dark:border-white/20 shadow-md flex-shrink-0 bg-slate-200 flex items-center justify-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={userName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-amber-500 to-amber-300 text-white font-black text-lg">
                {userName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              {userName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {userEmail} {isAuthenticated && <>• <span className="text-amber-500 font-bold">folioverse.in/{userSlug}</span></>}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (!isAuthenticated) {
              onRequireAuth?.('Please sign in to access the live 3D editor and customize your portfolio.');
              return;
            }
            if (!hasUploadedResume) {
              onRequireResume?.('Please upload your resume first to open and customize your live 3D portfolio.');
              return;
            }
            onOpenEditor();
          }}
          className="px-6 py-3 rounded-full bg-[#1c1f24] hover:bg-black text-white font-bold text-xs shadow-md transition-all hover:scale-105 flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Open Live Builder</span>
        </button>
      </div>

      {/* Grid: My Portfolios & Revision History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Portfolios */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-extrabold text-sm md:text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-amber-500" />
              <span>Saved 3D Portfolios</span>
            </h3>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-white/80 dark:border-white/10 shadow-xs">
              {myPortfolios.length || (portfolio?.fullName ? 1 : 0)} items
            </span>
          </div>

          <div className="space-y-3">
            {myPortfolios.length > 0 ? (
              myPortfolios.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition hover:scale-[1.01]"
                >
                  <div className="space-y-1 min-w-0">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{p.title || p.fullName}</h4>
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="capitalize px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-300 font-bold text-[10px] font-mono">
                        {p.theme} theme
                      </span>
                      {p.profession && (
                        <>
                          <span>•</span>
                          <span className="truncate">{p.profession}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                    <button
                      onClick={() => {
                        if (!isAuthenticated) {
                          onRequireAuth?.('Please sign in to access the live 3D editor and customize your portfolio.');
                          return;
                        }
                        setPortfolio(p);
                        onOpenEditor();
                      }}
                      className="px-4 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white font-bold text-xs transition cursor-pointer hover:scale-105"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePortfolio(p.id, p.title || p.fullName)}
                      className="px-3.5 py-2 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 font-bold text-xs transition cursor-pointer flex items-center gap-1.5 border border-rose-200 dark:border-rose-900/40 hover:scale-105"
                      title="Delete this portfolio"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))
            ) : portfolio?.fullName ? (
              <div className="p-4 rounded-3xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition hover:scale-[1.01]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {portfolio.title || `${portfolio.fullName} — 3D Portfolio`}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold">
                      Active
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="capitalize px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-300 font-bold text-[10px] font-mono">
                      {portfolio.theme || 'skeomorphism'} theme
                    </span>
                    {portfolio.profession && (
                      <>
                        <span>•</span>
                        <span>{portfolio.profession}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (!isAuthenticated) {
                        onRequireAuth?.('Please sign in to access the live 3D editor and customize your portfolio.');
                        return;
                      }
                      if (!hasUploadedResume) {
                        onRequireResume?.('Please upload your resume first to open and customize your live 3D portfolio.');
                        return;
                      }
                      onOpenEditor();
                    }}
                    className="px-5 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white font-bold text-xs transition cursor-pointer hover:scale-105 flex items-center gap-1.5"
                  >
                    <span>Edit 3D Website</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-3xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 flex items-center justify-center text-amber-600">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">No Portfolios Created Yet</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-0.5">
                    Upload your resume or pick a 3D template to generate your interactive portfolio.
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (!isAuthenticated) {
                      onRequireAuth?.('Please sign in to access the live 3D editor and customize your portfolio.');
                      return;
                    }
                    if (!hasUploadedResume) {
                      onRequireResume?.('Please upload your resume first to open and customize your live 3D portfolio.');
                      return;
                    }
                    onOpenEditor();
                  }}
                  className="px-5 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition cursor-pointer shadow-md inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Get Started in Builder</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Version History & Restore */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-extrabold text-sm md:text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <History className="w-4 h-4 text-amber-500" />
              <span>Revision Rollback History</span>
            </h3>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-white/80 dark:border-white/10 shadow-xs">
              {revisions.length} snapshots
            </span>
          </div>

          <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1 no-scrollbar">
            {revisions.length > 0 ? (
              revisions.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-2xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-sm flex items-center justify-between transition text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{rev.title}</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                      {new Date(rev.timestamp).toLocaleString()}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRestoreRevision(rev)}
                    className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 font-bold transition flex items-center gap-1.5 text-[11px] cursor-pointer hover:scale-105 border border-amber-200 dark:border-amber-900/40"
                    title="Rollback to this snapshot"
                  >
                    <RotateCcw className="w-3 h-3 text-amber-600" />
                    <span>Restore</span>
                  </button>
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-2">
                <div className="w-10 h-10 mx-auto rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <History className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Auto-Save Snapshots Active
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Every customization in the 3D builder automatically creates instant rollback checkpoints here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
