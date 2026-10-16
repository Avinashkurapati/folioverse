import React, { useState } from 'react';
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
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alpha&backgroundColor=059669',
    category: '3D Avatar',
  },
  {
    name: '3D Bot Nebula',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Nebula&backgroundColor=0d9488',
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

  if (!isOpen || !portfolio) return null;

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`border rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
          isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-700/80 text-white'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-semibold text-lg ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Profile Picture & Avatar Studio
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Customize the photo featured on your 3D Hero & About sections
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Preview Frame */}
        <div
          className={`p-6 border-b flex items-center justify-center ${
            isLight ? 'bg-slate-50/50 border-slate-200' : 'bg-slate-950/60 border-slate-800/80'
          }`}
        >
          <div className="relative group">
            <div
              className="absolute -inset-2 rounded-full opacity-75 blur-md animate-pulse"
              style={{ background: `radial-gradient(circle, ${portfolio.colors.primary} 0%, ${portfolio.colors.secondary} 100%)` }}
            />
            <div className="relative w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-emerald-500 via-teal-400 to-amber-500 shadow-2xl">
              <img
                src={selectedUrl}
                alt="Avatar Preview"
                className="w-full h-full object-cover rounded-full bg-slate-800 border-2 border-slate-900"
              />
            </div>
            <span className="absolute bottom-0 right-0 px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-emerald-600 text-white shadow-lg border border-white dark:border-slate-900">
              Active
            </span>
          </div>
        </div>

        {/* Tab Buttons */}
        <div
          className={`flex border-b px-5 pt-3 gap-2 ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900/50 border-slate-800'
          }`}
        >
          <button
            onClick={() => setActiveTab('presets')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === 'presets'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Curated Avatars
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === 'upload'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload Photo
          </button>
          <button
            onClick={() => setActiveTab('url')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === 'url'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Image Link
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto flex-1">
          {activeTab === 'presets' && (
            <div className="grid grid-cols-4 gap-3">
              {AVATAR_PRESETS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedUrl(item.url)}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-2 transition text-center group relative ${
                    selectedUrl === item.url
                      ? 'border-emerald-500 bg-emerald-500/15 shadow-sm'
                      : isLight
                      ? 'border-slate-200 bg-white hover:border-slate-300'
                      : 'border-slate-800 bg-slate-800/40 hover:border-slate-700'
                  }`}
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 relative">
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    {selectedUrl === item.url && (
                      <div className="absolute inset-0 bg-emerald-600/50 flex items-center justify-center">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                  <span className={`text-[11px] font-medium truncate w-full ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'upload' && (
            <div
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 transition text-center ${
                isLight
                  ? 'border-slate-300 bg-slate-50 hover:border-emerald-500'
                  : 'border-slate-700 hover:border-emerald-500 bg-slate-950/40'
              }`}
            >
              <Upload className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mb-3" />
              <p className={`text-sm font-medium mb-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Select an image from your computer
              </p>
              <p className={`text-xs mb-4 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>PNG, JPG, or WebP up to 10MB</p>
              <label className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer transition shadow-lg shadow-emerald-600/25">
                Browse Files
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-3">
              <label className={`text-xs font-semibold block ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Direct Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="https://example.com/your-photo.jpg"
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  className={`flex-1 px-3 py-2 rounded-xl border text-sm outline-none focus:border-emerald-500 ${
                    isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customUrlInput.trim()) setSelectedUrl(customUrlInput.trim());
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition"
                >
                  Preview
                </button>
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Enter a direct image link from Unsplash, LinkedIn, GitHub, or any public host.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`p-4 border-t flex justify-end gap-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'
          }`}
        >
          <button
            onClick={onClose}
            className={`px-4 py-2 text-sm transition ${isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'}`}
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:opacity-95 shadow-lg shadow-emerald-600/25 transition"
          >
            Apply Profile Picture
          </button>
        </div>
      </div>
    </div>
  );
};
