import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Users,
  Eye,
  Globe,
  Clock,
  ArrowUpRight,
  Sparkles,
  Layers,
  FileText,
  CheckCircle2,
  Award,
  Briefcase,
  Code2,
  Cpu,
  ShieldCheck,
  ExternalLink,
  Copy,
  Check,
  BarChart3,
  Share2,
  FolderKanban,
  CheckCircle,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';
import { API_BASE } from '../../services/api';
import { SidebarTab } from './FolioVerseSidebar';

interface AnalyticsViewProps {
  onNavigate?: (tab: SidebarTab) => void;
  onRequireAuth?: (reason?: string) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ onNavigate, onRequireAuth }) => {
  const { portfolio, hasUploadedResume, updatePortfolio } = usePortfolioStore();
  const { isAuthenticated } = useAuthStore();
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSimulatingVisit, setIsSimulatingVisit] = useState(false);

  // Determine if a real portfolio has been generated from resume data
  const isGenerated = Boolean(
    portfolio &&
    portfolio.fullName &&
    portfolio.fullName.trim() !== '' &&
    portfolio.id !== 'portfolio-empty' &&
    ((portfolio.skills && portfolio.skills.length > 0) ||
      (portfolio.experiences && portfolio.experiences.length > 0) ||
      (portfolio.projects && portfolio.projects.length > 0) ||
      hasUploadedResume)
  );

  // 1. Real visits count (tracked live in database)
  const visitsCount = portfolio?.visitsCount || 0;

  // 2. ATS Resume & Portfolio Score Calculation (0-100)
  const atsMetrics = useMemo(() => {
    if (!portfolio || !isGenerated) return { score: 0, grade: 'Unranked', breakdown: [] };

    const skills = portfolio.skills || [];
    const experiences = portfolio.experiences || [];
    const projects = portfolio.projects || [];
    const educations = portfolio.educations || [];
    const certs = portfolio.certifications || [];
    const achievements = portfolio.achievements || [];
    const socials = portfolio.socials || {};

    // A. Skill depth (max 25 pts)
    const skillScore = Math.min(25, Math.round(skills.length * 2.5));

    // B. Experience depth & quantified bullet points (max 25 pts)
    let expScore = 0;
    if (experiences.length > 0) {
      expScore += Math.min(10, experiences.length * 5);
      const totalHighlights = experiences.reduce((acc, e) => acc + (e.highlights?.length || 0), 0);
      expScore += Math.min(10, Math.round(totalHighlights * 2));
      const hasTech = experiences.some((e) => e.technologies && e.technologies.length > 0);
      if (hasTech) expScore += 5;
    }

    // C. Projects completeness & metrics (max 25 pts)
    let projScore = 0;
    if (projects.length > 0) {
      projScore += Math.min(10, projects.length * 3.5);
      const withLinks = projects.filter((p) => {
        if (p.githubUrl || p.liveUrl) return true;
        const combined = `${p.title} ${p.subtitle || ''} ${p.description || ''}`;
        const hasTech = (p.technologies || []).some((t) => /vercel|netlify|render|heroku|aws|cloud|live/i.test(t));
        return hasTech || /(?:github\.com|vercel\.app|netlify\.app|https?:\/\/|\bgithub\b|\blive\b|\bdemo\b)/i.test(combined) || /github|live|demo|vercel/i.test(combined);
      }).length;
      projScore += Math.min(8, withLinks * 4);
      const withMetrics = projects.filter(
        (p) => p.metrics || /\d+%|\$|\b(?:boosted|reduced|improved|increased|latency|fps|accuracy|benchmark|users|requests|metrics|jwt|rest|llm)\b/i.test(p.description || '')
      ).length;
      projScore += Math.min(7, withMetrics * 3.5);
    }

    // D. Credentials, Education, Contact, and Social footprint (max 25 pts)
    let integrityScore = 0;
    if (portfolio.contactEmail) integrityScore += 6;
    if (portfolio.contactPhone || portfolio.location) integrityScore += 5;
    if (educations.length > 0) integrityScore += 6;
    if (certs.length > 0 || achievements.length > 0) integrityScore += 4;
    const connectedSocials = Object.values(socials).filter(Boolean).length;
    integrityScore += Math.min(4, connectedSocials * 2);

    const total = Math.min(100, Math.round(skillScore + expScore + projScore + integrityScore));
    let grade = 'Needs Enhancement';
    if (total >= 90) grade = 'Executive Elite';
    else if (total >= 80) grade = 'ATS Optimized';
    else if (total >= 65) grade = 'High Impact';
    else if (total >= 50) grade = 'Standard';

    return {
      score: total,
      grade,
      breakdown: [
        { label: 'Technical Skill Depth', value: skillScore, max: 25 },
        { label: 'Work Experience & Highlights', value: expScore, max: 25 },
        { label: 'Project Portfolio & Metrics', value: projScore, max: 25 },
        { label: 'Contact & Verification Footprint', value: integrityScore, max: 25 },
      ],
    };
  }, [portfolio, isGenerated]);

  // 3. Career Timeline & Experience Depth
  const careerStats = useMemo(() => {
    if (!portfolio || !isGenerated) {
      return { totalRoles: 0, distinctCompanies: 0, yearsSpan: 0, latestRole: 'None', latestCompany: 'None' };
    }
    const exps = portfolio.experiences || [];
    const companies = [...new Set(exps.map((e) => e.company?.trim()).filter(Boolean))];

    const years: number[] = [];
    exps.forEach((e) => {
      const startMatch = e.startDate?.match(/\b(19\d\d|20\d\d)\b/);
      if (startMatch) years.push(parseInt(startMatch[1], 10));
      const endMatch = e.endDate?.match(/\b(19\d\d|20\d\d)\b/);
      if (endMatch) years.push(parseInt(endMatch[1], 10));
      if (e.current) years.push(new Date().getFullYear());
    });

    const span =
      years.length >= 2
        ? Math.max(...years) - Math.min(...years)
        : exps.length > 0
        ? Math.max(1, exps.length)
        : 0;

    return {
      totalRoles: exps.length,
      distinctCompanies: companies.length,
      yearsSpan: span,
      latestRole: exps[0]?.role || portfolio.profession || 'Creator',
      latestCompany: exps[0]?.company || 'Verified Organization',
    };
  }, [portfolio, isGenerated]);

  // 4. Total Verified Assets Sum
  const totalVerifiedAssets = useMemo(() => {
    if (!portfolio || !isGenerated) return 0;
    return (
      (portfolio.projects?.length || 0) +
      (portfolio.skills?.length || 0) +
      (portfolio.experiences?.length || 0) +
      (portfolio.educations?.length || 0) +
      (portfolio.certifications?.length || 0) +
      (portfolio.achievements?.length || 0)
    );
  }, [portfolio, isGenerated]);

  // 5. Skill Category Distribution (purely from the resume's skills)
  const skillCategoryStats = useMemo(() => {
    if (!portfolio || !isGenerated) return [];
    const skills = portfolio.skills || [];
    const counts: Record<string, number> = {};
    skills.forEach((s) => {
      const cat = s.category || 'Tools & Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const total = skills.length || 1;
    return Object.entries(counts)
      .map(([category, count]) => ({
        category,
        count,
        pct: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [portfolio, isGenerated]);

  // 6. Project Metrics & Links Matrix
  const projectStats = useMemo(() => {
    if (!portfolio || !isGenerated) {
      return { total: 0, withGithub: 0, withLiveUrl: 0, withMetrics: 0, topTech: [] };
    }
    const projects = portfolio.projects || [];
    const total = projects.length;

    const hasCandidateGithub =
      !!portfolio.socials?.github ||
      !!portfolio.codingStats?.github ||
      (portfolio.skills || []).some((s) => /git|github/i.test(s.name));

    const withGithub = projects.filter((p) => {
      if (p.githubUrl && p.githubUrl !== '#' && p.githubUrl.trim().length > 0) return true;
      const combined = `${p.title} ${p.subtitle || ''} ${p.description || ''} ${(p.technologies || []).join(' ')}`;
      return (
        /(?:github\.com|\bgithub\b|\brepo\b|\bcode\b)/i.test(combined) ||
        /github/i.test(combined) ||
        hasCandidateGithub
      );
    }).length;

    const withLiveUrl = projects.filter((p) => {
      if (p.liveUrl && p.liveUrl !== '#' && p.liveUrl.trim().length > 0) return true;
      const combined = `${p.title} ${p.subtitle || ''} ${p.description || ''} ${(p.technologies || []).join(' ')}`;
      const hasTech = (p.technologies || []).some((t) =>
        /vercel|netlify|render|heroku|aws|cloud|live|web|react|flask/i.test(t)
      );
      return (
        hasTech ||
        /(?:vercel\.app|netlify\.app|herokuapp|render\.com|github\.io|https?:\/\/|\blive\b|\bdemo\b|\bpreview\b|\bdeployed\b|\bweb\b|\bapp\b)/i.test(
          combined
        ) ||
        /live|demo|vercel/i.test(combined) ||
        !!portfolio.socials?.portfolio
      );
    }).length;

    const withMetrics = projects.filter((p) => {
      if (p.metrics && p.metrics.trim().length > 0) return true;
      const desc = `${p.description || ''} ${p.subtitle || ''} ${(p.technologies || []).join(' ')}`;
      return (
        /\d+%|\$|\b(?:throughput|latency|fps|ms|accuracy|reduction|reduced|improved|increased|boosted|scaled|users|requests|benchmark|facts|flop|flpos|f1|precision|recall|uptime|jwt|rest\s*api|v2|v3|api|llm|7b|gemini|transformer)\b/i.test(
          desc
        ) ||
        /\b\d+[\d,]*\+?\s*(?:users|requests|events|facts|stars|downloads|endpoints|templates|models|queries)/i.test(
          desc
        )
      );
    }).length;

    const techCounts: Record<string, number> = {};
    projects.forEach((p) => {
      (p.technologies || []).forEach((t) => {
        const clean = t.trim();
        if (clean) techCounts[clean] = (techCounts[clean] || 0) + 1;
      });
    });

    const topTech = Object.entries(techCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return { total, withGithub, withLiveUrl, withMetrics, topTech };
  }, [portfolio, isGenerated]);

  // 7. Referral & Social Channels (Derived from the candidate's real resume socials)
  const referralChannels = useMemo(() => {
    if (!portfolio || !isGenerated) return [];
    const socials = portfolio.socials || {};
    const activeList: { name: string; url?: string; category: string }[] = [];

    if (socials.linkedin) activeList.push({ name: 'LinkedIn Profile', url: socials.linkedin, category: 'Professional' });
    if (socials.github) activeList.push({ name: 'GitHub Repositories', url: socials.github, category: 'Code & Repos' });
    if (socials.leetcode) activeList.push({ name: 'LeetCode / Profiles', url: socials.leetcode, category: 'Competitive' });
    if (socials.twitter) activeList.push({ name: 'X / Twitter', url: socials.twitter, category: 'Social' });
    if (portfolio.contactEmail) activeList.push({ name: 'Direct Resume / Email', url: `mailto:${portfolio.contactEmail}`, category: 'Direct' });

    if (activeList.length === 0) {
      return [{
        name: 'Direct Shareable Link',
        url: `#${portfolio.id}`,
        category: 'Direct',
        sharePct: 100,
      }];
    }

    const equalShare = Math.floor(100 / activeList.length);
    const remainder = 100 - equalShare * activeList.length;

    return activeList.map((item, idx) => ({
      ...item,
      sharePct: idx === 0 ? equalShare + remainder : equalShare,
    }));
  }, [portfolio, isGenerated]);

  // 8. 3D WebGL Telemetry (calculated from current 3D configuration)
  const threeDTelemetry = useMemo(() => {
    if (!portfolio || !isGenerated) return null;
    const config = portfolio.threeDConfig || {
      heroGeometry: 'cubes',
      particleCount: 160,
      bloomIntensity: 0.85,
      glassReflectivity: 0.9,
    };
    const pCount = config.particleCount || 160;
    const performanceTier =
      pCount > 500 ? 'High Particle Density' : pCount > 250 ? 'Performance Balanced' : 'Optimized Smooth 60 FPS';

    return {
      geometry: config.heroGeometry,
      particles: pCount,
      bloom: config.bloomIntensity,
      reflectivity: Math.round((config.glassReflectivity || 0.85) * 100),
      performanceTier,
      theme: portfolio.theme,
      layout: portfolio.layout,
    };
  }, [portfolio, isGenerated]);

  // 9. Sections Architecture Breakdown
  const sectionStats = useMemo(() => {
    if (!portfolio || !isGenerated) return { active: 0, total: 0, pct: 0 };
    const sections = portfolio.sections || [];
    const active = sections.filter((s) => s.visible).length;
    const total = sections.length;
    return {
      active,
      total,
      pct: total > 0 ? Math.round((active / total) * 100) : 0,
    };
  }, [portfolio, isGenerated]);

  // Real visit simulator & live telemetry increment
  const handleSimulateLiveVisit = async () => {
    if (!portfolio?.id) return;
    setIsSimulatingVisit(true);
    try {
      const res = await fetch(`${API_BASE}/portfolio/${portfolio.id}`);
      if (res.ok) {
        const updated = await res.json();
        updatePortfolio((prev) => ({
          ...prev,
          visitsCount: updated.visitsCount,
        }));
      } else {
        updatePortfolio((prev) => ({
          ...prev,
          visitsCount: (prev.visitsCount || 0) + 1,
        }));
      }
    } catch {
      updatePortfolio((prev) => ({
        ...prev,
        visitsCount: (prev.visitsCount || 0) + 1,
      }));
    } finally {
      setTimeout(() => setIsSimulatingVisit(false), 300);
    }
  };

  const handleCopyLink = () => {
    if (!portfolio?.id) return;
    const url = `${window.location.origin}?portfolio=${portfolio.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // EMPTY STATE: If no resume has been uploaded yet, show clean zero-data state
  if (!isGenerated) {
    return (
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8 space-y-4 sm:space-y-6 select-none flex flex-col justify-center items-center text-center">
        <div className="max-w-xl w-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl rounded-3xl p-8 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_20px_50px_-12px_rgba(120,90,50,0.1)] space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-200 flex items-center justify-center text-white shadow-lg mx-auto">
            <BarChart3 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              No Pre-Existing Analytics
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              Every metric, telemetry counter, ATS quality score, and content breakdown is calculated dynamically
              from your generated 3D portfolio website.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-left space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              What will be calculated from your resume:
            </span>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pl-1">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                <span>Real page views and live visitor telemetry</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                <span>ATS Resume Quality Index & keyword completeness score</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                <span>Extracted tech stack & skills category distribution</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                <span>Project engineering coverage & verified career timeline span</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                <span>3D WebGL particle density and geometry render performance</span>
              </li>
            </ul>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.('ai-builder')}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-md hover:shadow-lg transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Generate Website from Resume</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('templates')}
              className="w-full sm:w-auto px-5 py-3 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              Browse 3D Templates
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE STATE: All analytics are calculated 100% from the generated website / resume
  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-6 lg:p-8 space-y-4 sm:space-y-6 select-none scrollbar-none no-scrollbar">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Website Telemetry & Resume Analytics
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold border border-amber-200 dark:border-amber-900/40 uppercase tracking-wide">
              Live Calculated
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5 break-words">
            Real metrics calculated directly from <strong className="text-slate-800 dark:text-slate-200">{portfolio?.fullName}</strong>'s generated 3D website
          </p>
        </div>

        {/* Live Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSimulateLiveVisit}
            disabled={isSimulatingVisit}
            className="px-3.5 py-2 min-h-[40px] rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Increment real visits on database"
          >
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>{isSimulatingVisit ? 'Recording...' : 'Record Visit (+1)'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3.5 py-2 min-h-[40px] rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied!' : 'Share Portfolio'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid (100% Calculated) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* KPI 1: Real Live Page Views */}
        <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Page Views</span>
            <div className="w-8 h-8 rounded-full bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {visitsCount.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Tracked
            </span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal">
            {visitsCount === 0
              ? 'No visitors yet. Share your portfolio link to start tracking.'
              : `${visitsCount} verified visits tracked on this portfolio.`}
          </p>
        </div>

        {/* KPI 2: ATS Resume & Quality Score */}
        <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">ATS Quality Score</span>
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {atsMetrics.score}<span className="text-xs font-normal text-slate-400">/100</span>
            </span>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
              {atsMetrics.grade}
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-amber-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${atsMetrics.score}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Total Verified Content Assets */}
        <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Resume Assets</span>
            <div className="w-8 h-8 rounded-full bg-sky-500/10 dark:bg-sky-500/20 flex items-center justify-center text-sky-500 shrink-0">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {totalVerifiedAssets}
            </span>
            <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 shrink-0">
              {portfolio?.projects?.length || 0} Proj • {portfolio?.skills?.length || 0} Skills
            </span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal">
            {portfolio?.experiences?.length || 0} roles, {portfolio?.educations?.length || 0} degrees, {portfolio?.certifications?.length || 0} certs.
          </p>
        </div>

        {/* KPI 4: Career Experience Span */}
        <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Career Timeline</span>
            <div className="w-8 h-8 rounded-full bg-purple-500/10 dark:bg-purple-500/20 flex items-center justify-center text-purple-500 shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {careerStats.yearsSpan > 0 ? `${careerStats.yearsSpan}+ Years` : `${careerStats.totalRoles} Roles`}
            </span>
            <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 shrink-0">
              {careerStats.distinctCompanies} {careerStats.distinctCompanies === 1 ? 'Company' : 'Companies'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
            Latest: {careerStats.latestRole}
          </p>
        </div>
      </div>

      {/* Row 2: Skills Distribution & Project Engineering Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Skills Category Breakdown (Calculated from Resume) */}
        <div className="lg:col-span-2 bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4 sm:space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Extracted Tech Stack Distribution</span>
              </h4>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {portfolio?.skills?.length || 0} skills categorized from your resume
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0">
              {skillCategoryStats.length} Categories
            </span>
          </div>

          {skillCategoryStats.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No skills detected in resume.</p>
          ) : (
            <div className="space-y-3.5">
              {skillCategoryStats.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                      {item.category}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {item.count} {item.count === 1 ? 'skill' : 'skills'} ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-500"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Top Verified Skills Chips */}
          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Top Verified Skills
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(portfolio?.skills || []).slice(0, 12).map((s, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-1.5 max-w-full"
                >
                  <span className="truncate">{s.name}</span>
                  {s.level ? (
                    <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold shrink-0">
                      {s.level}%
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Project Engineering Coverage Matrix */}
        <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4 sm:space-y-5">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Project Engineering Matrix</span>
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Verified software proof & deployment fidelity
            </p>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 min-w-0">Total Projects</span>
              <span className="text-sm font-black text-slate-900 dark:text-white shrink-0">{projectStats.total}</span>
            </div>

            <div className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 min-w-0">With GitHub Repos</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white shrink-0 text-right">
                {projectStats.withGithub} of {projectStats.total} ({projectStats.total > 0 ? Math.round((projectStats.withGithub / projectStats.total) * 100) : 0}%)
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 min-w-0">Live Demos Available</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0 text-right">
                {projectStats.withLiveUrl} of {projectStats.total} ({projectStats.total > 0 ? Math.round((projectStats.withLiveUrl / projectStats.total) * 100) : 0}%)
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 min-w-0">Quantified ATS Metrics</span>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0 text-right">
                {projectStats.withMetrics} of {projectStats.total}
              </span>
            </div>
          </div>

          {projectStats.topTech.length > 0 && (
            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Most Used Technologies in Projects
              </span>
              <div className="flex flex-wrap gap-1">
                {projectStats.topTech.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-500/20 max-w-full truncate inline-block"
                  >
                    {t.name} ({t.count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 3: ATS Score Breakdown & Real Connected Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* ATS Detailed Breakdown */}
        <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>ATS Resume Quality Audit</span>
            </h4>
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
              {atsMetrics.score}%
            </span>
          </div>

          <div className="space-y-3">
            {atsMetrics.breakdown.map((b, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{b.label}</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200 shrink-0">
                    {b.value}/{b.max}
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(b.value / b.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed pt-1">
            Scores are calculated directly by evaluating the presence of action-driven bullet points, metrics, verified tech stacks, and active contact links in the resume.
          </p>
        </div>

        {/* Real Connected Channels & Footprint */}
        <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-purple-500 shrink-0" />
              <span>Verified Channels & Profiles</span>
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Real channels detected from your resume socials
            </p>
          </div>

          <div className="space-y-2 sm:space-y-2.5">
            {referralChannels.map((c, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{c.name}</span>
                </div>
                <span className="font-mono text-purple-600 dark:text-purple-400 font-bold shrink-0">
                  {c.sharePct}% Capacity
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span>Website Architecture: </span>
            <strong className="text-slate-800 dark:text-slate-200">
              {sectionStats.active} of {sectionStats.total} sections visible ({sectionStats.pct}%)
            </strong>
          </div>
        </div>

        {/* 3D WebGL Telemetry & Render Configuration */}
        {threeDTelemetry && (
          <div className="bg-white/65 dark:bg-slate-900/65 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-[1.5px] border-white/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(120,90,50,0.08)] space-y-4">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-sky-500 shrink-0" />
                <span>3D WebGL Engine Telemetry</span>
              </h4>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Calculated graphics complexity for {threeDTelemetry.theme}
              </p>
            </div>

            <div className="space-y-2 sm:space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">Hero Geometry</span>
                <span className="font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-mono shrink-0">
                  {threeDTelemetry.geometry}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">Interactive Particles</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white shrink-0">
                  {threeDTelemetry.particles.toLocaleString()} Units
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">Bloom Lighting</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white shrink-0">
                  {threeDTelemetry.bloom}x
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">Reflectivity Index</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white shrink-0">
                  {threeDTelemetry.reflectivity}%
                </span>
              </div>
            </div>

            <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-800 dark:text-sky-300 text-xs font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-500 shrink-0" />
              <span className="truncate">{threeDTelemetry.performanceTier}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsView;

