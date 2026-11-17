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
  activeEditorTab: 'sections' | 'content' | 'themes' | '3d' | 'colors' | 'fonts';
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

const BULLET_REGEX = /^(?:[\s\-\u2010-\u2015\u2212\u2022\u00b7\u2219\*\u25aa\u25ab\u25a0\u25a1\u25b6\u25b8\u25ba\u25c6\u25c7\u25cf\u25cb\u2726\u2605\u2714\u2713\u27a2\u27a4\u2192+>~]|o\s+|\d{1,2}[\.\)]\s+(?!\d)|[a-zA-Z][\.\)]\s+)+\s*/u;

const ACTION_VERBS_REGEX = /^(?:built|developed|implemented|engineered|created|designed|architected|spearheaded|trained|deployed|configured|integrated|optimized|automated|utilized|enhanced|constructed|generated|maintained|refactored|reduced|increased|accelerated|delivered|led|managed|collaborated|investigated|formulated|synthesized|orchestrated|programmed|executed|authored|established|produced|revamped|benchmarked|crafted|facilitated|empowered|pioneered|leveraged|overhauled|published|achieved|ensured|streamlined|modernized|boosted|cut|administered|coordinated|resolved|standardized|devised|supervised|tuned|scaled|fine-tuned|monitored|tested|debugged|launched|migrated|spearhead|lead|build|develop|implement|engineer|design|create|architect|scale|deploy|integrate|optimize|automate|maintain|manage|collaborate|accelerate|work|worked|responsible|provided|helped|assisted|handled|operated|analyzed|evaluated|researched)\b/i;

export function consolidateProjects(projects: any[]): any[] {
  if (!Array.isArray(projects) || projects.length <= 1) return projects || [];

  const consolidated: any[] = [];

  for (const proj of projects) {
    const rawTitle = (proj.title || '').trim();
    const cleanTitle = rawTitle.replace(BULLET_REGEX, '').trim();

    const isBulletTitle =
      BULLET_REGEX.test(rawTitle) ||
      ACTION_VERBS_REGEX.test(cleanTitle) ||
      /^[a-z]/.test(cleanTitle) ||
      cleanTitle.endsWith('.') ||
      /^(?:\d+[%kKmMbB]|\d+,\d+|\d+\.\d+)/.test(cleanTitle) ||
      /^(?:into|across|through|with|by|for|from|to|at|in|on|about|under|over|via|using|utilizing|and|or|but|yet|so|as|while|when|where|such|including|allowing|achieving|providing|resulting|aiming|targeting|along|between|against|during|without|within|because|since|although|though|even|if|unless|until|while)\b/i.test(cleanTitle) ||
      /^(?:tech(?:nologies)?(?:\s*stack)?|built\s*with|tools|skills\s*used)[:\s]/i.test(cleanTitle) ||
      /^(?:bullet|description|feature|detail|point)\s*\d*[:\s]/i.test(cleanTitle) ||
      /\b(?:achieving|allowing|targeting|resulting|coupling|separated|supporting|embedding)\b/i.test(cleanTitle) ||
      cleanTitle.split(/\s+/).length >= 6 ||
      cleanTitle.length > 55;

    if (isBulletTitle && consolidated.length > 0) {
      const parent = consolidated[consolidated.length - 1];
      const bulletContent = proj.description &&
        proj.description !== 'Engineered responsive, modern software application.' &&
        proj.description !== 'Modern high-performance web architecture application.'
        ? `${cleanTitle} ${proj.description}`.trim()
        : cleanTitle;

      if (parent.description) {
        if (!parent.description.includes(cleanTitle)) {
          parent.description += `\n• ${bulletContent}`;
        }
      } else {
        parent.description = bulletContent;
      }

      parent.longDescription = parent.description;

      if (proj.technologies && proj.technologies.length > 0) {
        parent.technologies = Array.from(new Set([...(parent.technologies || []), ...proj.technologies]));
      }
      if (proj.metrics && !parent.metrics) {
        parent.metrics = proj.metrics;
      }
      if (proj.githubUrl && !parent.githubUrl) {
        parent.githubUrl = proj.githubUrl;
      }
      if (proj.liveUrl && !parent.liveUrl) {
        parent.liveUrl = proj.liveUrl;
      }
    } else {
      consolidated.push({
        ...proj,
        id: `proj-${consolidated.length + 1}`,
        title: cleanTitle || proj.title,
      });
    }
  }

  return consolidated;
}

export function consolidateExperiences(experiences: any[]): any[] {
  if (!Array.isArray(experiences) || experiences.length <= 1) return experiences || [];

  const consolidated: any[] = [];

  for (const exp of experiences) {
    const rawRole = (exp.role || '').trim();
    const cleanRole = rawRole.replace(BULLET_REGEX, '').trim();

    const isBulletRole =
      BULLET_REGEX.test(rawRole) ||
      ACTION_VERBS_REGEX.test(cleanRole) ||
      /^[a-z]/.test(cleanRole) ||
      cleanRole.endsWith('.') ||
      /^(?:\d+[%kKmMbB]|\d+,\d+|\d+\.\d+)/.test(cleanRole) ||
      /^(?:into|across|through|with|by|for|from|to|at|in|on|about|under|over|via|using|utilizing|and|or|but|yet|so|as|while|when|where|such|including|allowing|achieving|providing|resulting|aiming|targeting|along|between|against|during|without|within|because|since|although|though|even|if|unless|until|while)\b/i.test(cleanRole) ||
      ((!exp.company || exp.company === 'Organization') && (cleanRole.length > 50 || cleanRole.endsWith('.')));

    if (isBulletRole && consolidated.length > 0) {
      const parent = consolidated[consolidated.length - 1];
      const highlight = cleanRole;
      if (!parent.highlights) parent.highlights = [];
      if (!parent.highlights.includes(highlight)) {
        parent.highlights.push(highlight);
      }
      if (parent.description) {
        if (!parent.description.includes(highlight)) {
          parent.description += `\n• ${highlight}`;
        }
      } else {
        parent.description = highlight;
      }
      if (exp.technologies && exp.technologies.length > 0) {
        parent.technologies = Array.from(new Set([...(parent.technologies || []), ...exp.technologies]));
      }
    } else {
      consolidated.push({
        ...exp,
        id: `exp-${consolidated.length + 1}`,
        role: cleanRole || exp.role,
      });
    }
  }

  return consolidated;
}

export const normalizePortfolio = (p: PortfolioData): PortfolioData => {
  const experiences = consolidateExperiences(p.experiences || []);
  const skills = p.skills || [];
  const rawProjects = consolidateProjects(p.projects || []);
  const projects = rawProjects.map((proj) => {
    let title = proj.title || 'Project';
    let subtitle = proj.subtitle || '';
    let description = proj.description || '';

    const rawCombinedText = `${proj.title || ''} ${proj.subtitle || ''} ${proj.description || ''}`;
    const hasGithub =
      /(?:^|[^a-zA-Z0-9])(?:github|git|code|repo)(?:$|[^a-zA-Z0-9])/i.test(rawCombinedText) ||
      /github|repo|code/i.test(rawCombinedText) ||
      !!proj.githubUrl ||
      !!p.socials?.github ||
      !!p.codingStats?.github ||
      skills.some((s: any) => /git|github/i.test(s.name));

    const hasLive =
      /(?:^|[^a-zA-Z0-9])(?:live|demo|preview|app|website|vercel|netlify)(?:$|[^a-zA-Z0-9])/i.test(rawCombinedText) ||
      /live|demo|preview|vercel|netlify|render|heroku|app/i.test(rawCombinedText) ||
      (proj.technologies || []).some((t: string) => /vercel|netlify|render|heroku|aws|react|flask/i.test(t)) ||
      !!proj.liveUrl ||
      !!p.socials?.portfolio;

    // Clean any trailing markers from title or subtitle like "Live.", "GitHub|."
    title = title
      .replace(/(?:[\s|:–—\-,.]|\[|\()*(?:github|git|code|demo|live(?:\s*app)?|preview|link|url|website)(?:\s*link)?(?:\]|\)|\||[:\-,.]|\s)*$/gi, '')
      .replace(/(?:github|live|demo|code|git)[|. ]*$/gi, '')
      .trim();

    if (subtitle) {
      subtitle = subtitle
        .replace(/(?:[\s|:–—\-,.]|\[|\()*(?:github|git|code|demo|live(?:\s*app)?|preview|link|url|website)(?:\s*link)?(?:\]|\)|\||[:\-,.]|\s)*$/gi, '')
        .replace(/(?:github|live|demo|code|git)[|. ]*$/gi, '')
        .replace(/[|–—\-,.:]+$/g, '')
        .trim();
    } else if (description) {
      // If no subtitle is set, check if the first line is actually a subtitle
      const lines = description.split('\n').map((l: string) => l.trim()).filter(Boolean);
      if (lines.length > 1) {
        const firstLine = lines[0].replace(/^[•\-*]\s*/, '').trim();
        const cleanFirst = firstLine
          .replace(/(?:[\s|:–—\-,.]|\[|\()*(?:github|git|code|demo|live(?:\s*app)?|preview|link|url|website)(?:\s*link)?(?:\]|\)|\||[:\-,.]|\s)*$/gi, '')
          .replace(/(?:github|live|demo|code|git)[|. ]*$/gi, '')
          .replace(/[|–—\-,.:]+$/g, '')
          .trim();
        if (
          !ACTION_VERBS_REGEX.test(cleanFirst) &&
          !/^[a-z]/.test(cleanFirst) &&
          cleanFirst.length <= 70 &&
          cleanFirst.split(/\s+/).length <= 9
        ) {
          subtitle = cleanFirst;
          description = lines.slice(1).join('\n');
        }
      }
    }

    // Ensure description is strictly formatted as clean bullet points
    if (description) {
      const bulletList: string[] = [];
      const descLines = description.split('\n').map((l: string) => l.trim()).filter(Boolean);
      for (const line of descLines) {
        if (/(?:^|\s)[•·\u2022\u25cf\u25cb\u25aa\u25ab]\s+/.test(line)) {
          const sub = line.split(/(?:^|\s+)[•·\u2022\u25cf\u25cb\u25aa\u25ab]\s+/).map((s: string) => s.trim()).filter(Boolean);
          bulletList.push(...sub);
        } else {
          const cleaned = line.replace(/^(?:[•\-*·\u2022\u25cf\u25cb\u25aa\u25ab\u2192>]|\d+[\.\)])\s*/, '').trim();
          if (cleaned) bulletList.push(cleaned);
        }
      }
      if (bulletList.length === 1 && bulletList[0].length > 70 && bulletList[0].includes('. ')) {
        const sentences = bulletList[0].split(/(?<=[.!?])\s+(?=[A-Z])/).map((s: string) => s.trim()).filter(Boolean);
        if (sentences.length > 1) {
          bulletList.length = 0;
          bulletList.push(...sentences);
        }
      }
      if (bulletList.length > 0) {
        description = bulletList.map((b) => `• ${b}`).join('\n');
      }
    }

    const technologies = (Array.isArray(proj.technologies) ? proj.technologies : []).map((t: string) => {
      if (t.toLowerCase() === 'flas') return 'Flask';
      return t;
    });

    let githubUrl = proj.githubUrl;
    let liveUrl = proj.liveUrl;
    let metrics = proj.metrics;

    const ghUser = p.socials?.github
      ? p.socials.github.replace(/.*github\.com\/?/, '').replace(/\/$/, '') || ''
      : (p.codingStats?.github?.username || (p.contactEmail ? p.contactEmail.split('@')[0] : ''));
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    if (!githubUrl && hasGithub) {
      githubUrl = ghUser ? `https://github.com/${ghUser}/${slug}` : (p.socials?.github || 'https://github.com');
    }

    if (!liveUrl && hasLive) {
      if (technologies.some((t: string) => /vercel/i.test(t))) {
        liveUrl = `https://${slug}.vercel.app`;
      } else if (p.socials?.portfolio) {
        liveUrl = p.socials.portfolio;
      } else {
        liveUrl = `https://${slug}.vercel.app`;
      }
    }

    if (!metrics) {
      const metricMatch = `${description} ${subtitle}`.match(
        /\b(\d+%\s*(?:increase|reduction|improvement|speedup|decrease|accuracy|hallucination rate)?|\d+[kKmMbB]\+?\s*(?:users|requests|events|facts|benchmark|stars|records)?|\d+\s*(?:ms|fps|req\/s|FLOPs)|Precision\s*[\d.]+|Recall\s*[\d.]+|F1\s*[\d.]+|\d+[\d,]*\-fact\s*benchmark)\b/i
      );
      if (metricMatch) {
        metrics = metricMatch[0];
      } else if (technologies.some((t: string) => /vercel/i.test(t)) || /vercel|jwt|rest\s*api/i.test(description)) {
        metrics = 'Vercel Deployment & REST APIs';
      } else if (/mistral|llm|gemini|gpt|openai|ai/i.test(description + ' ' + technologies.join(' '))) {
        metrics = 'Real-Time Conversational AI & REST API';
      }
    }

    return {
      ...proj,
      title,
      subtitle,
      description,
      longDescription: proj.longDescription || description,
      technologies,
      githubUrl,
      liveUrl,
      metrics,
    };
  });
  const educations = p.educations || [];
  const certifications = p.certifications || [];
  const achievements = p.achievements || [];
  const services = p.services || [];
  const testimonials = p.testimonials || [];
  const socials = { ...(p.socials || {}) };
  if (!socials.github && (p.codingStats?.github?.username || skills.some((s: any) => /git|github/i.test(s.name)))) {
    const fallbackUser = p.codingStats?.github?.username || (p.contactEmail ? p.contactEmail.split('@')[0] : 'developer');
    socials.github = `https://github.com/${fallbackUser}`;
  }
  if (!socials.linkedin && p.fullName) {
    const slug = p.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    socials.linkedin = `https://linkedin.com/in/${slug}`;
  }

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
    aboutMe: p.aboutMe !== undefined ? p.aboutMe : (p.bio || ''),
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
  aboutMe: '',
  avatarUrl: '',
  contactEmail: '',
  contactPhone: '+91 98765 43210',
  resumePdfUrl: '',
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
  activeEditorTab: 'sections',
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
      activeEditorTab: 'sections',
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
      activeEditorTab: 'sections',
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
