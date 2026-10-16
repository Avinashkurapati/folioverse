import React, { useState } from 'react';
import {
  Check,
  Circle,
  FileText,
  LayoutGrid,
  Sparkles,
  Globe,
  ChevronRight,
  Crown,
  ArrowRight,
} from 'lucide-react';

import { useAuthStore } from '../../store/authStore';
import { usePortfolioStore } from '../../store/portfolioStore';

interface FolioVerseRightSidebarProps {
  onUploadResume: () => void;
  onBrowseTemplates: () => void;
  onAIBuilder: () => void;
  onCustomDomain: () => void;
  onPublishWebsite?: () => void;
  onRequireAuth?: (reason?: string) => void;
}

export const FolioVerseRightSidebar: React.FC<FolioVerseRightSidebarProps> = ({
  onUploadResume,
  onBrowseTemplates,
  onAIBuilder,
  onCustomDomain,
  onPublishWebsite,
  onRequireAuth,
}) => {
  const { isAuthenticated } = useAuthStore();
  const { portfolio } = usePortfolioStore();

  const hasProfile = Boolean(portfolio?.fullName && portfolio.fullName.trim() !== '');
  const hasSkills = Boolean(
    (portfolio?.skills && portfolio.skills.length > 0) ||
    (portfolio?.experiences && portfolio.experiences.length > 0)
  );
  const hasProjects = Boolean(portfolio?.projects && portfolio.projects.length > 0);
  const isPublished = Boolean(portfolio?.published);

  const checklist = [
    { id: 'profile', label: 'Profile information', completed: hasProfile },
    { id: 'skills', label: 'Skills & Experience', completed: hasSkills },
    { id: 'projects', label: 'Projects', completed: hasProjects },
    { id: 'publish', label: 'Publish website', completed: isPublished },
  ];

  const completedCount = checklist.filter((c) => c.completed).length;
  const percentage = Math.round((completedCount / checklist.length) * 100);

  return (
    <aside className="w-72 lg:w-80 h-full flex flex-col justify-between p-1 flex-shrink-0 select-none overflow-y-auto no-scrollbar scrollbar-none space-y-3">
      {/* ==================================================================== */}
      {/* 1. PORTFOLIO PROGRESS CARD (Reference Image top right)                */}
      {/* ==================================================================== */}
      <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-4 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3">
        <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white tracking-tight">
          Portfolio Progress
        </h3>

        {/* Circular Radial Gauge (82% / percentage) */}
        <div className="flex items-center gap-3.5">
          <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
            {/* SVG Radial Meter */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 36 36">
              <path
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="3.2"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-amber-500"
                strokeDasharray={`${percentage}, 100`}
                strokeWidth="3.2"
                strokeLinecap="round"
                stroke="url(#progressGradientRight)"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <defs>
                <linearGradient id="progressGradientRight" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute text-xs font-black text-slate-900 dark:text-white">
              {percentage}%
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">
              {percentage === 100 ? 'Portfolio Ready!' : percentage > 0 ? 'Almost there!' : 'Get Started'}
            </span>
            {/* Horizontal Mini Track */}
            <div className="w-24 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Checklist */}
        <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 text-[11px]">
          {checklist.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (item.id === 'publish' && onPublishWebsite) onPublishWebsite();
                else if (item.id === 'profile' || item.id === 'skills' || item.id === 'projects') onBrowseTemplates();
              }}
              className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-amber-600 transition"
            >
              {item.completed ? (
                <div className="w-3.5 h-3.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                  <Check className="w-2 h-2 stroke-[3]" />
                </div>
              ) : (
                <Circle className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 flex-shrink-0" />
              )}
              <span className={`font-medium ${item.completed ? 'text-slate-800 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. QUICK ACTIONS CARD (Reference Image middle right)                  */}
      {/* ==================================================================== */}
      <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-3xl p-3.5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-2">
        <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white tracking-tight px-1">
          Quick Actions
        </h3>

        <div className="space-y-1">
          {/* Action 1: Upload Resume */}
          <button
            onClick={() => {
              if (!isAuthenticated) {
                onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                return;
              }
              onUploadResume();
            }}
            className="w-full flex items-center justify-between p-1.5 rounded-xl hover:bg-white/70 dark:hover:bg-slate-800/70 border border-transparent hover:border-white/80 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-white/80 dark:bg-slate-800 border border-white/90 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 shadow-xs group-hover:scale-105 group-hover:text-amber-600 transition">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block leading-tight">
                  Upload Resume
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  PDF, DOCX, TXT
                </span>
              </div>
            </div>
            <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Action 2: Browse Templates */}
          <button
            onClick={onBrowseTemplates}
            className="w-full flex items-center justify-between p-1.5 rounded-xl hover:bg-white/70 dark:hover:bg-slate-800/70 border border-transparent hover:border-white/80 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-white/80 dark:bg-slate-800 border border-white/90 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 shadow-xs group-hover:scale-105 group-hover:text-amber-600 transition">
                <LayoutGrid className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block leading-tight">
                  Browse Templates
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  Premium designs
                </span>
              </div>
            </div>
            <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Action 3: AI Portfolio Builder */}
          <button
            onClick={() => {
              if (!isAuthenticated) {
                onRequireAuth?.('Please sign in to upload your resume and generate your 3D portfolio.');
                return;
              }
              onAIBuilder();
            }}
            className="w-full flex items-center justify-between p-1.5 rounded-xl hover:bg-white/70 dark:hover:bg-slate-800/70 border border-transparent hover:border-white/80 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-white/80 dark:bg-slate-800 border border-white/90 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 shadow-xs group-hover:scale-105 group-hover:text-amber-600 transition">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block leading-tight">
                  AI Portfolio Builder
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  Generate with AI
                </span>
              </div>
            </div>
            <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Action 4: Custom Domain */}
          <button
            onClick={onCustomDomain}
            className="w-full flex items-center justify-between p-1.5 rounded-xl hover:bg-white/70 dark:hover:bg-slate-800/70 border border-transparent hover:border-white/80 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-white/80 dark:bg-slate-800 border border-white/90 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 shadow-xs group-hover:scale-105 group-hover:text-amber-600 transition">
                <Globe className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block leading-tight">
                  Custom Domain
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  Get your own domain
                </span>
              </div>
            </div>
            <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. PREMIUM BANNER CARD (Reference Image bottom right)                 */}
      {/* ==================================================================== */}
      <div className="relative rounded-3xl overflow-hidden p-4 shadow-[0_16px_36px_-10px_rgba(180,80,20,0.25)] border-[1.5px] border-white/80 dark:border-white/10 text-white space-y-2 group min-h-[140px] flex flex-col justify-end">
        {/* Mountain Sunset Graphic Background Image */}
        <img
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80"
          alt="Premium Mountain Sunset"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Warm Golden Sunset Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-amber-950/30" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <h4 className="font-black text-xs tracking-wide text-white">Premium</h4>
          </div>

          <p className="text-[10px] text-slate-200 leading-snug font-medium">
            Unlock all templates, advanced AI features, and get a custom domain.
          </p>

          <button
            onClick={onCustomDomain}
            className="w-full mt-1 py-2 px-3 rounded-full bg-gradient-to-r from-[#fef3c7] via-[#fde68a] to-[#fcd34d] text-amber-950 font-bold text-[11px] shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Upgrade Now</span>
            <ArrowRight className="w-3 h-3 text-amber-900" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default FolioVerseRightSidebar;
