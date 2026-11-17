import React from 'react';
import {
  ArrowRight,
  FileText,
  Sparkles,
  LayoutGrid,
  Rocket,
  Plus,
  MoreVertical,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { HeroTabletVisual } from './HeroTabletVisual';
import { PortfolioData, ThemeName } from '../../types';
import { useAuthStore } from '../../store/authStore';

interface FolioVerseHomeProps {
  portfolio: PortfolioData | null;
  onOpenUpload: () => void;
  onOpenEditor: () => void;
  onOpenTemplates: () => void;
  onOpenWebsites: () => void;
  onOpenPublish: () => void;
  onSelectTemplate: (theme: ThemeName) => void;
  userName?: string;
  onRequireAuth?: (reason?: string) => void;
  hasUploadedResume?: boolean;
  onRequireResume?: (msg?: string) => void;
}

export const FolioVerseHome: React.FC<FolioVerseHomeProps> = ({
  portfolio,
  onOpenUpload,
  onOpenEditor,
  onOpenTemplates,
  onOpenWebsites,
  onOpenPublish,
  onSelectTemplate,
  userName = '',
  onRequireAuth,
  hasUploadedResume,
  onRequireResume,
}) => {
  const { user, isAuthenticated } = useAuthStore();
  const templatesList: {
    id: ThemeName;
    name: string;
    category: string;
    image: string;
  }[] = [
    {
      id: 'skeomorphism',
      name: 'Skeomorphism',
      category: 'Tactile / Premium',
      image:
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'minimalism',
      name: 'Zenith',
      category: 'Minimal / Developer',
      image:
        'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'liquid-glass',
      name: 'Aether',
      category: 'Creative / Designer',
      image:
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'spatial-ui',
      name: 'Nova',
      category: 'Modern / Professional',
      image:
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'glass',
      name: 'Lume',
      category: 'Dark / Bold',
      image:
        'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto px-1 py-1 space-y-4 scrollbar-none no-scrollbar select-none min-w-0 pr-2">
      {/* ==================================================================== */}
      {/* 1. HERO CARD (Reference Image center hero)                           */}
      {/* ==================================================================== */}
      <div className="relative rounded-3xl p-5 sm:p-6 bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] overflow-hidden">
        {/* Soft Ambient Radial Lights */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-60 h-60 bg-orange-300/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left Column: Headlines & CTA */}
          <div className="space-y-3 max-w-md text-left flex-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isAuthenticated && user?.name ? `Welcome back, ${user.name} 👋` : 'Welcome to FolioVerse 👋'}
            </span>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Your Ideas. <br />
              <span className="text-slate-800 dark:text-slate-200">Beautiful Websites.</span>
            </h2>

            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed max-w-sm">
              Turn your resume into a stunning, interactive 3D portfolio with the power of AI. No coding. No hassle.
            </p>

            <div className="pt-1">
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                    return;
                  }
                  onOpenUpload();
                }}
                className="px-5 py-2.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-[0_8px_20px_-4px_rgba(0,0,0,0.3)] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer inline-flex items-center gap-2 group"
              >
                <span>Create New Portfolio</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Column: 3D Floating Tablet Visual with Golden Liquid Rings */}
          <div className="flex-shrink-0 w-full lg:w-auto flex justify-center">
            <HeroTabletVisual />
          </div>
        </div>

        {/* Bottom Stepper Flow inside Hero Card (Reference Image bottom of hero) */}
        <div className="relative z-10 mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
          <div className="flex items-center gap-1.5 sm:gap-1 overflow-x-auto no-scrollbar pb-1 -mx-2 px-2">
            {/* Step 1: Upload Resume */}
            <div
              onClick={() => {
                if (!isAuthenticated) {
                  onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                  return;
                }
                onOpenUpload();
              }}
              className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-white/50 dark:hover:bg-slate-800/50 transition cursor-pointer group flex-1 min-w-[130px]"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-white/90 dark:border-white/10 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:scale-105 group-hover:text-amber-600 transition flex-shrink-0">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                  1. Upload Resume
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  PDF, DOCX, or TXT
                </span>
              </div>
            </div>

            <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 flex-shrink-0" />

            {/* Step 2: AI Analysis */}
            <div
              onClick={() => {
                if (!isAuthenticated) {
                  onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                  return;
                }
                onOpenUpload();
              }}
              className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-white/50 dark:hover:bg-slate-800/50 transition cursor-pointer group flex-1 min-w-[130px]"
            >
              <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/40 shadow-xs flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition flex-shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                  2. AI Analysis
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  Extract skills & projects
                </span>
              </div>
            </div>

            <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 flex-shrink-0" />

            {/* Step 3: Choose Template */}
            <div
              onClick={onOpenTemplates}
              className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-white/50 dark:hover:bg-slate-800/50 transition cursor-pointer group flex-1 min-w-[130px]"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-white/90 dark:border-white/10 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:scale-105 group-hover:text-amber-600 transition flex-shrink-0">
                <LayoutGrid className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                  3. Choose Template
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  Pick your style
                </span>
              </div>
            </div>

            <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 flex-shrink-0" />

            {/* Step 4: Publish */}
            <div
              onClick={onOpenPublish}
              className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-white/50 dark:hover:bg-slate-800/50 transition cursor-pointer group flex-1 min-w-[130px]"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-white/90 dark:border-white/10 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:scale-105 group-hover:text-amber-600 transition flex-shrink-0">
                <Rocket className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                  4. Publish
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  Your website is ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. "YOUR WEBSITES" SECTION (Reference Image middle row)              */}
      {/* ==================================================================== */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight">
            Your Websites
          </h3>
          <button
            onClick={onOpenWebsites}
            className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-amber-600 transition flex items-center gap-1 cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Card 1: Published Portfolio Website Card */}
          <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-3.5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-2.5 transition-all hover:scale-[1.01] group">
            {/* Dark Hero Banner Preview */}
            <div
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
              className="relative h-28 rounded-2xl bg-[#0d1117] p-3 text-white overflow-hidden shadow-inner border border-white/10 flex items-center justify-between cursor-pointer"
            >
              {/* Background mountain ambient graphic */}
              <div
                className="absolute inset-0 opacity-40 bg-cover bg-center pointer-events-none"
                style={{
                  backgroundImage:
                    'url(https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80)',
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-transparent" />

              {/* Published / Draft Pill Badge in top right */}
              <div className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-white font-bold text-[9px] shadow-sm flex items-center gap-1 z-10 ${portfolio?.published ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>{portfolio?.published ? 'Published' : 'Draft'}</span>
              </div>

              {/* Text content inside preview banner */}
              <div className="relative z-10 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-medium">Hi, I'm</span>
                <h4 className="text-sm font-black tracking-tight text-white leading-tight">
                  {portfolio?.fullName || user?.name || 'Your Name'}
                </h4>
                <p className="text-[10px] text-amber-400 font-mono font-semibold">
                  {portfolio?.profession || (portfolio?.fullName || user?.name ? 'Portfolio Creator' : 'Your Professional Title')}
                </p>
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/30 text-[9px] font-bold text-white transition">
                    <span>View Projects</span>
                    <ArrowRight className="w-2 h-2" />
                  </span>
                </div>
              </div>

              {/* Profile Avatar inside banner */}
              <div className="relative z-10 w-14 h-14 rounded-2xl overflow-hidden border-2 border-white/30 shadow-md flex-shrink-0 bg-slate-800 flex items-center justify-center">
                {portfolio?.avatarUrl || user?.avatarUrl ? (
                  <img
                    src={portfolio?.avatarUrl || user?.avatarUrl}
                    alt={portfolio?.fullName || user?.name || 'Profile'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-amber-500 to-amber-300 text-white font-black text-sm">
                    {(portfolio?.fullName || user?.name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Card Footer */}
            <div className="flex items-center justify-between px-1 text-xs">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block leading-tight">
                  {portfolio?.title || (portfolio?.fullName || user?.name ? `${portfolio?.fullName || user?.name} — 3D Portfolio` : 'My 3D Portfolio')}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1">
                  <span>
                    folioverse.in/
                    {((portfolio?.fullName || user?.name || userName || 'yourname')
                      .toLowerCase()
                      .replace(/[^a-z0-9]/g, '') || 'yourname')}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-1">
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
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                  title="Edit Portfolio"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onOpenPublish}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                  title="Settings"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Create New Website Card */}
          <div
            onClick={() => {
              if (!isAuthenticated) {
                onRequireAuth?.('Please sign in to upload your resume or build a new website.');
                return;
              }
              onOpenUpload();
            }}
            className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] flex flex-col items-center justify-center text-center space-y-2 cursor-pointer group hover:scale-[1.01] transition-all min-h-[148px]"
          >
            <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-white/90 dark:border-white/10 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:scale-110 group-hover:bg-amber-50 group-hover:text-amber-600 transition">
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </div>

            <div className="space-y-0.5">
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                Create New Website
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Start from scratch or use AI
              </p>
            </div>

            <button
              type="button"
              className="mt-0.5 px-4 py-1.5 rounded-full bg-[#1c1f24] hover:bg-black text-white text-[11px] font-bold shadow-sm transition-all duration-200 group-hover:scale-105 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Build Now</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. "POPULAR TEMPLATES" SECTION (Reference Image bottom row)          */}
      {/* ==================================================================== */}
      <div className="space-y-2.5 pb-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight">
            Popular Templates
          </h3>
          <button
            onClick={onOpenTemplates}
            className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-amber-600 transition flex items-center gap-1 cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* 4 Template Cards Horizontal Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {templatesList.map((tpl) => (
            <div
              key={tpl.id}
              onClick={() => {
                if (!isAuthenticated) {
                  onRequireAuth?.('Please sign in to choose a template and generate your 3D website.');
                  return;
                }
                onSelectTemplate(tpl.id);
              }}
              className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl p-2 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_12px_28px_-10px_rgba(120,90,50,0.06)] space-y-1.5 cursor-pointer group hover:scale-[1.02] transition-all"
            >
              {/* Template Image Preview */}
              <div className="relative h-16 rounded-xl overflow-hidden border border-white/40 dark:border-white/10 bg-slate-900 shadow-inner">
                <img
                  src={tpl.image}
                  alt={tpl.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>

              {/* Template Info & Circular Arrow Button */}
              <div className="flex items-center justify-between px-1">
                <div>
                  <h4 className="font-extrabold text-[11px] text-slate-900 dark:text-white leading-tight">
                    {tpl.name}
                  </h4>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium">
                    {tpl.category}
                  </p>
                </div>

                <div className="w-5 h-5 rounded-full bg-white/80 dark:bg-slate-800 border border-white/90 dark:border-white/10 shadow-xs flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">
                  <ArrowRight className="w-2.5 h-2.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FolioVerseHome;
