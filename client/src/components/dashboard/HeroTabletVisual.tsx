import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';

export const HeroTabletVisual: React.FC = () => {
  const { portfolio } = usePortfolioStore();
  const { user } = useAuthStore();

  const name = portfolio?.fullName || user?.name || 'Your Name';
  const role = portfolio?.profession || (portfolio?.fullName || user?.name ? 'Portfolio Creator' : 'Your Professional Title');
  const avatar = portfolio?.avatarUrl || user?.avatarUrl;
  const project = portfolio?.projects?.[0];
  const projectTitle = project?.title || '3D Neural Visualizer';
  const projectTech = project?.technologies?.length
    ? project.technologies.slice(0, 3).join(' • ')
    : 'PyTorch • Three.js • WebGL';

  return (
    <div className="relative w-full max-w-[320px] sm:max-w-[420px] aspect-[4/3] flex items-center justify-center select-none overflow-hidden sm:overflow-visible my-1 sm:my-0">
      {/* 1. Golden Liquid Glass Orbital Vortex Rings (Image 3D elements) */}
      <div
        className="absolute inset-0 pointer-events-none flex items-center justify-center animate-pulse"
        style={{ animationDuration: '4s' }}
      >
        {/* Outer Golden Liquid Ring */}
        <div
          className="w-[230px] sm:w-[380px] h-[130px] sm:h-[220px] rounded-[100%] border-[2.5px] sm:border-[3px] border-amber-400/60 shadow-[0_0_25px_rgba(245,158,11,0.3)] -rotate-[18deg] scale-105"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(251,191,36,0.12) 0%, transparent 70%)',
          }}
        />
        {/* Inner Counter-Tilted Specular Glass Ring */}
        <div
          className="absolute w-[210px] sm:w-[340px] h-[115px] sm:h-[190px] rounded-[100%] border-[1.5px] sm:border-[2px] border-white/80 shadow-[0_0_16px_rgba(255,255,255,0.5)] rotate-[24deg]"
        />
      </div>

      {/* 2. Floating 3D Frosted Glass Tablet Frame */}
      <div
        className="relative z-10 w-full max-w-[270px] sm:max-w-[370px] bg-white/70 dark:bg-slate-900/80 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-2.5 sm:p-3 border-[1.5px] sm:border-[2px] border-white/90 dark:border-white/20 shadow-[0_20px_50px_-12px_rgba(120,80,30,0.22)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] transition-all duration-300 hover:scale-[1.02]"
        style={{
          transform: 'perspective(1000px) rotateY(-6deg) rotateX(3deg)',
        }}
      >
        {/* Top Tablet Header with AI Powered Badge */}
        <div className="flex items-center justify-between px-2 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>

          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-slate-800/80 border border-white/90 dark:border-white/10 shadow-xs text-[10px] font-bold text-slate-800 dark:text-slate-200">
            <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>AI Powered</span>
          </div>
        </div>

        {/* Inner Screen Display */}
        <div className="bg-[#0f131a] rounded-2xl p-3.5 text-white shadow-inner border border-white/10 space-y-3 overflow-hidden">
          {/* Hero Profile Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400 font-medium">Hi, I'm</span>
              <h4 className="text-sm sm:text-base font-extrabold tracking-tight text-white leading-tight">
                {name}
              </h4>
              <p className="text-[11px] text-amber-400 font-semibold font-mono">
                {role}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-[10px] font-bold text-white transition cursor-pointer"
                >
                  <span>View My Work</span>
                  <ArrowRight className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>

            {/* Profile Avatar Image */}
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden border-2 border-white/30 shadow-md flex-shrink-0 bg-slate-800 flex items-center justify-center">
              {avatar ? (
                <img
                  src={avatar}
                  alt={name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-amber-500 to-amber-300 text-white font-black text-lg">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Sub Gallery / Mountain Landscape Showcase Banner */}
          <div className="relative h-16 rounded-xl overflow-hidden border border-white/15 shadow-sm group">
            <img
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=80"
              alt="3D Showcase"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-2 justify-between">
              <div>
                <span className="text-[10px] font-bold text-white block">{projectTitle}</span>
                <span className="text-[9px] text-slate-300">{projectTech}</span>
              </div>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/80 text-white font-bold">
                60 FPS
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroTabletVisual;
