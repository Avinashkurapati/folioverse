import React, { useState, useEffect, useRef } from 'react';
import {
  Github,
  Linkedin,
  Twitter,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Send,
  Camera,
  Globe,
  Upload,
  Pencil,
  Instagram,
  Youtube,
  MessageSquare,
  Menu,
  X,
  FileText,
  Download,
} from 'lucide-react';
import { PortfolioData } from '../../types';
import { THEME_PRESETS } from '../../themePresets';
import { Hero3DCanvas } from '../3d/Hero3DCanvas';
import { ProfilePicModal } from '../editor/ProfilePicModal';
import { usePortfolioStore } from '../../store/portfolioStore';

const formatExternalUrl = (url?: string) => {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

interface PortfolioRendererProps {
  portfolio: PortfolioData;
  isEditable?: boolean;
  forcedDeviceMode?: 'desktop' | 'laptop' | 'tablet' | 'mobile';
}

export const PortfolioRenderer: React.FC<PortfolioRendererProps> = ({
  portfolio,
  isEditable = false,
  forcedDeviceMode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(() => {
    if (forcedDeviceMode === 'mobile') return 375;
    if (forcedDeviceMode === 'tablet') return 768;
    if (forcedDeviceMode === 'laptop') return 1024;
    if (typeof window !== 'undefined') return window.innerWidth;
    return 1200;
  });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const isMobile = forcedDeviceMode === 'mobile' || containerWidth < 680;
  const isTablet = (forcedDeviceMode === 'tablet' || (containerWidth >= 680 && containerWidth < 1024)) && !isMobile;
  const isDesktop = !isMobile && !isTablet;
  const isNarrowContainer = containerWidth < 460;
  // Navigation options (Image 1) remain visible across desktop and tablet widths down to 600px
  const isMobileNav = forcedDeviceMode === 'mobile' || containerWidth < 600;

  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [selectedSkillCategory, setSelectedSkillCategory] = useState<string>('All');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState<string>('hero');

  // Dynamic Google Font Loader for real-time live preview of ANY font
  useEffect(() => {
    const fontsToLoad = [portfolio.fonts?.headingFont, portfolio.fonts?.bodyFont, portfolio.fonts?.codeFont].filter(Boolean);
    const uniqueFonts = Array.from(new Set(fontsToLoad));
    if (uniqueFonts.length === 0) return;
    const fontQuery = uniqueFonts
      .map((f) => f.trim().replace(/\s+/g, '+') + ':ital,wght@0,300..900;1,300..900')
      .join('&family=');
    const fontUrl = `https://fonts.googleapis.com/css2?family=${fontQuery}&display=swap`;

    let link = document.getElementById('portfolio-dynamic-google-fonts') as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.id = 'portfolio-dynamic-google-fonts';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = fontUrl;
  }, [portfolio.fonts?.headingFont, portfolio.fonts?.bodyFont, portfolio.fonts?.codeFont]);

  const handleQuickEdit = (sectionId: string) => {
    usePortfolioStore.getState().setActiveSectionId(sectionId);
  };

  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setActiveNavId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleProjectImageUpload = (projectId: string, file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      usePortfolioStore.getState().updatePortfolio((p) => ({
        ...p,
        projects: p.projects.map((proj) =>
          proj.id === projectId ? { ...proj, imageUrl: base64 } : proj
        ),
      }));
    };
    reader.readAsDataURL(file);
  };

  const {
    fullName,
    bio,
    aboutMe,
    profession,
    avatarUrl,
    contactEmail,
    contactPhone,
    location,
    resumePdfUrl,
    colors,
    fonts,
    socials,
    skills,
    experiences,
    projects,
    educations,
    certifications,
    achievements,
    services,
    testimonials,
    codingStats,
    threeDConfig,
    sections,
  } = portfolio;

  const isSectionVisible = (id: string) => {
    const sec = sections.find((s) => s.id === id);
    return sec ? sec.visible : true;
  };

  const getSectionOrder = (id: string): number => {
    const sec = sections.find((s) => s.id === id);
    return sec?.order ?? 99;
  };

  const sortedSections = [...sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const navItems = sortedSections
    .map((sec) => {
      switch (sec.id) {
        case 'about':
          return { id: 'about', label: 'About', show: isSectionVisible('about') && !!bio };
        case 'skills':
          return { id: 'skills', label: 'Skills', show: isSectionVisible('skills') };
        case 'experience':
          return { id: 'experience', label: 'Experience', show: isSectionVisible('experience') };
        case 'projects':
          return { id: 'projects', label: 'Projects', show: isSectionVisible('projects') };
        case 'codingStats':
          return { id: 'codingStats', label: 'Profiles', show: isSectionVisible('codingStats') };
        case 'education':
          return { id: 'education', label: 'Education', show: isSectionVisible('education') };
        case 'certifications':
          return { id: 'certifications', label: 'Certifications', show: isSectionVisible('certifications') };
        case 'achievements':
          return { id: 'achievements', label: 'Achievements', show: isSectionVisible('achievements') };
        case 'contact':
          return { id: 'contact', label: 'Contact', show: isSectionVisible('contact') };
        default:
          return null;
      }
    })
    .filter((item): item is { id: string; label: string; show: boolean } => item !== null && item.show);

  // Update activeNavId when user scrolls through sections
  useEffect(() => {
    const handleScroll = () => {
      const ids = ['hero', ...navItems.map((n) => n.id)];
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop - 140 <= scrollY) {
          setActiveNavId(ids[i]);
          return;
        }
      }
      setActiveNavId('hero');
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navItems]);

  const currentPreset = THEME_PRESETS[portfolio.theme] || THEME_PRESETS['lux-glass'];
  const layout = portfolio.layout || 'landing';

  return (
    <div
      ref={containerRef}
      className={`min-h-screen relative selection:bg-emerald-500 selection:text-white transition-colors duration-500 theme-${portfolio.theme || 'lux-glass'} layout-${layout} portfolio-canvas-root`}
      style={{
        backgroundColor: colors.background,
        color: colors.text,
        fontFamily: fonts.bodyFont,
        backgroundImage: currentPreset?.bodyBackground || undefined,
      }}
    >
      <style>{`
        /* LUXGLASS - WARM AMBIENT ULTRA-FROSTED GLASS ARCHITECTURE */
        .theme-lux-glass {
          background: 
            radial-gradient(circle at 85% 15%, rgba(245, 158, 11, 0.22) 0%, transparent 45%),
            radial-gradient(circle at 15% 85%, rgba(101, 128, 98, 0.25) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.4) 0%, transparent 60%),
            linear-gradient(135deg, #e7ede6 0%, #ded7c8 35%, #f4eee2 70%, #d8ded4 100%) !important;
          background-attachment: fixed !important;
          color: #1e293b !important;
        }

        /* Header, Sidebar & Split screen identity in LuxGlass */
        .theme-lux-glass header,
        .theme-lux-glass aside,
        .theme-lux-glass .sidebar-nav-panel,
        .theme-lux-glass .split-identity-panel {
          background: rgba(255, 255, 255, 0.48) !important;
          backdrop-filter: blur(36px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(36px) saturate(180%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.8) !important;
          box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.95) !important;
        }

        .theme-lux-glass header a,
        .theme-lux-glass aside a,
        .theme-lux-glass .sidebar-nav-panel a,
        .theme-lux-glass .split-identity-panel a {
          color: #1e293b !important;
          font-weight: 600 !important;
        }

        .theme-lux-glass header a:hover,
        .theme-lux-glass aside a:hover,
        .theme-lux-glass .sidebar-nav-panel a:hover,
        .theme-lux-glass .split-identity-panel a:hover {
          color: #ea580c !important;
        }

        /* Floating Ultra-Frosted Glass Slabs for all Cards */
        .theme-lux-glass .rounded-3xl,
        .theme-lux-glass .rounded-2xl,
        .theme-lux-glass .rounded-xl {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.42) 100%) !important;
          backdrop-filter: blur(40px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(40px) saturate(180%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.85) !important;
          box-shadow: 0 30px 80px -15px rgba(0, 0, 0, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.95) !important;
          border-radius: 32px !important;
          color: #1e293b !important;
        }

        /* Typography */
        .theme-lux-glass h1,
        .theme-lux-glass h2,
        .theme-lux-glass h3,
        .theme-lux-glass h4 {
          color: #0f172a !important;
        }

        .theme-lux-glass p,
        .theme-lux-glass li {
          color: #334155 !important;
          font-weight: 450 !important;
        }

        .theme-lux-glass .text-3xl.font-extrabold {
          color: #ea580c !important;
        }

        /* Radiant Tangerine Orange Action Buttons */
        .theme-lux-glass a.rounded-full,
        .theme-lux-glass button.rounded-full {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%) !important;
          color: #ffffff !important;
          box-shadow: 0 10px 25px -4px rgba(234, 88, 12, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.4) !important;
          border: 1px solid rgba(255, 255, 255, 0.4) !important;
          font-weight: 700 !important;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }

        .theme-lux-glass a.rounded-full:hover,
        .theme-lux-glass button.rounded-full:hover {
          transform: translateY(-2px) scale(1.02) !important;
          box-shadow: 0 14px 30px -4px rgba(234, 88, 12, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.6) !important;
        }

        /* Botanical Mint Pills / Tags (matches "Be a member" & "Veg Crunch") */
        .theme-lux-glass .rounded-3xl .rounded-lg,
        .theme-lux-glass .rounded-3xl .rounded-full,
        .theme-lux-glass .rounded-2xl .rounded-lg,
        .theme-lux-glass .rounded-2xl .rounded-full {
          background: #22c55e !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.5) !important;
          box-shadow: 0 4px 12px rgba(34, 197, 94, 0.25) !important;
          font-weight: 600 !important;
        }

        /* Inset Form Fields */
        .theme-lux-glass input,
        .theme-lux-glass textarea {
          background: rgba(255, 255, 255, 0.75) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.95) !important;
          color: #0f172a !important;
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.04) !important;
          border-radius: 16px !important;
        }

        .theme-lux-glass input:focus,
        .theme-lux-glass textarea:focus {
          border-color: #ea580c !important;
          box-shadow: 0 0 15px rgba(234, 88, 12, 0.3) !important;
        }

        .theme-lux-glass label {
          color: #1e293b !important;
          font-weight: 600 !important;
        }

        /* Footer in LuxGlass */
        .theme-lux-glass footer,
        .theme-lux-glass .portfolio-footer {
          background: rgba(255, 255, 255, 0.5) !important;
          backdrop-filter: blur(28px) !important;
          border-top: 1.5px solid rgba(255, 255, 255, 0.8) !important;
          color: #475569 !important;
        }

        .theme-lux-glass footer a,
        .theme-lux-glass .portfolio-footer a {
          color: #ea580c !important;
          font-weight: 700 !important;
        }

        /* SKEOMORPHISM - TACTILE CRAFTSMANSHIP & HIGH-CONTRAST READABLE TEXT */
        .theme-skeomorphism .rounded-3xl,
        .theme-skeomorphism .rounded-2xl,
        .theme-skeomorphism div.rounded-xl:not(.category-filter-btn):not([role="button"]) {
          background: linear-gradient(135deg, #1b3b2b 0%, #142a1f 100%) !important;
          border: 2px dashed #c4b59d !important;
          outline: 1px solid rgba(0, 0, 0, 0.4);
          outline-offset: -4px;
          box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.2), inset 0 -4px 8px rgba(0, 0, 0, 0.5), 0 16px 36px -8px rgba(44, 24, 16, 0.35) !important;
          color: #f8fafc !important;
        }

        /* Category Filter Tabs in Skeomorphism */
        .theme-skeomorphism .category-filter-btn {
          background: #2a1b14 !important;
          border: 1.5px solid #8b4513 !important;
          color: #ffffff !important;
          font-weight: 600 !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3) !important;
        }
        .theme-skeomorphism .category-filter-btn.active-tab {
          background: #8b4513 !important;
          border: 1.5px dashed #ffd700 !important;
          color: #ffffff !important;
          box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.3), 0 4px 12px rgba(0, 0, 0, 0.4) !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8) !important;
        }

        /* All card headings in Skeomorphism: crisp white with subtle shadow */
        .theme-skeomorphism .rounded-3xl h1,
        .theme-skeomorphism .rounded-3xl h2,
        .theme-skeomorphism .rounded-3xl h3,
        .theme-skeomorphism .rounded-3xl h4,
        .theme-skeomorphism .rounded-2xl h1,
        .theme-skeomorphism .rounded-2xl h2,
        .theme-skeomorphism .rounded-2xl h3,
        .theme-skeomorphism .rounded-2xl h4,
        .theme-skeomorphism .rounded-xl h1,
        .theme-skeomorphism .rounded-xl h2,
        .theme-skeomorphism .rounded-xl h3,
        .theme-skeomorphism .rounded-xl h4 {
          color: #ffffff !important;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7) !important;
        }

        /* Skill names, roles, subtitles, metrics, and numbers inside cards: crisp white & gold */
        .theme-skeomorphism .rounded-3xl .font-semibold,
        .theme-skeomorphism .rounded-2xl .font-semibold,
        .theme-skeomorphism .rounded-3xl .font-bold,
        .theme-skeomorphism .rounded-2xl .font-bold {
          color: #ffffff !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7) !important;
        }

        /* Dot indicator on skill cards in Skeomorphism: radiant gold glow */
        .theme-skeomorphism .rounded-3xl span.rounded-full.w-2\.5,
        .theme-skeomorphism .rounded-2xl span.rounded-full.w-2\.5,
        .theme-skeomorphism span.w-2\.5.h-2\.5 {
          background-color: #ffd700 !important;
          box-shadow: 0 0 10px #ffd700, 0 0 4px #ffd700 !important;
        }

        /* Company names, roles, subtitles, metrics, and numbers inside cards: vibrant warm gold for high visibility */
        .theme-skeomorphism .rounded-3xl .text-sm.font-medium,
        .theme-skeomorphism .rounded-2xl .text-sm.font-medium,
        .theme-skeomorphism .rounded-3xl [style*="color: rgb(27, 59, 43)"],
        .theme-skeomorphism .rounded-3xl [style*="color: #1b3b2b"],
        .theme-skeomorphism .rounded-2xl [style*="color: rgb(27, 59, 43)"],
        .theme-skeomorphism .rounded-2xl [style*="color: #1b3b2b"],
        .theme-skeomorphism .rounded-2xl .text-3xl.font-extrabold {
          color: #ffd700 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
        }

        /* Paragraphs, descriptions, bullet items inside cards: high-contrast warm cream / light slate */
        .theme-skeomorphism .rounded-3xl p,
        .theme-skeomorphism .rounded-2xl p,
        .theme-skeomorphism .rounded-xl p,
        .theme-skeomorphism .rounded-3xl li,
        .theme-skeomorphism .rounded-2xl li,
        .theme-skeomorphism .rounded-xl li,
        .theme-skeomorphism .rounded-3xl .text-sm,
        .theme-skeomorphism .rounded-2xl .text-sm {
          color: #f1f5f9 !important;
          text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4) !important;
        }

        /* Card spans and label text */
        .theme-skeomorphism .rounded-3xl span,
        .theme-skeomorphism .rounded-2xl span {
          color: #ffffff !important;
        }

        /* Badges, chips, tags, categories inside cards: tactile stitched saddle leather with crisp white text */
        .theme-skeomorphism span.rounded-lg,
        .theme-skeomorphism span.rounded-full:not(.w-2\.5):not(.project-bullet-dot),
        .theme-skeomorphism .rounded-3xl span.rounded-lg,
        .theme-skeomorphism .rounded-3xl span.rounded-full:not(.w-2\.5):not(.project-bullet-dot),
        .theme-skeomorphism .rounded-2xl span.rounded-lg,
        .theme-skeomorphism .rounded-2xl span.rounded-full:not(.w-2\.5):not(.project-bullet-dot),
        .theme-skeomorphism .rounded-3xl a.rounded-full,
        .theme-skeomorphism .rounded-2xl a.rounded-full,
        .theme-skeomorphism .rounded-3xl button.rounded-full,
        .theme-skeomorphism .rounded-2xl button.rounded-full {
          background: #8b4513 !important;
          border: 1px dashed #c4b59d !important;
          color: #ffffff !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7) !important;
          font-weight: 600 !important;
        }

        /* Project bullet indicators across all themes - crisp, radiant and contrasting */
        .project-bullet-dot {
          width: 8px !important;
          height: 8px !important;
          min-width: 8px !important;
          min-height: 8px !important;
          border-radius: 9999px !important;
          margin-top: 6px !important;
          flex-shrink: 0 !important;
          display: inline-block !important;
          border: none !important;
        }

        .theme-skeomorphism .project-bullet-dot {
          background-color: #ffd700 !important;
          background: #ffd700 !important;
          border: none !important;
          box-shadow: 0 0 10px #ffd700, 0 0 4px #ffd700, 0 1px 2px rgba(0, 0, 0, 0.8) !important;
        }

        .theme-neomorphism .project-bullet-dot {
          background-color: #df8c66 !important;
          box-shadow: inset 1px 1px 2px #d8cec0, 0 1px 3px rgba(223, 140, 102, 0.5) !important;
        }

        .theme-pure-clay .project-bullet-dot {
          background-color: #2563eb !important;
          box-shadow: 0 2px 5px rgba(37, 99, 235, 0.4) !important;
        }

        .theme-liquid-glass .project-bullet-dot,
        .theme-midnight-glass .project-bullet-dot,
        .theme-spatial-ui .project-bullet-dot {
          background-color: #38bdf8 !important;
          box-shadow: 0 0 8px rgba(56, 189, 248, 0.9) !important;
        }

        .theme-cyberpunk .project-bullet-dot {
          background-color: #facc15 !important;
          box-shadow: 0 0 8px #facc15, 0 0 3px #facc15 !important;
        }

        .theme-developer .project-bullet-dot,
        .theme-terminal .project-bullet-dot {
          background-color: #10b981 !important;
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.8) !important;
        }

        .theme-obsidian-crystal .project-bullet-dot {
          background-color: #a855f7 !important;
          box-shadow: 0 0 8px #a855f7 !important;
        }

        .theme-royal-violet .project-bullet-dot {
          background-color: #c084fc !important;
          box-shadow: 0 0 8px #c084fc !important;
        }

        /* Header navbar, Sidebar & Split Screen Identity Panel: Saddle leather with crisp white text & gold accents */
        .theme-skeomorphism header,
        .theme-skeomorphism aside,
        .theme-skeomorphism .sidebar-nav-panel,
        .theme-skeomorphism .split-identity-panel {
          background: linear-gradient(180deg, #8b4513 0%, #6d340e 100%) !important;
          border-color: #c4b59d !important;
          box-shadow: 0 8px 24px rgba(0,0,0,0.35) !important;
        }
        .theme-skeomorphism header {
          border-bottom: 2px dashed #c4b59d !important;
        }
        .theme-skeomorphism aside,
        .theme-skeomorphism .sidebar-nav-panel,
        .theme-skeomorphism .split-identity-panel {
          border-right: 2px dashed #c4b59d !important;
          border-bottom: none !important;
        }

        /* Headings & Name in Header, Sidebar & Split Screen Panel */
        .theme-skeomorphism header a,
        .theme-skeomorphism header span,
        .theme-skeomorphism aside a,
        .theme-skeomorphism aside span,
        .theme-skeomorphism .sidebar-nav-panel h1,
        .theme-skeomorphism .sidebar-nav-panel h2,
        .theme-skeomorphism .sidebar-nav-panel .font-bold,
        .theme-skeomorphism .split-identity-panel h1,
        .theme-skeomorphism .split-identity-panel h2,
        .theme-skeomorphism .split-identity-panel h3,
        .theme-skeomorphism .split-identity-panel .font-bold {
          color: #ffffff !important;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8) !important;
        }

        /* Profession / Role in Sidebar & Split Screen Panel */
        .theme-skeomorphism .split-identity-panel .text-lg,
        .theme-skeomorphism .split-identity-panel [style*="color: rgb(27, 59, 43)"],
        .theme-skeomorphism .sidebar-nav-panel .text-xs,
        .theme-skeomorphism aside .text-xs {
          color: #ffd700 !important;
          font-weight: 700 !important;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8) !important;
          opacity: 1 !important;
        }

        /* Tagline, Bio, Paragraphs & Subtitles in Sidebar & Split Screen Panel */
        .theme-skeomorphism .split-identity-panel p,
        .theme-skeomorphism .sidebar-nav-panel p,
        .theme-skeomorphism aside p,
        .theme-skeomorphism .split-identity-panel .text-sm {
          color: #f1f5f9 !important;
          font-weight: 500 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7) !important;
          line-height: 1.6 !important;
        }

        /* Nav links in Sidebar & Split Screen Panel */
        .theme-skeomorphism .split-identity-panel nav a,
        .theme-skeomorphism .sidebar-nav-panel nav a,
        .theme-skeomorphism aside nav a {
          color: #ffffff !important;
          font-weight: 600 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7) !important;
          transition: all 0.2s ease !important;
        }
        .theme-skeomorphism header a:hover,
        .theme-skeomorphism aside a:hover,
        .theme-skeomorphism .sidebar-nav-panel nav a:hover,
        .theme-skeomorphism .split-identity-panel nav a:hover {
          color: #ffd700 !important;
          transform: translateX(4px) !important;
        }
        .theme-skeomorphism .split-identity-panel nav span.rounded-full,
        .theme-skeomorphism .sidebar-nav-panel nav span.rounded-full,
        .theme-skeomorphism aside nav span.rounded-full {
          background-color: #ffd700 !important;
          box-shadow: 0 0 8px #ffd700 !important;
        }

        /* Copyright text in Sidebar & Split Screen Panel */
        .theme-skeomorphism .split-identity-panel .text-xs,
        .theme-skeomorphism .sidebar-nav-panel .text-\[11px\],
        .theme-skeomorphism aside .text-\[11px\] {
          color: #e2e8f0 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
        }

        /* Main action buttons: Embossed saddle leather with white text */
        .theme-skeomorphism a.rounded-full,
        .theme-skeomorphism button.rounded-full {
          background: #8b4513 !important;
          border: 1.5px dashed #c4b59d !important;
          color: #ffffff !important;
          box-shadow: inset 0 2px 3px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(0,0,0,0.4), 0 4px 12px rgba(0,0,0,0.25) !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
          font-weight: 700 !important;
        }
        .theme-skeomorphism a.rounded-full span,
        .theme-skeomorphism button.rounded-full span {
          color: #ffffff !important;
        }
        .theme-skeomorphism a.rounded-full svg,
        .theme-skeomorphism button.rounded-full svg {
          color: #ffd700 !important;
        }

        /* Outer page titles on parchment background */
        .theme-skeomorphism section h2 {
          color: #1b3b2b !important;
          font-weight: 800 !important;
        }
        .theme-skeomorphism section span.uppercase {
          color: #8b4513 !important;
          font-weight: 700 !important;
        }
        .theme-skeomorphism #hero h1 {
          color: #1b3b2b !important;
        }
        .theme-skeomorphism #hero h2 {
          color: #4a2511 !important;
        }
        .theme-skeomorphism #hero p {
          color: #3d2b1f !important;
          font-weight: 500 !important;
        }

        /* Form inputs & textareas inside contact card */
        .theme-skeomorphism input,
        .theme-skeomorphism textarea {
          background-color: #142a1f !important;
          border: 1.5px dashed #c4b59d !important;
          color: #ffffff !important;
          box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.5) !important;
        }
        .theme-skeomorphism input::placeholder,
        .theme-skeomorphism textarea::placeholder {
          color: #cbd5e1 !important;
          opacity: 1 !important;
        }
        .theme-skeomorphism label {
          color: #ffffff !important;
          font-weight: 600 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
        }

        /* Footer in Skeomorphism: Saddle brown leather with high-contrast text & gold links */
        .theme-skeomorphism footer,
        .theme-skeomorphism .portfolio-footer {
          background: linear-gradient(180deg, #8b4513 0%, #5c2c0c 100%) !important;
          border-top: 2px dashed #c4b59d !important;
          border-color: #c4b59d !important;
        }
        .theme-skeomorphism footer p,
        .theme-skeomorphism footer span,
        .theme-skeomorphism footer div,
        .theme-skeomorphism .portfolio-footer p,
        .theme-skeomorphism .portfolio-footer span,
        .theme-skeomorphism .portfolio-footer div {
          color: #f1f5f9 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
        }
        .theme-skeomorphism footer a,
        .theme-skeomorphism .portfolio-footer a {
          color: #ffd700 !important;
          font-weight: 700 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
        }
        .theme-skeomorphism footer a:hover,
        .theme-skeomorphism .portfolio-footer a:hover {
          color: #ffffff !important;
          text-decoration: underline !important;
        }

        /* LAYOUT PRESET ENHANCEMENTS */
        .layout-creative .rounded-3xl,
        .layout-creative .rounded-2xl {
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease !important;
        }
        .layout-creative .rounded-3xl:hover,
        .layout-creative .rounded-2xl:hover {
          transform: translateY(-8px) scale(1.015) !important;
          box-shadow: 0 30px 60px -12px rgba(5, 150, 105, 0.25) !important;
        }

        .layout-minimal .rounded-3xl,
        .layout-minimal .rounded-2xl {
          border-radius: 16px !important;
        }

        /* MINIMALISM */
        .theme-minimalism,
        .theme-minimal {
          background-image: radial-gradient(#d4d4d8 1.2px, transparent 1.2px) !important;
          background-size: 20px 20px !important;
        }
        .theme-minimalism .rounded-3xl,
        .theme-minimalism .rounded-2xl,
        .theme-minimal .rounded-3xl,
        .theme-minimal .rounded-2xl {
          background: #ffffff !important;
          border: 1px solid #e5e5e5 !important;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04) !important;
          border-radius: 16px !important;
        }
        .theme-minimalism h1,
        .theme-minimalism h2,
        .theme-minimalism h3,
        .theme-minimal h1,
        .theme-minimal h2,
        .theme-minimal h3 {
          font-family: 'Playfair Display', Georgia, serif !important;
          color: #000000 !important;
        }
        .theme-minimalism a.rounded-full,
        .theme-minimalism button.rounded-full {
          background: #000000 !important;
          color: #ffffff !important;
        }

        /* NEOMORPHISM (SOFT CLAY UI - Matching media_1789278743431.png) */
        .theme-neomorphism {
          background: 
            radial-gradient(ellipse at 50% 12%, rgba(247, 214, 192, 0.45) 0%, transparent 55%),
            linear-gradient(135deg, #fbf7f2 0%, #f4ede4 45%, #ede3d6 100%) !important;
          background-attachment: fixed !important;
          color: #2c2522 !important;
        }

        .theme-neomorphism header,
        .theme-neomorphism aside,
        .theme-neomorphism .sidebar-nav-panel,
        .theme-neomorphism .split-identity-panel {
          background: rgba(250, 247, 242, 0.94) !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.9) !important;
          box-shadow: 0 10px 24px -6px rgba(216, 206, 192, 0.5) !important;
        }

        .theme-neomorphism header a,
        .theme-neomorphism aside a,
        .theme-neomorphism .sidebar-nav-panel a,
        .theme-neomorphism .split-identity-panel a {
          color: #2c2522 !important;
          font-weight: 600 !important;
          transition: all 0.2s ease !important;
        }

        .theme-neomorphism header a:hover,
        .theme-neomorphism aside a:hover,
        .theme-neomorphism .sidebar-nav-panel a:hover,
        .theme-neomorphism .split-identity-panel a:hover {
          color: #df8c66 !important;
          transform: translateY(-1px) !important;
        }

        .theme-neomorphism .rounded-3xl,
        .theme-neomorphism .rounded-2xl,
        .theme-neomorphism .rounded-xl {
          background: #faf7f2 !important;
          border: 1.5px solid rgba(255, 255, 255, 0.85) !important;
          box-shadow: 14px 14px 30px #d8cec0, -14px -14px 30px #ffffff !important;
          border-radius: 32px !important;
          color: #2c2522 !important;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease !important;
        }

        .theme-neomorphism .rounded-3xl:hover,
        .theme-neomorphism .rounded-2xl:hover {
          transform: translateY(-3px) scale(1.005) !important;
          box-shadow: 18px 18px 36px #d3c8b9, -18px -18px 36px #ffffff !important;
        }

        .theme-neomorphism h1,
        .theme-neomorphism h2,
        .theme-neomorphism h3,
        .theme-neomorphism h4 {
          color: #2c2522 !important;
          font-family: 'Outfit', sans-serif !important;
          font-weight: 800 !important;
          letter-spacing: -0.01em !important;
        }

        .theme-neomorphism p,
        .theme-neomorphism li {
          color: #54483f !important;
          font-weight: 450 !important;
          line-height: 1.65 !important;
        }

        .theme-neomorphism section span.uppercase,
        .theme-neomorphism .section-subtitle {
          color: #df8c66 !important;
          font-weight: 800 !important;
          letter-spacing: 0.08em !important;
        }

        .theme-neomorphism .text-slate-400,
        .theme-neomorphism .text-slate-500,
        .theme-neomorphism .text-gray-400,
        .theme-neomorphism .text-gray-500 {
          color: #7a6e63 !important;
          font-weight: 500 !important;
        }

        .theme-neomorphism .text-3xl.font-extrabold,
        .theme-neomorphism .text-3xl.font-black {
          color: #df8c66 !important;
          font-weight: 900 !important;
        }

        /* Primary Action Buttons: Warm Terracotta Peach Clay with soft extruded shadow */
        .theme-neomorphism a.rounded-full,
        .theme-neomorphism button.rounded-full {
          background: linear-gradient(135deg, #e8a280 0%, #d4805c 100%) !important;
          color: #ffffff !important;
          box-shadow: 0 8px 20px -3px rgba(212, 128, 92, 0.45), 5px 5px 12px #d8cec0, -5px -5px 12px #ffffff, inset 0 1px 2px rgba(255, 255, 255, 0.6) !important;
          border: 1px solid rgba(255, 255, 255, 0.35) !important;
          font-weight: 700 !important;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }

        .theme-neomorphism a.rounded-full:hover,
        .theme-neomorphism button.rounded-full:hover {
          transform: translateY(-2px) scale(1.02) !important;
          box-shadow: 0 12px 26px -3px rgba(212, 128, 92, 0.55), 6px 6px 14px #d3c8b9, -6px -6px 14px #ffffff, inset 0 1px 2px rgba(255, 255, 255, 0.8) !important;
        }

        .theme-neomorphism a.rounded-full:active,
        .theme-neomorphism button.rounded-full:active {
          transform: scale(0.98) !important;
          box-shadow: inset 3px 3px 6px rgba(180, 95, 60, 0.5), inset -2px -2px 5px rgba(255, 255, 255, 0.4) !important;
        }

        /* Secondary & Outline Buttons */
        .theme-neomorphism a.rounded-full.border,
        .theme-neomorphism button.rounded-full.border,
        .theme-neomorphism a.rounded-full[class*="border"],
        .theme-neomorphism button.rounded-full[class*="border"] {
          background: #faf7f2 !important;
          color: #2c2522 !important;
          box-shadow: 6px 6px 14px #d8cec0, -6px -6px 14px #ffffff, inset 0 1px 1px rgba(255, 255, 255, 0.9) !important;
          border: 1px solid rgba(255, 255, 255, 0.85) !important;
        }

        .theme-neomorphism a.rounded-full.border:hover,
        .theme-neomorphism button.rounded-full.border:hover {
          color: #df8c66 !important;
          box-shadow: 8px 8px 18px #d3c8b9, -8px -8px 18px #ffffff !important;
        }

        /* Circular Neumorphic Porthole Frame for Profile Spotlight */
        .theme-neomorphism .avatar-spotlight-wrapper,
        .theme-neomorphism .avatar-wrapper {
          border-radius: 9999px !important;
          background: #faf7f2 !important;
          box-shadow: 16px 16px 36px #d8cec0, -16px -16px 36px #ffffff, inset 0 2px 5px rgba(255, 255, 255, 0.95), inset 0 -3px 6px rgba(223, 140, 102, 0.25) !important;
          border: 6px solid #faf7f2 !important;
          padding: 8px !important;
        }

        .theme-neomorphism .avatar-spotlight-wrapper img,
        .theme-neomorphism .avatar-wrapper img,
        .theme-neomorphism .hero-avatar-img,
        .theme-neomorphism .profile-img {
          border-radius: 9999px !important;
          box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.15) !important;
        }

        /* Soft Clay Badges / Skill Pills */
        .theme-neomorphism .rounded-3xl .rounded-lg,
        .theme-neomorphism .rounded-3xl .rounded-full,
        .theme-neomorphism .rounded-2xl .rounded-lg,
        .theme-neomorphism .rounded-2xl .rounded-full {
          background: #f6eee5 !important;
          box-shadow: 3px 3px 7px #ded4c6, -3px -3px 7px #ffffff, inset 0 1px 1px rgba(255, 255, 255, 0.9) !important;
          color: #2c2522 !important;
          border: 1px solid rgba(255, 255, 255, 0.6) !important;
          font-weight: 600 !important;
        }

        .theme-neomorphism .rounded-3xl .rounded-lg:hover,
        .theme-neomorphism .rounded-2xl .rounded-lg:hover {
          color: #df8c66 !important;
          box-shadow: inset 2px 2px 5px #ded4c6, inset -2px -2px 5px #ffffff !important;
        }

        /* Inset Form inputs & textareas */
        .theme-neomorphism input,
        .theme-neomorphism textarea {
          background: #f3ece3 !important;
          box-shadow: inset 4px 4px 8px #d8cec0, inset -4px -4px 8px #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.6) !important;
          border-radius: 20px !important;
          color: #2c2522 !important;
          transition: all 0.2s ease !important;
        }

        .theme-neomorphism input:focus,
        .theme-neomorphism textarea:focus {
          border-color: #df8c66 !important;
          box-shadow: inset 4px 4px 8px #d8cec0, inset -4px -4px 8px #ffffff, 0 0 0 3px rgba(223, 140, 102, 0.25) !important;
          outline: none !important;
        }

        .theme-neomorphism label {
          color: #2c2522 !important;
          font-weight: 600 !important;
        }

        /* Footer */
        .theme-neomorphism footer,
        .theme-neomorphism .portfolio-footer {
          background: #f4eee7 !important;
          border-top: 1px solid rgba(255, 255, 255, 0.85) !important;
          box-shadow: 0 -8px 24px rgba(216, 206, 192, 0.35) !important;
          color: #7a6e63 !important;
        }

        .theme-neomorphism footer a,
        .theme-neomorphism .portfolio-footer a {
          color: #df8c66 !important;
          font-weight: 700 !important;
        }

        /* PURE SOFT CLAY (INFOGRAPHIC NEUMORPHISM - Matching media_1789279457666.png) */
        .theme-pure-clay {
          background-color: #e9ecef !important;
          background-image: none !important;
          color: #212529 !important;
        }

        .theme-pure-clay header,
        .theme-pure-clay aside,
        .theme-pure-clay .sidebar-nav-panel,
        .theme-pure-clay .split-identity-panel {
          background: rgba(239, 242, 245, 0.94) !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.85) !important;
          box-shadow: 0 10px 24px -6px rgba(180, 188, 198, 0.45) !important;
        }

        .theme-pure-clay header a,
        .theme-pure-clay aside a,
        .theme-pure-clay .sidebar-nav-panel a,
        .theme-pure-clay .split-identity-panel a {
          color: #212529 !important;
          font-weight: 600 !important;
          transition: all 0.2s ease !important;
        }

        .theme-pure-clay header a:hover,
        .theme-pure-clay aside a:hover,
        .theme-pure-clay .sidebar-nav-panel a:hover,
        .theme-pure-clay .split-identity-panel a:hover {
          color: #000000 !important;
          transform: translateY(-1px) !important;
        }

        .theme-pure-clay .rounded-3xl,
        .theme-pure-clay .rounded-2xl,
        .theme-pure-clay .rounded-xl {
          background: #eff2f5 !important;
          border: 1.5px solid rgba(255, 255, 255, 0.9) !important;
          box-shadow: 10px 10px 24px #cfd4da, -10px -10px 24px #ffffff !important;
          border-radius: 40px !important;
          color: #212529 !important;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease !important;
        }

        .theme-pure-clay .rounded-3xl:hover,
        .theme-pure-clay .rounded-2xl:hover {
          transform: translateY(-3px) scale(1.005) !important;
          box-shadow: 14px 14px 30px #c5cbd2, -14px -14px 30px #ffffff !important;
        }

        .theme-pure-clay h1,
        .theme-pure-clay h2,
        .theme-pure-clay h3,
        .theme-pure-clay h4 {
          color: #212529 !important;
          font-family: 'Outfit', sans-serif !important;
          font-weight: 800 !important;
          letter-spacing: -0.01em !important;
        }

        .theme-pure-clay p,
        .theme-pure-clay li {
          color: #495057 !important;
          font-weight: 450 !important;
          line-height: 1.65 !important;
        }

        .theme-pure-clay section span.uppercase,
        .theme-pure-clay .section-subtitle {
          color: #343a40 !important;
          font-weight: 800 !important;
          letter-spacing: 0.1em !important;
          text-transform: uppercase !important;
        }

        .theme-pure-clay .text-slate-400,
        .theme-pure-clay .text-slate-500,
        .theme-pure-clay .text-gray-400,
        .theme-pure-clay .text-gray-500 {
          color: #6c757d !important;
          font-weight: 500 !important;
        }

        .theme-pure-clay .text-3xl.font-extrabold,
        .theme-pure-clay .text-3xl.font-black {
          color: #212529 !important;
          font-weight: 900 !important;
        }

        /* Primary Action Buttons: Solid Deep Charcoal Pill Button with soft extruded clay shadows */
        .theme-pure-clay a.rounded-full,
        .theme-pure-clay button.rounded-full {
          background: #212529 !important;
          color: #ffffff !important;
          box-shadow: 0 8px 20px -3px rgba(33, 37, 41, 0.4), 4px 4px 10px #cfd4da, -4px -4px 10px #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          font-weight: 700 !important;
          border-radius: 9999px !important;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }

        .theme-pure-clay a.rounded-full:hover,
        .theme-pure-clay button.rounded-full:hover {
          background: #121416 !important;
          transform: translateY(-2px) scale(1.02) !important;
          box-shadow: 0 12px 26px -3px rgba(33, 37, 41, 0.5), 6px 6px 14px #c5cbd2, -6px -6px 14px #ffffff !important;
        }

        .theme-pure-clay a.rounded-full:active,
        .theme-pure-clay button.rounded-full:active {
          transform: scale(0.98) !important;
          box-shadow: inset 3px 3px 6px rgba(0, 0, 0, 0.5) !important;
        }

        /* Secondary & Outline Buttons: Soft Clay Capsule with Charcoal Text */
        .theme-pure-clay a.rounded-full.border,
        .theme-pure-clay button.rounded-full.border,
        .theme-pure-clay a.rounded-full[class*="border"],
        .theme-pure-clay button.rounded-full[class*="border"] {
          background: #eff2f5 !important;
          color: #212529 !important;
          box-shadow: 6px 6px 14px #cfd4da, -6px -6px 14px #ffffff, inset 0 1px 1px rgba(255, 255, 255, 0.95) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.9) !important;
        }

        .theme-pure-clay a.rounded-full.border:hover,
        .theme-pure-clay button.rounded-full.border:hover {
          color: #000000 !important;
          box-shadow: 8px 8px 18px #c5cbd2, -8px -8px 18px #ffffff !important;
        }

        /* Circular Extruded Knobs for Avatar Spotlight (Matching circular buttons on left of image) */
        .theme-pure-clay .avatar-spotlight-wrapper,
        .theme-pure-clay .avatar-wrapper {
          border-radius: 9999px !important;
          background: #eff2f5 !important;
          box-shadow: 12px 12px 28px #cfd4da, -12px -12px 28px #ffffff, inset 0 2px 4px #ffffff !important;
          border: 5px solid #eff2f5 !important;
          padding: 8px !important;
        }

        .theme-pure-clay .avatar-spotlight-wrapper img,
        .theme-pure-clay .avatar-wrapper img,
        .theme-pure-clay .hero-avatar-img,
        .theme-pure-clay .profile-img {
          border-radius: 9999px !important;
          box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.12) !important;
        }

        /* Soft Clay Pills / Skill Badges */
        .theme-pure-clay .rounded-3xl .rounded-lg,
        .theme-pure-clay .rounded-3xl .rounded-full,
        .theme-pure-clay .rounded-2xl .rounded-lg,
        .theme-pure-clay .rounded-2xl .rounded-full {
          background: #eff2f5 !important;
          box-shadow: 3px 3px 7px #cfd4da, -3px -3px 7px #ffffff, inset 0 1px 1px #ffffff !important;
          color: #212529 !important;
          border: 1px solid rgba(255, 255, 255, 0.85) !important;
          font-weight: 600 !important;
        }

        .theme-pure-clay .rounded-3xl .rounded-lg:hover,
        .theme-pure-clay .rounded-2xl .rounded-lg:hover {
          color: #000000 !important;
          box-shadow: inset 2px 2px 5px #cfd4da, inset -2px -2px 5px #ffffff !important;
        }

        /* Inset Form inputs & textareas */
        .theme-pure-clay input,
        .theme-pure-clay textarea {
          background: #e8ecf0 !important;
          box-shadow: inset 4px 4px 8px #cfd4da, inset -4px -4px 8px #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.7) !important;
          border-radius: 20px !important;
          color: #212529 !important;
          transition: all 0.2s ease !important;
        }

        .theme-pure-clay input:focus,
        .theme-pure-clay textarea:focus {
          border-color: #343a40 !important;
          box-shadow: inset 4px 4px 8px #cfd4da, inset -4px -4px 8px #ffffff, 0 0 0 3px rgba(52, 58, 64, 0.15) !important;
          outline: none !important;
        }

        .theme-pure-clay label {
          color: #212529 !important;
          font-weight: 600 !important;
        }

        /* Footer */
        .theme-pure-clay footer,
        .theme-pure-clay .portfolio-footer {
          background: #e9ecef !important;
          border-top: 1px solid rgba(255, 255, 255, 0.9) !important;
          box-shadow: 0 -8px 24px rgba(180, 188, 198, 0.3) !important;
          color: #6c757d !important;
        }

        .theme-pure-clay footer a,
        .theme-pure-clay .portfolio-footer a {
          color: #212529 !important;
          font-weight: 700 !important;
        }

        /* LIQUID GLASS */
        .theme-liquid-glass {
          background: radial-gradient(ellipse at 50% 0%, rgba(34, 197, 94, 0.15) 0%, transparent 60%), radial-gradient(circle at 80% 80%, rgba(21, 128, 61, 0.2) 0%, transparent 50%), #0c1a10 !important;
        }
        .theme-liquid-glass .rounded-3xl,
        .theme-liquid-glass .rounded-2xl {
          background: linear-gradient(135deg, rgba(34, 75, 38, 0.55) 0%, rgba(18, 45, 22, 0.75) 100%) !important;
          backdrop-filter: blur(28px) saturate(190%) !important;
          -webkit-backdrop-filter: blur(28px) saturate(190%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.35) !important;
          box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.5), inset 0 -2px 4px rgba(0, 0, 0, 0.3), 0 20px 40px rgba(0, 0, 0, 0.35) !important;
          border-radius: 36px !important;
        }
        .theme-liquid-glass header {
          background: rgba(20, 48, 26, 0.7) !important;
          border-bottom: 1.5px solid rgba(255, 255, 255, 0.25) !important;
          backdrop-filter: blur(28px) !important;
        }
        .theme-liquid-glass a.rounded-full,
        .theme-liquid-glass button.rounded-full {
          background: #22c55e !important;
          color: #ffffff !important;
          box-shadow: 0 0 20px rgba(34, 197, 94, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.6) !important;
        }

        /* SPATIAL UI */
        .theme-spatial-ui {
          background: radial-gradient(circle at 50% 20%, rgba(56, 189, 248, 0.12) 0%, transparent 60%), #141a24 !important;
        }
        .theme-spatial-ui .rounded-3xl,
        .theme-spatial-ui .rounded-2xl {
          background: rgba(255, 255, 255, 0.18) !important;
          backdrop-filter: blur(48px) saturate(200%) !important;
          -webkit-backdrop-filter: blur(48px) saturate(200%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.45) !important;
          box-shadow: 0 35px 70px -15px rgba(0, 0, 0, 0.45), inset 0 1.5px 2px rgba(255, 255, 255, 0.7) !important;
          border-radius: 32px !important;
        }
        .theme-spatial-ui header {
          background: rgba(255, 255, 255, 0.16) !important;
          backdrop-filter: blur(48px) saturate(200%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.4) !important;
          border-radius: 9999px !important;
          margin: 16px auto !important;
          max-width: 900px !important;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35) !important;
        }
        .theme-spatial-ui a.rounded-full,
        .theme-spatial-ui button.rounded-full {
          background: rgba(56, 189, 248, 0.85) !important;
          color: #ffffff !important;
          backdrop-filter: blur(20px) !important;
          box-shadow: 0 10px 25px rgba(56, 189, 248, 0.35), inset 0 1px 1px rgba(255,255,255,0.7) !important;
        }

        /* 1. MIDNIGHT GLASSMORPHISM (Matching Image 1 - Museeffect Glassmorphism) */
        .theme-midnight-glass {
          background: radial-gradient(ellipse at 50% 35%, #172554 0%, #0b112c 50%, #050816 100%) !important;
          color: #ffffff !important;
        }
        .theme-midnight-glass #hero {
          position: relative;
        }
        .theme-midnight-glass #hero::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 650px;
          height: 420px;
          background: radial-gradient(ellipse at center, rgba(56, 189, 248, 0.22) 0%, rgba(96, 165, 250, 0.12) 45%, transparent 70%);
          filter: blur(60px);
          pointer-events: none;
          z-index: 0;
        }
        .theme-midnight-glass .rounded-3xl,
        .theme-midnight-glass .rounded-2xl,
        .theme-midnight-glass .rounded-xl {
          background: rgba(255, 255, 255, 0.08) !important;
          backdrop-filter: blur(40px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(40px) saturate(180%) !important;
          border: 1px solid rgba(255, 255, 255, 0.18) !important;
          box-shadow: 0 30px 80px -15px rgba(0, 0, 0, 0.65), inset 0 1px 1.5px rgba(255, 255, 255, 0.3) !important;
          border-radius: 28px !important;
          color: #ffffff !important;
        }
        .theme-midnight-glass h1,
        .theme-midnight-glass h2,
        .theme-midnight-glass h3 {
          color: #ffffff !important;
          font-family: 'Space Grotesk', sans-serif !important;
          letter-spacing: -0.02em !important;
        }
        .theme-midnight-glass p,
        .theme-midnight-glass li {
          color: #cbd5e1 !important;
        }
        .theme-midnight-glass a.rounded-full,
        .theme-midnight-glass button.rounded-full {
          background: rgba(255, 255, 255, 0.12) !important;
          backdrop-filter: blur(16px) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.5) !important;
          color: #ffffff !important;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.4) !important;
          transition: all 0.25s ease !important;
        }
        .theme-midnight-glass a.rounded-full:hover,
        .theme-midnight-glass button.rounded-full:hover {
          background: rgba(56, 189, 248, 0.3) !important;
          border-color: #38bdf8 !important;
          box-shadow: 0 0 25px rgba(56, 189, 248, 0.45) !important;
          transform: translateY(-2px) !important;
        }
        .theme-midnight-glass header {
          background: rgba(7, 11, 30, 0.65) !important;
          backdrop-filter: blur(28px) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12) !important;
        }

        /* 2. OBSIDIAN 3D FACETS (Matching Image 2 Bottom - "What you will get" on Faceted Crystal) */
        .theme-obsidian-crystal {
          background: 
            radial-gradient(circle at 50% 12%, rgba(39, 39, 42, 0.85) 0%, transparent 60%),
            radial-gradient(circle at 80% 80%, rgba(24, 24, 27, 0.95) 0%, transparent 50%),
            #09090b !important;
          color: #ffffff !important;
        }
        .theme-obsidian-crystal .rounded-3xl,
        .theme-obsidian-crystal .rounded-2xl,
        .theme-obsidian-crystal .rounded-xl {
          background: linear-gradient(135deg, rgba(45, 45, 52, 0.85) 0%, rgba(26, 26, 30, 0.9) 100%) !important;
          backdrop-filter: blur(24px) !important;
          -webkit-backdrop-filter: blur(24px) !important;
          border: 1px solid rgba(255, 255, 255, 0.14) !important;
          box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.8), inset 0 1px 1px rgba(255, 255, 255, 0.15) !important;
          border-radius: 24px !important;
          color: #ffffff !important;
        }
        .theme-obsidian-crystal .rounded-3xl .rounded-lg,
        .theme-obsidian-crystal .rounded-2xl .rounded-lg,
        .theme-obsidian-crystal .rounded-3xl .rounded-full,
        .theme-obsidian-crystal .rounded-2xl .rounded-full {
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%) !important;
          color: #ffffff !important;
          box-shadow: 0 4px 16px rgba(139, 92, 246, 0.4) !important;
          border: none !important;
        }
        .theme-obsidian-crystal a.rounded-full,
        .theme-obsidian-crystal button.rounded-full {
          background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%) !important;
          color: #ffffff !important;
          box-shadow: 0 10px 25px -4px rgba(139, 92, 246, 0.5) !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
        }
        .theme-obsidian-crystal header {
          background: rgba(15, 15, 20, 0.8) !important;
          backdrop-filter: blur(24px) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
        }

        /* 3. PERSONAL CREATOR (Matching Image 2 Top - Jenny Wilson Portfolio) */
        .theme-creative-creator {
          background: #ffffff !important;
          color: #0f172a !important;
        }
        .theme-creative-creator .rounded-3xl,
        .theme-creative-creator .rounded-2xl {
          background: #ffffff !important;
          border: 1px solid #f1f5f9 !important;
          box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.05) !important;
          border-radius: 28px !important;
          color: #0f172a !important;
        }
        .theme-creative-creator h1 {
          color: #0f172a !important;
          font-family: 'Plus Jakarta Sans', sans-serif !important;
          font-weight: 800 !important;
          letter-spacing: -0.03em !important;
        }
        .theme-creative-creator h2,
        .theme-creative-creator h3 {
          color: #0f172a !important;
          font-family: 'Plus Jakarta Sans', sans-serif !important;
          font-weight: 700 !important;
        }
        .theme-creative-creator a.rounded-full,
        .theme-creative-creator button.rounded-full {
          background: linear-gradient(135deg, #f43f5e 0%, #f97316 100%) !important;
          color: #ffffff !important;
          box-shadow: 0 10px 25px -4px rgba(244, 63, 94, 0.38) !important;
          border: none !important;
          font-weight: 700 !important;
          letter-spacing: -0.01em !important;
          transition: all 0.25s ease !important;
        }
        .theme-creative-creator a.rounded-full:hover,
        .theme-creative-creator button.rounded-full:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 14px 30px -4px rgba(244, 63, 94, 0.48) !important;
        }
        .theme-creative-creator a.rounded-full.border,
        .theme-creative-creator button.rounded-full.border {
          background: #ffffff !important;
          color: #0f172a !important;
          border: 1.5px solid #e2e8f0 !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04) !important;
        }
        .theme-creative-creator header {
          background: rgba(255, 255, 255, 0.95) !important;
          backdrop-filter: blur(20px) !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        /* 4. COLORCODE ROYAL VIOLET 3D (Matching Image 3 - The new Color Theme) */
        .theme-royal-violet {
          background: 
            radial-gradient(ellipse at 70% 45%, #31216b 0%, #1e1346 50%, #120b2e 100%) !important;
          color: #ffffff !important;
        }
        .theme-royal-violet .rounded-3xl,
        .theme-royal-violet .rounded-2xl {
          background: linear-gradient(135deg, rgba(49, 33, 107, 0.55) 0%, rgba(25, 16, 56, 0.75) 100%) !important;
          backdrop-filter: blur(28px) !important;
          -webkit-backdrop-filter: blur(28px) !important;
          border: 1px solid rgba(165, 180, 252, 0.22) !important;
          box-shadow: 0 25px 60px -10px rgba(10, 5, 28, 0.65), inset 0 1px 1.5px rgba(255, 255, 255, 0.2) !important;
          border-radius: 28px !important;
          color: #ffffff !important;
        }
        .theme-royal-violet h1,
        .theme-royal-violet h2,
        .theme-royal-violet h3 {
          color: #ffffff !important;
          font-family: 'Outfit', sans-serif !important;
        }
        .theme-royal-violet a.rounded-full,
        .theme-royal-violet button.rounded-full {
          background: #0f0a24 !important;
          color: #ffffff !important;
          border: 1.5px solid rgba(165, 180, 252, 0.4) !important;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4) !important;
        }
        .theme-royal-violet a.rounded-full:hover,
        .theme-royal-violet button.rounded-full:hover {
          background: #818cf8 !important;
          border-color: #a78bfa !important;
        }
        .theme-royal-violet header {
          background: rgba(19, 12, 46, 0.75) !important;
          backdrop-filter: blur(24px) !important;
          border-bottom: 1px solid rgba(165, 180, 252, 0.15) !important;
        }

        /* 5. GLASS MORPHISM (Matching media_1789195567474.png - High Contrast Readable Text) */
        .theme-glass {
          background: linear-gradient(135deg, #dbe4f6 0%, #b4cde9 45%, #8fafe0 100%) !important;
          background-attachment: fixed !important;
          color: #0f172a !important;
        }

        /* Frosted Glass Slabs for all Cards - Rich Translucent Base with Specular Rim */
        .theme-glass .rounded-3xl,
        .theme-glass .rounded-2xl,
        .theme-glass .rounded-xl {
          background: rgba(255, 255, 255, 0.76) !important;
          backdrop-filter: blur(40px) saturate(190%) !important;
          -webkit-backdrop-filter: blur(40px) saturate(190%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.9) !important;
          box-shadow: 0 25px 60px -15px rgba(59, 130, 246, 0.20), inset 0 1.5px 2px rgba(255, 255, 255, 0.95) !important;
          border-radius: 28px !important;
          color: #0f172a !important;
        }

        /* All Headings across entire Glassmorphism theme - Deep Sapphire Slate */
        .theme-glass h1,
        .theme-glass h2,
        .theme-glass h3,
        .theme-glass h4 {
          color: #0f172a !important;
          font-family: 'Outfit', sans-serif !important;
          font-weight: 800 !important;
        }

        .theme-glass h1 {
          font-weight: 900 !important;
          letter-spacing: -0.02em !important;
        }

        /* Section Headings & Card Titles - Deep Sapphire Slate for Maximum Contrast */
        .theme-glass h2 {
          color: #0f172a !important;
          font-weight: 800 !important;
        }

        .theme-glass h3 {
          color: #0f172a !important;
          font-weight: 700 !important;
        }

        /* Body Typography - Crisp Dark Charcoal / Slate */
        .theme-glass p,
        .theme-glass li {
          color: #1e293b !important;
          font-weight: 500 !important;
        }

        /* Subtitles, labels, and muted text */
        .theme-glass .text-slate-400,
        .theme-glass .text-slate-500,
        .theme-glass .text-gray-400,
        .theme-glass .text-gray-500 {
          color: #334155 !important;
          font-weight: 600 !important;
        }

        /* Section Subtitles & Category Badges */
        .theme-glass section span.uppercase,
        .theme-glass .section-subtitle {
          color: #0369a1 !important;
          font-weight: 800 !important;
          letter-spacing: 0.08em !important;
        }

        /* Featured Highlight Metrics */
        .theme-glass .text-3xl.font-extrabold,
        .theme-glass .text-3xl.font-black {
          color: #0f172a !important;
          font-weight: 900 !important;
        }

        /* Primary Action Buttons: Radiant Sunny Yellow with Deep Slate Text */
        .theme-glass a.rounded-full,
        .theme-glass button.rounded-full {
          background: #facc15 !important;
          color: #0f172a !important;
          box-shadow: 0 10px 25px -4px rgba(234, 179, 8, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.6) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.8) !important;
          font-weight: 800 !important;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        .theme-glass a.rounded-full:hover,
        .theme-glass button.rounded-full:hover {
          transform: translateY(-2px) scale(1.02) !important;
          box-shadow: 0 14px 30px -4px rgba(234, 179, 8, 0.65) !important;
          background: #fde047 !important;
        }

        /* Secondary Action Buttons: Frosted Translucent Glass with Dark Slate Text */
        .theme-glass a.rounded-full.border,
        .theme-glass button.rounded-full.border {
          background: rgba(255, 255, 255, 0.85) !important;
          color: #0f172a !important;
          border: 1.5px solid rgba(255, 255, 255, 0.95) !important;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.15) !important;
          font-weight: 700 !important;
        }
        .theme-glass a.rounded-full.border:hover,
        .theme-glass button.rounded-full.border:hover {
          background: #ffffff !important;
          color: #0f172a !important;
          border-color: #facc15 !important;
        }

        /* Badges, Skills, and Tech Tags */
        .theme-glass .rounded-3xl .rounded-lg,
        .theme-glass .rounded-3xl .rounded-full,
        .theme-glass .rounded-2xl .rounded-lg,
        .theme-glass .rounded-2xl .rounded-full {
          background: rgba(250, 204, 21, 0.22) !important;
          color: #713f12 !important;
          border: 1px solid rgba(250, 204, 21, 0.6) !important;
          font-weight: 700 !important;
        }

        /* Form Inputs & Textareas */
        .theme-glass input,
        .theme-glass textarea {
          background: rgba(255, 255, 255, 0.92) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.95) !important;
          color: #0f172a !important;
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.04) !important;
          border-radius: 16px !important;
          font-weight: 600 !important;
        }
        .theme-glass input::placeholder,
        .theme-glass textarea::placeholder {
          color: #475569 !important;
        }
        .theme-glass input:focus,
        .theme-glass textarea:focus {
          border-color: #facc15 !important;
          box-shadow: 0 0 15px rgba(250, 204, 21, 0.35) !important;
        }
        .theme-glass label {
          color: #0f172a !important;
          font-weight: 700 !important;
        }

        /* Header Navigation */
        .theme-glass header {
          background: rgba(255, 255, 255, 0.75) !important;
          backdrop-filter: blur(36px) saturate(190%) !important;
          border-radius: 9999px !important;
          margin: 16px auto !important;
          max-width: 960px !important;
          box-shadow: 0 15px 35px rgba(59, 130, 246, 0.15), inset 0 1px 1.5px rgba(255, 255, 255, 0.95) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.85) !important;
        }
        .theme-glass header a,
        .theme-glass header span {
          color: #0f172a !important;
          font-weight: 700 !important;
        }
        .theme-glass header a:hover {
          color: #ca8a04 !important;
        }

        /* Sidebar & Split Screen Panels */
        .theme-glass aside,
        .theme-glass .sidebar-nav-panel,
        .theme-glass .split-identity-panel {
          background: rgba(255, 255, 255, 0.72) !important;
          backdrop-filter: blur(36px) saturate(190%) !important;
          -webkit-backdrop-filter: blur(36px) saturate(190%) !important;
          border-right: 1.5px solid rgba(255, 255, 255, 0.85) !important;
          box-shadow: 0 20px 45px -10px rgba(59, 130, 246, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.95) !important;
          color: #0f172a !important;
        }
        .theme-glass aside a,
        .theme-glass aside span,
        .theme-glass .sidebar-nav-panel a,
        .theme-glass .sidebar-nav-panel span,
        .theme-glass .split-identity-panel a,
        .theme-glass .split-identity-panel span {
          color: #0f172a !important;
          font-weight: 600 !important;
        }
        .theme-glass aside h1,
        .theme-glass .sidebar-nav-panel h1,
        .theme-glass .split-identity-panel h1 {
          color: #0f172a !important;
          font-weight: 900 !important;
        }
        .theme-glass aside p,
        .theme-glass .sidebar-nav-panel p,
        .theme-glass .split-identity-panel p {
          color: #1e293b !important;
          font-weight: 500 !important;
        }

        /* Footer */
        .theme-glass footer,
        .theme-glass .portfolio-footer {
          background: rgba(255, 255, 255, 0.65) !important;
          backdrop-filter: blur(28px) !important;
          border-top: 1.5px solid rgba(255, 255, 255, 0.85) !important;
          color: #1e293b !important;
        }
        .theme-glass footer p,
        .theme-glass footer span,
        .theme-glass .portfolio-footer p,
        .theme-glass .portfolio-footer span {
          color: #334155 !important;
          font-weight: 500 !important;
        }
        .theme-glass footer a,
        .theme-glass .portfolio-footer a {
          color: #0f172a !important;
          font-weight: 800 !important;
        }

        /* ========================================================================== */
        /* DYNAMIC USER CUSTOMIZATION OVERRIDES (Highest Specificity)                 */
        /* Ensures Colors and Fonts modified in editor are ALWAYS respected!         */
        /* ========================================================================== */
        .portfolio-canvas-root {
          background-color: ${colors.background} !important;
          color: ${colors.text} !important;
          font-family: '${fonts.bodyFont}', sans-serif !important;
          font-size: ${fonts.sizeScale || 1}rem !important;
          ${fonts.letterSpacing ? `letter-spacing: ${fonts.letterSpacing} !important;` : ''}
        }

        .portfolio-canvas-root h1,
        .portfolio-canvas-root h2,
        .portfolio-canvas-root h3,
        .portfolio-canvas-root h4,
        .portfolio-canvas-root .font-heading {
          font-family: '${fonts.headingFont}', sans-serif !important;
          ${fonts.headingWeight ? `font-weight: ${fonts.headingWeight} !important;` : ''}
          color: ${colors.text} !important;
        }

        .portfolio-canvas-root p,
        .portfolio-canvas-root span,
        .portfolio-canvas-root li,
        .portfolio-canvas-root label,
        .portfolio-canvas-root input,
        .portfolio-canvas-root textarea {
          font-family: '${fonts.bodyFont}', sans-serif !important;
        }

        .portfolio-canvas-root code,
        .portfolio-canvas-root pre,
        .portfolio-canvas-root .font-mono {
          font-family: '${fonts.codeFont || 'Fira Code'}', monospace !important;
        }

        /* User Customized Primary Buttons */
        .portfolio-canvas-root a.rounded-full:not(.border),
        .portfolio-canvas-root button.rounded-full:not(.border) {
          background-color: ${colors.primary} !important;
          color: ${colors.buttonText || '#ffffff'} !important;
          box-shadow: 0 10px 25px -4px ${colors.glow || colors.primary}80 !important;
        }

        /* User Customized Secondary/Bordered Buttons */
        .portfolio-canvas-root a.rounded-full.border,
        .portfolio-canvas-root button.rounded-full.border {
          background-color: ${colors.surface} !important;
          color: ${portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.text} !important;
          border-color: ${colors.border} !important;
        }

      `}</style>

      {/* 3D Background Canvas */}
      <Hero3DCanvas
        colors={colors}
        geometryType={threeDConfig.heroGeometry}
        particleCount={threeDConfig.particleCount}
        interactiveParticles={threeDConfig.interactiveParticles}
        bloomIntensity={threeDConfig.bloomIntensity}
        glassReflectivity={threeDConfig.glassReflectivity}
        wireframe={threeDConfig.wireframe}
        speed={threeDConfig.speed}
        geometryColor={threeDConfig.geometryColor}
        particleColor={threeDConfig.particleColor}
        theme={portfolio.theme}
      />

      <div className={layout === 'split' ? (!isMobile && !isTablet ? 'lg:flex min-h-screen' : 'min-h-screen') : ''}>
        {/* Persistent Left Sidebar for 'sidebar' layout preset */}
        {layout === 'sidebar' && !isMobile && !isTablet && (
          <aside
            className="sidebar-nav-panel hidden md:flex w-72 fixed left-0 top-0 bottom-0 z-40 border-r backdrop-blur-2xl flex-col justify-between p-8 overflow-y-auto transition-colors"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <div className="space-y-8">
              <a
                href="#hero"
                onClick={(e) => scrollToSection(e, 'hero')}
                className="flex items-center gap-2.5 font-bold text-xl tracking-tight"
                style={{ fontFamily: fonts.headingFont }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shadow-lg"
                  style={{ backgroundColor: colors.primary, boxShadow: `0 0 10px ${colors.glow}` }}
                />
                <span>{fullName.split(' ')[0]}<span style={{ color: colors.primary }}>.</span></span>
              </a>

              <div
                className="flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer group transition hover:scale-[1.02]"
                onClick={() => setShowAvatarModal(true)}
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <img
                  src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                  alt={fullName}
                  className="w-12 h-12 rounded-full object-cover shadow shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate" style={{ color: colors.text }}>{fullName}</div>
                  <div className="text-xs truncate opacity-80" style={{ color: colors.textMuted }}>{profession}</div>
                </div>
              </div>

              <nav className="flex flex-col gap-1.5 text-sm font-medium">
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    className="px-3.5 py-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer flex items-center justify-between group"
                    style={{ color: colors.text }}
                  >
                    <span>{item.label}</span>
                    <span className="text-xs opacity-40 group-hover:opacity-100 transition-opacity">→</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="space-y-4 pt-6 border-t" style={{ borderColor: colors.border }}>
              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, 'contact')}
                className="w-full py-2.5 rounded-full text-xs font-semibold shadow-md transition transform hover:-translate-y-0.5 flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: colors.primary,
                  color: colors.buttonText,
                  boxShadow: `0 8px 20px -4px ${colors.glow}`,
                }}
              >
                Get In Touch
              </a>
              <div className="text-[11px] text-center" style={{ color: colors.textMuted }}>
                © {new Date().getFullYear()} {fullName.split(' ')[0]}
              </div>
            </div>
          </aside>
        )}

        {/* Sticky Left Identity Panel for 'split' layout preset */}
        {layout === 'split' && !isMobile && !isTablet && (
          <div
            className="split-identity-panel hidden lg:flex w-5/12 h-screen sticky top-0 flex-col justify-between p-12 border-r backdrop-blur-2xl z-20 overflow-y-auto"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <div className="space-y-8">
              <a
                href="#hero"
                onClick={(e) => scrollToSection(e, 'hero')}
                className="flex items-center gap-2.5 font-bold text-2xl tracking-tight"
                style={{ fontFamily: fonts.headingFont }}
              >
                <span
                  className="w-3 h-3 rounded-full shadow-lg"
                  style={{ backgroundColor: colors.primary, boxShadow: `0 0 10px ${colors.glow}` }}
                />
                <span>{fullName.split(' ')[0]}<span style={{ color: colors.primary }}>.</span></span>
              </a>

              {/* Spotlight Avatar */}
              <div className="relative group cursor-pointer w-44 h-44" onClick={() => setShowAvatarModal(true)}>
                {portfolio.theme === 'lux-glass' && (
                  <div className="absolute -inset-4 rounded-full lux-crescent-ring pointer-events-none z-10" />
                )}
                <div
                  className="absolute -inset-3 rounded-full opacity-70 blur-xl transition duration-500 group-hover:opacity-100 animate-pulse"
                  style={{ background: `radial-gradient(circle, ${colors.primary} 0%, ${colors.secondary} 100%)` }}
                />
                <div
                  className="relative w-full h-full rounded-full p-1.5 shadow-2xl backdrop-blur-2xl border-2 transition transform group-hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${colors.primary}33 0%, ${colors.secondary}33 100%)`,
                    borderColor: colors.border,
                  }}
                >
                  <img
                    src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                    alt={fullName}
                    className="w-full h-full object-cover rounded-full shadow-inner"
                  />
                  {isEditable && (
                    <div className="absolute inset-0 rounded-full bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition text-xs font-semibold gap-1">
                      <Camera className="w-4 h-4" />
                      <span>Change</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl font-extrabold tracking-tight" style={{ fontFamily: fonts.headingFont }}>
                  {fullName}
                </h1>
                <div className="text-lg font-semibold" style={{ color: colors.primary }}>
                  {profession}
                </div>
                <p className="text-sm leading-relaxed max-w-sm" style={{ color: colors.textMuted }}>
                  {bio}
                </p>
              </div>

              {/* Quick navigation anchor pills */}
              <nav className="flex flex-col gap-2 pt-2">
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    className="flex items-center gap-3 text-sm font-medium py-1.5 hover:opacity-80 transition cursor-pointer"
                    style={{ color: colors.text }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.primary }} />
                    <span>{item.label}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="pt-8 border-t space-y-4" style={{ borderColor: colors.border }}>
              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, 'contact')}
                className="w-full py-3 rounded-full text-xs font-semibold shadow-lg transition transform hover:-translate-y-0.5 flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: colors.primary,
                  color: colors.buttonText,
                  boxShadow: `0 8px 20px -4px ${colors.glow}`,
                }}
              >
                Get In Touch
              </a>
              <div className="text-xs text-center" style={{ color: colors.textMuted }}>
                © {new Date().getFullYear()} {fullName}. All rights reserved.
              </div>
            </div>
          </div>
        )}

        {/* Content Wrapper */}
        <div className={layout === 'split' ? 'flex-1 min-w-0' : (layout === 'sidebar' && !isMobile && !isTablet) ? 'flex-1 min-w-0 md:ml-72' : 'flex-1 min-w-0'}>
          {/* Navigation Bar (hidden on desktop if sidebar or split layout is active) */}
          <header
            className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${
              (layout === 'split' || layout === 'sidebar') && !isMobile && !isTablet ? 'hidden' : ''
            }`}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3">
              <a
                href="#hero"
                onClick={(e) => {
                  scrollToSection(e, 'hero');
                  setIsMobileNavOpen(false);
                }}
                className="flex items-center gap-1.5 sm:gap-2 font-bold text-sm sm:text-base md:text-lg tracking-tight shrink-0 group"
                style={{ fontFamily: fonts.headingFont }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shadow-lg shrink-0 transition-transform group-hover:scale-125"
                  style={{ backgroundColor: colors.primary, boxShadow: `0 0 10px ${colors.glow}` }}
                />
                <span className="truncate max-w-[110px] sm:max-w-[160px] md:max-w-[220px]">
                  {fullName.split(' ')[0]}
                  <span style={{ color: colors.primary }}>.</span>
                </span>
              </a>

              {/* Horizontal Navigation Options Bar - Fluid, Responsive & Active Indicator */}
              {!isMobileNav && (
                <nav
                  className="flex items-center gap-1.5 sm:gap-2 md:gap-3 lg:gap-4 xl:gap-5 text-xs lg:text-sm font-medium overflow-x-auto no-scrollbar shrink min-w-0 py-1"
                  style={{
                    WebkitMaskImage: 'linear-gradient(to right, black calc(100% - 16px), transparent)',
                  }}
                >
                  {navItems.map((item) => {
                    const isActive = activeNavId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => scrollToSection(e, item.id)}
                        className={`hover:opacity-100 transition capitalize cursor-pointer font-medium whitespace-nowrap shrink-0 py-1 px-1.5 sm:px-2 rounded-lg ${
                          isActive ? 'font-bold' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{
                          color: isActive ? colors.primary : colors.textMuted,
                          backgroundColor: isActive ? `${colors.primary}18` : 'transparent',
                        }}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </nav>
              )}

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <a
                  href="#contact"
                  onClick={(e) => {
                    scrollToSection(e, 'contact');
                    setIsMobileNavOpen(false);
                  }}
                  className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold shadow-md transition transform hover:-translate-y-0.5 cursor-pointer shrink-0 whitespace-nowrap"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.buttonText,
                    boxShadow: `0 8px 20px -4px ${colors.glow}`,
                  }}
                >
                  <span>{containerWidth < 740 ? 'Contact' : 'Get In Touch'}</span>
                </a>

                {/* Mobile Menu Hamburger Toggle (Only on narrow mobile < 600px) */}
                {isMobileNav && (
                  <button
                    type="button"
                    onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
                    className="p-2 rounded-full border transition flex items-center justify-center cursor-pointer shrink-0 hover:opacity-80 active:scale-95"
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.text,
                    }}
                    title={isMobileNavOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                    aria-label="Toggle navigation menu"
                  >
                    {isMobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Navigation Drawer with frosted backdrop and smooth animation */}
            {isMobileNav && isMobileNavOpen && (
              <div
                className="border-t px-4 py-3 space-y-1 backdrop-blur-2xl transition-all shadow-xl animate-in slide-in-from-top-2 duration-200"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                {navItems.map((item) => {
                  const isActive = activeNavId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        scrollToSection(e, item.id);
                        setIsMobileNavOpen(false);
                      }}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                      style={{
                        color: isActive ? colors.primary : colors.text,
                        backgroundColor: isActive ? `${colors.primary}18` : 'transparent',
                        fontWeight: isActive ? '700' : '500',
                      }}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs opacity-40">→</span>
                    </a>
                  );
                })}
              </div>
            )}
          </header>

          <main className={`relative z-10 mx-auto ${isNarrowContainer ? 'px-3 py-4' : 'px-4 sm:px-6 py-8 sm:py-16'} flex flex-col gap-10 sm:gap-20 md:gap-32 w-full max-w-full overflow-x-hidden ${
            layout === 'minimal' ? 'max-w-3xl py-6 sm:py-12' : layout === 'sidebar' ? 'max-w-5xl' : layout === 'split' ? 'max-w-5xl py-6 sm:py-10' : 'max-w-6xl'
          }`}>
            {/* HERO SECTION */}
            {isSectionVisible('hero') && (
              layout === 'creative' ? (
                <section id="hero" style={{ order: getSectionOrder('hero') }} className={`${isMobile ? 'min-h-0 pt-4 pb-8' : 'min-h-[85vh] pt-10'} flex flex-col justify-start items-center text-center max-w-4xl mx-auto space-y-5 sm:space-y-8 w-full overflow-hidden`}>
                  <div className="relative group cursor-pointer" onClick={() => setShowAvatarModal(true)}>
                    {portfolio.theme === 'lux-glass' && (
                      <div className={`absolute ${isMobile ? '-inset-3' : '-inset-5'} rounded-full lux-crescent-ring pointer-events-none z-10`} />
                    )}
                    <div
                      className={`absolute ${isMobile ? '-inset-2' : '-inset-4'} rounded-full opacity-80 blur-2xl transition duration-500 group-hover:opacity-100 animate-pulse`}
                      style={{ background: `radial-gradient(circle, ${colors.primary} 0%, ${colors.secondary} 100%)` }}
                    />
                    <div
                      className={`relative ${isMobile ? 'w-32 h-32' : 'w-48 h-48 md:w-56 md:h-56'} rounded-full p-1.5 sm:p-2 shadow-2xl backdrop-blur-2xl border-2 transition transform group-hover:scale-105`}
                      style={{
                        background: `linear-gradient(135deg, ${colors.primary}33 0%, ${colors.secondary}33 100%)`,
                        borderColor: colors.border,
                      }}
                    >
                      <img
                        src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                        alt={fullName}
                        className="w-full h-full object-cover rounded-full shadow-inner"
                      />
                      {isEditable && (
                        <div className="absolute inset-0 rounded-full bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition text-xs font-semibold gap-1">
                          <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
                          <span>Change Photo</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 sm:space-y-4 max-w-3xl">
                    <h1
                      className={`${isMobile ? 'text-3xl sm:text-4xl' : 'text-5xl md:text-8xl'} font-black tracking-tight leading-[1.08]`}
                      style={{ fontFamily: fonts.headingFont, wordBreak: 'keep-all', overflowWrap: 'break-word' }}
                    >
                      Hello, I'm <br />
                      <span
                        className="bg-clip-text text-transparent bg-gradient-to-r"
                        style={{
                          backgroundImage: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 50%, ${colors.accent} 100%)`,
                        }}
                      >
                        {fullName}
                      </span>
                    </h1>

                    <h2
                      className={`${isMobile ? 'text-lg' : 'text-2xl md:text-3xl'} font-semibold opacity-90`}
                      style={{ color: colors.textMuted, fontFamily: fonts.headingFont }}
                    >
                      {profession}
                    </h2>

                    <p
                      className={`${isMobile ? 'text-sm' : 'text-lg md:text-xl'} max-w-2xl mx-auto leading-relaxed`}
                      style={{ color: colors.textMuted }}
                    >
                      {bio}
                    </p>
                  </div>

                  <div className={`flex ${isMobile ? 'flex-col w-full px-4' : 'flex-wrap justify-center'} gap-3 sm:gap-4 pt-2`}>
                    <a
                      href="#projects"
                      onClick={(e) => scrollToSection(e, 'projects')}
                      className={`${isMobile ? 'w-full py-3 justify-center' : 'px-8 py-4'} rounded-full text-sm font-bold shadow-xl transition transform hover:-translate-y-1 flex items-center gap-2 cursor-pointer`}
                      style={{
                        backgroundColor: colors.primary,
                        color: colors.buttonText,
                        boxShadow: `0 14px 28px -6px ${colors.glow}`,
                      }}
                    >
                      <span>Explore Featured Work</span>
                      <Sparkles className="w-4 h-4" />
                    </a>

                    <a
                      href="#contact"
                      onClick={(e) => scrollToSection(e, 'contact')}
                      className={`${isMobile ? 'w-full py-3 justify-center' : 'px-8 py-4'} rounded-full text-sm font-bold border backdrop-blur-md transition hover:bg-white/10 flex items-center gap-2 cursor-pointer`}
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text,
                      }}
                    >
                      <span>Connect With Me</span>
                    </a>
                  </div>

                  {/* Stats Bar */}
                  <div className={`grid grid-cols-3 ${isNarrowContainer ? 'gap-1.5' : 'gap-2 sm:gap-4 md:gap-8'} mt-6 sm:mt-10 w-full max-w-xl mx-auto`}>
                    <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-2.5 sm:p-4'} rounded-2xl border backdrop-blur-md text-center min-w-0 overflow-hidden`} style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                      <div className={`${isNarrowContainer ? 'text-base' : isMobile ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'} font-extrabold`} style={{ color: colors.primary }}>{projects.length}+</div>
                      <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[10px] sm:text-xs'} font-medium truncate`} style={{ color: colors.textMuted }}>Projects</div>
                    </div>
                    <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-2.5 sm:p-4'} rounded-2xl border backdrop-blur-md text-center min-w-0 overflow-hidden`} style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                      <div className={`${isNarrowContainer ? 'text-base' : isMobile ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'} font-extrabold`} style={{ color: colors.secondary }}>{skills.length}+</div>
                      <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[10px] sm:text-xs'} font-medium truncate`} style={{ color: colors.textMuted }}>Skills</div>
                    </div>
                    <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-2.5 sm:p-4'} rounded-2xl border backdrop-blur-md text-center min-w-0 overflow-hidden`} style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                      <div className={`${isNarrowContainer ? 'text-base' : isMobile ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'} font-extrabold`} style={{ color: colors.accent }}>{experiences.length}+</div>
                      <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[10px] sm:text-xs'} font-medium truncate`} style={{ color: colors.textMuted }}>Experience</div>
                    </div>
                  </div>
                </section>
              ) : layout === 'minimal' ? (
                <section id="hero" style={{ order: getSectionOrder('hero') }} className="min-h-[60vh] flex flex-col justify-center items-start pt-8 space-y-6">
                  <div className="flex items-center gap-3">
                    <img
                      src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                      alt={fullName}
                      className="w-16 h-16 rounded-full object-cover border cursor-pointer"
                      onClick={() => setShowAvatarModal(true)}
                      style={{ borderColor: colors.border }}
                    />
                    <div>
                      <div className="font-bold text-lg" style={{ color: colors.text }}>{fullName}</div>
                      <div className="text-xs" style={{ color: colors.textMuted }}>{profession}</div>
                    </div>
                  </div>

                  <h1
                    className={`${isMobile ? 'text-3xl sm:text-4xl' : 'text-4xl md:text-6xl'} font-bold tracking-tight leading-tight`}
                    style={{ fontFamily: fonts.headingFont, wordBreak: 'keep-all', overflowWrap: 'break-word' }}
                  >
                    Crafting scalable, elegant systems and next-generation applications.
                  </h1>

                  <p className="text-sm sm:text-base leading-relaxed max-w-2xl" style={{ color: colors.textMuted }}>
                    {bio}
                  </p>

                  <div className={`flex ${isMobile ? 'flex-col w-full' : 'flex-wrap'} gap-3 pt-2`}>
                    <a
                      href="#projects"
                      onClick={(e) => scrollToSection(e, 'projects')}
                      className={`${isMobile ? 'w-full py-2.5 justify-center' : 'px-6 py-2.5'} rounded-full text-xs font-semibold shadow transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center`}
                      style={{ backgroundColor: colors.primary, color: colors.buttonText }}
                    >
                      View Projects
                    </a>
                    <a
                      href="#contact"
                      onClick={(e) => scrollToSection(e, 'contact')}
                      className={`${isMobile ? 'w-full py-2.5 justify-center' : 'px-6 py-2.5'} rounded-full text-xs font-semibold border transition cursor-pointer flex items-center justify-center`}
                      style={{ borderColor: colors.border, color: colors.text }}
                    >
                      Get In Touch
                    </a>
                  </div>
                </section>
              ) : layout === 'split' ? (
                <section id="hero" style={{ order: getSectionOrder('hero') }} className="pt-4 space-y-8">
                  {/* Stats Bar overview on right column for split screen */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full">
                    <div className="p-3 sm:p-4 rounded-2xl border backdrop-blur-md text-center" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                      <div className={`${isMobile ? 'text-lg sm:text-2xl' : 'text-3xl'} font-extrabold`} style={{ color: colors.primary }}>{projects.length}+</div>
                      <div className="text-[10px] sm:text-xs font-medium" style={{ color: colors.textMuted }}>Projects</div>
                    </div>
                    <div className="p-3 sm:p-4 rounded-2xl border backdrop-blur-md text-center" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                      <div className={`${isMobile ? 'text-lg sm:text-2xl' : 'text-3xl'} font-extrabold`} style={{ color: colors.secondary }}>{skills.length}+</div>
                      <div className="text-[10px] sm:text-xs font-medium" style={{ color: colors.textMuted }}>Skills</div>
                    </div>
                    <div className="p-3 sm:p-4 rounded-2xl border backdrop-blur-md text-center" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
                      <div className={`${isMobile ? 'text-lg sm:text-2xl' : 'text-3xl'} font-extrabold`} style={{ color: colors.accent }}>{experiences.length}+</div>
                      <div className="text-[10px] sm:text-xs font-medium" style={{ color: colors.textMuted }}>Experience</div>
                    </div>
                  </div>
                </section>
              ) : (
                /* Default 2-column Landing / Sidebar Hero */
                <section id="hero" style={{ order: getSectionOrder('hero') }} className={`${isMobile ? 'min-h-0 pt-4 pb-8' : 'min-h-[80vh] pt-10'} flex flex-col justify-start items-start w-full overflow-hidden`}>
                  <div className={isMobile ? 'flex flex-col-reverse items-center text-center gap-5 w-full' : 'grid md:grid-cols-12 gap-8 items-center w-full'}>
                    <div className={isMobile ? 'space-y-4 w-full flex flex-col items-center' : 'md:col-span-8 space-y-6'}>
                      {portfolio.theme === 'creative-creator' ? (
                        <div className="space-y-4">
                          <div className={`flex items-center gap-3 text-sm font-semibold text-slate-500 mb-2 ${isMobile ? 'justify-center' : ''}`}>
                            <span className="text-xs uppercase tracking-wider text-slate-400">CONNECT:</span>
                            <span className="text-slate-700 hover:text-rose-500 transition cursor-pointer">Instagram</span>
                            <span>•</span>
                            <span className="text-slate-700 hover:text-rose-500 transition cursor-pointer">LinkedIn</span>
                            <span>•</span>
                            <span className="text-slate-700 hover:text-rose-500 transition cursor-pointer">Twitter/X</span>
                          </div>
                          <h1
                            className={`${isMobile ? 'text-3xl leading-tight' : 'text-5xl md:text-7xl leading-[1.08]'} font-extrabold tracking-tight text-slate-900`}
                            style={{ fontFamily: fonts.headingFont, wordBreak: 'keep-all', overflowWrap: 'break-word' }}
                          >
                            <span className="inline-block mr-2">👋</span> Hey there,<br />
                            It's <span className="bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-orange-500">{fullName}</span><span className="text-rose-500">.</span>
                          </h1>
                        </div>
                      ) : (
                        <h1
                          className={`${isMobile ? 'text-2xl sm:text-4xl leading-snug' : 'text-3xl sm:text-5xl md:text-7xl leading-[1.08]'} font-extrabold tracking-tight`}
                          style={{ fontFamily: fonts.headingFont, wordBreak: 'keep-all', overflowWrap: 'break-word' }}
                        >
                          Hello, I'm <br />
                          <span
                            className="bg-clip-text text-transparent bg-gradient-to-r inline-block"
                            style={{
                              backgroundImage: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 50%, ${colors.accent} 100%)`,
                              wordBreak: 'keep-all',
                              overflowWrap: 'break-word',
                            }}
                          >
                            {fullName}
                          </span>
                        </h1>
                      )}

                      <h2
                        className={`${isMobile ? 'text-base sm:text-lg' : 'text-xl md:text-2xl'} font-semibold opacity-90`}
                        style={{ color: colors.textMuted, fontFamily: fonts.headingFont }}
                      >
                        {profession}
                      </h2>

                      <p
                        className={`${isMobile ? 'text-sm' : 'text-lg'} max-w-2xl leading-relaxed`}
                        style={{ color: colors.textMuted }}
                      >
                        {portfolio.theme === 'creative-creator'
                          ? (bio || `Welcome to my creative corner! I'm ${fullName}, a passionate ${profession} crafting digital experiences that are visually stunning and user-friendly.`)
                          : (bio || 'Crafting high-performance digital experiences and scalable applications.')}
                      </p>

                      <div className={`flex ${isMobile ? 'flex-col w-full' : 'flex-wrap'} gap-3 sm:gap-4 pt-2`}>
                        {portfolio.theme === 'creative-creator' ? (
                          <>
                            <a
                              href="#contact"
                              onClick={(e) => scrollToSection(e, 'contact')}
                              className={`${isMobile ? 'w-full py-3 justify-center' : 'px-8 py-4'} rounded-full text-sm font-bold text-white shadow-lg transition transform hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer`}
                              style={{
                                background: 'linear-gradient(135deg, #f43f5e 0%, #f97316 100%)',
                                boxShadow: '0 12px 28px -4px rgba(244, 63, 94, 0.4)',
                              }}
                            >
                              <span>Say Hello</span>
                              <span>→</span>
                            </a>
                            <a
                              href="#projects"
                              onClick={(e) => scrollToSection(e, 'projects')}
                              className={`${isMobile ? 'w-full py-3 justify-center' : 'px-8 py-4'} rounded-full text-sm font-bold bg-white text-slate-800 border border-slate-200 shadow-sm transition hover:bg-slate-50 flex items-center gap-2 cursor-pointer`}
                            >
                              <span>My Portfolio</span>
                            </a>
                          </>
                        ) : (
                          <>
                            <a
                              href="#projects"
                              onClick={(e) => scrollToSection(e, 'projects')}
                              className={`${isMobile ? 'w-full py-3 justify-center' : 'px-7 py-3.5'} rounded-full text-sm font-semibold shadow-lg transition transform hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer`}
                              style={{
                                backgroundColor: colors.primary,
                                color: colors.buttonText,
                                boxShadow: `0 12px 25px -5px ${colors.glow}`,
                              }}
                            >
                              <span>Explore Featured Work</span>
                              <Sparkles className="w-4 h-4" />
                            </a>

                            <a
                              href="#contact"
                              onClick={(e) => scrollToSection(e, 'contact')}
                              className={`${isMobile ? 'w-full py-3 justify-center' : 'px-7 py-3.5'} rounded-full text-sm font-semibold border backdrop-blur-md transition hover:bg-white/10 flex items-center gap-2 cursor-pointer`}
                              style={{
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                color: colors.text,
                              }}
                            >
                              <span>Connect With Me</span>
                            </a>

                            {resumePdfUrl && (
                              <a
                                href={formatExternalUrl(resumePdfUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${isMobile ? 'w-full py-3 justify-center' : 'px-6 py-3.5'} rounded-full text-sm font-semibold border backdrop-blur-md transition hover:opacity-90 flex items-center gap-2 cursor-pointer group`}
                                style={{
                                  backgroundColor: colors.surface,
                                  borderColor: colors.primary,
                                  color: colors.primary,
                                }}
                                title="Download or View Resume PDF"
                              >
                                <Download className="w-4 h-4 shrink-0 group-hover:translate-y-0.5 transition-transform" />
                                <span>Resume</span>
                                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Profile Picture Spotlight with Liquid Glass Ring */}
                    <div className={isMobile ? 'flex justify-center w-full mb-2' : 'md:col-span-4 flex justify-center'}>
                      <div className="relative group cursor-pointer" onClick={() => setShowAvatarModal(true)}>
                        {portfolio.theme === 'lux-glass' && (
                          <div className={`absolute ${isMobile ? '-inset-3' : '-inset-5'} rounded-full lux-crescent-ring pointer-events-none z-10`} />
                        )}
                        <div
                          className={`absolute ${isMobile ? '-inset-2' : '-inset-3'} rounded-full opacity-70 blur-xl transition duration-500 group-hover:opacity-100 animate-pulse`}
                          style={{ background: `radial-gradient(circle, ${colors.primary} 0%, ${colors.secondary} 100%)` }}
                        />
                        <div
                          className={`relative ${isNarrowContainer ? 'w-28 h-28' : isMobile ? 'w-36 h-36' : 'w-52 h-52 md:w-60 md:h-60'} rounded-full p-1.5 shadow-2xl backdrop-blur-2xl border-2 transition transform group-hover:scale-105`}
                          style={{
                            background: `linear-gradient(135deg, ${colors.primary}33 0%, ${colors.secondary}33 100%)`,
                            borderColor: colors.border,
                          }}
                        >
                          <img
                            src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                            alt={fullName}
                            className="w-full h-full object-cover rounded-full shadow-inner"
                          />
                          {isEditable && (
                            <div className="absolute inset-0 rounded-full bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition text-xs font-semibold gap-1">
                              <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
                              <span>Change Photo</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats bar */}
                  <div className={`grid grid-cols-3 ${isNarrowContainer ? 'gap-1.5' : 'gap-2 sm:gap-4 md:gap-8'} ${isMobile ? 'mt-5 w-full' : 'mt-8 sm:mt-14 w-full max-w-xl'}`}>
                    <div
                      className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-2.5 sm:p-4'} rounded-2xl border backdrop-blur-md text-center min-w-0 overflow-hidden`}
                      style={{ backgroundColor: colors.card, borderColor: colors.border }}
                    >
                      <div className={`${isNarrowContainer ? 'text-base' : isMobile ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'} font-extrabold`} style={{ color: colors.primary }}>
                        {projects.length}+
                      </div>
                      <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[10px] sm:text-xs'} font-medium truncate`} style={{ color: colors.textMuted }}>
                        Projects
                      </div>
                    </div>

                    <div
                      className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-2.5 sm:p-4'} rounded-2xl border backdrop-blur-md text-center min-w-0 overflow-hidden`}
                      style={{ backgroundColor: colors.card, borderColor: colors.border }}
                    >
                      <div className={`${isNarrowContainer ? 'text-base' : isMobile ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'} font-extrabold`} style={{ color: colors.secondary }}>
                        {skills.length}+
                      </div>
                      <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[10px] sm:text-xs'} font-medium truncate`} style={{ color: colors.textMuted }}>
                        Skills
                      </div>
                    </div>

                    <div
                      className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-2.5 sm:p-4'} rounded-2xl border backdrop-blur-md text-center min-w-0 overflow-hidden`}
                      style={{ backgroundColor: colors.card, borderColor: colors.border }}
                    >
                      <div className={`${isNarrowContainer ? 'text-base' : isMobile ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'} font-extrabold`} style={{ color: colors.accent }}>
                        {experiences.length}+
                      </div>
                      <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[10px] sm:text-xs'} font-medium truncate`} style={{ color: colors.textMuted }}>
                        Experience
                      </div>
                    </div>
                  </div>
                </section>
              )
            )}

        {/* ABOUT ME SECTION */}
        {isSectionVisible('about') && (
          <section id="about" style={{ order: getSectionOrder('about') }} className="space-y-8">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                  Overview
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('about')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.primary }}
                    title="Edit About Me in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit About Me</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                About Me
              </h2>
            </div>

            <div
              className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-3.5' : isMobile ? 'p-5 rounded-2xl space-y-4' : 'p-8 md:p-10 rounded-3xl space-y-6'} border backdrop-blur-xl shadow-xl`}
              style={{ backgroundColor: colors.card, borderColor: colors.border }}
            >
              <p className={`${isMobile ? 'text-sm sm:text-base' : 'text-lg md:text-xl'} leading-relaxed opacity-90`} style={{ color: colors.text }}>
                {aboutMe || bio}
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-4 border-t" style={{ borderColor: colors.border }}>
                {location && (
                  <div className="flex items-center gap-2 text-sm font-medium" style={{ color: colors.textMuted }}>
                    <MapPin className="w-4 h-4 shrink-0" style={{ color: colors.primary }} />
                    <span>{location}</span>
                  </div>
                )}
                {contactEmail && (
                  <div className="flex items-center gap-2 text-sm font-medium" style={{ color: colors.textMuted }}>
                    <Mail className="w-4 h-4 shrink-0" style={{ color: colors.primary }} />
                    <a href={`mailto:${contactEmail}`} className="hover:underline break-all">{contactEmail}</a>
                  </div>
                )}
                {contactPhone && (
                  <div className="flex items-center gap-2 text-sm font-medium" style={{ color: colors.textMuted }}>
                    <Phone className="w-4 h-4 shrink-0" style={{ color: colors.primary }} />
                    <span>{contactPhone}</span>
                  </div>
                )}
                {resumePdfUrl && (
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <FileText className="w-4 h-4 shrink-0" style={{ color: colors.primary }} />
                    <a
                      href={formatExternalUrl(resumePdfUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline font-semibold flex items-center gap-1.5 transition-colors"
                      style={{ color: colors.primary }}
                      title="Download / View Resume PDF"
                    >
                      <span>Resume (PDF)</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* Action Buttons & Social Links */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {resumePdfUrl && (
                  <a
                    href={formatExternalUrl(resumePdfUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl text-xs font-bold border backdrop-blur-md flex items-center gap-2 hover:opacity-90 hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer group"
                    style={{
                      backgroundColor: colors.primary,
                      borderColor: colors.primary,
                      color: colors.buttonText || '#ffffff',
                    }}
                    title="Download / View Resume PDF"
                  >
                    <Download className="w-4 h-4 shrink-0 group-hover:translate-y-0.5 transition-transform" />
                    <span>Download Resume (PDF)</span>
                    <ExternalLink className="w-3 h-3 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                )}
                {socials.linkedin && (
                  <a
                    href={formatExternalUrl(socials.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                  >
                    <Linkedin className="w-4 h-4 text-blue-500" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {socials.twitter && (
                  <a
                    href={formatExternalUrl(socials.twitter)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                  >
                    <Twitter className="w-4 h-4 text-sky-400" />
                    <span>Twitter/X</span>
                  </a>
                )}
                {socials.instagram && (
                  <a
                    href={formatExternalUrl(socials.instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                  >
                    <Instagram className="w-4 h-4 text-pink-500" />
                    <span>Instagram</span>
                  </a>
                )}
                {socials.youtube && (
                  <a
                    href={formatExternalUrl(socials.youtube)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                  >
                    <Youtube className="w-4 h-4 text-red-500" />
                    <span>YouTube</span>
                  </a>
                )}
                {socials.discord && (
                  <a
                    href={formatExternalUrl(socials.discord)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                  >
                    <MessageSquare className="w-4 h-4 text-indigo-400" />
                    <span>Discord</span>
                  </a>
                )}
                {socials.portfolio && (
                  <a
                    href={formatExternalUrl(socials.portfolio)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                  >
                    <Globe className="w-4 h-4 text-emerald-500" />
                    <span>Website</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* SKILLS SECTION */}
        {isSectionVisible('skills') && skills.length > 0 && (
          <section id="skills" style={{ order: getSectionOrder('skills') }} className="space-y-6 sm:space-y-8">
            <div className={`flex ${isMobile ? 'flex-col items-start gap-4' : 'flex-col md:flex-row md:items-end justify-between gap-4'}`}>
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                    Competencies
                  </span>
                  {isEditable && (
                    <button
                      onClick={() => handleQuickEdit('skills')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                      style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.primary }}
                      title="Edit Skills in Content Editor"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit Skills</span>
                    </button>
                  )}
                </div>
                <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                  Skills & Technologies
                </h2>
              </div>

              {/* Category Filter Tabs */}
              {Array.from(new Set(skills.map((s) => s.category || 'General'))).length > 1 && (
                <div className={`flex flex-wrap items-center gap-1.5 sm:gap-2 ${isMobile ? 'w-full' : 'max-w-xl md:justify-end'}`}>
                  {['All', ...Array.from(new Set(skills.map((s) => s.category || 'General')))].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedSkillCategory(cat)}
                      className={`category-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 transform active:scale-95 cursor-pointer ${selectedSkillCategory === cat ? 'active-tab' : ''}`}
                      style={{
                        backgroundColor: selectedSkillCategory === cat ? colors.primary : colors.card,
                        color: selectedSkillCategory === cat ? colors.buttonText : colors.textMuted,
                        border: `1px solid ${selectedSkillCategory === cat ? colors.primary : colors.border}`,
                        boxShadow: selectedSkillCategory === cat ? `0 4px 14px -2px ${colors.glow}` : 'none',
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={`grid ${isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-3 sm:gap-4`}>
              {skills
                .filter((s) => selectedSkillCategory === 'All' || (s.category || 'General') === selectedSkillCategory)
                .map((skill, i) => (
                  <div
                    key={i}
                    className="px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 ease-out transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-between gap-3"
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full transition-transform duration-300 group-hover:scale-125 shrink-0 block"
                        style={{
                          backgroundColor: portfolio.theme === 'skeomorphism' ? '#ffd700' : colors.primary,
                          boxShadow: portfolio.theme === 'skeomorphism' ? '0 0 10px #ffd700' : `0 0 10px ${colors.glow}`,
                        }}
                      />
                      <span className="font-semibold text-sm tracking-tight truncate">{skill.name}</span>
                    </div>
                    {skill.category && (
                      <span
                        className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider transition-colors duration-300 shrink-0 border shadow-xs"
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.text,
                        }}
                      >
                        {skill.category}
                      </span>
                    )}
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* WORK EXPERIENCE */}
        {isSectionVisible('experience') && (
          <section id="experience" style={{ order: getSectionOrder('experience') }} className="space-y-8">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                  Track Record
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('experience')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.primary }}
                    title="Edit Experience in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Experience</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                Work Experience
              </h2>
            </div>

            <div className={`relative border-l-2 ${isMobile ? 'pl-4 sm:pl-6 space-y-8 ml-2' : 'pl-6 md:pl-10 space-y-12'}`} style={{ borderColor: colors.border }}>
              {experiences.map((exp) => (
                <div key={exp.id} className="relative group">
                  {/* Timeline dot */}
                  <div
                    className={`absolute ${isMobile ? '-left-[23px] sm:-left-[31px]' : '-left-[31px] md:-left-[47px]'} top-1.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border-2 transition transform group-hover:scale-125`}
                    style={{
                      backgroundColor: colors.background,
                      borderColor: colors.primary,
                      boxShadow: `0 0 10px ${colors.glow}`,
                    }}
                  />

                  <div
                    className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-2.5' : isMobile ? 'p-4 sm:p-5 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-3 sm:space-y-4`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold" style={{ fontFamily: fonts.headingFont }}>
                          {exp.role}
                        </h3>
                        <div className="text-xs sm:text-sm font-medium" style={{ color: colors.primary }}>
                          {exp.company} {exp.location && `• ${exp.location}`}
                        </div>
                      </div>
                      <span
                        className="px-3 py-1 rounded-full text-xs font-semibold border shrink-0 self-start sm:self-auto shadow-xs"
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.text,
                        }}
                      >
                        {exp.startDate} - {exp.endDate}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                      {exp.description}
                    </p>

                    {exp.highlights && exp.highlights.length > 0 && (
                      <ul className="space-y-1.5 text-xs sm:text-sm pl-4 list-disc" style={{ color: colors.text }}>
                        {exp.highlights.map((h, hIdx) => (
                          <li key={hIdx} className="leading-relaxed">{h}</li>
                        ))}
                      </ul>
                    )}

                    {exp.technologies && exp.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-1">
                        {exp.technologies.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold border shadow-xs"
                            style={{
                              backgroundColor: colors.surface,
                              borderColor: colors.border,
                              color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.text,
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FEATURED PROJECTS */}
        {isSectionVisible('projects') && (
          <section id="projects" style={{ order: getSectionOrder('projects') }} className="space-y-8">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                  Case Studies
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('projects')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.primary }}
                    title="Edit Projects in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Projects</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                Featured Projects
              </h2>
            </div>

            <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-1 md:grid-cols-2 gap-8'}`}>
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className={`rounded-3xl border overflow-hidden backdrop-blur-xl shadow-xl flex flex-col group transition transform ${isMobile ? '' : 'hover:-translate-y-2'} hover:shadow-2xl`}
                  style={{ backgroundColor: colors.card, borderColor: colors.border }}
                >
                  {/* Cover Image & Upload Trigger */}
                  <div className={`relative ${isMobile ? 'h-48' : 'h-60'} overflow-hidden bg-slate-900 group`}>
                    <img
                      src={proj.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800'}
                      alt={proj.title}
                      className="w-full h-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

                    {/* Top Status & Change Image Button */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                      {proj.featured ? (
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg backdrop-blur-md"
                          style={{ backgroundColor: `${colors.primary}ee`, color: colors.buttonText || '#ffffff' }}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Featured</span>
                        </span>
                      ) : (
                        <span />
                      )}

                      {isEditable && (
                        <div>
                          <input
                            type="file"
                            id={`renderer-card-img-${proj.id}`}
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleProjectImageUpload(proj.id, f);
                            }}
                          />
                          <label
                            htmlFor={`renderer-card-img-${proj.id}`}
                            className="px-3 py-1.5 rounded-xl bg-black/75 hover:bg-black/95 text-white text-xs font-semibold backdrop-blur-md cursor-pointer flex items-center gap-1.5 border border-white/20 transition shadow-lg hover:scale-105"
                            title="Upload project cover image directly from your computer"
                          >
                            <Camera className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Change Image</span>
                          </label>
                        </div>
                      )}
                    </div>

                    {/* Quick Link Pill Overlay */}
                    <div className="absolute bottom-4 right-4 flex items-center gap-2 z-10">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-white text-xs font-bold backdrop-blur-md shadow-lg flex items-center gap-1.5 transition hover:brightness-110"
                          style={{ backgroundColor: colors.primary }}
                        >
                          <span>Live App</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-white/20 hover:bg-white/40 text-white backdrop-blur-md transition shadow-lg"
                          title="View GitHub Repository"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className={`${isNarrowContainer ? 'p-3.5 space-y-3' : isMobile ? 'p-5 space-y-4' : 'p-6 md:p-8 space-y-5'} flex-1 flex flex-col justify-between`}>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <h3 className="text-xl md:text-2xl font-bold tracking-tight" style={{ fontFamily: fonts.headingFont }}>
                            {proj.title}
                          </h3>
                          {proj.subtitle && (
                            <p className="text-sm font-semibold tracking-wide" style={{ color: colors.primary }}>
                              {proj.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Description / Bullet Points */}
                      {proj.description && (
                        <div className="space-y-2 text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                          {(() => {
                            const raw = proj.description || '';
                            const bullets: string[] = [];
                            const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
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
                            const items = bullets.length > 0 ? bullets : [raw];
                            const bulletDotColor = (() => {
                              if (portfolio.theme === 'skeomorphism') return '#ffd700';
                              if (portfolio.theme === 'neomorphism') return '#df8c66';
                              if (portfolio.theme === 'developer') return '#10b981';
                              if (portfolio.theme === 'pure-clay') return '#2563eb';
                              if (portfolio.theme === 'midnight-glass' || portfolio.theme === 'liquid-glass' || portfolio.theme === 'spatial-ui') return '#38bdf8';
                              if (portfolio.theme === 'obsidian-crystal') return '#a855f7';
                              if (portfolio.theme === 'royal-violet') return '#c084fc';
                              if (colors.card && (colors.card === colors.primary || colors.primary === '#1b3b2b' || colors.primary === '#000000')) {
                                return colors.accent || '#ffd700';
                              }
                              return colors.primary || '#3b82f6';
                            })();

                            return items.map((bullet, bIdx) => (
                              <div key={bIdx} className="flex items-start gap-2.5">
                                <span
                                  className="project-bullet-dot w-2 h-2 rounded-full mt-2 shrink-0"
                                  style={{
                                    backgroundColor: bulletDotColor,
                                    boxShadow: `0 0 6px ${bulletDotColor}aa`,
                                  }}
                                />
                                <span className="leading-relaxed">{bullet.replace(/^[•\-*·\u2022]\s*/, '')}</span>
                              </div>
                            ));
                          })()}
                        </div>
                      )}

                      {/* Key Impact Metrics */}
                      {proj.metrics && (
                        <div
                          className="text-xs font-semibold px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5"
                          style={{ backgroundColor: `${colors.primary}18`, color: colors.primary }}
                        >
                          <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{proj.metrics}</span>
                        </div>
                      )}

                      {/* Technologies Chips */}
                      {proj.technologies && proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {proj.technologies.map((t, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold border shadow-xs"
                              style={{
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.text,
                              }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Prominent Action Bar: Live Demo & Source Code */}
                    <div className="pt-4 border-t flex flex-wrap items-center gap-3" style={{ borderColor: `${colors.border}60` }}>
                      {proj.liveUrl ? (
                        <a
                          href={proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[130px] px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition transform hover:-translate-y-0.5"
                          style={{
                            backgroundColor: colors.primary,
                            color: colors.buttonText || '#ffffff',
                          }}
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Live Project Demo</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : isEditable ? (
                        <div
                          className="flex-1 min-w-[130px] px-4 py-2 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 border border-dashed opacity-75"
                          style={{ borderColor: colors.border, color: colors.textMuted }}
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Live link can be added in editor</span>
                        </div>
                      ) : null}

                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 border transition hover:bg-slate-500/10"
                          style={{
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                            color: colors.text,
                          }}
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>Source Code</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CODING PROFILES (GitHub & LeetCode) */}
        {isSectionVisible('codingStats') && (
          <section id="codingStats" style={{ order: getSectionOrder('codingStats') }} className="space-y-8">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                  Metrics & Open Source
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('codingStats')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.primary }}
                    title="Edit Profiles in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Profiles</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                Coding Profiles & Activity
              </h2>
            </div>

            {(codingStats?.github || codingStats?.leetcode || codingStats?.codeforces || (codingStats?.customProfiles && codingStats.customProfiles.length > 0)) ? (
              <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
                {codingStats.github && (
                  <div
                    className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-3.5' : isMobile ? 'p-5 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-4`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Github className="w-6 h-6 shrink-0" style={{ color: colors.primary }} />
                        <div>
                          <h4 className="font-bold text-lg">GitHub Statistics</h4>
                          <p className="text-xs" style={{ color: colors.textMuted }}>@{codingStats.github.username}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 shrink-0">
                        Active
                      </span>
                    </div>

                    <div className={`grid grid-cols-3 ${isNarrowContainer ? 'gap-1.5' : 'gap-2 sm:gap-3'} pt-2 text-center`}>
                      <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-3'} rounded-xl bg-white/5 border border-white/5 min-w-0 overflow-hidden`}>
                        <div className={`${isNarrowContainer ? 'text-base' : 'text-xl'} font-bold`}>{codingStats.github.totalRepos}</div>
                        <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[11px]'} truncate`} style={{ color: colors.textMuted }}>{isNarrowContainer ? 'Repos' : 'Repositories'}</div>
                      </div>
                      <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-3'} rounded-xl bg-white/5 border border-white/5 min-w-0 overflow-hidden`}>
                        <div className={`${isNarrowContainer ? 'text-base' : 'text-xl'} font-bold`}>{codingStats.github.totalStars}</div>
                        <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[11px]'} truncate`} style={{ color: colors.textMuted }}>{isNarrowContainer ? 'Stars' : 'Stars Earned'}</div>
                      </div>
                      <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-3'} rounded-xl bg-white/5 border border-white/5 min-w-0 overflow-hidden`}>
                        <div className={`${isNarrowContainer ? 'text-base' : 'text-xl'} font-bold`}>{codingStats.github.contributions}</div>
                        <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[11px]'} truncate`} style={{ color: colors.textMuted }}>{isNarrowContainer ? 'Contribs' : 'Contributions'}</div>
                      </div>
                    </div>
                  </div>
                )}

                {codingStats.leetcode && (
                  <div
                    className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-3.5' : isMobile ? 'p-5 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-4`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Code2 className="w-6 h-6 shrink-0" style={{ color: colors.secondary }} />
                        <div>
                          <h4 className="font-bold text-lg">LeetCode Performance</h4>
                          <p className="text-xs" style={{ color: colors.textMuted }}>@{codingStats.leetcode.username}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 shrink-0">
                        Rank #{codingStats.leetcode.ranking.toLocaleString()}
                      </span>
                    </div>

                    <div className={`grid grid-cols-3 ${isNarrowContainer ? 'gap-1.5' : 'gap-2 sm:gap-3'} pt-2 text-center`}>
                      <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-3'} rounded-xl bg-white/5 border border-white/5 min-w-0 overflow-hidden`}>
                        <div className={`${isNarrowContainer ? 'text-base' : 'text-xl'} font-bold text-emerald-400`}>{codingStats.leetcode.easySolved}</div>
                        <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[11px]'} truncate`} style={{ color: colors.textMuted }}>Easy</div>
                      </div>
                      <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-3'} rounded-xl bg-white/5 border border-white/5 min-w-0 overflow-hidden`}>
                        <div className={`${isNarrowContainer ? 'text-base' : 'text-xl'} font-bold text-amber-400`}>{codingStats.leetcode.mediumSolved}</div>
                        <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[11px]'} truncate`} style={{ color: colors.textMuted }}>Medium</div>
                      </div>
                      <div className={`${isNarrowContainer ? 'p-1.5 py-2' : 'p-3'} rounded-xl bg-white/5 border border-white/5 min-w-0 overflow-hidden`}>
                        <div className={`${isNarrowContainer ? 'text-base' : 'text-xl'} font-bold text-rose-400`}>{codingStats.leetcode.hardSolved}</div>
                        <div className={`${isNarrowContainer ? 'text-[9px]' : 'text-[11px]'} truncate`} style={{ color: colors.textMuted }}>Hard</div>
                      </div>
                    </div>
                  </div>
                )}

                {codingStats.codeforces && (
                  <div
                    className={`${isMobile ? 'p-5 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-4`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Code2 className="w-6 h-6" style={{ color: colors.accent }} />
                        <div>
                          <h4 className="font-bold text-lg">Codeforces Activity</h4>
                          <p className="text-xs" style={{ color: colors.textMuted }}>@{codingStats.codeforces.username}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-400 capitalize">
                        {codingStats.codeforces.rank}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 text-center">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <div className="text-xl font-bold text-cyan-400">{codingStats.codeforces.rating}</div>
                        <div className="text-[11px]" style={{ color: colors.textMuted }}>Max Rating</div>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <div className="text-xl font-bold capitalize">{codingStats.codeforces.rank}</div>
                        <div className="text-[11px]" style={{ color: colors.textMuted }}>Current Division</div>
                      </div>
                    </div>
                  </div>
                )}

                {codingStats.customProfiles?.map((cp) => (
                  <div
                    key={cp.id}
                    className={`${isMobile ? 'p-5 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-4`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Code2 className="w-6 h-6" style={{ color: colors.primary }} />
                        <div>
                          <h4 className="font-bold text-lg">{cp.platformName}</h4>
                          <p className="text-xs" style={{ color: colors.textMuted }}>@{cp.username}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                        Verified
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 text-center">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <div className="text-xl font-bold">{cp.metricValue1 || '—'}</div>
                        <div className="text-[11px]" style={{ color: colors.textMuted }}>{cp.metricLabel1 || 'Rating'}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                        <div className="text-xl font-bold">{cp.metricValue2 || '—'}</div>
                        <div className="text-[11px]" style={{ color: colors.textMuted }}>{cp.metricLabel2 || 'Rank'}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="p-8 md:p-10 rounded-3xl border border-dashed backdrop-blur-xl text-center space-y-4"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <div
                  className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center border shadow-xs"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.primary }}
                >
                  <Code2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Connect Your Developer Profiles</h4>
                  <p className="text-sm max-w-md mx-auto" style={{ color: colors.textMuted }}>
                    Showcase your open-source contributions, GitHub repositories, and LeetCode problem-solving rankings.
                  </p>
                </div>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('codingStats')}
                    className="px-5 py-2.5 rounded-full text-xs font-bold shadow-md transition transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer"
                    style={{ backgroundColor: colors.primary, color: colors.buttonText }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Configure Coding Profiles</span>
                  </button>
                )}
              </div>
            )}
          </section>
        )}

        {/* EDUCATION */}
        {isSectionVisible('education') && (
          <section id="education" style={{ order: getSectionOrder('education') }} className="space-y-8">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                  Academics
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('education')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.primary }}
                    title="Edit Education in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Education</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                Education
              </h2>
            </div>

            {educations.length > 0 ? (
              <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
                {educations.map((edu) => (
                  <div
                    key={edu.id}
                    className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-2.5' : isMobile ? 'p-4 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-3`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-bold text-base sm:text-lg" style={{ fontFamily: fonts.headingFont }}>
                        {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                      </h4>
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 self-start sm:self-auto shadow-xs"
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.text,
                        }}
                      >
                        {edu.startDate} - {edu.endDate}
                      </span>
                    </div>
                    <div className="text-sm font-semibold" style={{ color: colors.primary }}>
                      {edu.institution} {edu.location && `• ${edu.location}`}
                    </div>
                    {edu.grade && (
                      <p className="text-xs font-semibold opacity-90" style={{ color: colors.accent }}>
                        Grade / GPA: {edu.grade}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="p-8 md:p-10 rounded-3xl border border-dashed backdrop-blur-xl text-center space-y-4"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <div
                  className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center border shadow-xs"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.primary }}
                >
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Add Your Academic Credentials</h4>
                  <p className="text-sm max-w-md mx-auto" style={{ color: colors.textMuted }}>
                    Include your universities, degrees, major courses, and academic honors.
                  </p>
                </div>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('education')}
                    className="px-5 py-2.5 rounded-full text-xs font-bold shadow-md transition transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer"
                    style={{ backgroundColor: colors.primary, color: colors.buttonText }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>+ Add Education</span>
                  </button>
                )}
              </div>
            )}
          </section>
        )}

        {/* CERTIFICATIONS */}
        {isSectionVisible('certifications') && (
          <section id="certifications" style={{ order: getSectionOrder('certifications') }} className="space-y-8">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.secondary }}>
                  Credentials
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('certifications')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.secondary }}
                    title="Edit Certifications in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Certifications</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                Certifications & Licensures
              </h2>
            </div>

            {certifications.length > 0 ? (
              <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-2' : isMobile ? 'p-4 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-3 flex justify-between items-center gap-3 sm:gap-4`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="space-y-1 min-w-0">
                      <h4 className="font-bold text-base sm:text-lg truncate" style={{ fontFamily: fonts.headingFont }}>{cert.name}</h4>
                      <p className="text-xs sm:text-sm truncate" style={{ color: colors.textMuted }}>{cert.issuer} • {cert.issueDate}</p>
                      {cert.description && (
                        <p className="text-xs line-clamp-2 leading-relaxed mt-1" style={{ color: colors.text }}>{cert.description}</p>
                      )}
                    </div>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 rounded-2xl border hover:bg-white/10 transition shadow-xs shrink-0"
                        style={{ borderColor: colors.border, color: colors.secondary }}
                        title="Verify Credential"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="p-8 md:p-10 rounded-3xl border border-dashed backdrop-blur-xl text-center space-y-4"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <div
                  className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center border shadow-xs"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.secondary }}
                >
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Add Your Industry Certifications</h4>
                  <p className="text-sm max-w-md mx-auto" style={{ color: colors.textMuted }}>
                    Verify your skill proficiency with cloud certs, course diplomas, and credentials.
                  </p>
                </div>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('certifications')}
                    className="px-5 py-2.5 rounded-full text-xs font-bold shadow-md transition transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer"
                    style={{ backgroundColor: colors.secondary, color: '#ffffff' }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>+ Add Certification</span>
                  </button>
                )}
              </div>
            )}
          </section>
        )}

        {/* ACHIEVEMENTS & HONORS */}
        {isSectionVisible('achievements') && (
          <section id="achievements" style={{ order: getSectionOrder('achievements') }} className="space-y-8">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>
                  Honors & Recognition
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('achievements')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.accent }}
                    title="Edit Achievements in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Achievements</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                Key Achievements & Awards
              </h2>
            </div>

            {achievements.length > 0 ? (
              <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : isTablet ? 'grid-cols-2 gap-4' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'}`}>
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-3' : isMobile ? 'p-4 sm:p-5 rounded-2xl' : 'p-6 md:p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-4 transition transform ${isMobile ? '' : 'hover:-translate-y-1.5'} hover:shadow-2xl group flex flex-col justify-between`}
                    style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="w-10 h-10 rounded-2xl flex items-center justify-center border shadow-xs"
                          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.accent }}
                        >
                          <Award className="w-5 h-5" />
                        </div>
                        {ach.metric && (
                          <span
                            className="px-3 py-1 rounded-full text-xs font-extrabold shadow-xs"
                            style={{
                              backgroundColor: `${colors.accent}20`,
                              color: colors.accent,
                              border: `1px solid ${colors.accent}40`,
                            }}
                          >
                            {ach.metric}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-bold leading-snug" style={{ fontFamily: fonts.headingFont }}>
                        {ach.title}
                      </h3>

                      {ach.date && (
                        <p className="text-xs font-semibold" style={{ color: colors.primary }}>
                          {ach.date}
                        </p>
                      )}

                      <p className="text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                        {ach.description}
                      </p>
                    </div>

                    <div
                      className="h-1 w-0 group-hover:w-full transition-all duration-500 rounded-full opacity-80"
                      style={{ background: `linear-gradient(90deg, ${colors.primary}, ${colors.accent})` }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="p-8 md:p-10 rounded-3xl border border-dashed backdrop-blur-xl text-center space-y-4"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <div
                  className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center border shadow-xs"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.accent }}
                >
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Add Your Awards & Recognition</h4>
                  <p className="text-sm max-w-md mx-auto" style={{ color: colors.textMuted }}>
                    Showcase hackathon prizes, leadership honors, competition milestones, and grants.
                  </p>
                </div>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('achievements')}
                    className="px-5 py-2.5 rounded-full text-xs font-bold shadow-md transition transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer"
                    style={{ backgroundColor: colors.accent, color: '#ffffff' }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>+ Add Achievement</span>
                  </button>
                )}
              </div>
            )}
          </section>
        )}


        {/* CONTACT SECTION */}
        {isSectionVisible('contact') && (
          <section id="contact" style={{ order: getSectionOrder('contact') }} className="space-y-8 pb-12">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                  Communication
                </span>
                {isEditable && (
                  <button
                    onClick={() => handleQuickEdit('contact')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs border transition hover:opacity-80 cursor-pointer shrink-0"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border, color: portfolio.theme === 'skeomorphism' ? '#ffffff' : colors.primary }}
                    title="Edit Contact & Socials in Content Editor"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Contact</span>
                  </button>
                )}
              </div>
              <h2 className={`${isMobile ? 'text-2xl sm:text-3xl' : 'text-3xl md:text-4xl'} font-extrabold`} style={{ fontFamily: fonts.headingFont }}>
                Let's Build Something Exceptional
              </h2>
            </div>

            <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-1 md:grid-cols-12 gap-8'}`}>
              <div
                className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-4' : isMobile ? 'p-5 rounded-2xl' : 'md:col-span-5 p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-6`}
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <h3 className="text-2xl font-bold" style={{ fontFamily: fonts.headingFont }}>
                  Direct Contact
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                  Whether you have an upcoming project, want to discuss software architecture, or explore full-time engineering roles, I'd love to hear from you.
                </p>

                <div className="space-y-4 text-sm font-medium">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 shrink-0" style={{ color: colors.primary }} />
                    <a href={`mailto:${contactEmail}`} className="hover:underline break-all sm:break-normal">{contactEmail}</a>
                  </div>
                  {contactPhone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 shrink-0" style={{ color: colors.primary }} />
                      <span>{contactPhone}</span>
                    </div>
                  )}
                  {location && (
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 shrink-0" style={{ color: colors.primary }} />
                      <span>{location}</span>
                    </div>
                  )}
                  {resumePdfUrl && (
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 shrink-0" style={{ color: colors.primary }} />
                      <a
                        href={formatExternalUrl(resumePdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline font-semibold flex items-center gap-1.5 transition-colors"
                        style={{ color: colors.primary }}
                        title="Download / View Resume PDF"
                      >
                        <span>Resume (PDF)</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Direct Social Profiles */}
                {(resumePdfUrl || socials.linkedin || socials.twitter || socials.instagram || socials.youtube || socials.discord || socials.portfolio) && (
                  <div className="pt-5 border-t space-y-3" style={{ borderColor: colors.border }}>
                    <span className="text-[11px] font-bold uppercase tracking-wider block opacity-75" style={{ color: colors.primary }}>
                      Social Profiles & Channels
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {resumePdfUrl && (
                        <a
                          href={formatExternalUrl(resumePdfUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-bold border backdrop-blur-md flex items-center gap-1.5 transition hover:opacity-90 cursor-pointer shadow-xs"
                          style={{ backgroundColor: colors.primary, borderColor: colors.primary, color: colors.buttonText || '#ffffff' }}
                          title="Download Resume PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Resume PDF</span>
                        </a>
                      )}
                      {socials.linkedin && (
                        <a
                          href={formatExternalUrl(socials.linkedin)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                        >
                          <Linkedin className="w-3.5 h-3.5 text-blue-500" />
                          <span>LinkedIn</span>
                        </a>
                      )}
                      {socials.twitter && (
                        <a
                          href={formatExternalUrl(socials.twitter)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                        >
                          <Twitter className="w-3.5 h-3.5 text-sky-400" />
                          <span>Twitter/X</span>
                        </a>
                      )}
                      {socials.instagram && (
                        <a
                          href={formatExternalUrl(socials.instagram)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                        >
                          <Instagram className="w-3.5 h-3.5 text-pink-500" />
                          <span>Instagram</span>
                        </a>
                      )}
                      {socials.youtube && (
                        <a
                          href={formatExternalUrl(socials.youtube)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                        >
                          <Youtube className="w-3.5 h-3.5 text-red-500" />
                          <span>YouTube</span>
                        </a>
                      )}
                      {socials.discord && (
                        <a
                          href={formatExternalUrl(socials.discord)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Discord</span>
                        </a>
                      )}
                      {socials.portfolio && (
                        <a
                          href={formatExternalUrl(socials.portfolio)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border backdrop-blur-md flex items-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                        >
                          <Globe className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Website</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <form
                className={`${isNarrowContainer ? 'p-3.5 rounded-xl space-y-4' : isMobile ? 'p-5 rounded-2xl' : 'md:col-span-7 p-8 rounded-3xl'} border backdrop-blur-xl shadow-lg space-y-5`}
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
                onSubmit={(e) => {
                  e.preventDefault();
                  alert('Thank you! Your message has been recorded.');
                }}
              >
                <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-2 gap-4'}`}>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Your Name</label>
                    <input
                      type="text"
                      placeholder="Jane Smith"
                      required
                      className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2"
                      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Your Email</label>
                    <input
                      type="email"
                      placeholder="jane@company.com"
                      required
                      className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2"
                      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Message</label>
                  <textarea
                    rows={4}
                    placeholder="Describe your project, team requirements, or opportunities..."
                    required
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border }}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl text-sm font-semibold shadow-lg transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.buttonText,
                    boxShadow: `0 10px 25px -5px ${colors.glow}`,
                  }}
                >
                  <span>Send Direct Message</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer
        className="portfolio-footer relative z-10 border-t py-8 transition-colors"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        <div
          className={`max-w-6xl mx-auto px-6 flex ${
            isMobile
              ? 'flex-col items-center text-center gap-4'
              : 'flex-col sm:flex-row items-center justify-between gap-4'
          } text-xs font-medium`}
          style={{ color: portfolio.theme === 'skeomorphism' ? '#f1f5f9' : colors.textMuted }}
        >
          <p>© {new Date().getFullYear()} {fullName}. All rights reserved.</p>
          
          {(socials.linkedin || socials.twitter || socials.instagram || socials.youtube || socials.discord || socials.portfolio) && (
            <div className="flex items-center justify-center gap-4">
              {socials.linkedin && (
                <a href={formatExternalUrl(socials.linkedin)} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition" title="LinkedIn">
                  <Linkedin className="w-4 h-4 text-blue-500" />
                </a>
              )}
              {socials.twitter && (
                <a href={formatExternalUrl(socials.twitter)} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition" title="Twitter / X">
                  <Twitter className="w-4 h-4 text-sky-400" />
                </a>
              )}
              {socials.instagram && (
                <a href={formatExternalUrl(socials.instagram)} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition" title="Instagram">
                  <Instagram className="w-4 h-4 text-pink-500" />
                </a>
              )}
              {socials.youtube && (
                <a href={formatExternalUrl(socials.youtube)} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition" title="YouTube">
                  <Youtube className="w-4 h-4 text-red-500" />
                </a>
              )}
              {socials.discord && (
                <a href={formatExternalUrl(socials.discord)} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition" title="Discord">
                  <MessageSquare className="w-4 h-4 text-indigo-400" />
                </a>
              )}
              {socials.portfolio && (
                <a href={formatExternalUrl(socials.portfolio)} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition" title="Website">
                  <Globe className="w-4 h-4 text-emerald-500" />
                </a>
              )}
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <p>
              Generated with{' '}
              <a
                href="https://folioverse.ai"
                target="_blank"
                rel="noreferrer"
                className="underline font-bold"
                style={{ color: portfolio.theme === 'skeomorphism' ? '#ffd700' : colors.primary }}
              >
                FolioVerse AI
              </a>
            </p>
            <span>•</span>
            <a href="#hero" className="hover:underline font-semibold" style={{ color: portfolio.theme === 'skeomorphism' ? '#ffd700' : colors.text }}>
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
        </div>
      </div>

      {/* Profile Picture Studio Modal */}
      <ProfilePicModal isOpen={showAvatarModal} onClose={() => setShowAvatarModal(false)} />
    </div>
  );
};
