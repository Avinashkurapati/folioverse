import React from 'react';
import {
  Sparkles,
  ArrowRight,
  Check,
  Eye,
  Layers,
  Palette,
  ExternalLink,
} from 'lucide-react';
import { THEME_PRESETS } from '../../themePresets';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';
import { ThemeName } from '../../types';

interface TemplatesViewProps {
  onOpenEditor: () => void;
  onRequireAuth?: (reason?: string) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({ onOpenEditor, onRequireAuth }) => {
  const { portfolio, updateTheme } = usePortfolioStore();
  const { isAuthenticated } = useAuthStore();
  const currentTheme = portfolio?.theme || 'skeomorphism';
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');

  const categories = ['All', 'Tactile', 'Glass', 'Minimal', 'Modern', 'Cosmic', 'Developer'];

  const templateCards: {
    id: ThemeName;
    name: string;
    tagline: string;
    category: string;
    accentColor: string;
    previewImg: string;
    badge?: string;
  }[] = [
    {
      id: 'skeomorphism',
      name: 'Skeomorphism (Tactile Leather)',
      tagline: 'Tactile leather textures, saddle brown & hunter green tones, stitched seams, and embossed controls',
      category: 'Tactile / Executive',
      accentColor: '#8b4513',
      previewImg: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
      badge: 'Default',
    },
    {
      id: 'liquid-glass',
      name: 'Aether (Liquid Glass)',
      tagline: 'Specular chromatic glass slabs with dynamic caustics and fluid golden lighting',
      category: 'Creative / Designer',
      accentColor: '#f59e0b',
      previewImg: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
      badge: 'Popular',
    },
    {
      id: 'minimalism',
      name: 'Zenith (Minimal)',
      tagline: 'Razor-sharp typography, ultra-clean layout and high contrast for developers',
      category: 'Minimal / Developer',
      accentColor: '#0ea5e9',
      previewImg: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&auto=format&fit=crop&q=80',
      badge: 'Trending',
    },
    {
      id: 'spatial-ui',
      name: 'Nova (Spatial UI)',
      tagline: 'Floating glass tiles, depth-based elevation, and ambient orbital halos',
      category: 'Modern / Professional',
      accentColor: '#8b5cf6',
      previewImg: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
      badge: 'New',
    },
    {
      id: 'glass',
      name: 'Lume (Smoked Dark Glass)',
      tagline: 'Deep dark obsidian backdrops with neon holographic highlights and refractive blur',
      category: 'Dark / Bold',
      accentColor: '#10b981',
      previewImg: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'midnight-glass',
      name: 'Midnight Glass',
      tagline: 'Nocturnal cosmic tones with iridescent glass cards and smooth specular bevels',
      category: 'Cosmic / AI',
      accentColor: '#6366f1',
      previewImg: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'obsidian-crystal',
      name: 'Obsidian Crystal',
      tagline: 'Prismatic faceted gem surfaces with dynamic refractive ray dispersion',
      category: 'Luxury / Executive',
      accentColor: '#d97706',
      previewImg: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'lux-glass',
      name: 'Lux Champagne Glass',
      tagline: 'Warm golden champagne glass with refined typography and soft ambient lighting',
      category: 'Executive / Premium',
      accentColor: '#f59e0b',
      previewImg: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'developer',
      name: 'Terminal Matrix',
      tagline: 'Monospace code syntax styling, terminal windows, and interactive commit heatmaps',
      category: 'Software Engineer',
      accentColor: '#22c55e',
      previewImg: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'pure-clay',
      name: 'Soft Claymorphism',
      tagline: 'Pillowy rounded 3D shapes with soft organic shadows and tactile interactive elements',
      category: 'Playful / 3D',
      accentColor: '#ec4899',
      previewImg: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'royal-violet',
      name: 'Royal Nebula',
      tagline: 'Deep majestic violet cosmos with stellar dust clouds and radiant glows',
      category: 'Creative / Space',
      accentColor: '#a855f7',
      previewImg: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const handleApplyTheme = (themeId: ThemeName) => {
    if (!isAuthenticated) {
      onRequireAuth?.('Please sign in to choose a template and generate your 3D website.');
      return;
    }
    updateTheme(themeId);
    onOpenEditor();
  };

  const filteredCards = templateCards.filter((tpl) => {
    if (selectedCategory === 'All') return true;
    return tpl.category.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  return (
    <div className="flex-1 overflow-y-auto p-2.5 sm:p-5 md:p-8 space-y-4 sm:space-y-6 select-none scrollbar-none min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Popular 3D Portfolio Templates
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Choose from professionally designed 3D layouts, curated palettes, and interactive spatial shaders
          </p>
        </div>
        <button
          onClick={() => {
            if (!isAuthenticated) {
              onRequireAuth?.('Please sign in to access the visual editor and generate your website.');
              return;
            }
            onOpenEditor();
          }}
          className="px-5 py-2.5 min-h-[42px] rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md transition-all hover:scale-105 inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Open Visual Editor</span>
        </button>
      </div>

      {/* Responsive Category Filter Pills with smooth horizontal scrolling */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-md font-black'
                : 'bg-white/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 border border-white/60 dark:border-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
        {filteredCards.map((tpl) => {
          const isSelected = currentTheme === tpl.id;
          return (
            <div
              key={tpl.id}
              className={`group bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-3.5 sm:p-4 border-[1.5px] transition-all duration-300 flex flex-col justify-between hover:scale-[1.01] sm:hover:scale-[1.02] shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] ${
                isSelected
                  ? 'border-amber-400 ring-2 ring-amber-400/30'
                  : 'border-white/80 dark:border-white/10 hover:border-amber-300/60'
              }`}
            >
              <div className="space-y-3">
                {/* Visual Preview Image */}
                <div className="relative h-36 sm:h-40 rounded-2xl overflow-hidden bg-slate-950 border border-white/20 shadow-inner">
                  <img
                    src={tpl.previewImg}
                    alt={tpl.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-mono font-bold border border-white/20">
                      {tpl.category}
                    </span>
                    {tpl.badge && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-sm">
                        {tpl.badge}
                      </span>
                    )}
                  </div>

                  {/* Active Indicator */}
                  {isSelected && (
                    <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Active Theme</span>
                    </div>
                  )}
                </div>

                {/* Info Text */}
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                    {tpl.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium line-clamp-2">
                    {tpl.tagline}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 sm:pt-4 flex items-center gap-2">
                <button
                  onClick={() => handleApplyTheme(tpl.id)}
                  className={`flex-1 py-2.5 min-h-[42px] px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300'
                      : 'bg-white/90 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-900 hover:text-white dark:hover:bg-amber-400 dark:hover:text-slate-950 border border-white/80 dark:border-white/10 shadow-xs'
                  }`}
                >
                  <span>{isSelected ? 'Applied' : 'Apply Theme'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TemplatesView;
