import { create } from 'zustand';
import { PortfolioData, SectionConfig, ThemeName, ColorPalette, FontConfig, LayoutType } from '../types';
import { THEME_PRESETS } from '../themePresets';
import { localFileSystem, LocalFolderSyncState } from '../services/localFileSystem';
import { api } from '../services/api';

interface PortfolioState {
  portfolio: PortfolioData | null;
  history: PortfolioData[];
  future: PortfolioData[];
  isDirty: boolean;
  deviceMode: 'desktop' | 'laptop' | 'tablet' | 'mobile';
  previewView: 'split' | 'full' | 'code';
  localSync: LocalFolderSyncState;
  activeSectionId: string | null;
  activeEditorTab: 'themes' | 'colors' | 'fonts' | '3d' | 'sections' | 'content';
  appTheme: 'light' | 'dark';
  hasUploadedResume: boolean;

  // Actions
  setPortfolio: (portfolio: PortfolioData) => void;
  setHasUploadedResume: (val: boolean) => void;
  setActiveEditorTab: (tab: 'themes' | 'colors' | 'fonts' | '3d' | 'sections' | 'content') => void;
  updatePortfolio: (updater: (prev: PortfolioData) => PortfolioData) => void;
  updateTheme: (theme: ThemeName) => void;
  updateColors: (colors: Partial<ColorPalette>) => void;
  updateFonts: (fonts: Partial<FontConfig>) => void;
  updateLayout: (layout: LayoutType) => void;
  updateThreeDConfig: (config: Partial<PortfolioData['threeDConfig']>) => void;
  reorderSections: (sections: SectionConfig[]) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  setDeviceMode: (mode: 'desktop' | 'laptop' | 'tablet' | 'mobile') => void;
  setPreviewView: (view: 'split' | 'full' | 'code') => void;
  setActiveSectionId: (id: string | null) => void;
  setAppTheme: (theme: 'light' | 'dark') => void;
  toggleAppTheme: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  selectLocalFolderAndSync: () => Promise<void>;
  syncCurrentToLocal: () => Promise<void>;
  resetPortfolio: () => void;
}

const DEFAULT_SECTIONS: { id: string; name: string; title: string }[] = [
  { id: 'hero', name: 'Hero', title: 'Home' },
  { id: 'about', name: 'About', title: 'About' },
  { id: 'skills', name: 'Skills', title: 'Skills' },
  { id: 'experience', name: 'Experience', title: 'Experience' },
  { id: 'projects', name: 'Projects', title: 'Projects' },
  { id: 'education', name: 'Education', title: 'Education' },
  { id: 'certifications', name: 'Certifications', title: 'Certifications' },
  { id: 'achievements', name: 'Achievements', title: 'Achievements' },
  { id: 'codingStats', name: 'Coding Profiles', title: 'Coding Profiles' },
  { id: 'contact', name: 'Contact', title: 'Contact' },
];

export const normalizePortfolio = (p: PortfolioData): PortfolioData => {
  const experiences = p.experiences || [];
  const skills = p.skills || [];
  const projects = p.projects || [];
  const educations = p.educations || [];
  const certifications = p.certifications || [];
  const achievements = p.achievements || [];
  const services = p.services || [];
  const testimonials = p.testimonials || [];
  const socials = p.socials || {};

  const existingSections = Array.isArray(p.sections)
    ? p.sections.filter((s) => s.id !== 'services' && s.id !== 'testimonials')
    : [];
  const existingIds = new Set(existingSections.map((s) => s.id));

  let nextOrder = existingSections.reduce((max, s) => Math.max(max, s.order || 0), 0) + 1;

  for (const def of DEFAULT_SECTIONS) {
    if (!existingIds.has(def.id)) {
      let isVisible = true;
      if (def.id === 'skills') isVisible = skills.length > 0;
      if (def.id === 'experience') isVisible = experiences.length > 0;
      if (def.id === 'projects') isVisible = projects.length > 0;
      if (def.id === 'education') isVisible = educations.length > 0;
      if (def.id === 'certifications') isVisible = certifications.length > 0;
      if (def.id === 'achievements') isVisible = achievements.length > 0;
      if (def.id === 'codingStats') isVisible = !!(p.codingStats?.github || p.codingStats?.leetcode);

      existingSections.push({
        id: def.id,
        name: def.name,
        title: def.title,
        visible: isVisible,
        order: nextOrder++,
      });
    }
  }

  return {
    ...p,
    fullName: p.fullName ?? '',
    tagline: p.tagline || '',
    bio: p.bio || '',
    contactEmail: p.contactEmail || '',
    contactPhone: p.contactPhone || '',
    location: p.location || '',
    experiences,
    skills,
    projects,
    educations,
    certifications,
    achievements,
    services,
    testimonials,
    socials,
    codingStats: p.codingStats,
    threeDConfig: p.threeDConfig || {
      heroGeometry: 'cubes',
      particleCount: 150,
      interactiveParticles: true,
      bloomIntensity: 0.8,
      glassReflectivity: 0.85,
    },
    layout: p.layout || 'landing',
    sections: existingSections,
  };
};

const applyAppTheme = (theme: 'light' | 'dark') => {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
  }
};

const initialTheme: 'light' | 'dark' =
  (typeof localStorage !== 'undefined' && (localStorage.getItem('folioverse_app_theme') as 'light' | 'dark')) || 'light';
applyAppTheme(initialTheme);

export const EMPTY_INITIAL_PORTFOLIO: PortfolioData = {
  id: 'portfolio-empty',
  title: '',
  fullName: '',
  tagline: '',
  bio: '',
  avatarUrl: '',
  contactEmail: '',
  contactPhone: '',
  location: '',
  profession: '' as any,
  theme: 'skeomorphism',
  layout: 'landing',
  colors: THEME_PRESETS['skeomorphism'].colors,
  fonts: THEME_PRESETS['skeomorphism'].fonts,
  sections: DEFAULT_SECTIONS.map((s, idx) => ({
    id: s.id,
    name: s.name,
    title: s.title,
    visible: true,
    order: idx,
  })),
  socials: {
    github: '',
    linkedin: '',
    twitter: '',
    portfolio: '',
    leetcode: '',
    email: '',
  },
  skills: [],
  experiences: [],
  projects: [],
  educations: [],
  certifications: [],
  achievements: [],
  services: [],
  testimonials: [],
  seo: {
    metaTitle: '',
    metaDescription: '',
    keywords: [],
  },
  threeDConfig: {
    heroGeometry: 'cubes',
    particleCount: 160,
    interactiveParticles: true,
    bloomIntensity: 0.85,
    glassReflectivity: 0.9,
    wireframe: false,
    speed: 1,
  },
  published: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  version: 1,
};

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  portfolio: EMPTY_INITIAL_PORTFOLIO,
  history: [],
  future: [],
  isDirty: false,
  deviceMode: 'desktop',
  previewView: 'split',
  activeSectionId: null,
  activeEditorTab: 'themes',
  appTheme: initialTheme,
  hasUploadedResume:
    (typeof localStorage !== 'undefined' && localStorage.getItem('folioverse_resume_uploaded') === 'true') || false,
  localSync: {
    isSupported: localFileSystem.isSupported(),
    hasHandle: false,
    folderName: null,
    lastSyncedAt: null,
    syncedFilesCount: 0,
    syncing: false,
    error: null,
  },

  setHasUploadedResume: (val: boolean) => {
    if (typeof localStorage !== 'undefined') {
      if (val) {
        localStorage.setItem('folioverse_resume_uploaded', 'true');
      } else {
        localStorage.removeItem('folioverse_resume_uploaded');
      }
    }
    set({ hasUploadedResume: val });
  },

  setAppTheme: (theme) => {
    if (typeof localStorage !== 'undefined') localStorage.setItem('folioverse_app_theme', theme);
    applyAppTheme(theme);
    set({ appTheme: theme });
  },

  toggleAppTheme: () => {
    const next = get().appTheme === 'light' ? 'dark' : 'light';
    if (typeof localStorage !== 'undefined') localStorage.setItem('folioverse_app_theme', next);
    applyAppTheme(next);
    set({ appTheme: next });
  },

  setPortfolio: (rawPortfolio) => {
    const portfolio = normalizePortfolio(rawPortfolio);
    const hasContent =
      (portfolio.experiences && portfolio.experiences.length > 0) ||
      (portfolio.projects && portfolio.projects.length > 0) ||
      (portfolio.skills && portfolio.skills.length > 0) ||
      (portfolio.educations && portfolio.educations.length > 0) ||
      !!portfolio.resumePdfUrl;

    if (hasContent && typeof localStorage !== 'undefined') {
      localStorage.setItem('folioverse_resume_uploaded', 'true');
    }

    set((state) => ({
      portfolio,
      hasUploadedResume: state.hasUploadedResume || hasContent,
      history: [],
      future: [],
      isDirty: false,
      activeSectionId: null,
      activeEditorTab: 'themes',
    }));
    // If local folder is already connected, auto sync!
    if (get().localSync.hasHandle) {
      get().syncCurrentToLocal();
    }
  },

  resetPortfolio: () => {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('folioverse_resume_uploaded');
    }
    set({
      portfolio: EMPTY_INITIAL_PORTFOLIO,
      hasUploadedResume: false,
      history: [],
      future: [],
      isDirty: false,
      activeSectionId: null,
      activeEditorTab: 'themes',
    });
  },

  updatePortfolio: (updater) => {
    const current = get().portfolio;
    if (!current) return;

    const next = normalizePortfolio(updater(JSON.parse(JSON.stringify(current))));
    next.updatedAt = new Date().toISOString();

    set((state) => ({
      portfolio: next,
      history: [...state.history.slice(-30), current],
      future: [],
      isDirty: true,
    }));

    // Auto-sync to local folder if connected
    if (get().localSync.hasHandle) {
      get().syncCurrentToLocal();
    }
  },

  updateThreeDConfig: (config) => {
    get().updatePortfolio((prev) => ({
      ...prev,
      threeDConfig: {
        ...prev.threeDConfig,
        ...config,
      },
    }));
  },

  updateTheme: (themeName) => {
    const preset = THEME_PRESETS[themeName];
    if (!preset) return;

    get().updatePortfolio((prev) => ({
      ...prev,
      theme: themeName,
      colors: preset.colors,
      fonts: preset.fonts,
      threeDConfig: {
        ...prev.threeDConfig,
        heroGeometry: preset.heroGeometry,
      },
    }));
  },

  updateColors: (newColors) => {
    get().updatePortfolio((prev) => ({
      ...prev,
      colors: { ...prev.colors, ...newColors },
    }));
  },

  updateFonts: (newFonts) => {
    get().updatePortfolio((prev) => ({
      ...prev,
      fonts: { ...prev.fonts, ...newFonts },
    }));
  },

  updateLayout: (layout) => {
    get().updatePortfolio((prev) => ({
      ...prev,
      layout,
    }));
  },

  reorderSections: (newSections) => {
    get().updatePortfolio((prev) => ({
      ...prev,
      sections: newSections,
    }));
  },

  toggleSectionVisibility: (sectionId) => {
    get().updatePortfolio((prev) => {
      const willBeVisible = !prev.sections.find((s) => s.id === sectionId)?.visible;
      const updates: Partial<PortfolioData> = {
        sections: prev.sections.map((s) =>
          s.id === sectionId ? { ...s, visible: !s.visible } : s
        ),
      };

      // If user toggles Achievements ON and there are no achievements, initialize a starter achievement so it immediately displays
      if (sectionId === 'achievements' && willBeVisible && (!prev.achievements || prev.achievements.length === 0)) {
        updates.achievements = [
          {
            id: `ach-${Date.now()}`,
            title: 'National Innovation Challenge Award',
            description: 'Recognized for building high-impact software systems, scalable cloud services, and algorithmic excellence.',
            date: '2025',
            metric: 'Top 1% Winner',
          },
        ];
      }

      // If user toggles Coding Profiles ON and codingStats is empty/missing, initialize with live defaults
      if (sectionId === 'codingStats' && willBeVisible && (!prev.codingStats || (!prev.codingStats.github && !prev.codingStats.leetcode))) {
        const ghUser = prev.socials?.github ? prev.socials.github.replace(/.*github\.com\/?/, '').replace(/\/$/, '') || 'developer' : 'developer';
        const lcUser = prev.socials?.leetcode ? prev.socials.leetcode.replace(/.*leetcode\.com\/(u\/)?/, '').replace(/\/$/, '') || 'coder' : 'coder';
        updates.codingStats = {
          github: {
            username: ghUser,
            totalRepos: 18,
            totalStars: 42,
            contributions: 520,
            topLanguages: [
              { name: 'TypeScript', percentage: 55 },
              { name: 'Python', percentage: 25 },
              { name: 'React', percentage: 20 },
            ],
          },
          leetcode: {
            username: lcUser,
            ranking: 42500,
            solvedTotal: 280,
            easySolved: 120,
            mediumSolved: 135,
            hardSolved: 25,
          },
        };
      }

      // If user toggles Certifications ON and there are none, initialize a starter certification
      if (sectionId === 'certifications' && willBeVisible && (!prev.certifications || prev.certifications.length === 0)) {
        updates.certifications = [
          {
            id: `cert-${Date.now()}`,
            name: 'AWS Certified Solutions Architect',
            issuer: 'Amazon Web Services',
            issueDate: '2025',
            credentialUrl: 'https://aws.amazon.com/verification',
          },
        ];
      }

      return {
        ...prev,
        ...updates,
      };
    });
  },

  setDeviceMode: (deviceMode) => set({ deviceMode }),
  setPreviewView: (previewView) => set({ previewView }),
  setActiveSectionId: (activeSectionId) => set({ activeSectionId }),
  setActiveEditorTab: (activeEditorTab) => set({ activeEditorTab }),

  undo: () => {
    const { history, portfolio, future } = get();
    if (history.length === 0 || !portfolio) return;

    const previous = history[history.length - 1];
    const newHistory = history.slice(0, -1);

    set({
      portfolio: previous,
      history: newHistory,
      future: [portfolio, ...future],
      isDirty: true,
    });

    if (get().localSync.hasHandle) {
      get().syncCurrentToLocal();
    }
  },

  redo: () => {
    const { future, portfolio, history } = get();
    if (future.length === 0 || !portfolio) return;

    const next = future[0];
    const newFuture = future.slice(1);

    set({
      portfolio: next,
      history: [...history, portfolio],
      future: newFuture,
      isDirty: true,
    });

    if (get().localSync.hasHandle) {
      get().syncCurrentToLocal();
    }
  },

  canUndo: () => get().history.length > 0,
  canRedo: () => get().future.length > 0,

  selectLocalFolderAndSync: async () => {
    try {
      set((state) => ({
        localSync: { ...state.localSync, syncing: true, error: null },
      }));

      const { folderName } = await localFileSystem.pickDirectory();

      set((state) => ({
        localSync: {
          ...state.localSync,
          hasHandle: true,
          folderName,
          syncing: false,
        },
      }));

      // Immediately sync current files
      await get().syncCurrentToLocal();
    } catch (err: any) {
      set((state) => ({
        localSync: {
          ...state.localSync,
          syncing: false,
          error: err.message,
        },
      }));
      throw err;
    }
  },

  syncCurrentToLocal: async () => {
    const portfolio = get().portfolio;
    if (!portfolio || !get().localSync.hasHandle) return;

    try {
      set((state) => ({
        localSync: { ...state.localSync, syncing: true, error: null },
      }));

      // Generate all standalone files
      const files = await api.getExportFiles(portfolio);
      const { totalFiles } = await localFileSystem.writeAllFiles(files);

      set((state) => ({
        localSync: {
          ...state.localSync,
          syncing: false,
          syncedFilesCount: totalFiles,
          lastSyncedAt: new Date().toLocaleTimeString(),
          error: null,
        },
      }));
    } catch (err: any) {
      console.error('[Sync Error]', err);
      set((state) => ({
        localSync: {
          ...state.localSync,
          syncing: false,
          error: err.message || 'Failed to sync to local machine',
        },
      }));
    }
  },
}));
