import React, { useState } from 'react';
import {
  X,
  Download,
  FolderOpen,
  CheckCircle,
  FolderCheck,
  Code,
  Globe,
  Copy,
  ExternalLink,
  Terminal,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { api } from '../../services/api';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const { portfolio, localSync, selectLocalFolderAndSync, syncCurrentToLocal, appTheme } = usePortfolioStore();
  const isLight = appTheme === 'light';

  const [activeTab, setActiveTab] = useState<'local' | 'zip' | 'framework' | 'deploy'>('local');
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  if (!isOpen || !portfolio) return null;

  const handleSelectLocalFolder = async () => {
    setExportError(null);
    try {
      await selectLocalFolderAndSync();
    } catch (err: any) {
      setExportError(err.message || 'Folder selection failed');
    }
  };

  const handleDownloadZip = async () => {
    setIsExporting(true);
    try {
      await api.downloadZip(portfolio);
    } catch (err: any) {
      setExportError(err.message || 'Failed to download zip');
    } finally {
      setIsExporting(false);
    }
  };

  const reactSnippet = `// Production React 19 + Three.js Component
import React from 'react';
import { PortfolioRenderer } from './components/PortfolioRenderer';
import portfolioData from './config/site.json';

export default function App() {
  return <PortfolioRenderer portfolio={portfolioData} />;
}
`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div
        className="liquid-glass-card rounded-3xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92dvh] text-slate-800 dark:text-slate-100 transition-colors duration-200 shadow-2xl"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/60 dark:border-white/10 flex items-center justify-between liquid-glass-surface">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl liquid-glass-card-sm text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">Export & Local Machine Sync</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Save editable source code directly to your local computer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full liquid-glass-btn flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Buttons in Liquid Glass Inset Bar */}
        <div className="p-1 sm:p-1.5 m-2.5 sm:m-4 mb-0 liquid-glass-inset flex rounded-full gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('local')}
            className={`py-2 px-3.5 rounded-full text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'local'
                ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            <FolderCheck className={`w-4 h-4 ${activeTab === 'local' ? 'text-slate-950' : 'text-amber-500'}`} />
            <span>Local Folder Sync</span>
          </button>

          <button
            onClick={() => setActiveTab('zip')}
            className={`py-2 px-3.5 rounded-full text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'zip'
                ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            <Download className={`w-4 h-4 ${activeTab === 'zip' ? 'text-slate-950' : 'text-amber-500'}`} />
            <span>Download ZIP</span>
          </button>

          <button
            onClick={() => setActiveTab('framework')}
            className={`py-2 px-3.5 rounded-full text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'framework'
                ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            <Code className={`w-4 h-4 ${activeTab === 'framework' ? 'text-slate-950' : 'text-amber-500'}`} />
            <span>React / Vite Bundle</span>
          </button>

          <button
            onClick={() => setActiveTab('deploy')}
            className={`py-2 px-3.5 rounded-full text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'deploy'
                ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            <Globe className={`w-4 h-4 ${activeTab === 'deploy' ? 'text-slate-950' : 'text-amber-500'}`} />
            <span>One-Click Deploy</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: LOCAL FOLDER SYNC */}
          {activeTab === 'local' && (
            <div className="space-y-5">
              <div
                className={`p-5 rounded-2xl border space-y-2 ${
                  isLight
                    ? 'bg-emerald-50/50 border-emerald-200 text-slate-800'
                    : 'bg-emerald-950/20 border-emerald-500/20 text-emerald-200'
                }`}
              >
                <h4 className={`font-bold text-sm flex items-center gap-2 ${isLight ? 'text-emerald-900' : 'text-white'}`}>
                  <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Direct Machine File Generation (File System Access API)</span>
                </h4>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  Select an empty or project folder on your computer. FolioVerse AI will write all source files directly to disk (<code className="font-mono text-emerald-600 dark:text-emerald-300">index.html</code>, <code className="font-mono text-emerald-600 dark:text-emerald-300">styles.css</code>, <code className="font-mono text-emerald-600 dark:text-emerald-300">script.js</code>, <code className="font-mono text-emerald-600 dark:text-emerald-300">package.json</code>, <code className="font-mono text-emerald-600 dark:text-emerald-300">vite.config.js</code>). Every subsequent edit in this builder will live-sync to that folder automatically!
                </p>
              </div>

              {localSync.hasHandle ? (
                <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                      <CheckCircle className="w-5 h-5" />
                      <span>Connected & Live-Synchronized</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      Last sync: {localSync.lastSyncedAt || 'Just now'}
                    </span>
                  </div>

                  <p className={`text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Target folder: <strong className="font-mono">{localSync.folderName}</strong> ({localSync.syncedFilesCount} files written)
                  </p>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={syncCurrentToLocal}
                      disabled={localSync.syncing}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition flex items-center gap-1.5"
                    >
                      <span>Sync Now</span>
                      {localSync.syncing && <span className="animate-spin">⟳</span>}
                    </button>

                    <button
                      onClick={handleSelectLocalFolder}
                      className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
                        isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      Change Folder
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 space-y-4">
                  <button
                    onClick={handleSelectLocalFolder}
                    className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/25 transition transform hover:-translate-y-0.5 flex items-center gap-2 mx-auto"
                  >
                    <FolderOpen className="w-5 h-5" />
                    <span>Select Local Project Folder</span>
                  </button>
                  <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    Works in Chrome, Edge, and modern Chromium browsers. No command-line copying required.
                  </p>
                </div>
              )}

              {exportError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
                  {exportError}
                </div>
              )}

              <div
                className={`p-4 rounded-2xl border space-y-2 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}
              >
                <span className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Generated Project Files:
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400">
                  <div>✓ index.html</div>
                  <div>✓ styles.css</div>
                  <div>✓ animations.css</div>
                  <div>✓ script.js (Three.js WebGL)</div>
                  <div>✓ package.json (Vite)</div>
                  <div>✓ vite.config.js</div>
                  <div>✓ config/site.json</div>
                  <div>✓ README.md (Quickstart)</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DOWNLOAD ZIP */}
          {activeTab === 'zip' && (
            <div className="space-y-5 py-2">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <Download className="w-7 h-7" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 mb-1.5">
                    <span>⚡ 100% VS Code Runnable • Zero Errors</span>
                  </div>
                  <h4 className={`text-lg font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Download Standalone ZIP Archive
                  </h4>
                  <p className={`text-xs max-w-md mx-auto ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Exact replica of your website: Light/Dark theme toggle, Three.js 3D canvas, skills category filters, direct project images, and live links.
                  </p>
                </div>

                <button
                  onClick={handleDownloadZip}
                  disabled={isExporting}
                  className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/25 transition transform hover:-translate-y-0.5 flex items-center gap-2 mx-auto disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>{isExporting ? 'Packaging ZIP Archive...' : 'Download Standalone ZIP (.zip)'}</span>
                </button>
              </div>

              {exportError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
                  {exportError}
                </div>
              )}

              {/* How to Run in VS Code Guide */}
              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}
              >
                <span className={`text-xs font-bold flex items-center gap-2 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                  <span>🚀 How to Run in VS Code:</span>
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Option 1: Live Server (Zero-Install)</div>
                    <ol className={`list-decimal list-inside space-y-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      <li>Unzip and open folder in VS Code</li>
                      <li>Right-click <code>index.html</code></li>
                      <li>Click <strong>Open with Live Server</strong></li>
                    </ol>
                  </div>
                  <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Option 2: Vite Dev Server (Hot Reload)</div>
                    <ol className={`list-decimal list-inside space-y-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      <li>In VS Code terminal: <code>npm install</code></li>
                      <li>Run: <code>npm run dev</code></li>
                      <li>Or press <strong>Ctrl + Shift + B</strong></li>
                    </ol>
                  </div>
                </div>

                <div className="pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <span className={`text-[11px] font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Files Included in ZIP:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-1.5">
                    <div>✓ index.html</div>
                    <div>✓ styles.css</div>
                    <div>✓ animations.css</div>
                    <div>✓ script.js (3D WebGL)</div>
                    <div>✓ package.json</div>
                    <div>✓ vite.config.js</div>
                    <div>✓ .vscode/tasks.json</div>
                    <div>✓ .vscode/launch.json</div>
                    <div>✓ .vscode/settings.json</div>
                    <div>✓ config/site.json</div>
                    <div>✓ README.md</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REACT / VITE SNIPPET */}
          {activeTab === 'framework' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  React 19 + Three.js Integration
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(reactSnippet);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs flex items-center gap-1.5 transition ${
                    isLight ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>

              <pre
                className={`p-4 rounded-2xl border text-xs font-mono overflow-x-auto ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-emerald-300'
                }`}
              >
                {reactSnippet}
              </pre>
            </div>
          )}

          {/* TAB 4: ONE-CLICK DEPLOY */}
          {activeTab === 'deploy' && (
            <div className="space-y-4">
              <h4 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                One-Click Production Deployment Guides
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`p-4 rounded-2xl border space-y-2 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <h5 className={`font-bold text-xs flex items-center justify-between ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    <span>Vercel</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </h5>
                  <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Push to GitHub repo and import to Vercel. Works automatically with pre-packaged build configuration.
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border space-y-2 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <h5 className={`font-bold text-xs flex items-center justify-between ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    <span>Netlify</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </h5>
                  <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Drag and drop the generated project folder straight onto Netlify Drop for instant global SSL publishing.
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border space-y-2 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <h5 className={`font-bold text-xs flex items-center justify-between ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    <span>GitHub Pages</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </h5>
                  <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Push to your &lt;username&gt;.github.io repository and enable GitHub Pages in Settings.
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border space-y-2 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <h5 className={`font-bold text-xs flex items-center justify-between ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    <span>Cloudflare Pages</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </h5>
                  <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Connect your repository to Cloudflare Pages for ultra-fast edge delivery around the world.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
