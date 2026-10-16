import fs from 'fs';
import path from 'path';

const filePath = path.resolve('client/src/components/admin/AdminDashboard.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// 1. Sidebar Brand Header: Replace with FolioVerse Admin brand
const oldSidebarHeader = `<div className="p-5 border-b border-white/60 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl liquid-glass-card-sm text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">
                  Portfolio<span className="liquid-glass-gradient-text font-black">Builder</span>
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full liquid-glass-inset text-indigo-700 dark:text-indigo-400 uppercase tracking-wide">
                  Admin
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Control & Operations Console</p>
            </div>
          </div>
        </div>`;

const newSidebarHeader = `<div className="p-4 border-b border-white/60 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-200 flex items-center justify-center shadow-[0_4px_14px_rgba(245,158,11,0.35)] flex-shrink-0">
              <span className="text-white text-base font-black leading-none drop-shadow-xs">✦</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-sm tracking-tight text-slate-900 dark:text-white">
                  FolioVerse
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 uppercase tracking-wide border border-amber-200 dark:border-amber-900/40">
                  Admin
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Operations & Gateway</p>
            </div>
          </div>
        </div>`;

content = content.replace(oldSidebarHeader, newSidebarHeader);

// 2. Sidebar Navigation items: Warm champagne golden active pill
const oldNavItemButton = `className={\`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer \${
                  isActive
                    ? 'liquid-glass-btn-primary font-bold shadow-md'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-white/5 hover:text-indigo-600 dark:hover:text-indigo-400'
                }\`}`;

const newNavItemButton = `className={\`w-full flex items-center justify-between px-3 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer \${
                  isActive
                    ? 'bg-gradient-to-r from-white/95 via-amber-50/90 to-amber-100/90 dark:from-slate-800 dark:via-slate-800/90 dark:to-amber-950/40 text-slate-900 dark:text-white shadow-[0_4px_16px_-2px_rgba(245,158,11,0.25)] border border-white/90 dark:border-white/10 font-bold translate-x-1'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/5'
                }\`}`;

content = content.replace(oldNavItemButton, newNavItemButton);

// 3. Nav Item Icon Container
const oldNavIconSpan = `<span className={isActive ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'}>
                    {item.icon}
                  </span>`;

const newNavIconSpan = `<div className={\`w-6 h-6 rounded-full flex items-center justify-center transition-all \${
                    isActive
                      ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }\`}>
                    {item.icon}
                  </div>`;

content = content.replace(oldNavIconSpan, newNavIconSpan);

// 4. Transform hardcoded beige and slate cards to liquid glass frosted cards
content = content.replace(/bg-white dark:bg-\[#181c22\] border border-\[#e8e1d5\] dark:border-\[#272d36\] shadow-sm hover:shadow-md transition-shadow/g,
  'bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] hover:scale-[1.01] transition-all');

content = content.replace(/bg-white dark:bg-\[#181c22\] border border-\[#e8e1d5\] dark:border-\[#272d36\] shadow-sm/g,
  'bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)]');

content = content.replace(/bg-white dark:bg-\[#181c22\] border border-\[#e8e1d5\] dark:border-\[#272d36\]/g,
  'bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)]');

// 5. Replace card icon containers
content = content.replace(/bg-\[#faf6ef\] dark:bg-\[#232932\] flex items-center justify-center border border-\[#e5ded4\] dark:border-\[#2c333e\]/g,
  'bg-white dark:bg-slate-800 flex items-center justify-center border border-white/90 dark:border-white/10 shadow-xs');

// 6. Replace color tokens
content = content.replace(/text-\[#1c2024\]/g, 'text-slate-900 dark:text-white');
content = content.replace(/text-\[#525966\]/g, 'text-slate-600 dark:text-slate-400');
content = content.replace(/text-\[#717784\]/g, 'text-slate-500 dark:text-slate-400');
content = content.replace(/text-\[#9ca3af\]/g, 'text-slate-400 dark:text-slate-500');
content = content.replace(/text-\[#ea580c\]/g, 'text-amber-600 dark:text-amber-400');
content = content.replace(/text-\[#c2410c\]/g, 'text-amber-700 dark:text-amber-300');
content = content.replace(/text-\[#454c59\]/g, 'text-slate-600 dark:text-slate-300');
content = content.replace(/text-\[#d1d5db\]/g, 'text-slate-300 dark:text-slate-200');

content = content.replace(/border-\[#e8e1d5\] dark:border-\[#272d36\]/g, 'border-slate-200/60 dark:border-slate-800/60');
content = content.replace(/border-\[#f0eae0\] dark:border-\[#242a33\]/g, 'border-slate-100 dark:border-slate-800/80');
content = content.replace(/border-\[#e2dacd\] dark:border-\[#303844\]/g, 'border-slate-200/60 dark:border-slate-700/60');
content = content.replace(/border-\[#ede6da\] dark:border-\[#282f3a\]/g, 'border-slate-200/60 dark:border-slate-700/60');

content = content.replace(/bg-\[#faf6ef\] dark:bg-\[#1c2128\]/g, 'bg-white/40 dark:bg-slate-800/40');
content = content.replace(/bg-\[#faf7f2\] dark:bg-\[#1f242d\]/g, 'bg-white/70 dark:bg-slate-800/70');
content = content.replace(/bg-\[#fbf8f4\] dark:bg-\[#181c22\]/g, 'bg-white/50 dark:bg-slate-800/50');
content = content.replace(/bg-\[#f8f3eb\]/g, 'bg-white/60 dark:bg-slate-800/60');
content = content.replace(/bg-\[#f0eae0\]/g, 'bg-slate-100/60 dark:bg-slate-800/60');

content = content.replace(/bg-\[#ea580c\] hover:bg-\[#c2410c\]/g, 'bg-[#1c1f24] hover:bg-black');
content = content.replace(/bg-\[#ea580c\]/g, 'bg-amber-500');

// Top banner in overview
content = content.replace(/bg-gradient-to-r from-orange-500 to-amber-600/g, 'bg-gradient-to-r from-amber-500 to-amber-600');

fs.writeFileSync(filePath, content, 'utf-8');
console.log('AdminDashboard.tsx transformed successfully!');
