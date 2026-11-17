import React, { useState, useEffect, useRef } from 'react';
import {
  Palette,
  Type,
  Layout,
  Layers,
  Sparkles,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
  Image as ImageIcon,
  Sliders,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  FolderGit2,
  Upload,
  ExternalLink,
  Globe,
  Camera,
  Link2,
  Briefcase,
  Code2,
  Github,
  Linkedin,
  Twitter,
  Instagram,
  Youtube,
  MessageSquare,
  Award,
  Mail,
  Phone,
  MapPin,
  Box,
  Check,
  Share2,
  FileText,
  X,
  Sparkle,
  RotateCcw,
  Undo2,
  Redo2,
  PanelLeftClose,
  Pencil,
  User,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { usePortfolioStore } from '../../store/portfolioStore';
import { THEME_PRESETS } from '../../themePresets';
import { ThemeName, LayoutType, SectionConfig, SkillItem, ColorPalette, HeroGeometryType } from '../../types';
import { ProfilePicModal } from './ProfilePicModal';
import { FieldAIButton, FieldAILabel, FieldAIInlinePreview, FieldAIContext } from './FieldAIEnhancer';
import { SkillAISuggestions } from './SkillAISuggestions';
import { ProjectTechSuggestions } from './ProjectTechSuggestions';

const SKILL_CATEGORIES: SkillItem['category'][] = [
  'Frontend',
  'Backend',
  'Database',
  'Cloud & DevOps',
  'AI & Data',
  'Tools & Other',
  'Soft Skills',
];

const POPULAR_SKILLS: { name: string; category: SkillItem['category'] }[] = [
  { name: 'React', category: 'Frontend' },
  { name: 'TypeScript', category: 'Frontend' },
  { name: 'Next.js', category: 'Frontend' },
  { name: 'Tailwind CSS', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'Python', category: 'Backend' },
  { name: 'Go', category: 'Backend' },
  { name: 'PostgreSQL', category: 'Database' },
  { name: 'MongoDB', category: 'Database' },
  { name: 'Redis', category: 'Database' },
  { name: 'AWS', category: 'Cloud & DevOps' },
  { name: 'Docker', category: 'Cloud & DevOps' },
  { name: 'Kubernetes', category: 'Cloud & DevOps' },
  { name: 'PyTorch', category: 'AI & Data' },
  { name: 'Git', category: 'Tools & Other' },
];

const SortableSectionItem: React.FC<{
  section: SectionConfig;
  onToggle: (id: string) => void;
  onEdit?: (id: string) => void;
  isLight?: boolean;
}> = ({ section, onToggle, onEdit, isLight }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between p-3 rounded-xl border transition ${
        section.visible
          ? isLight
            ? 'bg-white border-slate-200 text-slate-800 shadow-sm'
            : 'bg-slate-900/80 border-slate-800 text-slate-200'
          : isLight
          ? 'bg-slate-100/70 border-slate-200 text-slate-400 opacity-60'
          : 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-60'
      }`}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded shrink-0"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium truncate">{section.title}</span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(section.id)}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1 transition cursor-pointer"
            title={`Edit ${section.title} Content`}
          >
            <Pencil className="w-3 h-3" />
            <span>Edit</span>
          </button>
        )}
        <button
          onClick={() => onToggle(section.id)}
          className={`p-1.5 rounded-lg transition cursor-pointer ${
            section.visible
              ? 'text-amber-500 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50'
              : 'text-slate-400 hover:bg-slate-200 dark:text-slate-500 dark:hover:bg-slate-800'
          }`}
          title={section.visible ? 'Hide section' : 'Show section'}
        >
          {section.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

interface VisualEditorProps {
  onMinimize?: () => void;
}

export const VisualEditor: React.FC<VisualEditorProps> = ({ onMinimize }) => {
  const {
    portfolio,
    appTheme,
    updatePortfolio,
    updateTheme,
    updateColors,
    updateFonts,
    updateLayout,
    updateThreeDConfig,
    reorderSections,
    toggleSectionVisibility,
    activeSectionId,
    setActiveSectionId,
    activeEditorTab,
    setActiveEditorTab,
    undo,
    redo,
    history,
    future,
  } = usePortfolioStore();

  const isLight = appTheme === 'light';

  const activeTab = activeEditorTab || 'sections';
  const setActiveTab = setActiveEditorTab;
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [expandedContentSection, setExpandedContentSection] = useState<string>('hero');
  const [threeDCategory, setThreeDCategory] = useState<'all' | 'quantum' | 'sacred' | 'cosmic' | 'fluid'>('all');
  const [threeDSearch, setThreeDSearch] = useState('');
  const [newTechInputs, setNewTechInputs] = useState<Record<string, string>>({});
  const [newBulletInputs, setNewBulletInputs] = useState<Record<string, string>>({});
  const [showRawDescription, setShowRawDescription] = useState<Record<string, boolean>>({});

  const portfolioContext: FieldAIContext = {
    fullName: portfolio.fullName,
    profession: portfolio.profession,
    tagline: portfolio.tagline,
    skills: portfolio.skills.map((s) => s.name),
    experiences: portfolio.experiences.map((e) => ({ role: e.role, company: e.company, description: e.description })),
    projects: portfolio.projects.map((p) => ({ title: p.title, description: p.description, technologies: p.technologies })),
  };

  // Tab Switcher with Full Text & Automatic Scrolling - Sections is FIRST placed before Content!
  const editorTabs: { id: typeof activeTab; label: string; icon: React.ReactNode }[] = [
    { id: 'sections', label: 'Sections', icon: <Layers className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'content', label: 'Content', icon: <FileText className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'themes', label: 'Themes', icon: <Palette className="w-3.5 h-3.5 shrink-0" /> },
    { id: '3d', label: '3D Scene', icon: <Box className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'colors', label: 'Colors', icon: <Sliders className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'fonts', label: 'Fonts', icon: <Type className="w-3.5 h-3.5 shrink-0" /> },
  ];

  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkTabScroll = () => {
    const el = tabsContainerRef.current;
    if (el) {
      setCanScrollLeft(el.scrollLeft > 4);
      setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
    }
  };

  useEffect(() => {
    checkTabScroll();
    const el = tabsContainerRef.current;
    if (el) {
      el.addEventListener('scroll', checkTabScroll);
      window.addEventListener('resize', checkTabScroll);
      return () => {
        el.removeEventListener('scroll', checkTabScroll);
        window.removeEventListener('resize', checkTabScroll);
      };
    }
  }, []);

  // Automatic scrolling: whenever activeTab changes, automatically center the active tab into view
  useEffect(() => {
    const activeBtn = tabButtonRefs.current[activeTab];
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
    const timeout = setTimeout(checkTabScroll, 300);
    return () => clearTimeout(timeout);
  }, [activeTab]);

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({
        left: direction === 'left' ? -120 : 120,
        behavior: 'smooth',
      });
    }
  };

  // Skills Tab state
  const [skillCategoryFilter, setSkillCategoryFilter] = useState<string>('All');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<SkillItem['category']>('Frontend');
  const [newSkillLevel, setNewSkillLevel] = useState<number>(85);

  // Experience tech & highlights temp input state
  const [newExpTechInputs, setNewExpTechInputs] = useState<Record<string, string>>({});
  const [newExpBulletInputs, setNewExpBulletInputs] = useState<Record<string, string>>({});

  // Active section tracking from store (e.g. when Quick Edit is clicked in Live Preview)
  useEffect(() => {
    if (activeSectionId) {
      setActiveEditorTab('content');
      const sectionMap: Record<string, string> = {
        hero: 'hero',
        about: 'about',
        experience: 'experience',
        skills: 'skills',
        projects: 'projects',
        education: 'education',
        certifications: 'certifications',
        achievements: 'achievements',
        codingStats: 'codingStats',
        contact: 'contact',
      };
      const target = sectionMap[activeSectionId] || activeSectionId;
      setExpandedContentSection(target);
      setTimeout(() => {
        const el = document.getElementById(`editor-accordion-${target}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
      setActiveSectionId(null);
    }
  }, [activeSectionId, setActiveEditorTab, setActiveSectionId]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!portfolio) return null;

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = portfolio.sections.findIndex((s) => s.id === active.id);
    const newIndex = portfolio.sections.findIndex((s) => s.id === over.id);

    const reordered = arrayMove(portfolio.sections, oldIndex, newIndex).map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));

    reorderSections(reordered);
  };

  const fontOptions = [
    'Plus Jakarta Sans',
    'Inter',
    'Outfit',
    'Space Grotesk',
    'DM Sans',
    'Manrope',
    'Syne',
    'Poppins',
    'Montserrat',
    'Playfair Display',
    'Cinzel',
    'Cormorant Garamond',
    'Lora',
    'Merriweather',
    'Fira Code',
    'JetBrains Mono',
    'Space Mono',
  ];

  const fontPairingPresets = [
    { name: 'Modern Tech', heading: 'Space Grotesk', body: 'Plus Jakarta Sans', code: 'Fira Code' },
    { name: 'Clean Swiss', heading: 'Outfit', body: 'Inter', code: 'JetBrains Mono' },
    { name: 'Editorial Elegance', heading: 'Playfair Display', body: 'Inter', code: 'Fira Code' },
    { name: 'Futuristic Cyber', heading: 'Syne', body: 'Space Grotesk', code: 'Space Mono' },
    { name: 'Creative Studio', heading: 'Poppins', body: 'DM Sans', code: 'Fira Code' },
    { name: 'Royal Luxury', heading: 'Cinzel', body: 'Manrope', code: 'JetBrains Mono' },
  ];

  const colorPresets: { name: string; colors: Partial<ColorPalette> }[] = [
    {
      name: 'Cyber Emerald',
      colors: {
        primary: '#10b981',
        secondary: '#059669',
        accent: '#34d399',
        background: '#040d0a',
        surface: '#091e17',
        card: '#0a231b',
        text: '#f0fdf4',
        textMuted: '#6ee7b7',
        border: 'rgba(16, 185, 129, 0.25)',
        glow: '#10b981',
        buttonText: '#ffffff',
      },
    },
    {
      name: 'Royal Violet',
      colors: {
        primary: '#8b5cf6',
        secondary: '#6366f1',
        accent: '#a78bfa',
        background: '#0c071e',
        surface: '#150d36',
        card: '#1a1042',
        text: '#f5f3ff',
        textMuted: '#c4b5fd',
        border: 'rgba(139, 92, 246, 0.25)',
        glow: '#8b5cf6',
        buttonText: '#ffffff',
      },
    },
    {
      name: 'Midnight Sapphire',
      colors: {
        primary: '#0ea5e9',
        secondary: '#2563eb',
        accent: '#38bdf8',
        background: '#030712',
        surface: '#0b1329',
        card: '#0e1a38',
        text: '#f0f9ff',
        textMuted: '#7dd3fc',
        border: 'rgba(14, 165, 233, 0.25)',
        glow: '#0ea5e9',
        buttonText: '#ffffff',
      },
    },
    {
      name: 'Sunset Amber',
      colors: {
        primary: '#f97316',
        secondary: '#ea580c',
        accent: '#fbbf24',
        background: '#0f0702',
        surface: '#221106',
        card: '#2c1608',
        text: '#fff7ed',
        textMuted: '#fdba74',
        border: 'rgba(249, 115, 22, 0.25)',
        glow: '#f97316',
        buttonText: '#ffffff',
      },
    },
    {
      name: 'Rose Quartz',
      colors: {
        primary: '#f43f5e',
        secondary: '#e11d48',
        accent: '#fb7185',
        background: '#120407',
        surface: '#24080e',
        card: '#2f0b13',
        text: '#fff1f2',
        textMuted: '#fda4af',
        border: 'rgba(244, 63, 94, 0.25)',
        glow: '#f43f5e',
        buttonText: '#ffffff',
      },
    },
    {
      name: 'Pure Monochrome',
      colors: {
        primary: '#ffffff',
        secondary: '#94a3b8',
        accent: '#cbd5e1',
        background: '#000000',
        surface: '#0f172a',
        card: '#182032',
        text: '#ffffff',
        textMuted: '#94a3b8',
        border: 'rgba(255, 255, 255, 0.15)',
        glow: '#ffffff',
        buttonText: '#000000',
      },
    },
    {
      name: 'Solar White & Gold',
      colors: {
        primary: '#eab308',
        secondary: '#ca8a04',
        accent: '#facc15',
        background: '#f8fafc',
        surface: '#ffffff',
        card: '#ffffff',
        text: '#0f172a',
        textMuted: '#64748b',
        border: '#e2e8f0',
        glow: '#eab308',
        buttonText: '#0f172a',
      },
    },
    {
      name: 'Soft Clay Minimalist',
      colors: {
        primary: '#4f46e5',
        secondary: '#818cf8',
        accent: '#6366f1',
        background: '#eef2f7',
        surface: '#eef2f7',
        card: '#eef2f7',
        text: '#1e293b',
        textMuted: '#64748b',
        border: '#c8d0de',
        glow: '#4f46e5',
        buttonText: '#ffffff',
      },
    },
  ];

  const layoutOptions: { id: LayoutType; name: string; desc: string; isDefault?: boolean }[] = [
    { id: 'landing', name: 'Landing Style', desc: 'Hero with full-width sections & 3D flow', isDefault: true },
    { id: 'split', name: 'Split Screen', desc: 'Fixed 3D canvas alongside sticky content' },
    { id: 'sidebar', name: 'Sidebar Nav', desc: 'Sleek vertical sidebar navigation' },
    { id: 'creative', name: 'Creative 3D', desc: 'Heavy particle immersion & floating cards' },
    { id: 'minimal', name: 'Minimal Zen', desc: 'Refined Swiss typography and whitespace' },
  ];

  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden border-r border-white/70 dark:border-white/10 liquid-glass-surface text-slate-800 dark:text-slate-100 transition-colors duration-200"
    >
      {/* Tab Switcher Header with Automatic Scrolling and Full Text Labels */}
      <div className="h-12 sm:h-14 px-1.5 sm:px-3 border-b border-white/60 dark:border-white/10 flex items-center gap-1 sm:gap-1.5 flex-shrink-0 relative">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollTabs('left')}
            className="w-6 h-6 rounded-full bg-white/90 dark:bg-slate-800/90 shadow-sm border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 flex-shrink-0 transition cursor-pointer z-10"
            title="Scroll tabs left"
            aria-label="Scroll tabs left"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Scrollable Tabs Track with Automatic Scrolling */}
        <div
          ref={tabsContainerRef}
          onWheel={(e) => {
            if (e.deltaY !== 0) {
              e.currentTarget.scrollLeft += e.deltaY;
            }
          }}
          style={{
            WebkitMaskImage: canScrollLeft && canScrollRight
              ? 'linear-gradient(to right, transparent, black 14px, black calc(100% - 14px), transparent)'
              : canScrollRight
              ? 'linear-gradient(to right, black calc(100% - 18px), transparent)'
              : canScrollLeft
              ? 'linear-gradient(to right, transparent, black 18px)'
              : undefined,
            maskImage: canScrollLeft && canScrollRight
              ? 'linear-gradient(to right, transparent, black 14px, black calc(100% - 14px), transparent)'
              : canScrollRight
              ? 'linear-gradient(to right, black calc(100% - 18px), transparent)'
              : canScrollLeft
              ? 'linear-gradient(to right, transparent, black 18px)'
              : undefined,
          }}
          className="p-1 liquid-glass-inset flex items-center gap-1 flex-1 overflow-x-auto no-scrollbar scroll-smooth rounded-full select-none"
        >
          {editorTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                onClick={() => {
                  setActiveTab(tab.id);
                }}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 py-1 px-2 sm:px-2.5 rounded-full text-xs font-bold tracking-tight transition-all duration-200 cursor-pointer flex-shrink-0 whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 shadow-[0_4px_14px_rgba(245,158,11,0.25)] border border-amber-300 font-extrabold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 dark:hover:bg-white/5'
                }`}
                title={tab.label}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-slate-950' : 'text-amber-500'}`}>
                  {tab.icon}
                </span>
                <span className="whitespace-nowrap font-bold text-[11px] sm:text-xs">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollTabs('right')}
            className="w-6 h-6 rounded-full bg-white/90 dark:bg-slate-800/90 shadow-sm border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 flex-shrink-0 transition cursor-pointer z-10"
            title="Scroll tabs right"
            aria-label="Scroll tabs right"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}

        {onMinimize && (
          <button
            type="button"
            onClick={onMinimize}
            className="hidden lg:flex p-2 rounded-full liquid-glass-btn text-slate-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-amber-400 transition cursor-pointer flex-shrink-0"
            title="Minimize Customizer Sidebar (Ctrl+E)"
            aria-label="Minimize Customizer Sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 scroll-smooth smooth-scroll-viewport">
        {/* TAB 1: THEMES */}
        {activeTab === 'themes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Dynamic 3D Themes</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Transforms geometry, lighting, materials, and colors
                </p>
              </div>

              {/* Quick Undo / Redo Controls */}
              <div className="flex items-center rounded-full liquid-glass-inset p-1 flex-shrink-0">
                <button
                  type="button"
                  onClick={undo}
                  disabled={history.length === 0}
                  className={`p-1.5 px-2 rounded-full transition cursor-pointer flex items-center gap-1 ${
                    history.length > 0
                      ? 'text-slate-800 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                      : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
                  }`}
                  title={history.length > 0 ? 'Undo change (Ctrl+Z / ⌘Z)' : 'Nothing to undo'}
                  aria-label="Undo"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold hidden sm:inline">Undo</span>
                </button>
                <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={redo}
                  disabled={future.length === 0}
                  className={`p-1.5 px-2 rounded-full transition cursor-pointer flex items-center gap-1 ${
                    future.length > 0
                      ? 'text-slate-800 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                      : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
                  }`}
                  title={future.length > 0 ? 'Redo change (Ctrl+Y / ⌘Shift+Z)' : 'Nothing to redo'}
                  aria-label="Redo"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold hidden sm:inline">Redo</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {(Object.keys(THEME_PRESETS) as ThemeName[]).map((tKey) => {
                const item = THEME_PRESETS[tKey];
                const isActive = portfolio.theme === tKey;
                return (
                  <button
                    key={tKey}
                    onClick={() => updateTheme(tKey)}
                    className={`p-4 rounded-2xl text-left transition relative group overflow-hidden cursor-pointer ${
                      isActive
                        ? 'liquid-glass-inset ring-2 ring-amber-400/80 border-amber-400/50 shadow-[0_4px_16px_rgba(245,158,11,0.15)]'
                        : 'liquid-glass-card-sm hover:scale-[1.01]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow-sm"
                          style={{ backgroundColor: item.colors.primary }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow-sm"
                          style={{ backgroundColor: item.colors.secondary }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow-sm"
                          style={{ backgroundColor: item.colors.accent }}
                        />
                      </div>
                    </div>
                    <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {item.description}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      <span>3D: {item.heroGeometry}</span>
                      <span>•</span>
                      <span>{item.isDark ? 'Dark Theme' : 'Light Theme'}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Layout Options */}
            <div className="pt-4 border-t border-white/60 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Layout Preset
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Landing style is default (Hero with full-width sections & 3D flow)
                  </p>
                </div>
                <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 capitalize px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                  Active: {layoutOptions.find((l) => l.id === (portfolio.layout || 'landing'))?.name || 'Landing Style'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {layoutOptions.map((lo) => {
                  const isSelected = (portfolio.layout || 'landing') === lo.id;
                  return (
                    <button
                      key={lo.id}
                      onClick={() => updateLayout(lo.id)}
                      className={`p-3 rounded-xl text-left transition flex flex-col gap-1 cursor-pointer ${
                        isSelected
                          ? 'liquid-glass-inset ring-2 ring-amber-500/60 text-slate-900 dark:text-white font-bold bg-amber-50/40 dark:bg-amber-950/20 shadow-xs'
                          : 'liquid-glass-card-sm text-slate-700 dark:text-slate-300 hover:text-amber-600'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-xs">{lo.name}</span>
                          {lo.isDefault && (
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow-xs">
                              Default
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 shadow-xs animate-pulse" />
                        )}
                      </div>
                      <span className={`text-[10px] line-clamp-1 font-normal ${isSelected ? 'text-amber-800 dark:text-amber-300 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                        {lo.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3D Canvas Geometry & Effects Studio */}
            <div className={`p-4 rounded-2xl border space-y-4 ${
              isLight ? 'liquid-glass-card-sm border-white/60' : 'liquid-glass-card-sm border-white/10'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Box className="w-4 h-4 text-amber-500" />
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    3D Canvas & Geometry
                  </h4>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-semibold">
                  Three.js / WebGL
                </span>
              </div>

              {/* Geometry Selector */}
              <div className="space-y-1.5">
                <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Hero Geometry Shape
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'torusKnot', label: 'Torus Knot', desc: 'Glass Spiral' },
                    { id: 'icosahedron', label: 'Icosahedron', desc: 'Faceted Crystal' },
                    { id: 'cubes', label: 'Floating Cubes', desc: 'Spatial Blocks' },
                    { id: 'rings', label: 'Orbital Rings', desc: 'Gyro Ring Flow' },
                    { id: 'blobs', label: 'Liquid Blobs', desc: 'Metaball Surface' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => updateThreeDConfig({ heroGeometry: g.id as any })}
                      className={`p-2.5 rounded-xl text-left border transition text-xs cursor-pointer ${
                        portfolio.threeDConfig?.heroGeometry === g.id
                          ? isLight
                            ? 'bg-amber-50/80 border-amber-500 text-amber-950 font-bold shadow-xs ring-1 ring-amber-400/30'
                            : 'bg-amber-950/60 border-amber-400 text-amber-200 font-bold ring-1 ring-amber-400/30'
                          : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-amber-300'
                          : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-semibold text-xs">{g.label}</div>
                      <div className="text-[10px] opacity-70">{g.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Particle Count Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Particle Density</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                    {portfolio.threeDConfig?.particleCount || 150} particles
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="400"
                  step="25"
                  value={portfolio.threeDConfig?.particleCount || 150}
                  onChange={(e) => updateThreeDConfig({ particleCount: parseInt(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Bloom Intensity Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Bloom Glow Intensity</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                    {portfolio.threeDConfig?.bloomIntensity || 0.8}x
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="2.0"
                  step="0.1"
                  value={portfolio.threeDConfig?.bloomIntensity || 0.8}
                  onChange={(e) => updateThreeDConfig({ bloomIntensity: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Glass Reflectivity Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Glass Reflectivity</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                    {Math.round((portfolio.threeDConfig?.glassReflectivity || 0.85) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={portfolio.threeDConfig?.glassReflectivity || 0.85}
                  onChange={(e) => updateThreeDConfig({ glassReflectivity: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Interactive Particles Toggle */}
              <label className="flex items-center justify-between text-xs font-semibold cursor-pointer pt-1">
                <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Mouse Cursor Interactivity</span>
                <input
                  type="checkbox"
                  checked={portfolio.threeDConfig?.interactiveParticles ?? true}
                  onChange={(e) => updateThreeDConfig({ interactiveParticles: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 cursor-pointer rounded"
                />
              </label>
            </div>
          </div>
        )}

        {/* TAB 2: COLORS */}
        {activeTab === 'colors' && (
          <div className="space-y-5">
            <div>
              <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Color Customizer</h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Fine-tune every brand shade or apply a one-click designer harmony
              </p>
            </div>

            {/* Quick Palette Presets */}
            <div className="space-y-2">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Designer Palette Presets
              </span>
              <div className="grid grid-cols-2 gap-2">
                {colorPresets.map((cp) => (
                  <button
                    key={cp.name}
                    type="button"
                    onClick={() => updateColors(cp.colors)}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-1.5 cursor-pointer ${
                      isLight
                        ? 'bg-white hover:border-amber-400 border-slate-200 shadow-xs'
                        : 'bg-slate-900/60 hover:border-amber-400 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-xs font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                        {cp.name}
                      </span>
                    </div>
                    {/* 4-Color Swatch Strip */}
                    <div className="flex h-2.5 w-full rounded-md overflow-hidden border border-black/10 dark:border-white/10">
                      <div className="flex-1" style={{ backgroundColor: cp.colors.primary }} />
                      <div className="flex-1" style={{ backgroundColor: cp.colors.secondary }} />
                      <div className="flex-1" style={{ backgroundColor: cp.colors.accent }} />
                      <div className="flex-1" style={{ backgroundColor: cp.colors.background }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Individual Color Pickers (All 10 palette properties) */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Custom Color Adjustments
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { key: 'primary', label: 'Primary Brand', desc: 'Buttons, sparkles & badges', val: portfolio.colors.primary },
                  { key: 'secondary', label: 'Secondary / Glow', desc: 'Ambient gradients & particles', val: portfolio.colors.secondary },
                  { key: 'accent', label: 'Accent Highlight', desc: 'Tags & metric numbers', val: portfolio.colors.accent },
                  { key: 'background', label: 'Canvas Background', desc: 'Main webpage backdrop', val: portfolio.colors.background },
                  { key: 'surface', label: 'Surface & Header', desc: 'Top nav & floating panels', val: portfolio.colors.surface },
                  { key: 'card', label: 'Card Containers', desc: 'Project & experience cards', val: portfolio.colors.card },
                  { key: 'text', label: 'Primary Headings', desc: 'Main titles & hero text', val: portfolio.colors.text },
                  { key: 'textMuted', label: 'Muted Body Text', desc: 'Subtitles & descriptions', val: portfolio.colors.textMuted },
                  { key: 'border', label: 'Borders & Outlines', desc: 'Card rims & dividers', val: portfolio.colors.border },
                  { key: 'buttonText', label: 'Button Text', desc: 'Label on solid action buttons', val: portfolio.colors.buttonText || '#ffffff' },
                ].map((c) => (
                  <div
                    key={c.key}
                    className={`p-2.5 rounded-xl border space-y-1.5 ${
                      isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <label className={`text-[11px] font-semibold block leading-tight ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                          {c.label}
                        </label>
                        <span className={`text-[9px] block ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                          {c.desc}
                        </span>
                      </div>
                      <input
                        type="color"
                        value={c.val.startsWith('#') && c.val.length === 7 ? c.val : '#6366f1'}
                        onChange={(e) => updateColors({ [c.key]: e.target.value })}
                        className="w-7 h-7 rounded-lg cursor-pointer border-0 bg-transparent shrink-0"
                      />
                    </div>
                    <input
                      type="text"
                      value={c.val}
                      onChange={(e) => updateColors({ [c.key]: e.target.value })}
                      className={`w-full px-2 py-1 border rounded-lg text-xs font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                        isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FONTS */}
        {activeTab === 'fonts' && (
          <div className="space-y-5">
            <div>
              <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Typography & Fonts</h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Variable Google Font pairings with real-time dynamic preview
              </p>
            </div>

            {/* Typography Pairing Presets */}
            <div className="space-y-2">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Designer Pairing Presets
              </span>
              <div className="grid grid-cols-2 gap-2">
                {fontPairingPresets.map((fp) => (
                  <button
                    key={fp.name}
                    type="button"
                    onClick={() => updateFonts({ headingFont: fp.heading, bodyFont: fp.body, codeFont: fp.code })}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                      portfolio.fonts.headingFont === fp.heading && portfolio.fonts.bodyFont === fp.body
                        ? isLight
                          ? 'bg-amber-50/80 border-amber-400 text-amber-950 font-bold shadow-xs ring-1 ring-amber-400/30'
                          : 'bg-amber-950/60 border-amber-400 text-amber-200 font-bold ring-1 ring-amber-400/30'
                        : isLight
                        ? 'bg-white hover:border-amber-400 border-slate-200 text-slate-700'
                        : 'bg-slate-900/60 hover:border-amber-400 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-semibold">{fp.name}</span>
                    <span className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      {fp.heading} + {fp.body}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Font Selectors */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Custom Typography Selection
              </span>

              {/* Heading Font */}
              <div className={`p-3 rounded-xl border space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="flex items-center justify-between">
                  <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Heading Font (h1, h2, h3, h4)
                  </label>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-semibold">
                    {portfolio.fonts.headingFont}
                  </span>
                </div>
                <select
                  value={portfolio.fonts.headingFont}
                  onChange={(e) => updateFonts({ headingFont: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-xl text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                    isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                >
                  {fontOptions.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Body Font */}
              <div className={`p-3 rounded-xl border space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="flex items-center justify-between">
                  <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Body Font (Paragraphs, Bios, Lists)
                  </label>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-semibold">
                    {portfolio.fonts.bodyFont}
                  </span>
                </div>
                <select
                  value={portfolio.fonts.bodyFont}
                  onChange={(e) => updateFonts({ bodyFont: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-xl text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                    isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                >
                  {fontOptions.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Code / Monospace Font */}
              <div className={`p-3 rounded-xl border space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="flex items-center justify-between">
                  <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Code & Technical Font
                  </label>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-semibold">
                    {portfolio.fonts.codeFont || 'Fira Code'}
                  </span>
                </div>
                <select
                  value={portfolio.fonts.codeFont || 'Fira Code'}
                  onChange={(e) => updateFonts({ codeFont: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-xl text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                    isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                >
                  {['Fira Code', 'JetBrains Mono', 'Space Mono', 'Source Code Pro', 'Courier New'].map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Type Scale Slider */}
              <div className={`p-3 rounded-xl border space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className={`flex justify-between text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  <span>Type Scale</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                    {portfolio.fonts.sizeScale}x ({Math.round(portfolio.fonts.sizeScale * 100)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.3"
                  step="0.05"
                  value={portfolio.fonts.sizeScale}
                  onChange={(e) => updateFonts({ sizeScale: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Heading Weight Presets */}
              <div className={`p-3 rounded-xl border space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className={`flex justify-between text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  <span>Heading Weight</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                    {portfolio.fonts.headingWeight || '800 (Bold)'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: '500 Med', val: '500' },
                    { label: '600 Semi', val: '600' },
                    { label: '700 Bold', val: '700' },
                    { label: '800 Extra', val: '800' },
                    { label: '900 Black', val: '900' },
                    { label: '400 Normal', val: '400' },
                  ].map((w) => (
                    <button
                      key={w.val}
                      type="button"
                      onClick={() => updateFonts({ headingWeight: w.val })}
                      className={`px-2 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        (portfolio.fonts.headingWeight || '800') === w.val
                          ? 'bg-amber-500 border-amber-400 text-slate-950 font-bold shadow-xs'
                          : isLight
                          ? 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-amber-300'
                          : 'border-slate-800 text-slate-400 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Letter Spacing Presets */}
              <div className={`p-3 rounded-xl border space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className={`flex justify-between text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  <span>Letter Spacing</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                    {portfolio.fonts.letterSpacing || 'normal'}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'Tight', val: '-0.02em' },
                    { label: 'Normal', val: 'normal' },
                    { label: 'Wide', val: '0.04em' },
                    { label: 'Widest', val: '0.08em' },
                  ].map((ls) => (
                    <button
                      key={ls.val}
                      type="button"
                      onClick={() => updateFonts({ letterSpacing: ls.val })}
                      className={`px-2 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        (portfolio.fonts.letterSpacing || 'normal') === ls.val
                          ? 'bg-amber-500 border-amber-400 text-slate-950 font-bold shadow-xs'
                          : isLight
                          ? 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-amber-300'
                          : 'border-slate-800 text-slate-400 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {ls.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 3D CANVAS & BACKGROUND */}
        {activeTab === '3d' && (
          <div className="space-y-5">
            <div>
              <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                3D Canvas & WebGL Background
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Configure real-time 3D geometry shapes, particle density, lighting, and interactivity
              </p>
            </div>

            {/* 3D Geometry Shape Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    3D Background Architecture
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    28 unique procedural WebGL scenes — real-time live preview
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/30 shadow-xs flex items-center gap-1">
                  <span className="text-amber-500 font-black">✦</span>
                  {(() => {
                    const activeId = portfolio.threeDConfig?.heroGeometry || 'torusKnot';
                    const nameMap: Record<string, string> = {
                      quantumTesseract: 'Quantum Tesseract',
                      cyberVortex: 'Cyber Vortex',
                      neuralSynapse: 'Neural Synapse',
                      matrixDataCube: 'Matrix Data Cube',
                      warpTunnel: 'Warp Tunnel',
                      cyberCityGrid: 'Cyber City Grid',
                      hexShield: 'Hex Forcefield',
                      prismaticCore: 'Prismatic Core',
                      cubes: 'Floating Cubes',
                      crystallineLotus: 'Crystalline Lotus',
                      geodesicDome: 'Geodesic Dome',
                      digitalPrism: 'Digital Prism',
                      stellatedPolyhedron: 'Stellated Star',
                      fractalPyramid: 'Fractal Pyramid',
                      facetedGemstone: 'Faceted Gemstone',
                      stargatePortal: 'Stargate Portal',
                      gyroscopeChronos: 'Chronos Gyroscope',
                      floatingMonolith: 'Quantum Monolith',
                      orbitalConstellation: 'Orbital Astrolabe',
                      floatingAsteroids: 'Floating Asteroids',
                      infiniteRings: 'Infinite Rings',
                      topologicalKlein: 'Klein Ribbon',
                      twistedToroid: 'Twisted Toroid',
                      soundwaveTerrain: 'Soundwave Terrain',
                      dnaHelix: 'DNA Helix',
                      torusKnot: 'Glass Torus Knot',
                      waveMesh: 'Wave Mesh',
                      themeCustom: 'Theme Bespoke',
                    };
                    return nameMap[activeId] || activeId;
                  })()}
                </span>
              </div>

              {/* Category Filter Pills (cleanly wrapped to prevent cutoff) */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                {[
                  { id: 'all', label: 'All (28)' },
                  { id: 'quantum', label: 'Quantum & Cyber' },
                  { id: 'sacred', label: 'Sacred Geometry' },
                  { id: 'cosmic', label: 'Cosmic & Astrolabe' },
                  { id: 'fluid', label: 'Fluid & Topo' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setThreeDCategory(cat.id as any)}
                    className={`px-3 py-1 rounded-full transition whitespace-nowrap cursor-pointer ${
                      threeDCategory === cat.id
                        ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-[0_2px_8px_rgba(245,158,11,0.25)] border border-amber-300'
                        : isLight
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* 3D Background Cards Grid (Filtered) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[380px] overflow-y-auto pr-1 smooth-scroll-viewport">
                {[
                  // Quantum & Cyber
                  { id: 'quantumTesseract', label: 'Quantum Tesseract', desc: '4D Hypercube Projection', category: 'quantum', tag: 'Hypercube' },
                  { id: 'cyberVortex', label: 'Cyber Vortex', desc: 'Accretion Disk Singularity', category: 'quantum', tag: 'Singularity' },
                  { id: 'neuralSynapse', label: 'Neural Synapse', desc: 'AI Brain Node Cluster', category: 'quantum', tag: 'Neural AI' },
                  { id: 'matrixDataCube', label: 'Matrix Data Cube', desc: '3x3x3 Rubik Quantum Grid', category: 'quantum', tag: 'Data Grid' },
                  { id: 'warpTunnel', label: 'Warp Tunnel', desc: 'Hyperspace Hex Corridor', category: 'quantum', tag: 'Warp Speed' },
                  { id: 'cyberCityGrid', label: 'Cyber City Grid', desc: 'Procedural Skyscraper Skyline', category: 'quantum', tag: 'Metropolis' },
                  { id: 'hexShield', label: 'Hex Forcefield', desc: 'Honeycomb Shield Barrier', category: 'quantum', tag: 'Forcefield' },
                  { id: 'prismaticCore', label: 'Prismatic Core', desc: 'Laser Fusion Reactor', category: 'quantum', tag: 'Fusion' },
                  { id: 'cubes', label: 'Floating Cubes', desc: 'Isometric Spatial Cluster', category: 'quantum', tag: 'Spatial' },

                  // Sacred & Polyhedral
                  { id: 'crystallineLotus', label: 'Crystalline Lotus', desc: 'Sacred Geometric Bloom', category: 'sacred', tag: 'Lotus' },
                  { id: 'geodesicDome', label: 'Geodesic Dome', desc: 'Buckminster Biosphere', category: 'sacred', tag: 'Geodesic' },
                  { id: 'digitalPrism', label: 'Digital Prism', desc: 'Dual Refractive Octahedron', category: 'sacred', tag: 'Prism' },
                  { id: 'stellatedPolyhedron', label: 'Stellated Star', desc: 'Kepler-Poinsot Crystal Star', category: 'sacred', tag: '12-Point' },
                  { id: 'fractalPyramid', label: 'Fractal Pyramid', desc: 'Sierpinski Recursive Tetra', category: 'sacred', tag: 'Fractal' },
                  { id: 'facetedGemstone', label: 'Faceted Gemstone', desc: 'Brilliant-Cut Diamond', category: 'sacred', tag: 'Diamond' },

                  // Cosmic & Planetary
                  { id: 'stargatePortal', label: 'Stargate Portal', desc: 'Chevron Event Horizon', category: 'cosmic', tag: 'Portal' },
                  { id: 'gyroscopeChronos', label: 'Chronos Gyroscope', desc: '3-Axis Astrolabe Gimbal', category: 'cosmic', tag: 'Astrolabe' },
                  { id: 'floatingMonolith', label: 'Quantum Monolith', desc: 'Beveled Obsidian Shards', category: 'cosmic', tag: 'Monolith' },
                  { id: 'orbitalConstellation', label: 'Orbital Astrolabe', desc: 'Golden Ratio Celestial Orbits', category: 'cosmic', tag: 'Planetary' },
                  { id: 'floatingAsteroids', label: 'Floating Asteroids', desc: 'Zero-G Mineral Cluster', category: 'cosmic', tag: 'Asteroid' },
                  { id: 'infiniteRings', label: 'Infinite Rings', desc: 'Nested Fibonacci Cascade', category: 'cosmic', tag: 'Fibonacci' },

                  // Fluid & Topo
                  { id: 'topologicalKlein', label: 'Klein Ribbon', desc: 'Non-Orientable Mobius Twist', category: 'fluid', tag: 'Mobius' },
                  { id: 'twistedToroid', label: 'Twisted Toroid', desc: 'Woven Liquid Metal Loops', category: 'fluid', tag: 'Toroid' },
                  { id: 'soundwaveTerrain', label: 'Soundwave Terrain', desc: 'Harmonic 3D Audio Landscape', category: 'fluid', tag: 'Acoustic' },
                  { id: 'dnaHelix', label: 'DNA Helix Nexus', desc: 'Bioluminescent Molecular Spiral', category: 'fluid', tag: 'Genomic' },
                  { id: 'torusKnot', label: 'Glass Torus Knot', desc: 'Refined Classic Glass Spiral', category: 'fluid', tag: 'Classic' },
                  { id: 'waveMesh', label: 'Wave Mesh', desc: 'Digital Undulating Ocean Grid', category: 'fluid', tag: 'Ocean Grid' },
                  { id: 'themeCustom', label: 'Theme Bespoke Art', desc: 'Handcrafted Theme Scene', category: 'all', tag: 'Bespoke' },
                ]
                  .filter((g) => threeDCategory === 'all' || g.category === threeDCategory || g.id === 'themeCustom')
                  .map((g) => {
                    const isActive = (portfolio.threeDConfig?.heroGeometry || 'torusKnot') === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => updateThreeDConfig({ heroGeometry: g.id as any })}
                        className={`p-2.5 rounded-xl text-left border transition cursor-pointer flex flex-col gap-1 relative overflow-hidden group ${
                          isActive
                            ? isLight
                              ? 'bg-amber-50/90 border-amber-400 text-amber-950 font-bold shadow-sm ring-1 ring-amber-400/40'
                              : 'bg-amber-950/70 border-amber-400 text-amber-100 font-bold shadow-sm ring-1 ring-amber-400/40'
                            : isLight
                            ? 'bg-white hover:border-amber-400 border-slate-200 text-slate-700 hover:shadow-xs'
                            : 'bg-slate-900/60 hover:border-amber-400 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold ${
                            isActive
                              ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold shadow-2xs'
                              : isLight
                              ? 'bg-slate-100 text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-800'
                              : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'
                          }`}>
                            {g.tag}
                          </span>
                          {isActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                        </div>
                        <div className="font-bold text-xs leading-tight mt-0.5">{g.label}</div>
                        <div className="text-[10px] opacity-70 leading-snug">{g.desc}</div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Particle Density Slider */}
            <div className={`p-3.5 rounded-2xl border space-y-2 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'}`}>
              <div className="flex justify-between text-xs font-semibold">
                <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Particle Density (Floating Starfield)</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                  {portfolio.threeDConfig?.particleCount ?? 150} particles
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="600"
                step="25"
                value={portfolio.threeDConfig?.particleCount ?? 150}
                onChange={(e) => updateThreeDConfig({ particleCount: parseInt(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>0 (Off)</span>
                <span>150 (Subtle)</span>
                <span>300 (Balanced)</span>
                <span>600 (Dense Universe)</span>
              </div>
            </div>

            {/* Interactive & Wireframe Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}>
                <div className="space-y-0.5">
                  <span className={isLight ? 'text-slate-800' : 'text-slate-200'}>Mouse Cursor Parallax</span>
                  <span className="text-[10px] block font-normal opacity-70">Tilts 3D camera with mouse</span>
                </div>
                <input
                  type="checkbox"
                  checked={portfolio.threeDConfig?.interactiveParticles ?? true}
                  onChange={(e) => updateThreeDConfig({ interactiveParticles: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 cursor-pointer rounded"
                />
              </label>

              <label className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}>
                <div className="space-y-0.5">
                  <span className={isLight ? 'text-slate-800' : 'text-slate-200'}>Wireframe Matrix Mode</span>
                  <span className="text-[10px] block font-normal opacity-70">Holographic polygonal mesh</span>
                </div>
                <input
                  type="checkbox"
                  checked={portfolio.threeDConfig?.wireframe ?? false}
                  onChange={(e) => updateThreeDConfig({ wireframe: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 cursor-pointer rounded"
                />
              </label>
            </div>

            {/* Bloom & Glow Intensity Slider */}
            <div className={`p-3.5 rounded-2xl border space-y-2 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'}`}>
              <div className="flex justify-between text-xs font-semibold">
                <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Bloom Glow & Light Intensity</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                  {portfolio.threeDConfig?.bloomIntensity || 0.8}x
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="2.5"
                step="0.1"
                value={portfolio.threeDConfig?.bloomIntensity || 0.8}
                onChange={(e) => updateThreeDConfig({ bloomIntensity: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Glass Reflectivity Slider */}
            <div className={`p-3.5 rounded-2xl border space-y-2 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'}`}>
              <div className="flex justify-between text-xs font-semibold">
                <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Glass Reflectivity & Refraction</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                  {Math.round((portfolio.threeDConfig?.glassReflectivity || 0.85) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={portfolio.threeDConfig?.glassReflectivity || 0.85}
                onChange={(e) => updateThreeDConfig({ glassReflectivity: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Animation Speed Multiplier Slider */}
            <div className={`p-3.5 rounded-2xl border space-y-2 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'}`}>
              <div className="flex justify-between text-xs font-semibold">
                <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>3D Rotation & Animation Speed</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                  {portfolio.threeDConfig?.speed || 1.0}x
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="3.0"
                step="0.1"
                value={portfolio.threeDConfig?.speed || 1.0}
                onChange={(e) => updateThreeDConfig({ speed: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Custom 3D Object & Particle Colors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className={`p-3 rounded-xl border space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="flex items-center justify-between">
                  <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    3D Object Mesh Color
                  </label>
                  <input
                    type="color"
                    value={portfolio.threeDConfig?.geometryColor && portfolio.threeDConfig.geometryColor.startsWith('#') && portfolio.threeDConfig.geometryColor.length === 7 ? portfolio.threeDConfig.geometryColor : portfolio.colors.primary.startsWith('#') && portfolio.colors.primary.length === 7 ? portfolio.colors.primary : '#6366f1'}
                    onChange={(e) => updateThreeDConfig({ geometryColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={portfolio.threeDConfig?.geometryColor || portfolio.colors.primary}
                    onChange={(e) => updateThreeDConfig({ geometryColor: e.target.value })}
                    className={`flex-1 px-2 py-1 border rounded text-xs font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                      isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  />
                  {portfolio.threeDConfig?.geometryColor && (
                    <button
                      type="button"
                      onClick={() => updateThreeDConfig({ geometryColor: undefined })}
                      title="Reset to Primary Color"
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className={`p-3 rounded-xl border space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="flex items-center justify-between">
                  <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Particle Glow Color
                  </label>
                  <input
                    type="color"
                    value={portfolio.threeDConfig?.particleColor && portfolio.threeDConfig.particleColor.startsWith('#') && portfolio.threeDConfig.particleColor.length === 7 ? portfolio.threeDConfig.particleColor : portfolio.colors.secondary.startsWith('#') && portfolio.colors.secondary.length === 7 ? portfolio.colors.secondary : '#10b981'}
                    onChange={(e) => updateThreeDConfig({ particleColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={portfolio.threeDConfig?.particleColor || portfolio.colors.secondary || portfolio.colors.glow}
                    onChange={(e) => updateThreeDConfig({ particleColor: e.target.value })}
                    className={`flex-1 px-2 py-1 border rounded text-xs font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                      isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  />
                  {portfolio.threeDConfig?.particleColor && (
                    <button
                      type="button"
                      onClick={() => updateThreeDConfig({ particleColor: undefined })}
                      title="Reset to Glow Color"
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SECTIONS DRAG & DROP */}
        {activeTab === 'sections' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Reorder & Toggle Sections
                </h3>
                <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  Drag to change page layout order or toggle visibility
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('content')}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition cursor-pointer flex items-center gap-1 shadow-sm"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Edit Content</span>
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span>Click <strong>Edit</strong> on any section below to directly edit its text, bio, or items in the Content tab!</span>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={portfolio.sections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {portfolio.sections.map((sec) => (
                    <SortableSectionItem
                      key={sec.id}
                      section={sec}
                      onToggle={toggleSectionVisibility}
                      onEdit={(secId) => {
                        setActiveTab('content');
                        const sectionMap: Record<string, string> = {
                          hero: 'hero',
                          about: 'hero',
                          experience: 'experience',
                          skills: 'skills',
                          projects: 'projects',
                          education: 'education',
                          certifications: 'certifications',
                          achievements: 'achievements',
                          codingStats: 'codingStats',
                          contact: 'contact',
                        };
                        const target = sectionMap[secId] || secId;
                        setExpandedContentSection(target);
                        setTimeout(() => {
                          document.getElementById(`editor-accordion-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }, 100);
                      }}
                      isLight={isLight}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}

        {/* TAB 5: CONTENT EDITOR */}
        {activeTab === 'content' && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-white/60 dark:border-white/10 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className={`text-base font-extrabold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'} whitespace-nowrap`}>
                    Content Editor
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setExpandedContentSection(expandedContentSection === 'all' ? '' : 'all')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition cursor-pointer shadow-xs whitespace-nowrap ${
                      expandedContentSection === 'all'
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                        : isLight
                        ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                    }`}
                    title={expandedContentSection === 'all' ? 'Collapse all accordions' : 'Expand all accordions'}
                  >
                    <span>{expandedContentSection === 'all' ? 'Collapse All' : 'Expand All'}</span>
                  </button>
                  <button
                    onClick={() => setShowAvatarModal(true)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer whitespace-nowrap ${
                      isLight
                        ? 'bg-amber-500/15 border-amber-400/50 text-amber-900 hover:bg-amber-500 hover:text-stone-950'
                        : 'bg-amber-500/20 border-amber-400/30 text-amber-300 hover:bg-amber-400 hover:text-stone-950'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Profile Photo</span>
                  </button>
                </div>
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'} leading-relaxed`}>
                Fine-tune education, projects, bio, and personal details
              </p>
            </div>

            {/* Quick Section Jump Ribbon */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {[
                { id: 'hero', label: 'Identity', icon: <Sparkles className="w-3 h-3" /> },
                { id: 'about', label: 'About Me', icon: <User className="w-3 h-3" /> },
                { id: 'skills', label: 'Skills', icon: <Code2 className="w-3 h-3" />, count: portfolio.skills?.length },
                { id: 'projects', label: 'Projects', icon: <Briefcase className="w-3 h-3" />, count: portfolio.projects?.length },
                { id: 'experience', label: 'Experience', icon: <FolderGit2 className="w-3 h-3" />, count: portfolio.experiences?.length },
                { id: 'education', label: 'Education', icon: <GraduationCap className="w-3 h-3" />, count: portfolio.educations?.length },
                { id: 'certifications', label: 'Certs', icon: <Award className="w-3 h-3" />, count: portfolio.certifications?.length },
                { id: 'achievements', label: 'Awards', icon: <Award className="w-3 h-3" />, count: portfolio.achievements?.length },
                { id: 'codingStats', label: 'Profiles', icon: <Globe className="w-3 h-3" /> },
                { id: 'contact', label: 'Contact', icon: <Mail className="w-3 h-3" /> },
              ].map((pill) => {
                const isSelected = expandedContentSection === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => {
                      setExpandedContentSection(pill.id);
                      setTimeout(() => {
                        document.getElementById(`editor-accordion-${pill.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                      }, 50);
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 whitespace-nowrap transition cursor-pointer border ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                        : isLight
                        ? 'bg-white/80 border-slate-200 text-slate-600 hover:border-amber-400 hover:text-amber-600'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-amber-500 hover:text-amber-400'
                    }`}
                  >
                    {pill.icon}
                    <span>{pill.label}</span>
                    {typeof pill.count === 'number' && (
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-slate-950/20' : 'bg-slate-200 dark:bg-slate-800'}`}>
                        {pill.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 1. HERO & IDENTITY ACCORDION */}
            <div
              id="editor-accordion-hero"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'hero' ? '' : 'hero')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Hero & Identity</span>
                </div>
                {(expandedContentSection === 'hero' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'hero' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-3.5 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {/* Avatar Upload & Profile Studio */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 p-3 rounded-xl border border-dashed border-amber-400/50 bg-amber-50/40 dark:bg-amber-950/20">
                    <img
                      src={portfolio.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                      alt={portfolio.fullName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-amber-400/60 shadow-sm shrink-0 ring-2 ring-amber-400/20"
                    />
                    <div className="space-y-1.5 flex-1 min-w-0 w-full">
                      <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center sm:justify-start">
                        <button
                          type="button"
                          onClick={() => setShowAvatarModal(true)}
                          className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-stone-950 shadow-xs inline-flex items-center gap-1 transition cursor-pointer active:scale-95"
                        >
                          <Camera className="w-3 h-3 text-stone-950 stroke-[2.5]" />
                          <span>Photo Studio</span>
                        </button>
                        <label
                          htmlFor="hero-avatar-file"
                          className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer transition"
                        >
                          <Upload className="w-3 h-3 text-slate-500" />
                          <span>Upload File</span>
                        </label>
                        <input
                          id="hero-avatar-file"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const r = new FileReader();
                              r.onload = (ev) => {
                                updatePortfolio((p) => ({ ...p, avatarUrl: ev.target?.result as string }));
                              };
                              r.readAsDataURL(file);
                            }
                          }}
                        />
                      </div>
                      <div className="flex items-center gap-1.5 w-full min-w-0">
                        <Link2 className="w-3 h-3 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          placeholder="Or paste avatar URL"
                          value={portfolio.avatarUrl && !portfolio.avatarUrl.startsWith('data:') ? portfolio.avatarUrl : ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, avatarUrl: e.target.value }))}
                          className={`w-full min-w-0 px-2 py-1 rounded border text-[11px] font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-300'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className={`text-[11px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Full Name</label>
                      <input
                        type="text"
                        placeholder="Enter your name"
                        value={portfolio.fullName}
                        onChange={(e) => updatePortfolio((p) => ({ ...p, fullName: e.target.value }))}
                        className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                          isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className={`text-[11px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Profession / Role</label>
                      <input
                        type="text"
                        placeholder="Enter your profession (e.g. Full Stack Developer)"
                        value={portfolio.profession}
                        onChange={(e) => updatePortfolio((p) => ({ ...p, profession: e.target.value as any }))}
                        className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                          isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className={`text-[11px] font-semibold flex items-center gap-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span>Professional Bio</span>
                        <span className="text-[9px] font-normal opacity-70 hidden sm:inline">(Hero Intro)</span>
                      </label>
                      <FieldAIButton
                        fieldKey="hero-bio"
                        fieldType="bio"
                        currentValue={portfolio.bio}
                        context={portfolioContext}
                        isLight={isLight}
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Enter a concise 1-2 sentence professional elevator summary for your Hero section"
                      value={portfolio.bio}
                      onChange={(e) => updatePortfolio((p) => ({ ...p, bio: e.target.value }))}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                        isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                    />
                    <FieldAIInlinePreview
                      fieldKey="hero-bio"
                      fieldType="bio"
                      fieldTitle="bio"
                      currentValue={portfolio.bio}
                      context={portfolioContext}
                      onApply={(val) => updatePortfolio((p) => ({ ...p, bio: val }))}
                      isLight={isLight}
                    />
                  </div>

                  {/* Contact Email - Full Width for legibility */}
                  <div className="space-y-1">
                    <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      <Mail className="w-3 h-3 text-amber-500" />
                      <span>Contact Email</span>
                    </label>
                    <input
                      type="email"
                      placeholder="Enter your email address"
                      value={portfolio.contactEmail || ''}
                      onChange={(e) => updatePortfolio((p) => ({ ...p, contactEmail: e.target.value }))}
                      className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                        isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                    />
                  </div>

                  {/* Location & Contact Phone - Balanced 2-Column Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        <MapPin className="w-3 h-3 text-amber-500" />
                        <span>Location</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. San Francisco, CA"
                        value={portfolio.location || ''}
                        onChange={(e) => updatePortfolio((p) => ({ ...p, location: e.target.value }))}
                        className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                          isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        <Phone className="w-3 h-3 text-amber-500" />
                        <span>Contact Phone</span>
                      </label>
                      <input
                        type="text"
                        placeholder="+1 (555) 000-0000"
                        value={portfolio.contactPhone || ''}
                        onChange={(e) => updatePortfolio((p) => ({ ...p, contactPhone: e.target.value }))}
                        className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                          isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className={`text-[10px] font-semibold flex items-center justify-between ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      <span>Resume Download Link / PDF URL</span>
                      {portfolio.resumePdfUrl && (
                        <a href={portfolio.resumePdfUrl} target="_blank" rel="noreferrer" className="text-amber-600 dark:text-amber-400 hover:underline font-semibold">
                          Preview PDF
                        </a>
                      )}
                    </label>
                    <input
                      type="text"
                      placeholder="Enter PDF URL (e.g. https://.../resume.pdf)"
                      value={portfolio.resumePdfUrl || ''}
                      onChange={(e) => updatePortfolio((p) => ({ ...p, resumePdfUrl: e.target.value }))}
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                        isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 1.5 ABOUT ME ACCORDION */}
            <div
              id="editor-accordion-about"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'about' ? '' : 'about')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-500" />
                  <span>About Me (Biography & Story)</span>
                </div>
                {(expandedContentSection === 'about' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'about' || expandedContentSection === 'all') && (
                <div className="p-4 pt-1 space-y-3.5 border-t border-slate-100 dark:border-slate-800/60">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className={`text-[11px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span>About Me Story / Background</span>
                        <span className="text-[9px] font-normal opacity-70 hidden sm:inline">(Dedicated Section)</span>
                      </label>
                      <FieldAIButton
                        fieldKey="hero-aboutMe"
                        fieldType="aboutMe"
                        currentValue={portfolio.aboutMe !== undefined ? portfolio.aboutMe : (portfolio.bio || '')}
                        context={portfolioContext}
                        isLight={isLight}
                      />
                    </div>
                    <textarea
                      rows={5}
                      placeholder="Write your comprehensive background, journey, engineering philosophy, and what drives you. This appears strictly in the About Me section and is separate from your Hero intro bio."
                      value={portfolio.aboutMe !== undefined ? portfolio.aboutMe : (portfolio.bio || '')}
                      onChange={(e) => updatePortfolio((p) => ({ ...p, aboutMe: e.target.value }))}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-none focus:border-amber-500 ${
                        isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                    />
                    <FieldAIInlinePreview
                      fieldKey="hero-aboutMe"
                      fieldType="aboutMe"
                      fieldTitle="About Me Story"
                      currentValue={portfolio.aboutMe !== undefined ? portfolio.aboutMe : (portfolio.bio || '')}
                      context={portfolioContext}
                      onApply={(val) => updatePortfolio((p) => ({ ...p, aboutMe: val }))}
                      isLight={isLight}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-slate-400">
                      Independent from the Hero Bio, giving visitors a deeper look into your story.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        updatePortfolio((p) => ({
                          ...p,
                          aboutMe: `${p.fullName || 'I am a developer'} is passionate about building scalable, resilient software architectures and intuitive user experiences. With hands-on expertise spanning modern web technologies, I love tackling challenging technical problems and delivering impactful digital solutions.`
                        }));
                      }}
                      className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Use Sample Narrative
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. WORK EXPERIENCE ACCORDION */}
            <div
              id="editor-accordion-experience"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'experience' ? '' : 'experience')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-amber-500" />
                  <span>Work Experience ({portfolio.experiences.length})</span>
                </div>
                {(expandedContentSection === 'experience' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'experience' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {portfolio.experiences.map((exp, idx) => (
                    <div
                      key={exp.id || idx}
                      className={`p-3.5 rounded-xl border space-y-3 ${
                        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-center gap-2">
                        <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                          Role #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              experiences: p.experiences.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-500 p-1 transition cursor-pointer"
                          title="Remove Experience"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Role / Title</label>
                          <input
                            type="text"
                            value={exp.role}
                            placeholder="e.g. Lead Full-Stack Architect"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, role: e.target.value } : ex)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Company Name</label>
                          <input
                            type="text"
                            value={exp.company}
                            placeholder="e.g. Google / Microsoft"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, company: e.target.value } : ex)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1 sm:col-span-2">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Location</label>
                          <input
                            type="text"
                            value={exp.location || ''}
                            placeholder="San Francisco, CA"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, location: e.target.value } : ex)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Start Date</label>
                          <input
                            type="text"
                            value={exp.startDate}
                            placeholder="Jan 2022"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, startDate: e.target.value } : ex)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>End Date</label>
                            <label className="text-[9px] flex items-center gap-1 cursor-pointer text-amber-700 dark:text-amber-400 font-medium">
                              <input
                                type="checkbox"
                                checked={exp.current || exp.endDate?.toLowerCase() === 'present'}
                                onChange={(e) => {
                                  const isCurrent = e.target.checked;
                                  updatePortfolio((p) => ({
                                    ...p,
                                    experiences: p.experiences.map((ex, i) =>
                                      i === idx ? { ...ex, current: isCurrent, endDate: isCurrent ? 'Present' : '' } : ex
                                    ),
                                  }));
                                }}
                                className="w-3 h-3 rounded accent-amber-500"
                              />
                              <span>Current</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            value={exp.endDate}
                            placeholder="Present or Dec 2023"
                            disabled={exp.current}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, endDate: e.target.value } : ex)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            } ${exp.current ? 'opacity-60 cursor-not-allowed' : ''}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Role Overview</label>
                          <FieldAIButton
                            fieldKey={`exp-${exp.id || idx}-desc`}
                            fieldType="role_overview"
                            currentValue={exp.description}
                            context={{ ...portfolioContext, role: exp.role, company: exp.company }}
                            isLight={isLight}
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={exp.description}
                          placeholder="High-level summary of your engineering responsibilities and scope"
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, description: e.target.value } : ex)),
                            }))
                          }
                          className={`w-full p-2 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        />
                        <FieldAIInlinePreview
                          fieldKey={`exp-${exp.id || idx}-desc`}
                          fieldType="role_overview"
                          fieldTitle="Role Overview"
                          currentValue={exp.description}
                          context={{ ...portfolioContext, role: exp.role, company: exp.company }}
                          onApply={(val) =>
                            updatePortfolio((p) => ({
                              ...p,
                              experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, description: val } : ex)),
                            }))
                          }
                          isLight={isLight}
                        />
                      </div>

                      {/* Bullet Highlights List */}
                      <div className="space-y-1.5">
                        <div className={`text-[10px] font-semibold flex items-center justify-between ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          <span>Key Accomplishments & Bullets ({exp.highlights?.length || 0})</span>
                          <FieldAIButton
                            fieldKey={`exp-${exp.id || idx}-bullets`}
                            fieldType="accomplishment"
                            currentValue={exp.highlights?.join('\n') || ''}
                            label="Polish Bullets"
                            context={{ ...portfolioContext, role: exp.role, company: exp.company }}
                            isLight={isLight}
                          />
                        </div>
                        <FieldAIInlinePreview
                          fieldKey={`exp-${exp.id || idx}-bullets`}
                          fieldType="accomplishment"
                          fieldTitle="Accomplishments"
                          currentValue={exp.highlights?.join('\n') || ''}
                          context={{ ...portfolioContext, role: exp.role, company: exp.company }}
                          onApply={(val) => {
                            const lines = val.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
                            updatePortfolio((p) => ({
                              ...p,
                              experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, highlights: lines } : ex)),
                            }));
                          }}
                          isLight={isLight}
                        />
                        <div className="space-y-1.5">
                          {(exp.highlights || []).map((h, hIdx) => (
                            <div key={hIdx} className="flex items-center gap-1.5">
                              <span className="text-slate-400 text-xs">•</span>
                              <input
                                type="text"
                                value={h}
                                onChange={(e) => {
                                  const newHighlights = [...exp.highlights];
                                  newHighlights[hIdx] = e.target.value;
                                  updatePortfolio((p) => ({
                                    ...p,
                                    experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, highlights: newHighlights } : ex)),
                                  }));
                                }}
                                className={`w-full px-2 py-1 rounded border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                  isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const newHighlights = exp.highlights.filter((_, i) => i !== hIdx);
                                  updatePortfolio((p) => ({
                                    ...p,
                                    experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, highlights: newHighlights } : ex)),
                                  }));
                                }}
                                className="text-slate-400 hover:text-rose-500 p-1"
                                title="Remove bullet"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}

                          {/* Add Bullet Input */}
                          <div className="flex items-center gap-1.5 pt-1">
                            <input
                              type="text"
                              placeholder="Add key achievement bullet..."
                              value={newExpBulletInputs[exp.id] || ''}
                              onChange={(e) => setNewExpBulletInputs({ ...newExpBulletInputs, [exp.id]: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const val = (newExpBulletInputs[exp.id] || '').trim();
                                  if (val) {
                                    updatePortfolio((p) => ({
                                      ...p,
                                      experiences: p.experiences.map((ex, i) =>
                                        i === idx ? { ...ex, highlights: [...(ex.highlights || []), val] } : ex
                                      ),
                                    }));
                                    setNewExpBulletInputs({ ...newExpBulletInputs, [exp.id]: '' });
                                  }
                                }
                              }}
                              className={`w-full px-2.5 py-1 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const val = (newExpBulletInputs[exp.id] || '').trim();
                                if (val) {
                                  updatePortfolio((p) => ({
                                    ...p,
                                    experiences: p.experiences.map((ex, i) =>
                                      i === idx ? { ...ex, highlights: [...(ex.highlights || []), val] } : ex
                                    ),
                                  }));
                                  setNewExpBulletInputs({ ...newExpBulletInputs, [exp.id]: '' });
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-stone-900 hover:bg-stone-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-stone-950 shrink-0 cursor-pointer shadow-xs transition"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Technologies Chips */}
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Technologies Used</label>
                        <div className="flex flex-wrap gap-1.5 mb-1.5">
                          {(exp.technologies || []).map((t, tIdx) => (
                            <span
                              key={tIdx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/30"
                            >
                              <span>{t}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = exp.technologies.filter((_, i) => i !== tIdx);
                                  updatePortfolio((p) => ({
                                    ...p,
                                    experiences: p.experiences.map((ex, i) => (i === idx ? { ...ex, technologies: updated } : ex)),
                                  }));
                                }}
                                className="hover:text-rose-500"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="Add technology (e.g. Docker, GraphQL)..."
                            value={newExpTechInputs[exp.id] || ''}
                            onChange={(e) => setNewExpTechInputs({ ...newExpTechInputs, [exp.id]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const val = (newExpTechInputs[exp.id] || '').trim();
                                if (val) {
                                  updatePortfolio((p) => ({
                                    ...p,
                                    experiences: p.experiences.map((ex, i) =>
                                      i === idx ? { ...ex, technologies: [...(ex.technologies || []), val] } : ex
                                    ),
                                  }));
                                  setNewExpTechInputs({ ...newExpTechInputs, [exp.id]: '' });
                                }
                              }
                            }}
                            className={`w-full px-2.5 py-1 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const val = (newExpTechInputs[exp.id] || '').trim();
                              if (val) {
                                updatePortfolio((p) => ({
                                  ...p,
                                  experiences: p.experiences.map((ex, i) =>
                                    i === idx ? { ...ex, technologies: [...(ex.technologies || []), val] } : ex
                                  ),
                                }));
                                setNewExpTechInputs({ ...newExpTechInputs, [exp.id]: '' });
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-stone-900 hover:bg-stone-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-stone-950 shrink-0 cursor-pointer shadow-xs transition"
                          >
                            Tag
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        experiences: [
                          ...p.experiences,
                          {
                            id: `exp-${Date.now()}`,
                            company: '',
                            role: '',
                            location: '',
                            startDate: '',
                            endDate: '',
                            current: true,
                            description: '',
                            highlights: [],
                            technologies: [],
                          },
                        ],
                      }))
                    }
                    className={`w-full py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isLight
                        ? 'border-slate-300 hover:border-amber-500 text-slate-700 hover:text-amber-800 hover:bg-amber-50/50 bg-white'
                        : 'border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-500" />
                    <span>Add Work Experience</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. SKILLS & TECH STACK ACCORDION */}
            <div
              id="editor-accordion-skills"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'skills' ? '' : 'skills')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-amber-500" />
                  <span>Skills & Tech Stack ({portfolio.skills.length})</span>
                </div>
                {(expandedContentSection === 'skills' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'skills' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap gap-1">
                    {['All', ...SKILL_CATEGORIES].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSkillCategoryFilter(cat)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                          skillCategoryFilter === cat
                            ? 'bg-amber-400 text-stone-950 shadow-xs'
                            : isLight
                            ? 'bg-white border border-slate-200 text-slate-600 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-300'
                            : 'bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* AI Skills Recommendations */}
                  <SkillAISuggestions
                    profession={portfolio.profession}
                    bio={portfolio.bio}
                    experiences={portfolio.experiences}
                    projects={portfolio.projects}
                    currentSkills={portfolio.skills}
                    onAddSkill={(skill) => updatePortfolio((p) => ({ ...p, skills: [...p.skills, skill] }))}
                    onAddMultipleSkills={(skills) => updatePortfolio((p) => ({ ...p, skills: [...p.skills, ...skills] }))}
                    isLight={isLight}
                  />

                  {/* Quick Add Custom Skill */}
                  <div className={`p-3 rounded-xl border space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      Add New Skill
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Skill Name (e.g. Next.js 14, Rust)"
                        value={newSkillName}
                        onChange={(e) => setNewSkillName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newSkillName.trim()) {
                              updatePortfolio((p) => ({
                                ...p,
                                skills: [...p.skills, { name: newSkillName.trim(), category: newSkillCategory, level: newSkillLevel }],
                              }));
                              setNewSkillName('');
                            }
                          }
                        }}
                        className={`sm:col-span-5 px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                          isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                        }`}
                      />
                      <select
                        value={newSkillCategory}
                        onChange={(e) => setNewSkillCategory(e.target.value as any)}
                        className={`sm:col-span-4 px-2 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                          isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                        }`}
                      >
                        {SKILL_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (newSkillName.trim()) {
                            updatePortfolio((p) => ({
                              ...p,
                              skills: [...p.skills, { name: newSkillName.trim(), category: newSkillCategory, level: newSkillLevel }],
                            }));
                            setNewSkillName('');
                          }
                        }}
                        className="sm:col-span-3 py-1.5 px-3 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-stone-950 transition shadow-xs cursor-pointer flex items-center justify-center gap-1 active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5 text-stone-950 stroke-[3]" />
                        <span>Add</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <span className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Proficiency:</span>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        step="5"
                        value={newSkillLevel}
                        onChange={(e) => setNewSkillLevel(parseInt(e.target.value))}
                        className="flex-1 accent-amber-500 cursor-pointer"
                      />
                      <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 w-10 text-right">{newSkillLevel}%</span>
                    </div>
                  </div>

                  {/* 1-Click Popular Presets */}
                  <div className="space-y-1">
                    <span className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      1-Click Popular Additions
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {POPULAR_SKILLS.map((ps) => {
                        const alreadyAdded = portfolio.skills.some((s) => s.name.toLowerCase() === ps.name.toLowerCase());
                        return (
                          <button
                            key={ps.name}
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() => {
                              updatePortfolio((p) => ({
                                ...p,
                                skills: [...p.skills, { name: ps.name, category: ps.category, level: 85 }],
                              }));
                            }}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-medium border transition cursor-pointer ${
                              alreadyAdded
                                ? 'opacity-40 line-through cursor-not-allowed border-slate-300 dark:border-slate-800'
                                : isLight
                                ? 'bg-amber-500/10 border-amber-400/40 text-amber-900 hover:bg-amber-500 hover:text-stone-950'
                                : 'bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-400 hover:text-stone-950'
                            }`}
                          >
                            + {ps.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Existing Skills List */}
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {portfolio.skills
                      .filter((s) => skillCategoryFilter === 'All' || s.category === skillCategoryFilter)
                      .map((sk) => {
                        const originalIdx = portfolio.skills.findIndex((s) => s === sk);
                        return (
                          <div
                            key={`${sk.name}-${originalIdx}`}
                            className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                              isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
                            }`}
                          >
                            <input
                              type="text"
                              value={sk.name}
                              onChange={(e) => {
                                const updated = [...portfolio.skills];
                                updated[originalIdx] = { ...sk, name: e.target.value };
                                updatePortfolio((p) => ({ ...p, skills: updated }));
                              }}
                              className={`w-32 px-2 py-1 rounded border text-xs font-semibold outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                              }`}
                            />
                            <select
                              value={sk.category}
                              onChange={(e) => {
                                const updated = [...portfolio.skills];
                                updated[originalIdx] = { ...sk, category: e.target.value as any };
                                updatePortfolio((p) => ({ ...p, skills: updated }));
                              }}
                              className={`px-1.5 py-1 rounded border text-[11px] outline-none ${
                                isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-300'
                              }`}
                            >
                              {SKILL_CATEGORIES.map((c) => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                            <input
                              type="range"
                              min="10"
                              max="100"
                              step="5"
                              value={sk.level}
                              onChange={(e) => {
                                const updated = [...portfolio.skills];
                                updated[originalIdx] = { ...sk, level: parseInt(e.target.value) };
                                updatePortfolio((p) => ({ ...p, skills: updated }));
                              }}
                              className="flex-1 accent-amber-500 cursor-pointer min-w-16"
                            />
                            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 w-8 text-right shrink-0">
                              {sk.level}%
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = portfolio.skills.filter((_, i) => i !== originalIdx);
                                updatePortfolio((p) => ({ ...p, skills: updated }));
                              }}
                              className="text-slate-400 hover:text-rose-500 p-1 shrink-0"
                              title="Delete skill"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>

            {/* 4. FEATURED PROJECTS ACCORDION */}
            <div
              id="editor-accordion-projects"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'projects' ? '' : 'projects')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-amber-500" />
                  <span>Featured Projects ({portfolio.projects.length})</span>
                </div>
                {(expandedContentSection === 'projects' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'projects' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {portfolio.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className={`p-3.5 rounded-xl border space-y-3 ${
                        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      {/* Title, Subtitle & Controls */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center gap-2">
                          <div className="flex-1 space-y-0.5">
                            <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                              Project Title
                            </label>
                            <input
                              type="text"
                              value={proj.title}
                              placeholder="Project Title (e.g. FolioVerse)"
                              onChange={(e) =>
                                updatePortfolio((p) => ({
                                  ...p,
                                  projects: p.projects.map((pr, i) => (i === idx ? { ...pr, title: e.target.value } : pr)),
                                }))
                              }
                              className={`w-full font-bold text-xs bg-transparent border-b outline-none pb-0.5 ${
                                isLight ? 'border-slate-300 text-slate-900 focus:border-amber-500' : 'border-slate-700 text-white focus:border-amber-400'
                              }`}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, featured: !pr.featured } : pr)),
                              }))
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer shrink-0 ${
                              proj.featured
                                ? 'bg-amber-400 text-stone-950 shadow-xs'
                                : isLight
                                ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                            }`}
                            title="Toggle featured status"
                          >
                            {proj.featured ? '★ Featured' : '☆ Standard'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-slate-400 hover:text-rose-500 p-1 transition cursor-pointer shrink-0"
                            title="Remove Project"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Project Subtitle */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                              <span>Project Subtitle</span>
                              <span className="text-[9px] font-normal opacity-70 hidden sm:inline">(Appears below title)</span>
                            </label>
                            <FieldAIButton
                              fieldKey={`proj-${proj.id || idx}-subtitle`}
                              fieldType="project_subtitle"
                              currentValue={proj.subtitle || ''}
                              context={{ ...portfolioContext, projectTitle: proj.title, projectDescription: proj.description, skills: proj.technologies }}
                              isLight={isLight}
                            />
                          </div>
                          <input
                            type="text"
                            value={proj.subtitle || ''}
                            placeholder="e.g. AI-Powered Portfolio Website Builder"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, subtitle: e.target.value } : pr)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          />
                          <FieldAIInlinePreview
                            fieldKey={`proj-${proj.id || idx}-subtitle`}
                            fieldType="project_subtitle"
                            fieldTitle="Project Subtitle"
                            currentValue={proj.subtitle || ''}
                            context={{ ...portfolioContext, projectTitle: proj.title, projectDescription: proj.description, skills: proj.technologies }}
                            onApply={(val) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, subtitle: val } : pr)),
                              }))
                            }
                            isLight={isLight}
                          />
                        </div>
                      </div>

                      {/* Project Cover Image */}
                      <div className="space-y-1.5">
                        <div className={`text-[10px] font-semibold flex items-center justify-between ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          <span className="flex items-center gap-1">
                            <ImageIcon className="w-3 h-3 text-amber-500" />
                            Project Cover Image
                          </span>
                          {proj.imageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                updatePortfolio((p) => ({
                                  ...p,
                                  projects: p.projects.map((pr, i) => (i === idx ? { ...pr, imageUrl: '' } : pr)),
                                }))
                              }
                              className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                            >
                              Remove Image
                            </button>
                          )}
                        </div>

                        <div className="flex gap-3 items-center">
                          {proj.imageUrl ? (
                            <div className="relative w-28 h-16 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 group shrink-0 bg-slate-900">
                              <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                              <label
                                htmlFor={`proj-img-${proj.id}`}
                                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition text-white text-[10px] font-semibold gap-1"
                              >
                                <Camera className="w-3 h-3" />
                                <span>Change</span>
                              </label>
                            </div>
                          ) : (
                            <div className={`w-28 h-16 rounded-lg border border-dashed flex flex-col items-center justify-center text-slate-400 shrink-0 ${
                              isLight ? 'border-slate-300 bg-slate-100/50' : 'border-slate-700 bg-slate-950/40'
                            }`}>
                              <ImageIcon className="w-4 h-4 opacity-50 mb-0.5 text-amber-500" />
                              <span className="text-[9px]">No Cover</span>
                            </div>
                          )}

                          <div className="flex-1 space-y-1.5">
                            <input
                              type="file"
                              id={`proj-img-${proj.id}`}
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = (uploadEvt) => {
                                  const base64 = uploadEvt.target?.result as string;
                                  updatePortfolio((p) => ({
                                    ...p,
                                    projects: p.projects.map((pr, i) => (i === idx ? { ...pr, imageUrl: base64 } : pr)),
                                  }));
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                            <label
                              htmlFor={`proj-img-${proj.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/50 text-amber-900 dark:text-amber-200 bg-amber-500/10 dark:bg-amber-950/30 hover:bg-amber-500/20 text-xs font-bold cursor-pointer transition shadow-xs"
                            >
                              <Upload className="w-3 h-3 text-amber-500" />
                              <span>{proj.imageUrl ? 'Replace from Computer' : 'Upload from Computer'}</span>
                            </label>

                            <div className="flex items-center gap-1.5">
                              <Link2 className="w-3 h-3 text-slate-400 shrink-0" />
                              <input
                                type="text"
                                placeholder="Or paste image URL"
                                value={proj.imageUrl && !proj.imageUrl.startsWith('data:') ? proj.imageUrl : ''}
                                onChange={(e) =>
                                  updatePortfolio((p) => ({
                                    ...p,
                                    projects: p.projects.map((pr, i) => (i === idx ? { ...pr, imageUrl: e.target.value } : pr)),
                                  }))
                                }
                                className={`w-full px-2 py-1 rounded border text-[10px] font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                  isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-300'
                                }`}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Description & Bullet Points with Add & Delete Options */}
                      {(() => {
                        const rawDesc = proj.description || '';
                        const bullets: string[] = [];
                        const lines = rawDesc.split('\n').map((l) => l.trim()).filter(Boolean);
                        for (const line of lines) {
                          if (/(?:^|\s)[•·\u2022\u25cf\u25cb\u25aa\u25ab]\s+/.test(line)) {
                            const sub = line.split(/(?:^|\s+)[•·\u2022\u25cf\u25cb\u25aa\u25ab]\s+/).map((s) => s.trim()).filter(Boolean);
                            bullets.push(...sub);
                          } else {
                            const cleaned = line.replace(/^(?:[•\-*·\u2022\u25cf\u25cb\u25aa\u25ab\u2192>]|\d+[\.\)])\s*/, '').trim();
                            if (cleaned) bullets.push(cleaned);
                          }
                        }
                        if (bullets.length === 1 && bullets[0].length > 70 && bullets[0].includes('. ')) {
                          const sentences = bullets[0].split(/(?<=[.!?])\s+(?=[A-Z])/).map((s) => s.trim()).filter(Boolean);
                          if (sentences.length > 1) {
                            bullets.length = 0;
                            bullets.push(...sentences);
                          }
                        }

                        const handleDeleteBullet = (bIdx: number) => {
                          const updated = bullets.filter((_, i) => i !== bIdx);
                          const newDesc = updated.map((b) => `• ${b}`).join('\n');
                          updatePortfolio((p) => ({
                            ...p,
                            projects: p.projects.map((pr, i) => (i === idx ? { ...pr, description: newDesc, longDescription: newDesc } : pr)),
                          }));
                        };

                        const handleEditBullet = (bIdx: number, newText: string) => {
                          const updated = bullets.map((b, i) => (i === bIdx ? newText : b));
                          const newDesc = updated.map((b) => `• ${b}`).join('\n');
                          updatePortfolio((p) => ({
                            ...p,
                            projects: p.projects.map((pr, i) => (i === idx ? { ...pr, description: newDesc, longDescription: newDesc } : pr)),
                          }));
                        };

                        const handleAddBullet = () => {
                          const val = (newBulletInputs[proj.id] || '').trim();
                          if (!val) return;
                          const linesToAdd = val
                            .split('\n')
                            .map((l) => l.replace(/^(?:[•\-*·\u2022\u25cf\u25cb\u25aa\u25ab\u2192>]|\d+[\.\)])\s*/, '').trim())
                            .filter(Boolean);
                          const updated = [...bullets, ...linesToAdd];
                          const newDesc = updated.map((b) => `• ${b}`).join('\n');
                          updatePortfolio((p) => ({
                            ...p,
                            projects: p.projects.map((pr, i) => (i === idx ? { ...pr, description: newDesc, longDescription: newDesc } : pr)),
                          }));
                          setNewBulletInputs((prev) => ({ ...prev, [proj.id]: '' }));
                        };

                        return (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                                <span>Description (Bullet Points)</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-900 dark:text-amber-300 font-bold">
                                  {bullets.length} {bullets.length === 1 ? 'bullet' : 'bullets'}
                                </span>
                              </label>
                              <div className="flex items-center gap-2">
                                <FieldAIButton
                                  fieldKey={`proj-${proj.id || idx}-desc`}
                                  fieldType="project_description"
                                  currentValue={proj.description}
                                  label="Polish with AI"
                                  context={{ ...portfolioContext, projectTitle: proj.title, projectSubtitle: proj.subtitle, skills: proj.technologies }}
                                  isLight={isLight}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowRawDescription((prev) => ({
                                      ...prev,
                                      [proj.id]: !prev[proj.id],
                                    }))
                                  }
                                  className="text-[9px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                                >
                                  {showRawDescription[proj.id] ? 'View Bullet List' : 'Edit as Raw Text'}
                                </button>
                              </div>
                            </div>

                            <FieldAIInlinePreview
                              fieldKey={`proj-${proj.id || idx}-desc`}
                              fieldType="project_description"
                              fieldTitle="Project Description"
                              currentValue={proj.description}
                              context={{ ...portfolioContext, projectTitle: proj.title, projectSubtitle: proj.subtitle, skills: proj.technologies }}
                              onApply={(val) =>
                                updatePortfolio((p) => ({
                                  ...p,
                                  projects: p.projects.map((pr, i) => (i === idx ? { ...pr, description: val, longDescription: val } : pr)),
                                }))
                              }
                              isLight={isLight}
                            />

                            {showRawDescription[proj.id] ? (
                              <div className="space-y-1">
                                <textarea
                                  rows={4}
                                  value={proj.description}
                                  placeholder="• Developed full-stack web application using React and Node.js&#10;• Integrated AI resume parsing with 99.8% extraction accuracy&#10;• Designed responsive UI with 3D Canvas visual effects"
                                  onChange={(e) =>
                                    updatePortfolio((p) => ({
                                      ...p,
                                      projects: p.projects.map((pr, i) => (i === idx ? { ...pr, description: e.target.value } : pr)),
                                    }))
                                  }
                                  className={`w-full p-2.5 rounded-lg border text-xs font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 leading-relaxed ${
                                    isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                                  }`}
                                />
                                <div className="text-[9px] text-slate-400">Each line will render as a bullet point.</div>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {/* Bullet Points List with Delete Option */}
                                {bullets.length > 0 ? (
                                  <div className="space-y-1.5">
                                    {bullets.map((bullet, bIdx) => (
                                      <div
                                        key={bIdx}
                                        className={`flex items-start gap-2 p-2 rounded-lg border transition group/bullet ${
                                          isLight
                                            ? 'bg-white border-slate-200/90 hover:border-amber-400 shadow-2xs'
                                            : 'bg-slate-900/80 border-slate-800 hover:border-amber-400'
                                        }`}
                                      >
                                        <div className="pt-1.5 shrink-0">
                                          <span className="w-2 h-2 rounded-full bg-amber-500 block shadow-2xs" />
                                        </div>
                                        <textarea
                                          rows={Math.max(1, Math.ceil(bullet.length / 50))}
                                          value={bullet}
                                          onChange={(e) => handleEditBullet(bIdx, e.target.value)}
                                          className={`flex-1 bg-transparent text-xs outline-none resize-none leading-relaxed font-normal ${
                                            isLight ? 'text-slate-800' : 'text-slate-200'
                                          }`}
                                          placeholder="Enter bullet point description..."
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteBullet(bIdx)}
                                          className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/15 transition cursor-pointer shrink-0"
                                          title="Delete this bullet point"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div
                                    className={`p-3 rounded-lg border border-dashed text-center text-xs italic ${
                                      isLight ? 'bg-slate-50 border-slate-200 text-slate-400' : 'bg-slate-900/40 border-slate-800 text-slate-500'
                                    }`}
                                  >
                                    No bullet points added yet. Use the input below to add your first bullet.
                                  </div>
                                )}

                                {/* Add New Bullet Input Bar */}
                                <div className="flex items-center gap-2 pt-0.5">
                                  <input
                                    type="text"
                                    placeholder="Add a new bullet point (e.g. Optimized response latency by 35%)..."
                                    value={newBulletInputs[proj.id] || ''}
                                    onChange={(e) => setNewBulletInputs((prev) => ({ ...prev, [proj.id]: e.target.value }))}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddBullet();
                                      }
                                    }}
                                    className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                      isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                                    }`}
                                  />
                                  <button
                                    type="button"
                                    onClick={handleAddBullet}
                                    className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-stone-950 text-xs font-bold flex items-center gap-1 transition shadow-xs cursor-pointer shrink-0"
                                    title="Add bullet point"
                                  >
                                    <Plus className="w-3.5 h-3.5 text-amber-500 dark:text-stone-950" />
                                    <span>Add Bullet</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Live Demo URL & GitHub URL */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-semibold flex items-center gap-1">
                              <Globe className="w-3 h-3 text-amber-500" />
                              Live Link
                            </span>
                            {proj.liveUrl && (
                              <a
                                href={proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5 font-semibold"
                              >
                                <span>Open</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                          <input
                            type="text"
                            placeholder="https://app.domain.com"
                            value={proj.liveUrl || ''}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, liveUrl: e.target.value } : pr)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-semibold flex items-center gap-1">
                              <FolderGit2 className="w-3 h-3 text-amber-500" />
                              GitHub Repo
                            </span>
                            {proj.githubUrl && (
                              <a
                                href={proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5 font-semibold"
                              >
                                <span>Open</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                          <input
                            type="text"
                            placeholder="https://github.com/..."
                            value={proj.githubUrl || ''}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, githubUrl: e.target.value } : pr)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Key Metrics */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className={`text-[10px] font-semibold flex items-center gap-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>Key Metrics / Results (e.g. 60 FPS, 2M+ Users, 45% Latency Reduction)</span>
                          </label>
                          <FieldAIButton
                            fieldKey={`proj-${proj.id || idx}-metrics`}
                            fieldType="project_metrics"
                            currentValue={proj.metrics || ''}
                            context={{ ...portfolioContext, projectTitle: proj.title, metrics: proj.metrics }}
                            isLight={isLight}
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. 60 FPS, 2M+ Users, 45% Latency Reduction"
                          value={proj.metrics || ''}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              projects: p.projects.map((pr, i) => (i === idx ? { ...pr, metrics: e.target.value } : pr)),
                            }))
                          }
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        />
                        <FieldAIInlinePreview
                          fieldKey={`proj-${proj.id || idx}-metrics`}
                          fieldType="project_metrics"
                          fieldTitle="Project Metrics"
                          currentValue={proj.metrics || ''}
                          context={{ ...portfolioContext, projectTitle: proj.title, metrics: proj.metrics }}
                          onApply={(val) =>
                            updatePortfolio((p) => ({
                              ...p,
                              projects: p.projects.map((pr, i) => (i === idx ? { ...pr, metrics: val } : pr)),
                            }))
                          }
                          isLight={isLight}
                        />
                      </div>

                      {/* Technologies with Add & Delete Options */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            Technologies ({proj.technologies?.length || 0})
                          </label>
                          <ProjectTechSuggestions
                            projectTitle={proj.title}
                            projectSubtitle={proj.subtitle}
                            projectDescription={proj.description}
                            currentTech={proj.technologies || []}
                            onAddTech={(tech) => {
                              const merged = Array.from(new Set([...(proj.technologies || []), tech]));
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, technologies: merged } : pr)),
                              }));
                            }}
                            isLight={isLight}
                          />
                        </div>

                        {/* Interactive Technology Badges with Delete button */}
                        {proj.technologies && proj.technologies.length > 0 ? (
                          <div className={`flex flex-wrap gap-1.5 p-2 rounded-lg border border-dashed ${
                            isLight ? 'bg-amber-50/40 border-amber-300/60' : 'bg-amber-950/20 border-amber-500/30'
                          }`}>
                            {proj.technologies.map((tech, tIdx) => (
                              <span
                                key={tIdx}
                                className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-950 dark:text-amber-200 border border-amber-500/30 shadow-2xs group/badge"
                              >
                                <span>{tech}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newTechs = proj.technologies.filter((_, i) => i !== tIdx);
                                    updatePortfolio((p) => ({
                                      ...p,
                                      projects: p.projects.map((pr, i) => (i === idx ? { ...pr, technologies: newTechs } : pr)),
                                    }));
                                  }}
                                  className="w-4 h-4 rounded-full flex items-center justify-center text-amber-700 dark:text-amber-300 hover:bg-rose-500 hover:text-white transition cursor-pointer"
                                  title={`Delete ${tech}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400 italic px-2 py-1">No technologies added yet.</div>
                        )}

                        {/* Add Technology Input Bar with Add Button */}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Add technology (e.g. React, Docker, PyTorch)..."
                            value={newTechInputs[proj.id] || ''}
                            onChange={(e) => setNewTechInputs((prev) => ({ ...prev, [proj.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const val = (newTechInputs[proj.id] || '').trim();
                                if (!val) return;
                                const tokens = val.split(',').map((t) => t.trim()).filter(Boolean);
                                const merged = Array.from(new Set([...(proj.technologies || []), ...tokens]));
                                updatePortfolio((p) => ({
                                  ...p,
                                  projects: p.projects.map((pr, i) => (i === idx ? { ...pr, technologies: merged } : pr)),
                                }));
                                setNewTechInputs((prev) => ({ ...prev, [proj.id]: '' }));
                              }
                            }}
                            className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const val = (newTechInputs[proj.id] || '').trim();
                              if (!val) return;
                              const tokens = val.split(',').map((t) => t.trim()).filter(Boolean);
                              const merged = Array.from(new Set([...(proj.technologies || []), ...tokens]));
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, technologies: merged } : pr)),
                              }));
                              setNewTechInputs((prev) => ({ ...prev, [proj.id]: '' }));
                            }}
                            className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-stone-950 text-xs font-bold flex items-center gap-1 transition shadow-xs cursor-pointer shrink-0"
                            title="Add technology"
                          >
                            <Plus className="w-3.5 h-3.5 text-amber-500 dark:text-stone-950" />
                            <span>Add Tech</span>
                          </button>
                        </div>

                        {/* Or Bulk Comma-Separated Input */}
                        <div className="pt-1">
                          <label className={`text-[9px] font-medium block mb-1 opacity-75 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            Or edit in bulk (comma-separated):
                          </label>
                          <input
                            type="text"
                            value={proj.technologies?.join(', ') || ''}
                            onChange={(e) => {
                              const arr = e.target.value.split(',').map((t) => t.trim()).filter(Boolean);
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((pr, i) => (i === idx ? { ...pr, technologies: arr } : pr)),
                              }));
                            }}
                            className={`w-full px-2.5 py-1 rounded border text-[10px] font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-400'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        projects: [
                          ...p.projects,
                          {
                            id: `proj-${Date.now()}`,
                            title: '',
                            description: '',
                            technologies: [],
                            featured: true,
                          },
                        ],
                      }))
                    }
                    className={`w-full py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isLight
                        ? 'border-slate-300 hover:border-amber-500 text-slate-700 hover:text-amber-800 hover:bg-amber-50/50 bg-white'
                        : 'border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-500" />
                    <span>Add Project</span>
                  </button>
                </div>
              )}
            </div>

            {/* 5. EDUCATION & ACADEMICS ACCORDION */}
            <div
              id="editor-accordion-education"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'education' ? '' : 'education')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-amber-500" />
                  <span>Education & Academics ({portfolio.educations.length})</span>
                </div>
                {(expandedContentSection === 'education' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'education' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {portfolio.educations.map((edu, idx) => (
                    <div
                      key={edu.id || idx}
                      className={`p-3.5 rounded-xl border space-y-2.5 ${
                        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                          Academic Record #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              educations: p.educations.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-500 p-1 transition cursor-pointer"
                          title="Remove Education Entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>School / University</label>
                        <input
                          type="text"
                          value={edu.institution}
                          placeholder="e.g. Stanford University"
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              educations: p.educations.map((ed, i) => (i === idx ? { ...ed, institution: e.target.value } : ed)),
                            }))
                          }
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Degree</label>
                          <input
                            type="text"
                            value={edu.degree}
                            placeholder="e.g. Bachelor of Science"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                educations: p.educations.map((ed, i) => (i === idx ? { ...ed, degree: e.target.value } : ed)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Field of Study</label>
                          <input
                            type="text"
                            value={edu.field}
                            placeholder="e.g. Computer Science"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                educations: p.educations.map((ed, i) => (i === idx ? { ...ed, field: e.target.value } : ed)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Start Year</label>
                          <input
                            type="text"
                            value={edu.startDate}
                            placeholder="2020"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                educations: p.educations.map((ed, i) => (i === idx ? { ...ed, startDate: e.target.value } : ed)),
                              }))
                            }
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>End Year</label>
                          <input
                            type="text"
                            value={edu.endDate}
                            placeholder="2024"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                educations: p.educations.map((ed, i) => (i === idx ? { ...ed, endDate: e.target.value } : ed)),
                              }))
                            }
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Grade / CGPA</label>
                          <input
                            type="text"
                            value={edu.grade || ''}
                            placeholder="3.9/4.0"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                educations: p.educations.map((ed, i) => (i === idx ? { ...ed, grade: e.target.value } : ed)),
                              }))
                            }
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        educations: [
                          ...p.educations,
                          {
                            id: `edu-${Date.now()}`,
                            institution: '',
                            degree: '',
                            field: '',
                            startDate: '',
                            endDate: '',
                            grade: '',
                          },
                        ],
                      }))
                    }
                    className={`w-full py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isLight
                        ? 'border-slate-300 hover:border-amber-500 text-slate-700 hover:text-amber-800 hover:bg-amber-50/50 bg-white'
                        : 'border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-500" />
                    <span>Add Education Entry</span>
                  </button>
                </div>
              )}
            </div>

            {/* 6. CERTIFICATIONS & LICENSURES ACCORDION */}
            <div
              id="editor-accordion-certifications"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'certifications' ? '' : 'certifications')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Certifications & Licensures ({portfolio.certifications.length})</span>
                </div>
                {(expandedContentSection === 'certifications' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'certifications' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {portfolio.certifications.map((cert, idx) => (
                    <div
                      key={cert.id || idx}
                      className={`p-3.5 rounded-xl border space-y-2.5 ${
                        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                          Certification #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              certifications: p.certifications.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-500 p-1 transition cursor-pointer"
                          title="Remove Certification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Certification Name</label>
                        <input
                          type="text"
                          value={cert.name}
                          placeholder="e.g. AWS Certified Solutions Architect - Professional"
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              certifications: p.certifications.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c)),
                            }))
                          }
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Issuing Organization</label>
                          <input
                            type="text"
                            value={cert.issuer}
                            placeholder="e.g. Amazon Web Services"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                certifications: p.certifications.map((c, i) => (i === idx ? { ...c, issuer: e.target.value } : c)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Issue Date</label>
                          <input
                            type="text"
                            value={cert.issueDate}
                            placeholder="e.g. Dec 2024"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                certifications: p.certifications.map((c, i) => (i === idx ? { ...c, issueDate: e.target.value } : c)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Credential Verification URL</label>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl.startsWith('http') ? cert.credentialUrl : `https://${cert.credentialUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5 font-semibold"
                            >
                              <span>Verify</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                        <input
                          type="text"
                          placeholder="https://www.credly.com/badges/..."
                          value={cert.credentialUrl || ''}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              certifications: p.certifications.map((c, i) => (i === idx ? { ...c, credentialUrl: e.target.value } : c)),
                            }))
                          }
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Certification Description / Skills</label>
                          <FieldAIButton
                            fieldKey={`cert-${cert.id || idx}-desc`}
                            fieldType="certification_description"
                            currentValue={cert.description || ''}
                            context={{ ...portfolioContext, certName: cert.name, certIssuer: cert.issuer }}
                            isLight={isLight}
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Core competencies and validated domains (e.g. Distributed architectures, IAM, high availability)"
                          value={cert.description || ''}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              certifications: p.certifications.map((c, i) => (i === idx ? { ...c, description: e.target.value } : c)),
                            }))
                          }
                          className={`w-full p-2 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        />
                        <FieldAIInlinePreview
                          fieldKey={`cert-${cert.id || idx}-desc`}
                          fieldType="certification_description"
                          fieldTitle="Certification Description"
                          currentValue={cert.description || ''}
                          context={{ ...portfolioContext, certName: cert.name, certIssuer: cert.issuer }}
                          onApply={(val) =>
                            updatePortfolio((p) => ({
                              ...p,
                              certifications: p.certifications.map((c, i) => (i === idx ? { ...c, description: val } : c)),
                            }))
                          }
                          isLight={isLight}
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        certifications: [
                          ...p.certifications,
                          {
                            id: `cert-${Date.now()}`,
                            name: '',
                            issuer: '',
                            issueDate: '',
                            credentialUrl: '',
                          },
                        ],
                      }))
                    }
                    className={`w-full py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isLight
                        ? 'border-slate-300 hover:border-amber-500 text-slate-700 hover:text-amber-800 hover:bg-amber-50/50 bg-white'
                        : 'border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-500" />
                    <span>Add Certification</span>
                  </button>
                </div>
              )}
            </div>

            {/* 7. ACHIEVEMENTS & HONORS ACCORDION */}
            <div
              id="editor-accordion-achievements"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'achievements' ? '' : 'achievements')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Achievements & Honors ({portfolio.achievements.length})</span>
                </div>
                {(expandedContentSection === 'achievements' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'achievements' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {portfolio.achievements.map((ach, idx) => (
                    <div
                      key={ach.id || idx}
                      className={`p-3.5 rounded-xl border space-y-2.5 ${
                        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                          Achievement #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              achievements: p.achievements.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-500 p-1 transition cursor-pointer"
                          title="Remove Achievement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Award / Honor Title</label>
                        <input
                          type="text"
                          value={ach.title}
                          placeholder="e.g. 1st Place - Smart India Hackathon"
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              achievements: p.achievements.map((ac, i) => (i === idx ? { ...ac, title: e.target.value } : ac)),
                            }))
                          }
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Metric / Badge</label>
                          <input
                            type="text"
                            value={ach.metric || ''}
                            placeholder="e.g. Rank 1 / 450 Teams"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                achievements: p.achievements.map((ac, i) => (i === idx ? { ...ac, metric: e.target.value } : ac)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Date / Year</label>
                          <input
                            type="text"
                            value={ach.date || ''}
                            placeholder="e.g. 2024"
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                achievements: p.achievements.map((ac, i) => (i === idx ? { ...ac, date: e.target.value } : ac)),
                              }))
                            }
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Description</label>
                          <FieldAIButton
                            fieldKey={`ach-${ach.id || idx}-desc`}
                            fieldType="achievement_description"
                            currentValue={ach.description}
                            context={{ ...portfolioContext, awardTitle: ach.title, metrics: ach.metric }}
                            isLight={isLight}
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={ach.description}
                          placeholder="Brief context and impact of this recognition"
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              achievements: p.achievements.map((ac, i) => (i === idx ? { ...ac, description: e.target.value } : ac)),
                            }))
                          }
                          className={`w-full p-2 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        />
                        <FieldAIInlinePreview
                          fieldKey={`ach-${ach.id || idx}-desc`}
                          fieldType="achievement_description"
                          fieldTitle="Achievement Description"
                          currentValue={ach.description}
                          context={{ ...portfolioContext, awardTitle: ach.title, metrics: ach.metric }}
                          onApply={(val) =>
                            updatePortfolio((p) => ({
                              ...p,
                              achievements: p.achievements.map((ac, i) => (i === idx ? { ...ac, description: val } : ac)),
                            }))
                          }
                          isLight={isLight}
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        achievements: [
                          ...p.achievements,
                          {
                            id: `ach-${Date.now()}`,
                            title: '',
                            metric: '',
                            date: '',
                            description: '',
                          },
                        ],
                      }))
                    }
                    className={`w-full py-2.5 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isLight
                        ? 'border-slate-300 hover:border-amber-500 text-slate-700 hover:text-amber-800 hover:bg-amber-50/50 bg-white'
                        : 'border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-500" />
                    <span>Add Achievement</span>
                  </button>
                </div>
              )}
            </div>

            {/* 8. CODING PROFILES & ACTIVITY ACCORDION */}
            <div
              id="editor-accordion-codingStats"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'codingStats' ? '' : 'codingStats')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-amber-500" />
                  <span>Coding Profiles & Activity</span>
                </div>
                {(expandedContentSection === 'codingStats' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'codingStats' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {/* Empty State when no profiles are present */}
                  {(!portfolio.codingStats?.github && !portfolio.codingStats?.leetcode && !portfolio.codingStats?.codeforces && (!portfolio.codingStats?.customProfiles || portfolio.codingStats.customProfiles.length === 0)) && (
                    <div className={`p-6 rounded-2xl border border-dashed text-center space-y-2.5 ${isLight ? 'bg-white border-slate-300' : 'bg-slate-900/60 border-slate-800'}`}>
                      <div className="w-10 h-10 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                        <Code2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>No Coding Profiles Active</h5>
                        <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                          Add your GitHub, LeetCode, Codeforces, or custom competitive coding profiles to showcase on your portfolio.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 1. GitHub Card */}
                  {portfolio.codingStats?.github && (
                    <div className={`p-3.5 rounded-xl border space-y-3 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Github className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                          <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                            GitHub Metrics
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Active Sync</span>
                          <button
                            type="button"
                            onClick={() => {
                              updatePortfolio((p) => {
                                const next = { ...p.codingStats };
                                delete next.github;
                                return { ...p, codingStats: next };
                              });
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                            title="Delete GitHub Profile"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>GitHub Username</label>
                        <input
                          type="text"
                          placeholder="e.g. developer"
                          value={portfolio.codingStats.github.username || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            updatePortfolio((p) => ({
                              ...p,
                              codingStats: {
                                ...p.codingStats,
                                github: {
                                  ...(p.codingStats?.github || { totalRepos: 18, totalStars: 42, contributions: 520, topLanguages: [] }),
                                  username: val,
                                },
                              },
                            }));
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Repositories</label>
                          <input
                            type="number"
                            value={portfolio.codingStats.github.totalRepos ?? 18}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => ({
                                ...p,
                                codingStats: {
                                  ...p.codingStats,
                                  github: {
                                    ...(p.codingStats?.github || { username: 'developer', totalStars: 42, contributions: 520, topLanguages: [] }),
                                    totalRepos: val,
                                  },
                                },
                              }));
                            }}
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Stars Earned</label>
                          <input
                            type="number"
                            value={portfolio.codingStats.github.totalStars ?? 42}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => ({
                                ...p,
                                codingStats: {
                                  ...p.codingStats,
                                  github: {
                                    ...(p.codingStats?.github || { username: 'developer', totalRepos: 18, contributions: 520, topLanguages: [] }),
                                    totalStars: val,
                                  },
                                },
                              }));
                            }}
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Contributions</label>
                          <input
                            type="number"
                            value={portfolio.codingStats.github.contributions ?? 520}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => ({
                                ...p,
                                codingStats: {
                                  ...p.codingStats,
                                  github: {
                                    ...(p.codingStats?.github || { username: 'developer', totalRepos: 18, totalStars: 42, topLanguages: [] }),
                                    contributions: val,
                                  },
                                },
                              }));
                            }}
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. LeetCode Card */}
                  {portfolio.codingStats?.leetcode && (
                    <div className={`p-3.5 rounded-xl border space-y-3 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Code2 className="w-4 h-4 text-amber-500" />
                          <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                            LeetCode Stats
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-amber-500 font-semibold">Competitive Coder</span>
                          <button
                            type="button"
                            onClick={() => {
                              updatePortfolio((p) => {
                                const next = { ...p.codingStats };
                                delete next.leetcode;
                                return { ...p, codingStats: next };
                              });
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                            title="Delete LeetCode Profile"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Username</label>
                          <input
                            type="text"
                            placeholder="e.g. coder123"
                            value={portfolio.codingStats.leetcode.username || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updatePortfolio((p) => ({
                                ...p,
                                codingStats: {
                                  ...p.codingStats,
                                  leetcode: {
                                    ...(p.codingStats?.leetcode || { ranking: 42500, solvedTotal: 280, easySolved: 120, mediumSolved: 135, hardSolved: 25 }),
                                    username: val,
                                  },
                                },
                              }));
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Global Ranking</label>
                          <input
                            type="number"
                            placeholder="e.g. 42500"
                            value={portfolio.codingStats.leetcode.ranking ?? 42500}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => ({
                                ...p,
                                codingStats: {
                                  ...p.codingStats,
                                  leetcode: {
                                    ...(p.codingStats?.leetcode || { username: 'coder', solvedTotal: 280, easySolved: 120, mediumSolved: 135, hardSolved: 25 }),
                                    ranking: val,
                                  },
                                },
                              }));
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Easy Solved</label>
                          <input
                            type="number"
                            value={portfolio.codingStats.leetcode.easySolved ?? 120}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => {
                                const curr = p.codingStats?.leetcode || { username: 'coder', ranking: 42500, easySolved: 120, mediumSolved: 135, hardSolved: 25, solvedTotal: 280 };
                                const nextEasy = val;
                                return {
                                  ...p,
                                  codingStats: {
                                    ...p.codingStats,
                                    leetcode: {
                                      ...curr,
                                      easySolved: nextEasy,
                                      solvedTotal: nextEasy + (curr.mediumSolved || 0) + (curr.hardSolved || 0),
                                    },
                                  },
                                };
                              });
                            }}
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-amber-500">Medium Solved</label>
                          <input
                            type="number"
                            value={portfolio.codingStats.leetcode.mediumSolved ?? 135}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => {
                                const curr = p.codingStats?.leetcode || { username: 'coder', ranking: 42500, easySolved: 120, mediumSolved: 135, hardSolved: 25, solvedTotal: 280 };
                                const nextMed = val;
                                return {
                                  ...p,
                                  codingStats: {
                                    ...p.codingStats,
                                    leetcode: {
                                      ...curr,
                                      mediumSolved: nextMed,
                                      solvedTotal: (curr.easySolved || 0) + nextMed + (curr.hardSolved || 0),
                                    },
                                  },
                                };
                              });
                            }}
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-rose-500">Hard Solved</label>
                          <input
                            type="number"
                            value={portfolio.codingStats.leetcode.hardSolved ?? 25}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => {
                                const curr = p.codingStats?.leetcode || { username: 'coder', ranking: 42500, easySolved: 120, mediumSolved: 135, hardSolved: 25, solvedTotal: 280 };
                                const nextHard = val;
                                return {
                                  ...p,
                                  codingStats: {
                                    ...p.codingStats,
                                    leetcode: {
                                      ...curr,
                                      hardSolved: nextHard,
                                      solvedTotal: (curr.easySolved || 0) + (curr.mediumSolved || 0) + nextHard,
                                    },
                                  },
                                };
                              });
                            }}
                            className={`w-full px-2 py-1 rounded-lg border text-xs text-center outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. Codeforces Card */}
                  {portfolio.codingStats?.codeforces && (
                    <div className={`p-3.5 rounded-xl border space-y-3 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Code2 className="w-4 h-4 text-cyan-500" />
                          <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                            Codeforces Stats
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-cyan-500 font-semibold">{portfolio.codingStats.codeforces.rank || 'Specialist'}</span>
                          <button
                            type="button"
                            onClick={() => {
                              updatePortfolio((p) => {
                                const next = { ...p.codingStats };
                                delete next.codeforces;
                                return { ...p, codingStats: next };
                              });
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                            title="Delete Codeforces Profile"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Username</label>
                          <input
                            type="text"
                            placeholder="e.g. tourist"
                            value={portfolio.codingStats.codeforces.username || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updatePortfolio((p) => ({
                                ...p,
                                codingStats: {
                                  ...p.codingStats,
                                  codeforces: {
                                    ...(p.codingStats?.codeforces || { rating: 1450, rank: 'Specialist' }),
                                    username: val,
                                  },
                                },
                              }));
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Rating</label>
                          <input
                            type="number"
                            value={portfolio.codingStats.codeforces.rating ?? 1450}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              updatePortfolio((p) => ({
                                ...p,
                                codingStats: {
                                  ...p.codingStats,
                                  codeforces: {
                                    ...(p.codingStats?.codeforces || { username: 'coder', rank: 'Specialist' }),
                                    rating: val,
                                  },
                                },
                              }));
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Rank Title / Division</label>
                        <input
                          type="text"
                          placeholder="e.g. Candidate Master / Specialist"
                          value={portfolio.codingStats.codeforces.rank || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            updatePortfolio((p) => ({
                              ...p,
                              codingStats: {
                                ...p.codingStats,
                                codeforces: {
                                  ...(p.codingStats?.codeforces || { username: 'coder', rating: 1450 }),
                                  rank: val,
                                },
                              },
                            }));
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {/* 4. Custom Profiles */}
                  {portfolio.codingStats?.customProfiles?.map((cp, cIdx) => (
                    <div key={cp.id || cIdx} className={`p-3.5 rounded-xl border space-y-3 ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Code2 className="w-4 h-4 text-amber-500" />
                          <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                            {cp.platformName || `Profile #${cIdx + 1}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            updatePortfolio((p) => ({
                              ...p,
                              codingStats: {
                                ...p.codingStats,
                                customProfiles: p.codingStats?.customProfiles?.filter((_, i) => i !== cIdx) || [],
                              },
                            }));
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                          title="Delete Custom Profile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Platform Name</label>
                          <input
                            type="text"
                            placeholder="e.g. HackerRank / Kaggle"
                            value={cp.platformName}
                            onChange={(e) => {
                              const val = e.target.value;
                              updatePortfolio((p) => {
                                const updated = [...(p.codingStats?.customProfiles || [])];
                                updated[cIdx] = { ...updated[cIdx], platformName: val };
                                return { ...p, codingStats: { ...p.codingStats, customProfiles: updated } };
                              });
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Username</label>
                          <input
                            type="text"
                            placeholder="e.g. coder_pro"
                            value={cp.username}
                            onChange={(e) => {
                              const val = e.target.value;
                              updatePortfolio((p) => {
                                const updated = [...(p.codingStats?.customProfiles || [])];
                                updated[cIdx] = { ...updated[cIdx], username: val };
                                return { ...p, codingStats: { ...p.codingStats, customProfiles: updated } };
                              });
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Metric 1 (Label & Value)</label>
                          <div className="grid grid-cols-2 gap-1">
                            <input
                              type="text"
                              placeholder="Score"
                              value={cp.metricLabel1 || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updatePortfolio((p) => {
                                  const updated = [...(p.codingStats?.customProfiles || [])];
                                  updated[cIdx] = { ...updated[cIdx], metricLabel1: val };
                                  return { ...p, codingStats: { ...p.codingStats, customProfiles: updated } };
                                });
                              }}
                              className={`w-full px-2 py-1 rounded border text-[11px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                              }`}
                            />
                            <input
                              type="text"
                              placeholder="5 Stars"
                              value={cp.metricValue1 || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updatePortfolio((p) => {
                                  const updated = [...(p.codingStats?.customProfiles || [])];
                                  updated[cIdx] = { ...updated[cIdx], metricValue1: val };
                                  return { ...p, codingStats: { ...p.codingStats, customProfiles: updated } };
                                });
                              }}
                              className={`w-full px-2 py-1 rounded border text-[11px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                              }`}
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Metric 2 (Label & Value)</label>
                          <div className="grid grid-cols-2 gap-1">
                            <input
                              type="text"
                              placeholder="Rank"
                              value={cp.metricLabel2 || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updatePortfolio((p) => {
                                  const updated = [...(p.codingStats?.customProfiles || [])];
                                  updated[cIdx] = { ...updated[cIdx], metricLabel2: val };
                                  return { ...p, codingStats: { ...p.codingStats, customProfiles: updated } };
                                });
                              }}
                              className={`w-full px-2 py-1 rounded border text-[11px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                              }`}
                            />
                            <input
                              type="text"
                              placeholder="Top 5%"
                              value={cp.metricValue2 || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updatePortfolio((p) => {
                                  const updated = [...(p.codingStats?.customProfiles || [])];
                                  updated[cIdx] = { ...updated[cIdx], metricValue2: val };
                                  return { ...p, codingStats: { ...p.codingStats, customProfiles: updated } };
                                });
                              }}
                              className={`w-full px-2 py-1 rounded border text-[11px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                                isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Add Platform Action Buttons */}
                  <div className="pt-2 space-y-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      Add Coding Profiles
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {!portfolio.codingStats?.github && (
                        <button
                          type="button"
                          onClick={() => {
                            const ghUser = portfolio.socials?.github ? portfolio.socials.github.replace(/.*github\.com\/?/, '').replace(/\/$/, '') || '' : '';
                            updatePortfolio((p) => ({
                              ...p,
                              codingStats: {
                                ...p.codingStats,
                                github: {
                                  username: ghUser,
                                  totalRepos: 0,
                                  totalStars: 0,
                                  contributions: 0,
                                  topLanguages: [],
                                },
                              },
                            }));
                          }}
                          className={`py-2 px-3 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                            isLight
                              ? 'border-slate-300 hover:border-amber-500 hover:bg-amber-50/50 text-slate-700 hover:text-amber-800 bg-white'
                              : 'border-slate-700 hover:border-amber-400 hover:bg-amber-950/20 text-slate-300 hover:text-amber-400'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5 text-amber-500" />
                          <span>+ Add GitHub Profile</span>
                        </button>
                      )}

                      {!portfolio.codingStats?.leetcode && (
                        <button
                          type="button"
                          onClick={() => {
                            const lcUser = portfolio.socials?.leetcode ? portfolio.socials.leetcode.replace(/.*leetcode\.com\/(u\/)?/, '').replace(/\/$/, '') || '' : '';
                            updatePortfolio((p) => ({
                              ...p,
                              codingStats: {
                                ...p.codingStats,
                                leetcode: {
                                  username: lcUser,
                                  ranking: 0,
                                  solvedTotal: 0,
                                  easySolved: 0,
                                  mediumSolved: 0,
                                  hardSolved: 0,
                                },
                              },
                            }));
                          }}
                          className={`py-2 px-3 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                            isLight
                              ? 'border-slate-300 hover:border-amber-500 text-slate-700 hover:text-amber-700 bg-white'
                              : 'border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-400'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5 text-amber-500" />
                          <span>+ Add LeetCode Profile</span>
                        </button>
                      )}

                      {!portfolio.codingStats?.codeforces && (
                        <button
                          type="button"
                          onClick={() => {
                            updatePortfolio((p) => ({
                              ...p,
                              codingStats: {
                                ...p.codingStats,
                                codeforces: {
                                  username: '',
                                  rating: 0,
                                  rank: 'Unrated',
                                },
                              },
                            }));
                          }}
                          className={`py-2 px-3 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                            isLight
                              ? 'border-slate-300 hover:border-cyan-500 text-slate-700 hover:text-cyan-700 bg-white'
                              : 'border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-400'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5 text-cyan-500" />
                          <span>+ Add Codeforces Profile</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          updatePortfolio((p) => ({
                            ...p,
                            codingStats: {
                              ...p.codingStats,
                              customProfiles: [
                                ...(p.codingStats?.customProfiles || []),
                                {
                                  id: `custom-${Date.now()}`,
                                  platformName: '',
                                  username: '',
                                  metricLabel1: '',
                                  metricValue1: '',
                                  metricLabel2: '',
                                  metricValue2: '',
                                },
                              ],
                            },
                          }));
                        }}
                        className={`py-2 px-3 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          isLight
                            ? 'border-slate-300 hover:border-amber-500 hover:bg-amber-50/50 text-slate-700 hover:text-amber-800 bg-white'
                            : 'border-slate-700 hover:border-amber-400 hover:bg-amber-950/20 text-slate-300 hover:text-amber-400'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5 text-amber-500" />
                        <span>+ Add Custom Platform</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 9. CONTACT & SOCIAL PROFILES ACCORDION */}
            <div
              id="editor-accordion-contact"
              className={`border rounded-2xl overflow-hidden ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <button
                onClick={() => setExpandedContentSection(expandedContentSection === 'contact' ? '' : 'contact')}
                className={`w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-xs transition cursor-pointer ${
                  isLight ? 'text-slate-800 hover:bg-slate-50' : 'text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-amber-500" />
                  <span>Contact & Social Profiles</span>
                </div>
                {(expandedContentSection === 'contact' || expandedContentSection === 'all') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {(expandedContentSection === 'contact' || expandedContentSection === 'all') && (
                <div className={`p-4 border-t space-y-4 ${isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  {/* Direct Contact Channels */}
                  <div className="space-y-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      Direct Contact Channels
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1 sm:col-span-2">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          <Mail className="w-3 h-3 text-amber-500" />
                          <span>Contact Email</span>
                        </label>
                        <input
                          type="email"
                          placeholder="you@domain.com"
                          value={portfolio.contactEmail || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, contactEmail: e.target.value }))}
                          className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          <Phone className="w-3 h-3 text-amber-500" />
                          <span>Contact Phone</span>
                        </label>
                        <input
                          type="text"
                          placeholder="+91 98765 43210"
                          value={portfolio.contactPhone || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, contactPhone: e.target.value }))}
                          className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          <MapPin className="w-3 h-3 text-amber-500" />
                          <span>Location / City</span>
                        </label>
                        <input
                          type="text"
                          placeholder="San Francisco, CA"
                          value={portfolio.location || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, location: e.target.value }))}
                          className={`w-full px-3 py-1.5 rounded-xl border text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Social Profiles & Networks */}
                  <div className="space-y-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        Social Profiles & Networks
                      </span>
                      <span className={`text-[9px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                        (Coding/developer platforms are in "Coding Profiles & Activity")
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* LinkedIn */}
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                          <Linkedin className="w-3 h-3 text-[#0a66c2]" />
                          <span>LinkedIn URL</span>
                        </label>
                        <input
                          type="text"
                          placeholder="https://linkedin.com/in/username"
                          value={portfolio.socials?.linkedin || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, socials: { ...p.socials, linkedin: e.target.value } }))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      {/* Twitter / X */}
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                          <Twitter className="w-3 h-3 text-sky-400" />
                          <span>Twitter / X URL</span>
                        </label>
                        <input
                          type="text"
                          placeholder="https://x.com/username"
                          value={portfolio.socials?.twitter || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, socials: { ...p.socials, twitter: e.target.value } }))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      {/* Instagram */}
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                          <Instagram className="w-3 h-3 text-pink-500" />
                          <span>Instagram URL</span>
                        </label>
                        <input
                          type="text"
                          placeholder="https://instagram.com/username"
                          value={portfolio.socials?.instagram || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, socials: { ...p.socials, instagram: e.target.value } }))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      {/* YouTube */}
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                          <Youtube className="w-3 h-3 text-red-500" />
                          <span>YouTube URL</span>
                        </label>
                        <input
                          type="text"
                          placeholder="https://youtube.com/@channel"
                          value={portfolio.socials?.youtube || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, socials: { ...p.socials, youtube: e.target.value } }))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      {/* Personal Website / Blog */}
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                          <Globe className="w-3 h-3 text-amber-500" />
                          <span>Personal Website / Blog</span>
                        </label>
                        <input
                          type="text"
                          placeholder="https://mysite.dev"
                          value={portfolio.socials?.portfolio || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, socials: { ...p.socials, portfolio: e.target.value } }))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      {/* Discord / Community */}
                      <div className="space-y-1">
                        <label className={`text-[10px] font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                          <MessageSquare className="w-3 h-3 text-amber-500" />
                          <span>Discord / Community URL</span>
                        </label>
                        <input
                          type="text"
                          placeholder="https://discord.gg/invite"
                          value={portfolio.socials?.discord || ''}
                          onChange={(e) => updatePortfolio((p) => ({ ...p, socials: { ...p.socials, discord: e.target.value } }))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-[10px] outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 ${
                            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <ProfilePicModal isOpen={showAvatarModal} onClose={() => setShowAvatarModal(false)} />
    </div>
  );
};
