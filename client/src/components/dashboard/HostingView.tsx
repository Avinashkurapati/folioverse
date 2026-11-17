import React, { useState } from 'react';
import {
  Globe,
  ShieldCheck,
  FolderSync,
  Download,
  CheckCircle,
  ExternalLink,
  Server,
  CloudUpload,
  ArrowRight,
  Sparkles,
  Lock,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';

interface HostingViewProps {
  onOpenExportModal: () => void;
}

export const HostingView: React.FC<HostingViewProps> = ({ onOpenExportModal }) => {
  const { portfolio, localSync, selectLocalFolderAndSync } = usePortfolioStore();
  const { user } = useAuthStore();
  const [customDomain, setCustomDomain] = useState('');
  const [domainSaved, setDomainSaved] = useState(false);

  const handleSaveDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDomain.trim()) return;
    setDomainSaved(true);
    setTimeout(() => setDomainSaved(false), 3000);
  };

  const username = portfolio?.fullName
    ? portfolio.fullName.toLowerCase().replace(/[^a-z0-9]/g, '')
    : user?.name
    ? user.name.toLowerCase().replace(/[^a-z0-9]/g, '')
    : 'yourname';

  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8 space-y-4 sm:space-y-7 select-none scrollbar-none">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Domain & Cloud Hosting
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Deploy your 3D portfolio to global CDNs, configure custom domains, or sync directly to local disk
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Active Domains */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Default FolioVerse Subdomain */}
          <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-4 sm:p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40 shadow-xs">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Official FolioVerse URL
                  </h3>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Active & Globally Distributed</span>
                  </span>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-mono font-bold shadow-xs truncate max-w-full">
                folioverse.in/{username}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <span className="font-mono text-slate-600 dark:text-slate-300 truncate">
                https://folioverse.in/{username}
              </span>
              <a
                href={`https://folioverse.in/${username}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-amber-600 font-bold border border-slate-200 dark:border-slate-600 transition flex items-center gap-1.5 flex-shrink-0"
              >
                <span>Visit Live Site</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Card 2: Custom Domain Configuration */}
          <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/40 shadow-xs">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Connect Custom Domain
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Point your personal domain (e.g., yourname.com, dev.io) with free automatic SSL certificates
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveDomain} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  placeholder="e.g. yourdomain.dev or www.yourdomain.com"
                  className="flex-1 px-4 py-2.5 min-h-[42px] rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-[42px] rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                >
                  <span>Connect</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {domainSaved && (
                <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>
                    DNS verification record initiated! Add a CNAME pointing to <code className="font-mono font-bold">cname.folioverse.ai</code>.
                  </span>
                </div>
              )}
            </form>
          </div>

          {/* Card 3: Local File System Mirroring */}
          <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 shadow-xs">
                  <FolderSync className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Local Machine Folder Sync (Two-Way)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Saves all JSON data, 3D settings, HTML, and assets directly into a folder on your computer
                  </p>
                </div>
              </div>

              <button
                onClick={selectLocalFolderAndSync}
                className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <FolderSync className="w-3.5 h-3.5" />
                <span>{localSync.hasHandle ? 'Change Folder' : 'Select Folder'}</span>
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-xs flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">Sync Status: </span>
                <span className="text-slate-500 dark:text-slate-400 font-mono">
                  {localSync.hasHandle
                    ? `Connected to "${localSync.folderName}" (${localSync.syncedFilesCount} files synced)`
                    : 'Not connected'}
                </span>
              </div>
              {localSync.hasHandle && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                  Real-time
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Deployment & ZIP Download */}
        <div className="space-y-6">
          {/* Export Bundle Card */}
          <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40 shadow-xs">
              <Download className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Standalone Production ZIP
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Download pure self-contained static HTML, CSS, Three.js shaders, and JSON data. Deploy anywhere without vendor lock-in.
              </p>
            </div>

            <button
              onClick={onOpenExportModal}
              className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Production ZIP</span>
            </button>
          </div>

          {/* Quick Deploy Options */}
          <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3">
            <h4 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              Supported Cloud Platforms
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="font-medium text-slate-700 dark:text-slate-300">Vercel</span>
                <span className="text-[10px] text-emerald-600 font-bold">1-Click Compatible</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="font-medium text-slate-700 dark:text-slate-300">GitHub Pages</span>
                <span className="text-[10px] text-emerald-600 font-bold">Zero-Config</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="font-medium text-slate-700 dark:text-slate-300">Netlify</span>
                <span className="text-[10px] text-emerald-600 font-bold">Drag & Drop Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostingView;
