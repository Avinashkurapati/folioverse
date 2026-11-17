import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Upload, Sparkles, Check, Image as ImageIcon } from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';

interface ProfilePicModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AVATAR_PRESETS = [
  {
    name: 'Tech Innovator',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    category: 'Portrait',
  },
  {
    name: 'Executive Architect',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
    category: 'Portrait',
  },
  {
    name: 'Creative Technologist',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
    category: 'Portrait',
  },
  {
    name: 'Cybernetic Engineer',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop&q=80',
    category: 'Portrait',
  },
  {
    name: '3D Bot Alpha',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alpha&backgroundColor=f59e0b',
    category: '3D Avatar',
  },
  {
    name: '3D Bot Nebula',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Nebula&backgroundColor=0284c7',
    category: '3D Avatar',
  },
  {
    name: '3D Persona Quantum',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Quantum&clothing=blazerAndShirt',
    category: '3D Avatar',
  },
  {
    name: '3D Persona Cyber',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Cyber&accessories=eyepatch',
    category: '3D Avatar',
  },
];

export const ProfilePicModal: React.FC<ProfilePicModalProps> = ({ isOpen, onClose }) => {
  const { portfolio, updatePortfolio, appTheme } = usePortfolioStore();
  const isLight = appTheme === 'light';

  const [selectedUrl, setSelectedUrl] = useState(
    portfolio?.avatarUrl || AVATAR_PRESETS[0].url
  );
  const [activeTab, setActiveTab] = useState<'presets' | 'upload' | 'url'>('presets');
  const [customUrlInput, setCustomUrlInput] = useState('');

  if (!isOpen || !portfolio || typeof document === 'undefined') return null;

  const handleApply = () => {
    updatePortfolio((prev) => ({
      ...prev,
      avatarUrl: selectedUrl,
    }));
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        const result = loadEvt.target?.result as string;
        if (result) {
          setSelectedUrl(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const modalNode = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 dark:bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      {/* Modal Container */}
      <div
        className={`w-full max-w-xl backdrop-blur-3xl rounded-3xl sm:rounded-[32px] border shadow-[0_24px_64px_-12px_rgba(0,0,0,0.18),0_12px_28px_-8px_rgba(120,90,50,0.08)] overflow-hidden flex flex-col max-h-[90dvh] transition-all font-sans select-none ${
          isLight
            ? 'bg-white/95 border-white/90 text-slate-800'
            : 'bg-slate-900/95 border-white/10 text-slate-100'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 sm:p-6 border-b flex items-center justify-between ${
            isLight ? 'bg-slate-50/70 border-slate-100' : 'bg-slate-950/60 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            {/* 4-point golden sparkle emblem */}
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#fffbeb] via-[#fef3c7] to-[#fde68a] dark:from-amber-950/60 dark:to-amber-900/40 border border-[#fde68a]/70 dark:border-amber-700/50 shadow-[0_4px_14px_rgba(245,158,11,0.2)] flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" viewBox="0 0 24 24" fill="none">
                <defs>
                  <linearGradient id="avatarSparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="50%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 2C12 7.5 7.5 12 2 12C7.5 12 12 16.5 12 22C12 16.5 16.5 12 22 12C16.5 12 12 7.5 12 2Z"
                  fill="url(#avatarSparkleGrad)"
                />
              </svg>
            </div>
            <div className="text-left">
              <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white tracking-tight leading-tight">
                Profile Picture & Avatar Studio
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-tight mt-0.5">
                Customize the photo featured on your 3D Hero & About sections
              </p>
            </div>
          </div>

          {/* Sleek Circular Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100/80 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition cursor-pointer flex-shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Preview Frame */}
        <div
          className={`p-6 border-b flex flex-col items-center justify-center relative ${
            isLight
              ? 'bg-gradient-to-b from-amber-500/[0.04] via-transparent to-transparent border-slate-100'
              : 'bg-gradient-to-b from-amber-500/[0.05] via-transparent to-transparent border-slate-800/80'
          }`}
        >
          <div className="relative group flex items-center justify-center">
            {/* Ambient Radial Glow */}
            <div className="absolute w-36 h-36 rounded-full bg-gradient-to-tr from-amber-400/25 via-orange-400/20 to-amber-500/25 blur-xl pointer-events-none" />
            
            {/* Avatar Ring */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-tr from-amber-400 via-amber-500 to-amber-600 shadow-[0_8px_30px_rgba(245,158,11,0.3)]">
              <img
                src={selectedUrl}
                alt="Avatar Preview"
                className="w-full h-full object-cover rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 shadow-inner"
              />
            </div>
            <span className="absolute bottom-0 right-0 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-amber-400 text-stone-950 shadow-md border-2 border-white dark:border-slate-900">
              Active
            </span>
          </div>
        </div>

        {/* Segmented Pill Tab Bar */}
        <div className="px-5 pt-4">
          <div className="flex p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('presets')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'presets'
                  ? 'bg-white dark:bg-slate-900 text-amber-950 dark:text-amber-400 shadow-xs border border-amber-300/40 dark:border-amber-500/30'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Avatars</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-white dark:bg-slate-900 text-amber-950 dark:text-amber-400 shadow-xs border border-amber-300/40 dark:border-amber-500/30'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'url'
                  ? 'bg-white dark:bg-slate-900 text-amber-950 dark:text-amber-400 shadow-xs border border-amber-300/40 dark:border-amber-500/30'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Image Link</span>
            </button>
          </div>
        </div>

        {/* Tab Content Area */}
        <div className="p-5 overflow-y-auto flex-1 max-h-[340px]">
          {activeTab === 'presets' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {AVATAR_PRESETS.map((item, idx) => {
                const isSelected = selectedUrl === item.url;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedUrl(item.url)}
                    className={`p-3 rounded-2xl border transition flex flex-col items-center gap-2 group relative cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 shadow-[0_4px_16px_rgba(245,158,11,0.2)] ring-2 ring-amber-400/40'
                        : isLight
                        ? 'border-slate-200/90 bg-white hover:border-amber-300 hover:shadow-md'
                        : 'border-slate-800 bg-slate-800/70 hover:border-amber-600/60 hover:shadow-md'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white dark:border-slate-700 shadow-sm relative group-hover:scale-105 transition-transform duration-200">
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                      {isSelected && (
                        <div className="absolute inset-0 bg-amber-500/35 backdrop-blur-[1px] flex items-center justify-center">
                          <Check className="w-6 h-6 text-stone-950 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-xs font-semibold truncate w-full text-center ${
                        isSelected
                          ? 'text-amber-900 dark:text-amber-400'
                          : isLight
                          ? 'text-slate-700'
                          : 'text-slate-300'
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'upload' && (
            <div
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 transition text-center ${
                isLight
                  ? 'border-amber-300/80 bg-amber-50/40 hover:border-amber-500'
                  : 'border-amber-700/60 bg-amber-950/20 hover:border-amber-500'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center mb-3 text-amber-600 dark:text-amber-400">
                <Upload className="w-6 h-6" />
              </div>
              <p className={`text-sm font-bold mb-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Select an image from your device
              </p>
              <p className={`text-xs mb-4 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                PNG, JPG, or WebP up to 10MB
              </p>
              <label className="px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-stone-950 text-xs sm:text-sm font-bold cursor-pointer transition shadow-md flex items-center gap-2">
                <Upload className="w-4 h-4" />
                <span>Browse Files</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-3.5 pt-2">
              <label className={`text-xs font-bold block ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Direct Image Link
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="https://example.com/your-photo.jpg"
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  className={`flex-1 px-4 py-2.5 min-h-[42px] rounded-xl border text-sm outline-none transition ${
                    isLight
                      ? 'bg-slate-50/80 border-slate-300 text-slate-800 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20'
                      : 'bg-slate-950 border-slate-700 text-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customUrlInput.trim()) setSelectedUrl(customUrlInput.trim());
                  }}
                  className="px-5 py-2.5 min-h-[42px] bg-stone-900 hover:bg-stone-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-stone-950 rounded-xl text-sm font-bold transition shadow-xs cursor-pointer shrink-0"
                >
                  Preview
                </button>
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Paste a direct image link from Unsplash, LinkedIn, GitHub, or any public image host.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`p-3.5 sm:p-5 border-t flex flex-wrap items-center justify-end gap-2 sm:gap-3 ${
            isLight ? 'bg-slate-50/70 border-slate-100' : 'bg-slate-950/70 border-slate-800'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-4 sm:px-5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-full transition cursor-pointer ${
              isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-5 sm:px-6 py-2.5 min-h-[40px] text-xs sm:text-sm font-bold rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-stone-950 shadow-md shadow-amber-500/25 transition cursor-pointer flex items-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Apply Profile Picture</span>
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};
