import archiver from 'archiver';
import { Response } from 'express';
import { PortfolioData } from '../types.js';

export interface GeneratedFileMap {
  [filePath: string]: string;
}

export function generateStandaloneProjectFiles(portfolio: PortfolioData): GeneratedFileMap {
  const {
    fullName,
    tagline,
    bio,
    aboutMe,
    profession,
    theme,
    colors = {
      primary: '#ea580c',
      secondary: '#22c55e',
      accent: '#f59e0b',
      background: '#ffffff',
      surface: 'rgba(255, 255, 255, 0.45)',
      card: 'rgba(255, 255, 255, 0.65)',
      text: '#1e293b',
      textMuted: '#64748b',
      border: 'rgba(255, 255, 255, 0.8)',
      glow: 'rgba(234, 88, 12, 0.35)',
      buttonText: '#ffffff',
    },
    fonts = {
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'Inter',
      codeFont: 'Fira Code',
      sizeScale: 1,
    },
    skills = [],
    experiences = [],
    projects = [],
    educations = [],
    certifications = [],
    achievements = [],
    services = [],
    testimonials = [],
    socials = {},
    contactEmail,
    contactPhone,
    location,
    resumePdfUrl,
    threeDConfig = {
      heroGeometry: 'icosahedron',
      particleCount: 700,
      interactiveParticles: true,
      bloomIntensity: 1.2,
      glassReflectivity: 0.9,
    },
    avatarUrl,
    codingStats,
  } = portfolio;

  // Derive unique skill categories for filter tabs
  const skillCategories = Array.from(
    new Set(skills.map((s) => s.category || 'General').filter(Boolean))
  );

  // Helper to format project descriptions strictly with bullet points
  const formatProjectDescription = (desc?: string): string => {
    if (!desc) return '';
    const bullets: string[] = [];
    const rawLines = desc.split('\n').map((l) => l.trim()).filter(Boolean);

    for (const line of rawLines) {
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

    if (bullets.length > 0) {
      return (
        '<ul class="project-bullets">\n' +
        bullets
          .map((b) => `              <li>${b.replace(/^[•\-*·\u2022]\s*/, '')}</li>`)
          .join('\n') +
        '\n            </ul>'
      );
    }
    return `<ul class="project-bullets"><li>${desc}</li></ul>`;
  };

  // Dynamic Theme Colors: Emerald / Teal / Amber
  const isDarkPreset = !!(colors.background && (colors.background.startsWith('#0') || colors.background.startsWith('#1') || colors.background.includes('dark') || theme === 'developer' || theme === 'spatial-ui' || theme === 'liquid-glass' || theme === 'midnight-glass' || theme === 'obsidian-crystal' || theme === 'royal-violet'));

  const lightPrimary = isDarkPreset ? '#059669' : (colors.primary || '#059669');
  const lightSecondary = isDarkPreset ? '#0d9488' : (colors.secondary || '#0d9488');
  const lightAccent = isDarkPreset ? '#f59e0b' : (colors.accent || '#f59e0b');

  const darkPrimary = isDarkPreset ? (colors.primary || '#10b981') : '#10b981';
  const darkSecondary = isDarkPreset ? (colors.secondary || '#14b8a6') : '#14b8a6';
  const darkAccent = isDarkPreset ? (colors.accent || '#f59e0b') : '#f59e0b';

  // Build dynamic navigation links
  const navLinksHtml = [
    bio ? '<a href="#about" class="nav-item">About</a>' : '',
    skills.length > 0 ? '<a href="#skills" class="nav-item">Skills</a>' : '',
    experiences.length > 0 ? '<a href="#experience" class="nav-item">Experience</a>' : '',
    projects.length > 0 ? '<a href="#projects" class="nav-item">Projects</a>' : '',
    educations && educations.length > 0 ? '<a href="#education" class="nav-item">Education</a>' : '',
    certifications && certifications.length > 0 ? '<a href="#certifications" class="nav-item">Certifications</a>' : '',
    achievements && achievements.length > 0 ? '<a href="#achievements" class="nav-item">Achievements</a>' : '',
    codingStats && (codingStats.github || codingStats.leetcode) ? '<a href="#coding-stats" class="nav-item">Coding</a>' : '',
    services && services.length > 0 ? '<a href="#services" class="nav-item">Services</a>' : '',
    testimonials && testimonials.length > 0 ? '<a href="#testimonials" class="nav-item">Endorsements</a>' : '',
    '<a href="#contact" class="nav-item cta-nav">Contact Me</a>',
  ]
    .filter(Boolean)
    .join('\n        ');

  // 1. index.html
  const indexHtml = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullName} | ${profession}</title>
  <meta name="description" content="${(bio || tagline || '').replace(/"/g, '&quot;').slice(0, 160)}">
  <meta property="og:title" content="${fullName} | 3D Portfolio">
  <meta property="og:description" content="${(tagline || '').replace(/"/g, '&quot;')}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(fonts.headingFont || 'Space Grotesk')}:wght@400;600;700;800&family=${encodeURIComponent(fonts.bodyFont || 'Inter')}:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,400&family=Outfit:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="./styles.css">
  <link rel="stylesheet" href="./animations.css">
  <!-- Three.js CDN for interactive 3D elements -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
</head>
<body class="theme-${theme || 'minimal'} layout-${portfolio.layout || 'landing'}">
  <!-- 3D WebGL Background Canvas -->
  <div id="canvas-container"></div>

  <!-- Cursor Glow Spotlight -->
  <div class="cursor-glow" id="cursor-glow"></div>

  <!-- Navigation Bar -->
  <header class="navbar">
    <div class="container nav-container">
      <a href="#hero" class="brand-logo">
        <span class="logo-dot"></span>
        <span class="logo-text">${fullName.split(' ')[0]}<span class="highlight">.</span></span>
      </a>

      <nav class="nav-links">
        ${navLinksHtml}
      </nav>

      <div class="nav-actions">
        <!-- Light / Dark Theme Switcher Button -->
        <button id="theme-toggle" class="theme-toggle-btn" aria-label="Toggle Light and Dark Mode" title="Toggle Light / Dark Mode">
          <svg class="sun-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
          <svg class="moon-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        </button>
      </div>
    </div>
  </header>

  <main>
    <!-- Hero Section with Left Content & Right Profile Spotlight / 3D Harmony -->
    <section id="hero" class="hero-section">
      <div class="container hero-container">
        <div class="hero-grid">
          <div class="hero-content">
            <h1 class="hero-title">
              Hello, I'm <br><span class="gradient-text">${fullName}</span>
            </h1>
            <h2 class="hero-subtitle">${profession}</h2>
            ${bio ? `<p class="hero-tagline">${bio}</p>` : ''}

            <div class="hero-cta-group">
              ${projects.length > 0 ? `
              <a href="#projects" class="btn btn-primary magnetic-btn">
                <span>Explore Featured Work</span>
                <svg class="icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              </a>` : ''}
              <a href="#contact" class="btn btn-glass magnetic-btn">
                <span>Connect With Me</span>
              </a>
            </div>
          </div>

          <!-- Profile Picture Spotlight with Liquid Glass Ring / Crescent Arc -->
          <div class="hero-avatar-col">
            <div class="avatar-spotlight-wrapper lux-crescent-ring tilt-card">
              <div class="avatar-aura-glow"></div>
              <div class="avatar-liquid-ring">
                <img src="${avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}" alt="${fullName}" class="hero-avatar-img">
              </div>
            </div>
          </div>
        </div>

        <!-- Highlights Stats Row matching Preview -->
        <div class="hero-stats-row">
          ${projects.length > 0 ? `
          <div class="stat-card tilt-card glass-card">
            <span class="stat-num">${projects.length}+</span>
            <span class="stat-label">Projects Completed</span>
          </div>` : ''}
          ${skills.length > 0 ? `
          <div class="stat-card tilt-card glass-card">
            <span class="stat-num">${skills.length}+</span>
            <span class="stat-label">Core Competencies</span>
          </div>` : ''}
          ${experiences.length > 0 ? `
          <div class="stat-card tilt-card glass-card">
            <span class="stat-num">${experiences.length}+</span>
            <span class="stat-label">Organizations</span>
          </div>` : ''}
        </div>
      </div>
    </section>

    <!-- About Section with Profile Card -->
    <section id="about" class="about-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Biography</span>
          <h2 class="section-title">About Me</h2>
        </div>
        <div class="about-grid">
          <div class="about-avatar-card tilt-card">
            <div class="avatar-wrapper">
              <img src="${avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}" alt="${fullName}" class="profile-img">
              <div class="avatar-glass-ring"></div>
            </div>
            <div class="avatar-caption">
              <h3>${fullName}</h3>
              <p>${profession}</p>
              ${location ? `<div class="avatar-location">📍 ${location}</div>` : ''}
            </div>
          </div>
          <div class="about-content glass-card">
            <h3 class="about-heading">${profession}</h3>
            <p class="about-bio">${aboutMe || bio}</p>
            <div class="social-bar">
              ${resumePdfUrl ? `<a href="${resumePdfUrl.startsWith('http') ? resumePdfUrl : `https://${resumePdfUrl}`}" target="_blank" rel="noopener noreferrer" class="social-pill" style="background:var(--color-primary);color:#fff;border-color:var(--color-primary);font-weight:700;">📄 Download Resume (PDF)</a>` : ''}
              ${socials.linkedin ? `<a href="${socials.linkedin.startsWith('http') ? socials.linkedin : `https://${socials.linkedin}`}" target="_blank" rel="noopener noreferrer" class="social-pill">LinkedIn</a>` : ''}
              ${socials.twitter ? `<a href="${socials.twitter.startsWith('http') ? socials.twitter : `https://${socials.twitter}`}" target="_blank" rel="noopener noreferrer" class="social-pill">Twitter/X</a>` : ''}
              ${socials.instagram ? `<a href="${socials.instagram.startsWith('http') ? socials.instagram : `https://${socials.instagram}`}" target="_blank" rel="noopener noreferrer" class="social-pill">Instagram</a>` : ''}
              ${socials.youtube ? `<a href="${socials.youtube.startsWith('http') ? socials.youtube : `https://${socials.youtube}`}" target="_blank" rel="noopener noreferrer" class="social-pill">YouTube</a>` : ''}
              ${socials.discord ? `<a href="${socials.discord.startsWith('http') ? socials.discord : `https://${socials.discord}`}" target="_blank" rel="noopener noreferrer" class="social-pill">Discord</a>` : ''}
              ${socials.portfolio ? `<a href="${socials.portfolio.startsWith('http') ? socials.portfolio : `https://${socials.portfolio}`}" target="_blank" rel="noopener noreferrer" class="social-pill">Website</a>` : ''}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Skills Section with Category Filter Tabs -->
    ${skills.length > 0 ? `
    <section id="skills" class="skills-section">
      <div class="container">
        <div class="section-header skills-header-flex">
          <div>
            <span class="section-subtitle">Competencies</span>
            <h2 class="section-title">Skills & Capabilities</h2>
          </div>
          ${skillCategories.length > 1 ? `
          <div class="skills-filter-tabs">
            <button class="skill-filter-btn active" data-category="All">All</button>
            ${skillCategories.map((cat) => `<button class="skill-filter-btn" data-category="${cat}">${cat}</button>`).join('\n            ')}
          </div>` : ''}
        </div>
        <div class="skills-grid">
          ${skills.map((skill) => `
          <div class="skill-card tilt-card glass-card" data-category="${skill.category || 'General'}">
            <div class="skill-header">
              <span class="skill-dot"></span>
              <span class="skill-name">${skill.name}</span>
            </div>
            <span class="skill-badge">${skill.category || 'General'}</span>
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Experience Timeline Section -->
    ${experiences.length > 0 ? `
    <section id="experience" class="experience-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Career Path</span>
          <h2 class="section-title">Work Experience</h2>
        </div>
        <div class="timeline">
          ${experiences.map((exp) => `
          <div class="timeline-item">
            <div class="timeline-marker"></div>
            <div class="timeline-card glass-card tilt-card">
              <div class="timeline-meta">
                <span class="timeline-role">${exp.role}</span>
                <span class="timeline-date">${exp.startDate} - ${exp.endDate}</span>
              </div>
              <h4 class="timeline-company">${exp.company} ${exp.location ? `• ${exp.location}` : ''}</h4>
              <p class="timeline-desc">${exp.description}</p>
              ${exp.highlights && exp.highlights.length ? `
              <ul class="timeline-highlights">
                ${exp.highlights.map((h) => `<li>${h}</li>`).join('')}
              </ul>` : ''}
              ${exp.technologies && exp.technologies.length ? `
              <div class="timeline-tags">
                ${exp.technologies.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
              </div>` : ''}
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Featured Projects Section -->
    ${projects.length > 0 ? `
    <section id="projects" class="projects-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Case Studies</span>
          <h2 class="section-title">Featured Projects</h2>
        </div>
        <div class="projects-grid">
          ${projects.map((proj) => `
          <div class="project-card tilt-card glass-card">
            <div class="project-img-wrapper">
              <img src="${proj.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800'}" alt="${proj.title}" class="project-img" loading="lazy">
              ${proj.featured ? `<span class="project-featured-badge">✨ Featured</span>` : ''}
              <div class="project-overlay">
                ${proj.githubUrl ? `
                <a href="${proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`}" target="_blank" rel="noopener noreferrer" class="proj-link-btn" title="View Source Code">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                  <span>Code</span>
                </a>` : ''}
                ${proj.liveUrl ? `
                <a href="${proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`}" target="_blank" rel="noopener noreferrer" class="proj-link-btn primary" title="Open Live Application">
                  <span>Live Demo</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </a>` : ''}
              </div>
            </div>
            <div class="project-info">
              <h3 class="project-title">${proj.title}</h3>
              ${proj.subtitle ? `<div class="project-subtitle" style="font-size: 0.875rem; font-weight: 600; color: var(--primary); margin-top: 0.25rem; margin-bottom: 0.5rem;">${proj.subtitle}</div>` : ''}
              ${formatProjectDescription(proj.description)}
              ${proj.metrics ? `<div class="project-metric">✨ ${proj.metrics}</div>` : ''}
              ${proj.technologies && proj.technologies.length ? `
              <div class="project-tags">
                ${proj.technologies.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
              </div>` : ''}
              ${(proj.liveUrl || proj.githubUrl) ? `
              <div class="project-actions">
                ${proj.liveUrl ? `
                <a href="${proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`}" target="_blank" rel="noopener noreferrer" class="btn-project-live">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                  <span>Live Project Demo</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </a>` : ''}
                ${proj.githubUrl ? `
                <a href="${proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`}" target="_blank" rel="noopener noreferrer" class="btn-project-code">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                  <span>Source Code</span>
                </a>` : ''}
              </div>` : ''}
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Education Section -->
    ${educations && educations.length > 0 ? `
    <section id="education" class="education-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Academics</span>
          <h2 class="section-title">Education</h2>
        </div>
        <div class="timeline">
          ${educations.map((edu) => `
          <div class="timeline-item">
            <div class="timeline-marker"></div>
            <div class="timeline-card glass-card tilt-card">
              <div class="timeline-meta">
                <span class="timeline-role">${edu.degree} ${edu.field ? `in ${edu.field}` : ''}</span>
                <span class="timeline-date">${edu.startDate ? `${edu.startDate} - ` : ''}${edu.endDate}</span>
              </div>
              <h4 class="timeline-company">${edu.institution} ${edu.location ? `• ${edu.location}` : ''}</h4>
              ${edu.grade ? `<div class="edu-grade-badge">🎓 ${edu.grade}</div>` : ''}
              ${edu.achievements && edu.achievements.length ? `
              <ul class="timeline-highlights">
                ${edu.achievements.map((a) => `<li>${a}</li>`).join('')}
              </ul>` : ''}
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Certifications Section -->
    ${certifications && certifications.length > 0 ? `
    <section id="certifications" class="certifications-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Credentials</span>
          <h2 class="section-title">Certifications & Badges</h2>
        </div>
        <div class="certifications-grid">
          ${certifications.map((cert) => `
          <div class="certification-card glass-card tilt-card">
            <div class="cert-header">
              <div>
                <h3 class="cert-title">${cert.name}</h3>
                <p class="cert-issuer">${cert.issuer} • ${cert.issueDate}</p>
              </div>
              ${cert.credentialUrl ? `
              <a href="${cert.credentialUrl.startsWith('http') ? cert.credentialUrl : `https://${cert.credentialUrl}`}" target="_blank" rel="noopener noreferrer" class="cert-link-btn" title="View Credential">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              </a>` : ''}
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Coding Stats Section (GitHub & LeetCode) -->
    ${codingStats && (codingStats.github || codingStats.leetcode) ? `
    <section id="coding-stats" class="coding-stats-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Metrics & Open Source</span>
          <h2 class="section-title">Coding Profiles & Activity</h2>
        </div>
        <div class="coding-stats-grid">
          ${codingStats.github ? `
          <div class="coding-card glass-card tilt-card">
            <div class="coding-card-header">
              <div>
                <h3 class="coding-card-title">GitHub Statistics</h3>
                <p class="coding-card-handle">@${codingStats.github.username}</p>
              </div>
              <span class="badge-status">Active</span>
            </div>
            <div class="stats-pills-row">
              <div class="stat-pill">
                <span class="stat-pill-num">${codingStats.github.totalRepos}</span>
                <span class="stat-pill-label">Repositories</span>
              </div>
              <div class="stat-pill">
                <span class="stat-pill-num">${codingStats.github.totalStars}</span>
                <span class="stat-pill-label">Stars</span>
              </div>
              <div class="stat-pill">
                <span class="stat-pill-num">${codingStats.github.contributions}</span>
                <span class="stat-pill-label">Contributions</span>
              </div>
            </div>
          </div>` : ''}

          ${codingStats.leetcode ? `
          <div class="coding-card glass-card tilt-card">
            <div class="coding-card-header">
              <div>
                <h3 class="coding-card-title">LeetCode Performance</h3>
                <p class="coding-card-handle">@${codingStats.leetcode.username}</p>
              </div>
              <span class="badge-status">Rank #${(codingStats.leetcode.ranking || 0).toLocaleString()}</span>
            </div>
            <div class="stats-pills-row">
              <div class="stat-pill">
                <span class="stat-pill-num">${codingStats.leetcode.easySolved}</span>
                <span class="stat-pill-label">Easy Solved</span>
              </div>
              <div class="stat-pill">
                <span class="stat-pill-num">${codingStats.leetcode.mediumSolved}</span>
                <span class="stat-pill-label">Medium</span>
              </div>
              <div class="stat-pill">
                <span class="stat-pill-num">${codingStats.leetcode.hardSolved}</span>
                <span class="stat-pill-label">Hard</span>
              </div>
            </div>
          </div>` : ''}
        </div>
      </div>
    </section>` : ''}

    <!-- Achievements Section -->
    ${achievements && achievements.length > 0 ? `
    <section id="achievements" class="achievements-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Recognition</span>
          <h2 class="section-title">Honors & Achievements</h2>
        </div>
        <div class="achievements-grid">
          ${achievements.map((ach) => `
          <div class="achievement-card glass-card tilt-card">
            <div class="achievement-badge">🏆</div>
            <div class="achievement-content">
              <h3 class="achievement-title">${ach.title}</h3>
              <p class="achievement-meta">${ach.metric ? ach.metric + ' • ' : ''}${ach.date || ''}</p>
              ${ach.description ? `<p class="achievement-desc">${ach.description}</p>` : ''}
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Services Section -->
    ${services && services.length > 0 ? `
    <section id="services" class="services-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">What I Offer</span>
          <h2 class="section-title">Services & Solutions</h2>
        </div>
        <div class="services-grid">
          ${services.map((srv) => `
          <div class="service-card tilt-card glass-card">
            <div class="service-icon">⚡</div>
            <h3 class="service-title">${srv.title}</h3>
            <p class="service-desc">${srv.description}</p>
            ${srv.deliverables && srv.deliverables.length ? `
            <ul class="deliverables-list">
              ${srv.deliverables.map((d) => `<li>✓ ${d}</li>`).join('')}
            </ul>` : ''}
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Testimonials Section -->
    ${testimonials && testimonials.length > 0 ? `
    <section id="testimonials" class="testimonials-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Endorsements</span>
          <h2 class="section-title">What Colleagues Say</h2>
        </div>
        <div class="testimonials-grid">
          ${testimonials.map((t) => `
          <div class="testimonial-card glass-card tilt-card">
            <div class="testimonial-rating">★★★★★</div>
            <p class="testimonial-content">"${t.content}"</p>
            <div class="testimonial-author">
              <img src="${t.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'}" alt="${t.name}" class="author-avatar" loading="lazy">
              <div>
                <h4 class="author-name">${t.name}</h4>
                <p class="author-role">${t.role} at ${t.company}</p>
              </div>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <!-- Contact Section -->
    <section id="contact" class="contact-section">
      <div class="container">
        <div class="section-header">
          <span class="section-subtitle">Let's Connect</span>
          <h2 class="section-title">Get In Touch</h2>
        </div>
        <div class="contact-grid">
          <div class="contact-info glass-card">
            <h3>Start a Conversation</h3>
            <p>Interested in collaboration, architecture discussion, or new opportunities? My inbox is always open.</p>
            <div class="contact-details">
              ${contactEmail ? `
              <div class="contact-item">
                <span class="ci-label">Email:</span>
                <a href="mailto:${contactEmail}" class="ci-val">${contactEmail}</a>
              </div>` : ''}
              ${contactPhone ? `
              <div class="contact-item">
                <span class="ci-label">Phone:</span>
                <a href="tel:${contactPhone}" class="ci-val">${contactPhone}</a>
              </div>` : ''}
              ${location ? `
              <div class="contact-item">
                <span class="ci-label">Location:</span>
                <span class="ci-val">${location}</span>
              </div>` : ''}
              ${resumePdfUrl ? `
              <div class="contact-item">
                <span class="ci-label">Resume:</span>
                <a href="${resumePdfUrl.startsWith('http') ? resumePdfUrl : `https://${resumePdfUrl}`}" target="_blank" rel="noopener noreferrer" class="ci-val" style="color:var(--color-primary);font-weight:600;">Download / View PDF ↗</a>
              </div>` : ''}
            </div>
          </div>
          <form class="contact-form glass-card" id="contact-form">
            <div class="form-group">
              <label>Your Name</label>
              <input type="text" placeholder="Your Name" required class="form-input" id="form-name">
            </div>
            <div class="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="your.email@example.com" required class="form-input" id="form-email">
            </div>
            <div class="form-group">
              <label>Message</label>
              <textarea rows="4" placeholder="Tell me about your project or opportunity..." required class="form-input" id="form-message"></textarea>
            </div>
            <button type="submit" class="btn btn-primary magnetic-btn" style="width: 100%;">
              <span>Send Message</span>
            </button>
            <div id="form-feedback" class="form-feedback"></div>
          </form>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="footer">
    <div class="container footer-container">
      <p>© ${new Date().getFullYear()} ${fullName}. Built with FolioVerse AI.</p>
      <a href="#hero" class="back-to-top">↑ Back to Top</a>
    </div>
  </footer>

  <script type="module" src="./script.js"></script>
</body>
</html>`;

  // 2. styles.css
  const stylesCss = `/* FolioVerse AI - Universal Production Stylesheet */
:root, [data-theme="light"] {
  --font-heading: '${fonts.headingFont || 'Space Grotesk'}', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: '${fonts.bodyFont || 'Inter'}', -apple-system, BlinkMacSystemFont, sans-serif;
  --primary: ${lightPrimary};
  --secondary: ${lightSecondary};
  --accent: ${lightAccent};
  --bg: #ffffff;
  --surface: #f8fafc;
  --card-bg: rgba(255, 255, 255, 0.92);
  --text: #0f172a;
  --text-muted: #475569;
  --border: #e2e8f0;
  --glow: rgba(5, 150, 105, 0.18);
  --btn-text: #ffffff;
  --navbar-bg: rgba(255, 255, 255, 0.85);
  --shadow-card: 0 12px 32px -8px rgba(0, 0, 0, 0.07);
}

[data-theme="dark"] {
  --font-heading: '${fonts.headingFont || 'Space Grotesk'}', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: '${fonts.bodyFont || 'Inter'}', -apple-system, BlinkMacSystemFont, sans-serif;
  --primary: ${darkPrimary};
  --secondary: ${darkSecondary};
  --accent: ${darkAccent};
  --bg: #090d16;
  --surface: #0f172a;
  --card-bg: rgba(15, 23, 42, 0.88);
  --text: #f8fafc;
  --text-muted: #94a3b8;
  --border: #1e293b;
  --glow: rgba(16, 185, 129, 0.28);
  --btn-text: #ffffff;
  --navbar-bg: rgba(9, 13, 22, 0.88);
  --shadow-card: 0 20px 40px -15px rgba(0, 0, 0, 0.5);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  font-family: var(--font-body);
  background-color: var(--bg);
  color: var(--text);
  transition: background-color 0.3s ease, color 0.3s ease;
}

body {
  position: relative;
  overflow-x: hidden;
  line-height: 1.6;
}

#canvas-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  pointer-events: none;
  opacity: 0.85;
}

.cursor-glow {
  position: fixed;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--glow) 0%, transparent 70%);
  opacity: 0.25;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 1;
  transition: opacity 0.3s ease;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 2;
}

.glass-card {
  background: var(--card-bg);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 32px;
  box-shadow: var(--shadow-card);
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease, background-color 0.3s ease;
}

.glass-card:hover {
  border-color: var(--primary);
  box-shadow: 0 25px 50px -12px var(--glow);
}

/* Navigation Bar */
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 100;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background: var(--navbar-bg);
  border-bottom: 1px solid var(--border);
  padding: 16px 0;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand-logo {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 800;
  text-decoration: none;
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 12px var(--primary);
}

.highlight {
  color: var(--primary);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-item {
  text-decoration: none;
  color: var(--text-muted);
  font-weight: 500;
  font-size: 0.92rem;
  transition: color 0.2s ease;
}

.nav-item:hover {
  color: var(--primary);
}

.cta-nav {
  padding: 8px 18px;
  border-radius: 30px;
  background: var(--primary);
  color: var(--btn-text) !important;
  font-weight: 600;
  box-shadow: 0 4px 12px -2px var(--glow);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.theme-toggle-btn {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--card-bg);
  color: var(--text);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.theme-toggle-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
  transform: scale(1.05);
}

[data-theme="light"] .sun-icon { display: none; }
[data-theme="light"] .moon-icon { display: block; }
[data-theme="dark"] .sun-icon { display: block; }
[data-theme="dark"] .moon-icon { display: none; }

/* Hero Section with Left Grid & Right Avatar Spotlight */
.hero-section {
  min-height: 85vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 120px 0 60px 0;
  position: relative;
  overflow: visible;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 48px;
  align-items: center;
  width: 100%;
}

@media (min-width: 960px) {
  .hero-grid {
    grid-template-columns: 1.35fr 1fr;
  }
}

.hero-avatar-col {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.avatar-spotlight-wrapper {
  position: relative;
  width: 250px;
  height: 250px;
}

.avatar-aura-glow {
  position: absolute;
  inset: -14px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--primary) 0%, var(--secondary) 100%);
  filter: blur(28px);
  opacity: 0.65;
  animation: pulse 3s infinite alternate;
}

.avatar-liquid-ring {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  padding: 6px;
  border: 2px solid var(--border);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background: linear-gradient(135deg, var(--glow) 0%, transparent 100%);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  transition: transform 0.4s ease;
}

.avatar-liquid-ring:hover {
  transform: scale(1.04);
}

.hero-avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.hero-stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 20px;
  margin-top: 56px;
  max-width: 680px;
}

/* Achievements Section */
.achievements-section {
  padding: 60px 0;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.achievement-card {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  padding: 24px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow-card);
  transition: transform 0.3s ease, border-color 0.3s ease;
}

.achievement-card:hover {
  transform: translateY(-4px);
  border-color: var(--primary);
}

.achievement-badge {
  font-size: 2rem;
  padding: 12px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  line-height: 1;
}

.achievement-content {
  flex: 1;
}

.achievement-title {
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 6px;
  color: var(--text);
}

.achievement-meta {
  font-size: 0.85rem;
  color: var(--primary);
  font-weight: 600;
  margin-bottom: 8px;
}

.achievement-desc {
  font-size: 0.9rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 18px;
  border-radius: 30px;
  background: var(--surface);
  border: 1px solid var(--border);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 24px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 10px var(--primary);
  animation: pulse 2s infinite;
}

.hero-title {
  font-family: var(--font-heading);
  font-size: 4rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
}

.gradient-text {
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-subtitle {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 20px;
}

.hero-tagline {
  font-size: 1.15rem;
  color: var(--text-muted);
  max-width: 680px;
  margin-bottom: 36px;
  line-height: 1.7;
}

.hero-cta-group {
  display: flex;
  gap: 16px;
  margin-bottom: 60px;
  flex-wrap: wrap;
}

.btn {
  padding: 14px 28px;
  border-radius: 14px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
  border: none;
}

.btn-primary {
  background: var(--primary);
  color: var(--btn-text);
  box-shadow: 0 8px 24px -4px var(--glow);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px -4px var(--glow);
}

.btn-glass {
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
}

.btn-glass:hover {
  border-color: var(--primary);
  color: var(--primary);
  transform: translateY(-2px);
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  max-width: 540px;
}

.stat-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  backdrop-filter: blur(10px);
}

.stat-num {
  font-family: var(--font-heading);
  font-size: 2.2rem;
  font-weight: 800;
  color: var(--primary);
  line-height: 1;
  margin-bottom: 6px;
}

.stat-label {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 500;
}

/* Section Common */
.section-header {
  margin-bottom: 40px;
}

.section-subtitle {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--primary);
  display: block;
  margin-bottom: 8px;
}

.section-title {
  font-family: var(--font-heading);
  font-size: 2.4rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

/* About Section */
.about-section {
  padding: 100px 0;
}

.about-grid {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 40px;
  align-items: center;
}

.about-avatar-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 32px;
  text-align: center;
  backdrop-filter: blur(14px);
}

.avatar-wrapper {
  position: relative;
  width: 180px;
  height: 180px;
  margin: 0 auto 24px;
}

.profile-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  position: relative;
  z-index: 2;
  border: 3px solid var(--border);
}

.avatar-glass-ring {
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  border: 2px solid var(--primary);
  opacity: 0.4;
  z-index: 1;
  animation: spin 20s linear infinite;
}

.avatar-caption h3 {
  font-size: 1.3rem;
  font-weight: 700;
  margin-bottom: 4px;
}

.avatar-caption p {
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 8px;
}

.avatar-location {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.about-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.about-heading {
  font-family: var(--font-heading);
  font-size: 1.6rem;
  font-weight: 700;
}

.about-bio {
  font-size: 1.05rem;
  line-height: 1.8;
  color: var(--text-muted);
}

.social-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.social-pill {
  padding: 8px 18px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.social-pill:hover {
  border-color: var(--primary);
  color: var(--primary);
  transform: translateY(-2px);
}

/* Skills Section */
.skills-section {
  padding: 100px 0;
}

.skills-header-flex {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 32px;
}

.skills-filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.skill-filter-btn {
  padding: 8px 16px;
  border-radius: 12px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  background: var(--card-bg);
  color: var(--text-muted);
  border: 1px solid var(--border);
  transition: all 0.2s ease;
}

.skill-filter-btn:hover {
  border-color: var(--primary);
  color: var(--text);
}

.skill-filter-btn.active {
  background: var(--primary);
  color: var(--btn-text);
  border-color: var(--primary);
  box-shadow: 0 4px 14px -2px var(--glow);
}

.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}

.skill-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
}

.skill-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.skill-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 10px var(--primary);
}

.skill-name {
  font-weight: 700;
  font-size: 0.98rem;
}

.skill-badge {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-muted);
}

/* Experience & Education Timelines */
.experience-section, .education-section {
  padding: 100px 0;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 28px;
  position: relative;
  padding-left: 32px;
  border-left: 2px solid var(--border);
  margin-left: 12px;
}

.timeline-item {
  position: relative;
}

.timeline-marker {
  position: absolute;
  left: -40px;
  top: 24px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--primary);
  border: 3px solid var(--bg);
  box-shadow: 0 0 12px var(--primary);
}

.timeline-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  flex-wrap: wrap;
  gap: 8px;
}

.timeline-role {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 700;
}

.timeline-date {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 500;
}

.timeline-company {
  color: var(--primary);
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 12px;
}

.timeline-desc {
  font-size: 0.95rem;
  color: var(--text-muted);
  line-height: 1.7;
  margin-bottom: 14px;
}

.timeline-highlights {
  list-style: none;
  padding: 0;
  margin: 12px 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.timeline-highlights li {
  position: relative;
  padding-left: 18px;
  font-size: 0.9rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.timeline-highlights li::before {
  content: '•';
  position: absolute;
  left: 0;
  top: 0;
  color: var(--primary);
  font-size: 1.2rem;
  line-height: 1.2;
}

.timeline-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 14px;
}

.tech-tag {
  font-size: 0.78rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-muted);
}

.edu-grade-badge {
  display: inline-block;
  margin-top: 6px;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
  background: rgba(5, 150, 105, 0.12);
  color: var(--primary);
  border: 1px solid rgba(5, 150, 105, 0.25);
}

/* Featured Projects */
.projects-section {
  padding: 100px 0;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 32px;
}

.project-card {
  padding: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.project-img-wrapper {
  position: relative;
  height: 220px;
  overflow: hidden;
  background: #000;
}

.project-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.project-card:hover .project-img {
  transform: scale(1.08);
}

.project-featured-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 4px 12px;
  border-radius: 20px;
  background: var(--primary);
  color: var(--btn-text);
  font-size: 0.75rem;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  z-index: 5;
}

.project-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, transparent 60%);
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 20px;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 4;
}

.project-card:hover .project-overlay {
  opacity: 1;
}

.proj-link-btn {
  padding: 8px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(8px);
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.82rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.2s ease;
}

.proj-link-btn:hover {
  background: rgba(255, 255, 255, 0.4);
}

.proj-link-btn.primary {
  background: var(--primary);
  color: var(--btn-text);
}

.project-info {
  padding: 28px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.project-title {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 700;
  margin-bottom: 10px;
}

.project-desc {
  font-size: 0.92rem;
  color: var(--text-muted);
  line-height: 1.6;
  margin-bottom: 14px;
}

.project-bullets {
  list-style: none;
  padding: 0;
  margin: 10px 0 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.project-bullets li {
  position: relative;
  padding-left: 20px;
  font-size: 0.88rem;
  color: var(--text-muted);
  line-height: 1.55;
  text-align: left;
}

.project-bullets li::before {
  content: '\\2022';
  position: absolute;
  left: 2px;
  top: -1px;
  color: var(--primary);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
}

.project-metric {
  font-size: 0.85rem;
  color: var(--primary);
  font-weight: 600;
  margin-bottom: 12px;
  padding: 4px 10px;
  border-radius: 8px;
  background: rgba(5, 150, 105, 0.08);
  display: inline-block;
  width: fit-content;
}

.project-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.project-actions {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.btn-project-live {
  flex: 1;
  min-width: 140px;
  padding: 10px 18px;
  border-radius: 12px;
  background: var(--primary);
  color: var(--btn-text);
  font-weight: 700;
  font-size: 0.85rem;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 12px -2px var(--glow);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.btn-project-live:hover {
  transform: translateY(-2px);
  filter: brightness(1.08);
}

.btn-project-code {
  padding: 10px 18px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
  font-weight: 600;
  font-size: 0.85rem;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-project-code:hover {
  border-color: var(--primary);
  color: var(--primary);
  transform: translateY(-2px);
}

/* Certifications & Coding Stats */
.certifications-section, .coding-stats-section {
  padding: 100px 0;
}

.certifications-grid, .coding-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.cert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cert-title {
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 4px;
}

.cert-issuer {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.cert-link-btn {
  padding: 8px;
  border-radius: 10px;
  border: 1px solid var(--border);
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.cert-link-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.coding-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.coding-card-title {
  font-size: 1.15rem;
  font-weight: 700;
}

.coding-card-handle {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.badge-status {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 20px;
  background: rgba(5, 150, 105, 0.15);
  color: var(--primary);
}

.stats-pills-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  text-align: center;
}

.stat-pill {
  padding: 12px 8px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
}

.stat-pill-num {
  display: block;
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--primary);
}

.stat-pill-label {
  font-size: 0.72rem;
  color: var(--text-muted);
}

/* Services & Testimonials */
.services-section, .testimonials-section {
  padding: 100px 0;
}

.services-grid, .testimonials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 28px;
}

.service-icon {
  font-size: 2rem;
  margin-bottom: 16px;
}

.service-title {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  margin-bottom: 10px;
}

.service-desc {
  color: var(--text-muted);
  font-size: 0.95rem;
  margin-bottom: 18px;
}

.deliverables-list {
  list-style: none;
  font-size: 0.88rem;
  color: var(--primary);
  font-weight: 500;
}

.deliverables-list li {
  margin-bottom: 6px;
}

.testimonial-rating {
  color: #f59e0b;
  margin-bottom: 12px;
}

.testimonial-content {
  font-style: italic;
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 20px;
}

.testimonial-author {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.author-name {
  font-weight: 700;
  font-size: 0.95rem;
}

.author-role {
  font-size: 0.82rem;
  color: var(--text-muted);
}

/* Contact Section */
.contact-section {
  padding: 100px 0;
}

.contact-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 40px;
}

.contact-details {
  margin-top: 30px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact-item {
  display: flex;
  gap: 12px;
}

.ci-label {
  font-weight: 600;
  color: var(--text-muted);
}

.ci-val {
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 0.88rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 12px 18px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
  font-family: inherit;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s ease;
}

.form-input:focus {
  border-color: var(--primary);
}

.form-feedback {
  margin-top: 14px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--primary);
  display: none;
}

/* Footer */
.footer {
  border-top: 1px solid var(--border);
  padding: 36px 0;
  background: var(--surface);
  backdrop-filter: blur(10px);
}

.footer-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.footer-link, .back-to-top {
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
}

/* ==========================================================
   SIGNATURE THEMES: Skeomorphism, Minimalism, Neomorphism, 
   Liquid Glass, Spatial UI
   ========================================================== */

/* 0. LUXGLASS (Warm Ambient Ultra-Frosted Glass Architecture) */
.theme-lux-glass {
  background: 
    radial-gradient(circle at 85% 15%, rgba(245, 158, 11, 0.22) 0%, transparent 45%),
    radial-gradient(circle at 15% 85%, rgba(101, 128, 98, 0.25) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.4) 0%, transparent 60%),
    linear-gradient(135deg, #e7ede6 0%, #ded7c8 35%, #f4eee2 70%, #d8ded4 100%) !important;
  background-attachment: fixed !important;
  color: #1e293b !important;
}

.theme-lux-glass .navbar {
  background: rgba(255, 255, 255, 0.48) !important;
  backdrop-filter: blur(36px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(36px) saturate(180%) !important;
  border-bottom: 1.5px solid rgba(255, 255, 255, 0.8) !important;
  box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.95) !important;
}

.theme-lux-glass .navbar .brand-logo,
.theme-lux-glass .navbar .nav-item {
  color: #1e293b !important;
  font-weight: 600 !important;
}

.theme-lux-glass .navbar .nav-item:hover {
  color: #ea580c !important;
}

.theme-lux-glass .glass-card,
.theme-lux-glass .project-card,
.theme-lux-glass .skill-card,
.theme-lux-glass .experience-card,
.theme-lux-glass .achievement-card,
.theme-lux-glass .service-card,
.theme-lux-glass .testimonial-card,
.theme-lux-glass .cert-card,
.theme-lux-glass .education-card,
.theme-lux-glass .coding-card,
.theme-lux-glass .about-card,
.theme-lux-glass .contact-card,
.theme-lux-glass .stat-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.42) 100%) !important;
  backdrop-filter: blur(40px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(40px) saturate(180%) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.85) !important;
  box-shadow: 0 30px 80px -15px rgba(0, 0, 0, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.95) !important;
  border-radius: 32px !important;
  color: #1e293b !important;
}

.theme-lux-glass .glass-card h1,
.theme-lux-glass .glass-card h2,
.theme-lux-glass .glass-card h3,
.theme-lux-glass .glass-card h4,
.theme-lux-glass .project-title,
.theme-lux-glass .achievement-title,
.theme-lux-glass .exp-role,
.theme-lux-glass .service-title {
  color: #0f172a !important;
}

.theme-lux-glass .stat-num {
  color: #ea580c !important;
}

.theme-lux-glass .btn-primary,
.theme-lux-glass .cta-nav {
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 10px 25px -4px rgba(234, 88, 12, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.4) !important;
  border: 1px solid rgba(255, 255, 255, 0.4) !important;
  border-radius: 9999px !important;
  font-weight: 700 !important;
}

.theme-lux-glass .hero-badge,
.theme-lux-glass .skill-item-chip,
.theme-lux-glass .project-tech-tag,
.theme-lux-glass .achievement-badge,
.theme-lux-glass .section-tag {
  background: #22c55e !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.5) !important;
  box-shadow: 0 4px 12px rgba(34, 197, 94, 0.25) !important;
  border-radius: 9999px !important;
  font-weight: 600 !important;
}

.theme-lux-glass .gradient-text,
.theme-lux-glass .highlight {
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%) !important;
  -webkit-background-clip: text !important;
  color: transparent !important;
}

.theme-lux-glass .avatar-spotlight-wrapper {
  position: relative;
}

.theme-lux-glass .avatar-spotlight-wrapper::before,
.theme-lux-glass .lux-crescent-ring,
.lux-crescent-ring {
  content: '';
  position: absolute;
  inset: -14px;
  border-radius: 50%;
  border: 14px solid transparent;
  border-right-color: #ea580c;
  border-bottom-color: #ea580c;
  filter: drop-shadow(0 8px 24px rgba(234, 88, 12, 0.45));
  pointer-events: none;
  z-index: 10;
}

.theme-lux-glass .form-input,
.theme-lux-glass .form-textarea {
  background: rgba(255, 255, 255, 0.75) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.95) !important;
  color: #0f172a !important;
  border-radius: 16px !important;
}

.theme-lux-glass .footer {
  background: rgba(255, 255, 255, 0.5) !important;
  backdrop-filter: blur(28px) !important;
  border-top: 1.5px solid rgba(255, 255, 255, 0.8) !important;
  color: #475569 !important;
}

.theme-lux-glass .footer-link,
.theme-lux-glass .back-to-top {
  color: #ea580c !important;
  font-weight: 700 !important;
}

/* 1. SKEOMORPHISM (Tactile Saddle & Hunter Leather with Stitched Seams) */
.theme-skeomorphism {
  background: linear-gradient(135deg, #f4efe6 0%, #ebe2d3 50%, #f7f3eb 100%) !important;
  color: #2a1b14 !important;
}
.theme-skeomorphism .navbar {
  background: #8b4513 !important;
  border-bottom: 2px dashed #c4b59d !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35) !important;
}
.theme-skeomorphism .navbar .brand-logo,
.theme-skeomorphism .navbar .nav-item {
  color: #f7f3eb !important;
}
.theme-skeomorphism .navbar .nav-item:hover {
  color: #ffd700 !important;
}
.theme-skeomorphism .glass-card,
.theme-skeomorphism .project-card,
.theme-skeomorphism .skill-card,
.theme-skeomorphism .experience-card,
.theme-skeomorphism .achievement-card,
.theme-skeomorphism .service-card,
.theme-skeomorphism .testimonial-card,
.theme-skeomorphism .cert-card,
.theme-skeomorphism .education-card,
.theme-skeomorphism .coding-card,
.theme-skeomorphism .about-card,
.theme-skeomorphism .contact-card,
.theme-skeomorphism .stat-card {
  background: linear-gradient(135deg, #1b3b2b 0%, #142a1f 100%) !important;
  border: 2px dashed #c4b59d !important;
  outline: 1px solid rgba(0, 0, 0, 0.35) !important;
  outline-offset: -4px !important;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.2), inset 0 -4px 8px rgba(0, 0, 0, 0.5), 0 16px 36px -8px rgba(44, 24, 16, 0.35) !important;
  color: #f7f3eb !important;
}
.theme-skeomorphism .glass-card h1,
.theme-skeomorphism .glass-card h2,
.theme-skeomorphism .glass-card h3,
.theme-skeomorphism .glass-card h4,
.theme-skeomorphism .project-title,
.theme-skeomorphism .achievement-title,
.theme-skeomorphism .exp-role,
.theme-skeomorphism .service-title {
  color: #ffffff !important;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7) !important;
}
.theme-skeomorphism .stat-num,
.theme-skeomorphism .exp-company,
.theme-skeomorphism .achievement-metric {
  color: #ffd700 !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.theme-skeomorphism .glass-card p,
.theme-skeomorphism .glass-card li,
.theme-skeomorphism .project-bullets li {
  color: #f1f5f9 !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4) !important;
}
.theme-skeomorphism .project-bullets li::before {
  color: #ffd700 !important;
  text-shadow: 0 0 8px rgba(255, 215, 0, 0.9), 0 1px 2px rgba(0, 0, 0, 0.8) !important;
}
.theme-neomorphism .project-bullets li::before {
  color: #df8c66 !important;
}
.theme-pure-clay .project-bullets li::before {
  color: #2563eb !important;
}
.theme-liquid-glass .project-bullets li::before,
.theme-midnight-glass .project-bullets li::before,
.theme-spatial-ui .project-bullets li::before {
  color: #38bdf8 !important;
  text-shadow: 0 0 8px rgba(56, 189, 248, 0.8) !important;
}
.theme-cyberpunk .project-bullets li::before {
  color: #facc15 !important;
  text-shadow: 0 0 8px #facc15 !important;
}
.theme-developer .project-bullets li::before,
.theme-terminal .project-bullets li::before {
  color: #10b981 !important;
  text-shadow: 0 0 6px #10b981 !important;
}
.theme-obsidian-crystal .project-bullets li::before {
  color: #a855f7 !important;
  text-shadow: 0 0 8px #a855f7 !important;
}
.theme-royal-violet .project-bullets li::before {
  color: #c084fc !important;
  text-shadow: 0 0 8px #c084fc !important;
}
.theme-skeomorphism .glass-card span,
.theme-skeomorphism .stat-label,
.theme-skeomorphism .exp-duration {
  color: #cbd5e1 !important;
}
.theme-skeomorphism .btn-primary,
.theme-skeomorphism .cta-nav {
  background: #8b4513 !important;
  color: #ffffff !important;
  border: 1.5px dashed #c4b59d !important;
  box-shadow: inset 0 2px 3px rgba(255, 255, 255, 0.3), inset 0 -2px 4px rgba(0, 0, 0, 0.4), 0 4px 12px rgba(0, 0, 0, 0.25) !important;
}
.theme-skeomorphism .btn-glass,
.theme-skeomorphism .skill-filter-btn {
  background: #2a4435 !important;
  color: #f7f3eb !important;
  border: 1px dashed #c4b59d !important;
}
.theme-skeomorphism .skill-filter-btn.active {
  background: #8b4513 !important;
  color: #ffffff !important;
}
.theme-skeomorphism .hero-badge,
.theme-skeomorphism .skill-item-chip,
.theme-skeomorphism .project-tech-tag,
.theme-skeomorphism .achievement-badge,
.theme-skeomorphism .section-tag {
  background: #8b4513 !important;
  border: 1px dashed #c4b59d !important;
  color: #f7f3eb !important;
}
.theme-skeomorphism .hero-title,
.theme-skeomorphism .section-title,
.theme-skeomorphism .highlight {
  color: #1b3b2b !important;
}
.theme-skeomorphism .hero-tagline,
.theme-skeomorphism .section-subtitle {
  color: #5a4536 !important;
}
.theme-skeomorphism .form-input,
.theme-skeomorphism .form-textarea {
  background: #142a1f !important;
  border: 1.5px dashed #c4b59d !important;
  color: #f7f3eb !important;
}
.theme-skeomorphism .form-input::placeholder,
.theme-skeomorphism .form-textarea::placeholder {
  color: #cbd5e1 !important;
  opacity: 1 !important;
}
.theme-skeomorphism .form-input:focus,
.theme-skeomorphism .form-textarea:focus {
  border-color: #ffd700 !important;
  outline: none !important;
  box-shadow: 0 0 12px rgba(255, 215, 0, 0.4), inset 0 2px 5px rgba(0,0,0,0.5) !important;
}
.theme-skeomorphism .form-group label {
  color: #ffffff !important;
  font-weight: 600 !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.theme-skeomorphism .footer {
  background: linear-gradient(180deg, #8b4513 0%, #5c2c0c 100%) !important;
  border-top: 2px dashed #c4b59d !important;
}
.theme-skeomorphism .footer-container,
.theme-skeomorphism .footer p,
.theme-skeomorphism .footer span {
  color: #f1f5f9 !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.theme-skeomorphism .footer-link,
.theme-skeomorphism .back-to-top {
  color: #ffd700 !important;
  font-weight: 700 !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.theme-skeomorphism .footer-link:hover,
.theme-skeomorphism .back-to-top:hover {
  color: #ffffff !important;
  text-decoration: underline !important;
}

/* 2. MINIMALISM (Swiss Editorial Monochrome & Dot Matrix) */
.theme-minimalism,
.theme-minimal {
  background-color: #ffffff !important;
  background-image: radial-gradient(#d4d4d8 1.2px, transparent 1.2px) !important;
  background-size: 20px 20px !important;
  color: #000000 !important;
}
.theme-minimalism h1,
.theme-minimalism h2,
.theme-minimalism h3,
.theme-minimalism .hero-title,
.theme-minimalism .section-title,
.theme-minimal h1,
.theme-minimal h2,
.theme-minimal h3,
.theme-minimal .hero-title,
.theme-minimal .section-title {
  font-family: 'Playfair Display', Georgia, serif !important;
  color: #000000 !important;
}
.theme-minimalism .glass-card,
.theme-minimalism .project-card,
.theme-minimalism .skill-card,
.theme-minimalism .experience-card,
.theme-minimalism .achievement-card,
.theme-minimalism .service-card,
.theme-minimalism .testimonial-card,
.theme-minimalism .cert-card,
.theme-minimalism .education-card,
.theme-minimalism .coding-card,
.theme-minimalism .about-card,
.theme-minimalism .contact-card,
.theme-minimalism .stat-card,
.theme-minimal .glass-card,
.theme-minimal .project-card,
.theme-minimal .skill-card,
.theme-minimal .experience-card,
.theme-minimal .achievement-card,
.theme-minimal .service-card,
.theme-minimal .testimonial-card,
.theme-minimal .cert-card,
.theme-minimal .education-card,
.theme-minimal .coding-card,
.theme-minimal .about-card,
.theme-minimal .contact-card,
.theme-minimal .stat-card {
  background: #ffffff !important;
  border: 1px solid #e5e5e5 !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04) !important;
  border-radius: 16px !important;
  color: #000000 !important;
}
.theme-minimalism .btn-primary,
.theme-minimalism .cta-nav,
.theme-minimal .btn-primary,
.theme-minimal .cta-nav {
  background: #000000 !important;
  color: #ffffff !important;
  border: 1px solid #000000 !important;
  border-radius: 9999px !important;
}
.theme-minimalism .btn-glass,
.theme-minimal .btn-glass {
  background: #ffffff !important;
  color: #000000 !important;
  border: 1px solid #e5e5e5 !important;
  border-radius: 9999px !important;
}
.theme-minimalism .highlight,
.theme-minimal .highlight {
  color: #000000 !important;
}
.theme-minimalism .skill-filter-btn.active,
.theme-minimal .skill-filter-btn.active {
  background: #000000 !important;
  color: #ffffff !important;
  border-color: #000000 !important;
}

/* 3. NEOMORPHISM (Soft Porcelain Clay & Terracotta Sunset UI - Matching Reference Image) */
.theme-neomorphism {
  background: 
    radial-gradient(ellipse at 50% 12%, rgba(247, 214, 192, 0.45) 0%, transparent 55%),
    linear-gradient(135deg, #fbf7f2 0%, #f4ede4 45%, #ede3d6 100%) !important;
  background-attachment: fixed !important;
  color: #2c2522 !important;
}
.theme-neomorphism .glass-card,
.theme-neomorphism .project-card,
.theme-neomorphism .skill-card,
.theme-neomorphism .experience-card,
.theme-neomorphism .achievement-card,
.theme-neomorphism .service-card,
.theme-neomorphism .testimonial-card,
.theme-neomorphism .cert-card,
.theme-neomorphism .education-card,
.theme-neomorphism .coding-card,
.theme-neomorphism .about-card,
.theme-neomorphism .contact-card,
.theme-neomorphism .stat-card {
  background: #faf7f2 !important;
  border: 1.5px solid rgba(255, 255, 255, 0.85) !important;
  box-shadow: 14px 14px 30px #d8cec0, -14px -14px 30px #ffffff !important;
  border-radius: 32px !important;
  color: #2c2522 !important;
}
.theme-neomorphism .glass-card:hover,
.theme-neomorphism .project-card:hover {
  transform: translateY(-3px) scale(1.005) !important;
  box-shadow: 18px 18px 36px #d3c8b9, -18px -18px 36px #ffffff !important;
}
.theme-neomorphism .navbar {
  background: rgba(250, 247, 242, 0.94) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.9) !important;
  box-shadow: 0 10px 24px -6px rgba(216, 206, 192, 0.5) !important;
}
.theme-neomorphism .btn-primary,
.theme-neomorphism .cta-nav {
  background: linear-gradient(135deg, #e8a280 0%, #d4805c 100%) !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.35) !important;
  box-shadow: 0 8px 20px -3px rgba(212, 128, 92, 0.45), 5px 5px 12px #d8cec0, -5px -5px 12px #ffffff, inset 0 1px 2px rgba(255, 255, 255, 0.6) !important;
  border-radius: 9999px !important;
  font-weight: 700 !important;
}
.theme-neomorphism .btn-glass,
.theme-neomorphism .theme-toggle-btn {
  background: #faf7f2 !important;
  color: #2c2522 !important;
  border: 1px solid rgba(255, 255, 255, 0.85) !important;
  box-shadow: 6px 6px 14px #d8cec0, -6px -6px 14px #ffffff, inset 0 1px 1px rgba(255, 255, 255, 0.9) !important;
  border-radius: 9999px !important;
}
.theme-neomorphism .btn-primary:hover,
.theme-neomorphism .cta-nav:hover {
  transform: translateY(-2px) scale(1.02) !important;
  box-shadow: 0 12px 26px -3px rgba(212, 128, 92, 0.55), 6px 6px 14px #d3c8b9, -6px -6px 14px #ffffff, inset 0 1px 2px rgba(255, 255, 255, 0.8) !important;
}
.theme-neomorphism .skill-filter-btn {
  background: #f6eee5 !important;
  border: 1px solid rgba(255, 255, 255, 0.6) !important;
  box-shadow: 4px 4px 8px #ded4c6, -4px -4px 8px #ffffff !important;
  color: #2c2522 !important;
}
.theme-neomorphism .skill-filter-btn.active {
  box-shadow: inset 3px 3px 6px #d8cec0, inset -3px -3px 6px #ffffff !important;
  color: #df8c66 !important;
  font-weight: 700 !important;
}
.theme-neomorphism .form-input,
.theme-neomorphism .form-textarea {
  background: #f3ece3 !important;
  border: 1px solid rgba(255, 255, 255, 0.6) !important;
  box-shadow: inset 4px 4px 8px #d8cec0, inset -4px -4px 8px #ffffff !important;
  border-radius: 20px !important;
  color: #2c2522 !important;
}
.theme-neomorphism .hero-badge,
.theme-neomorphism .skill-item-chip,
.theme-neomorphism .project-tech-tag,
.theme-neomorphism .achievement-badge,
.theme-neomorphism .section-tag {
  background: #f6eee5 !important;
  border: 1px solid rgba(255, 255, 255, 0.6) !important;
  box-shadow: 3px 3px 7px #ded4c6, -3px -3px 7px #ffffff, inset 0 1px 1px rgba(255, 255, 255, 0.9) !important;
  color: #2c2522 !important;
  font-weight: 600 !important;
}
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

/* 3B. PURE SOFT CLAY (Infographic Neumorphism - Matching media_1789279457666.png) */
.theme-pure-clay {
  background-color: #e9ecef !important;
  background-image: none !important;
  color: #212529 !important;
}
.theme-pure-clay .glass-card,
.theme-pure-clay .project-card,
.theme-pure-clay .skill-card,
.theme-pure-clay .experience-card,
.theme-pure-clay .achievement-card,
.theme-pure-clay .service-card,
.theme-pure-clay .testimonial-card,
.theme-pure-clay .cert-card,
.theme-pure-clay .education-card,
.theme-pure-clay .coding-card,
.theme-pure-clay .about-card,
.theme-pure-clay .contact-card,
.theme-pure-clay .stat-card {
  background: #eff2f5 !important;
  border: 1.5px solid rgba(255, 255, 255, 0.9) !important;
  box-shadow: 10px 10px 24px #cfd4da, -10px -10px 24px #ffffff !important;
  border-radius: 40px !important;
  color: #212529 !important;
}
.theme-pure-clay .glass-card:hover,
.theme-pure-clay .project-card:hover {
  transform: translateY(-3px) scale(1.005) !important;
  box-shadow: 14px 14px 30px #c5cbd2, -14px -14px 30px #ffffff !important;
}
.theme-pure-clay .navbar {
  background: rgba(239, 242, 245, 0.94) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.85) !important;
  box-shadow: 0 10px 24px -6px rgba(180, 188, 198, 0.45) !important;
}
.theme-pure-clay .btn-primary,
.theme-pure-clay .cta-nav {
  background: #212529 !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  box-shadow: 0 8px 20px -3px rgba(33, 37, 41, 0.4), 4px 4px 10px #cfd4da, -4px -4px 10px #ffffff !important;
  border-radius: 9999px !important;
  font-weight: 700 !important;
}
.theme-pure-clay .btn-glass,
.theme-pure-clay .theme-toggle-btn {
  background: #eff2f5 !important;
  color: #212529 !important;
  border: 1.5px solid rgba(255, 255, 255, 0.9) !important;
  box-shadow: 6px 6px 14px #cfd4da, -6px -6px 14px #ffffff, inset 0 1px 1px rgba(255, 255, 255, 0.95) !important;
  border-radius: 9999px !important;
}
.theme-pure-clay .btn-primary:hover,
.theme-pure-clay .cta-nav:hover {
  background: #121416 !important;
  transform: translateY(-2px) scale(1.02) !important;
  box-shadow: 0 12px 26px -3px rgba(33, 37, 41, 0.5), 6px 6px 14px #c5cbd2, -6px -6px 14px #ffffff !important;
}
.theme-pure-clay .skill-filter-btn {
  background: #eff2f5 !important;
  border: 1px solid rgba(255, 255, 255, 0.85) !important;
  box-shadow: 4px 4px 8px #cfd4da, -4px -4px 8px #ffffff !important;
  color: #212529 !important;
}
.theme-pure-clay .skill-filter-btn.active {
  box-shadow: inset 3px 3px 6px #cfd4da, inset -3px -3px 6px #ffffff !important;
  color: #000000 !important;
  font-weight: 700 !important;
}
.theme-pure-clay .form-input,
.theme-pure-clay .form-textarea {
  background: #e8ecf0 !important;
  border: 1px solid rgba(255, 255, 255, 0.7) !important;
  box-shadow: inset 4px 4px 8px #cfd4da, inset -4px -4px 8px #ffffff !important;
  border-radius: 20px !important;
  color: #212529 !important;
}
.theme-pure-clay .hero-badge,
.theme-pure-clay .skill-item-chip,
.theme-pure-clay .project-tech-tag,
.theme-pure-clay .achievement-badge,
.theme-pure-clay .section-tag {
  background: #eff2f5 !important;
  border: 1px solid rgba(255, 255, 255, 0.85) !important;
  box-shadow: 3px 3px 7px #cfd4da, -3px -3px 7px #ffffff, inset 0 1px 1px #ffffff !important;
  color: #212529 !important;
  font-weight: 600 !important;
}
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

/* 4. LIQUID GLASS (Translucent Botanical Glass Capsules) */
.theme-liquid-glass {
  background: radial-gradient(ellipse at 50% 0%, rgba(34, 197, 94, 0.15) 0%, transparent 60%), radial-gradient(circle at 80% 80%, rgba(21, 128, 61, 0.2) 0%, transparent 50%), #0c1a10 !important;
  color: #e2fbe8 !important;
}
.theme-liquid-glass .glass-card,
.theme-liquid-glass .project-card,
.theme-liquid-glass .skill-card,
.theme-liquid-glass .experience-card,
.theme-liquid-glass .achievement-card,
.theme-liquid-glass .service-card,
.theme-liquid-glass .testimonial-card,
.theme-liquid-glass .cert-card,
.theme-liquid-glass .education-card,
.theme-liquid-glass .coding-card,
.theme-liquid-glass .about-card,
.theme-liquid-glass .contact-card,
.theme-liquid-glass .stat-card {
  background: linear-gradient(135deg, rgba(34, 75, 38, 0.55) 0%, rgba(18, 45, 22, 0.75) 100%) !important;
  backdrop-filter: blur(28px) saturate(190%) !important;
  -webkit-backdrop-filter: blur(28px) saturate(190%) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.35) !important;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.5), inset 0 -2px 4px rgba(0, 0, 0, 0.3), 0 20px 40px rgba(0, 0, 0, 0.35) !important;
  border-radius: 36px !important;
  color: #e2fbe8 !important;
}
.theme-liquid-glass .navbar {
  background: rgba(20, 48, 26, 0.7) !important;
  border-bottom: 1.5px solid rgba(255, 255, 255, 0.25) !important;
  backdrop-filter: blur(28px) !important;
  -webkit-backdrop-filter: blur(28px) !important;
}
.theme-liquid-glass .btn-primary,
.theme-liquid-glass .cta-nav {
  background: #22c55e !important;
  color: #ffffff !important;
  box-shadow: 0 0 20px rgba(34, 197, 94, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.6) !important;
  border: none !important;
  border-radius: 9999px !important;
}
.theme-liquid-glass .btn-glass {
  background: rgba(255, 255, 255, 0.12) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: #ffffff !important;
  border-radius: 9999px !important;
}
.theme-liquid-glass .highlight {
  color: #4ade80 !important;
}
.theme-liquid-glass .text-muted,
.theme-liquid-glass .hero-tagline,
.theme-liquid-glass .section-subtitle {
  color: #a7f3d0 !important;
}
.theme-liquid-glass .form-input,
.theme-liquid-glass .form-textarea {
  background: rgba(18, 45, 22, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: #ffffff !important;
}

/* 5. SPATIAL UI (Apple VisionOS Floating Frosted Glass Panels) */
.theme-spatial-ui {
  background: radial-gradient(circle at 50% 20%, rgba(56, 189, 248, 0.12) 0%, transparent 60%), #141a24 !important;
  color: #f0f9ff !important;
}
.theme-spatial-ui .glass-card,
.theme-spatial-ui .project-card,
.theme-spatial-ui .skill-card,
.theme-spatial-ui .experience-card,
.theme-spatial-ui .achievement-card,
.theme-spatial-ui .service-card,
.theme-spatial-ui .testimonial-card,
.theme-spatial-ui .cert-card,
.theme-spatial-ui .education-card,
.theme-spatial-ui .coding-card,
.theme-spatial-ui .about-card,
.theme-spatial-ui .contact-card,
.theme-spatial-ui .stat-card {
  background: rgba(255, 255, 255, 0.18) !important;
  backdrop-filter: blur(48px) saturate(200%) !important;
  -webkit-backdrop-filter: blur(48px) saturate(200%) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.45) !important;
  box-shadow: 0 35px 70px -15px rgba(0, 0, 0, 0.45), inset 0 1.5px 2px rgba(255, 255, 255, 0.7) !important;
  border-radius: 32px !important;
  color: #f0f9ff !important;
}
.theme-spatial-ui .navbar {
  background: rgba(255, 255, 255, 0.16) !important;
  backdrop-filter: blur(48px) saturate(200%) !important;
  -webkit-backdrop-filter: blur(48px) saturate(200%) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.4) !important;
  border-radius: 9999px !important;
  margin: 16px auto !important;
  max-width: 960px !important;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35) !important;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}
.theme-spatial-ui .btn-primary,
.theme-spatial-ui .cta-nav {
  background: rgba(56, 189, 248, 0.85) !important;
  color: #ffffff !important;
  backdrop-filter: blur(20px) !important;
  box-shadow: 0 10px 25px rgba(56, 189, 248, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.7) !important;
  border: none !important;
  border-radius: 9999px !important;
}
.theme-spatial-ui .btn-glass {
  background: rgba(255, 255, 255, 0.14) !important;
  backdrop-filter: blur(20px) !important;
  border: 1px solid rgba(255, 255, 255, 0.35) !important;
  color: #ffffff !important;
  border-radius: 9999px !important;
}
.theme-spatial-ui .highlight {
  color: #38bdf8 !important;
}
.theme-spatial-ui .text-muted,
.theme-spatial-ui .hero-tagline,
.theme-spatial-ui .section-subtitle {
  color: #cbd5e1 !important;
}
.theme-spatial-ui .form-input,
.theme-spatial-ui .form-textarea {
  background: rgba(255, 255, 255, 0.12) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: #ffffff !important;
}

/* 6. MIDNIGHT GLASS (Matching Image 1 - Glassmorphism Dish & Cyan Glowing Rims) */
.theme-midnight-glass {
  background: radial-gradient(ellipse at 50% 35%, #172554 0%, #0b112c 50%, #050816 100%) !important;
  color: #ffffff !important;
}
.theme-midnight-glass .glass-card,
.theme-midnight-glass .project-card,
.theme-midnight-glass .skill-card,
.theme-midnight-glass .experience-card,
.theme-midnight-glass .achievement-card,
.theme-midnight-glass .service-card,
.theme-midnight-glass .testimonial-card,
.theme-midnight-glass .cert-card,
.theme-midnight-glass .education-card,
.theme-midnight-glass .coding-card,
.theme-midnight-glass .about-card,
.theme-midnight-glass .contact-card,
.theme-midnight-glass .stat-card {
  background: rgba(255, 255, 255, 0.08) !important;
  backdrop-filter: blur(40px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(40px) saturate(180%) !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  box-shadow: 0 30px 80px -15px rgba(0, 0, 0, 0.65), inset 0 1px 1.5px rgba(255, 255, 255, 0.3) !important;
  border-radius: 28px !important;
  color: #ffffff !important;
}
.theme-midnight-glass .btn-primary,
.theme-midnight-glass .cta-nav {
  background: rgba(255, 255, 255, 0.12) !important;
  backdrop-filter: blur(16px) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.5) !important;
  color: #ffffff !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.4) !important;
  border-radius: 9999px !important;
}
.theme-midnight-glass .navbar {
  background: rgba(7, 11, 30, 0.7) !important;
  backdrop-filter: blur(28px) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12) !important;
}

/* 7. OBSIDIAN 3D FACETS (Matching Image 2 Bottom - Liquid Faceted Crystal & Frosted Charcoal Cards) */
.theme-obsidian-crystal {
  background: radial-gradient(circle at 50% 12%, rgba(39, 39, 42, 0.85) 0%, transparent 60%), #09090b !important;
  color: #ffffff !important;
}
.theme-obsidian-crystal .glass-card,
.theme-obsidian-crystal .project-card,
.theme-obsidian-crystal .skill-card,
.theme-obsidian-crystal .experience-card,
.theme-obsidian-crystal .achievement-card,
.theme-obsidian-crystal .service-card,
.theme-obsidian-crystal .testimonial-card,
.theme-obsidian-crystal .cert-card,
.theme-obsidian-crystal .education-card,
.theme-obsidian-crystal .coding-card,
.theme-obsidian-crystal .about-card,
.theme-obsidian-crystal .contact-card,
.theme-obsidian-crystal .stat-card {
  background: linear-gradient(135deg, rgba(45, 45, 52, 0.85) 0%, rgba(26, 26, 30, 0.9) 100%) !important;
  backdrop-filter: blur(24px) !important;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.8), inset 0 1px 1px rgba(255, 255, 255, 0.15) !important;
  border-radius: 24px !important;
  color: #ffffff !important;
}
.theme-obsidian-crystal .btn-primary,
.theme-obsidian-crystal .cta-nav {
  background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 10px 25px -4px rgba(139, 92, 246, 0.5) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  border-radius: 9999px !important;
}

/* 8. PERSONAL CREATOR (Matching Image 2 Top - Jenny Wilson Portfolio) */
.theme-creative-creator {
  background: #fafaf9 !important;
  color: #0f172a !important;
}
.theme-creative-creator .glass-card,
.theme-creative-creator .project-card,
.theme-creative-creator .skill-card,
.theme-creative-creator .experience-card,
.theme-creative-creator .achievement-card,
.theme-creative-creator .service-card,
.theme-creative-creator .testimonial-card,
.theme-creative-creator .cert-card,
.theme-creative-creator .education-card,
.theme-creative-creator .coding-card,
.theme-creative-creator .about-card,
.theme-creative-creator .contact-card,
.theme-creative-creator .stat-card {
  background: #ffffff !important;
  border: 1px solid #f1f5f9 !important;
  box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.06) !important;
  border-radius: 24px !important;
  color: #0f172a !important;
}
.theme-creative-creator .btn-primary,
.theme-creative-creator .cta-nav {
  background: linear-gradient(135deg, #f43f5e 0%, #f97316 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 10px 25px -4px rgba(244, 63, 94, 0.4) !important;
  border-radius: 9999px !important;
}

/* 9. COLORCODE ROYAL VIOLET 3D (Matching Image 3 - Floating Cubes & Ribbed Sphere) */
.theme-royal-violet {
  background: radial-gradient(ellipse at 70% 45%, #31216b 0%, #1e1346 50%, #120b2e 100%) !important;
  color: #ffffff !important;
}
.theme-royal-violet .glass-card,
.theme-royal-violet .project-card,
.theme-royal-violet .skill-card,
.theme-royal-violet .experience-card,
.theme-royal-violet .achievement-card,
.theme-royal-violet .service-card,
.theme-royal-violet .testimonial-card,
.theme-royal-violet .cert-card,
.theme-royal-violet .education-card,
.theme-royal-violet .coding-card,
.theme-royal-violet .about-card,
.theme-royal-violet .contact-card,
.theme-royal-violet .stat-card {
  background: linear-gradient(135deg, rgba(49, 33, 107, 0.55) 0%, rgba(25, 16, 56, 0.75) 100%) !important;
  backdrop-filter: blur(28px) !important;
  border: 1px solid rgba(165, 180, 252, 0.22) !important;
  box-shadow: 0 25px 60px -10px rgba(10, 5, 28, 0.65), inset 0 1px 1.5px rgba(255, 255, 255, 0.2) !important;
  border-radius: 28px !important;
  color: #ffffff !important;
}
.theme-royal-violet .btn-primary,
.theme-royal-violet .cta-nav {
  background: #0f0a24 !important;
  color: #ffffff !important;
  border: 1.5px solid rgba(165, 180, 252, 0.4) !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4) !important;
  border-radius: 9999px !important;
}

/* 10. MANGO FLUID 3D (Matching Image 4 - Twisted Orange Fluid Ribbon & Emerald Text) */
.theme-mango-fluid {
  background: linear-gradient(135deg, #f59e0b 0%, #f97316 45%, #fbbf24 100%) !important;
  background-attachment: fixed !important;
}
.theme-mango-fluid .glass-card,
.theme-mango-fluid .project-card,
.theme-mango-fluid .skill-card,
.theme-mango-fluid .experience-card,
.theme-mango-fluid .achievement-card,
.theme-mango-fluid .service-card,
.theme-mango-fluid .testimonial-card,
.theme-mango-fluid .cert-card,
.theme-mango-fluid .education-card,
.theme-mango-fluid .coding-card,
.theme-mango-fluid .about-card,
.theme-mango-fluid .contact-card,
.theme-mango-fluid .stat-card {
  background: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.9) !important;
  box-shadow: 0 35px 80px -15px rgba(217, 119, 6, 0.28) !important;
  border-radius: 36px !important;
  color: #0f172a !important;
}
.theme-mango-fluid .section-title,
.theme-mango-fluid .hero-title {
  color: #065f46 !important;
}
.theme-mango-fluid .btn-primary,
.theme-mango-fluid .cta-nav {
  background: linear-gradient(135deg, #ea580c 0%, #f97316 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 10px 25px -4px rgba(234, 88, 12, 0.45) !important;
  border: none !important;
  border-radius: 9999px !important;
}

/* ==========================================================
   LAYOUT PRESETS: Landing Style, Sidebar Nav, Split Screen,
   Creative 3D, Minimal Zen
   ========================================================== */

/* 0. LANDING STYLE PRESET (Default Classic Full-Width Flow) */
.layout-landing .container {
  max-width: 1200px;
}

/* 1. SIDEBAR NAV PRESET */
@media (min-width: 960px) {
  .layout-sidebar .navbar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 280px;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 40px 24px;
    border-right: 1px solid var(--border);
    border-bottom: none;
    z-index: 100;
  }
  .layout-sidebar .nav-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    justify-content: space-between;
    align-items: flex-start;
    gap: 32px;
    width: 100%;
  }
  .layout-sidebar .nav-links {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    width: 100%;
  }
  .layout-sidebar .nav-item {
    width: 100%;
    padding: 10px 14px;
    border-radius: 12px;
    display: flex;
    justify-content: space-between;
  }
  .layout-sidebar main {
    margin-left: 280px;
  }
  .layout-sidebar .container {
    max-width: 960px;
  }
}

/* 2. SPLIT SCREEN PRESET */
@media (min-width: 1024px) {
  .layout-split .container {
    max-width: 1100px;
  }
  .layout-split .hero-grid {
    grid-template-columns: 1.1fr 0.9fr;
    gap: 56px;
  }
  .layout-split .avatar-spotlight-wrapper {
    width: 280px;
    height: 280px;
  }
}

/* 3. CREATIVE 3D PRESET */
.layout-creative .hero-grid {
  grid-template-columns: 1fr;
  text-align: center;
}
.layout-creative .hero-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.layout-creative .hero-cta-group {
  justify-content: center;
}
.layout-creative .hero-avatar-col {
  order: -1;
  margin-bottom: 24px;
}
.layout-creative .avatar-spotlight-wrapper {
  width: 280px;
  height: 280px;
}
.layout-creative .hero-stats-row {
  margin: 48px auto 0 auto;
}
.layout-creative .glass-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 30px 60px -10px var(--glow);
}

/* 4. MINIMAL ZEN PRESET */
.layout-minimal .container {
  max-width: 820px;
}
.layout-minimal .hero-grid {
  grid-template-columns: 1fr;
}
.layout-minimal .hero-avatar-col {
  display: none;
}
.layout-minimal .hero-title {
  font-size: 3.2rem;
}
.layout-minimal .glass-card {
  border-radius: 14px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
}

@media (max-width: 900px) {
  .hero-title { font-size: 2.8rem; }
  .about-grid, .contact-grid { grid-template-columns: 1fr; }
  .nav-links { display: none; }
  .skills-header-flex { flex-direction: column; align-items: flex-start; }
}
`;

  // 3. animations.css
  const animationsCss = `@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0% { transform: scale(0.95); opacity: 0.8; }
  50% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(0.95); opacity: 0.8; }
}

@keyframes float3D {
  0% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-12px) rotate(2deg); }
  100% { transform: translateY(0px) rotate(0deg); }
}

.tilt-card {
  transform-style: preserve-3d;
  will-change: transform;
}
`;

  // 4. script.js (Pure JavaScript without any TypeScript syntax)
  const scriptJs = `// FolioVerse AI - Production Interactive 3D Engine & Runtime
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initSkillsFilter();
  initThreeJSScene();
  initCursorGlow();
  initTiltCards();
  initMagneticButtons();
  initContactForm();
  initSmoothScroll();
});

// Dynamic Theme Colors for Live DOM & 3D Synchronization
const theme3DColors = {
  light: {
    primary: '${lightPrimary}',
    secondary: '${lightSecondary}',
    accent: '${lightAccent}'
  },
  dark: {
    primary: '${darkPrimary}',
    secondary: '${darkSecondary}',
    accent: '${darkAccent}'
  }
};

let update3DTheme = null;

// Light & Dark Mode Switcher with dynamic 3D scene updating
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  const savedTheme = localStorage.getItem('folioverse_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (typeof update3DTheme === 'function') update3DTheme(savedTheme);

  toggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('folioverse_theme', next);
    if (typeof update3DTheme === 'function') update3DTheme(next);
  });
}

// Skills Category Filter Tabs
function initSkillsFilter() {
  const filterBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const selected = btn.getAttribute('data-category');

      skillCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        if (selected === 'All' || cat === selected) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// Interactive Three.js 3D WebGL Scene matching Preview 1:1
function initThreeJSScene() {
  const container = document.getElementById('canvas-container');
  if (!container || typeof THREE === 'undefined') return;

  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 5.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const initialPalette = theme3DColors[currentTheme] || theme3DColors.light;

    // 1. Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 10, 5);
    scene.add(dirLight);

    const accentPointLight = new THREE.PointLight(initialPalette.accent, 1.5, 50);
    accentPointLight.position.set(-10, -5, -5);
    scene.add(accentPointLight);

    const primaryPointLight = new THREE.PointLight(initialPalette.primary, 2.0, 50);
    primaryPointLight.position.set(5, 5, 5);
    scene.add(primaryPointLight);

    // 2. Floating Shapes Group (responsive: x=1.8 on desktop, x=0 on mobile)
    const shapesGroup = new THREE.Group();
    const isMobile = window.innerWidth < 768;
    shapesGroup.position.set(isMobile ? 0 : 1.8, isMobile ? 0.2 : 0, isMobile ? -1 : 0);
    shapesGroup.scale.set(isMobile ? 0.7 : 1, isMobile ? 0.7 : 1, isMobile ? 0.7 : 1);
    scene.add(shapesGroup);

    // Primary Floating Geometry
    let mainGeo;
    const geomType = '${threeDConfig.heroGeometry || 'torusKnot'}';
    if (geomType === 'torusKnot' || geomType === 'topologicalKlein') {
      mainGeo = new THREE.TorusKnotGeometry(1.2, 0.38, 64, 20);
    } else if (geomType === 'twistedToroid') {
      mainGeo = new THREE.TorusKnotGeometry(1.2, 0.22, 120, 24, 2, 9);
    } else if (geomType === 'quantumTesseract' || geomType === 'cubes' || geomType === 'matrixDataCube') {
      mainGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
    } else if (geomType === 'cyberVortex' || geomType === 'infiniteRings' || geomType === 'stargatePortal' || geomType === 'rings') {
      mainGeo = new THREE.TorusGeometry(1.5, 0.2, 24, 64);
    } else if (geomType === 'crystallineLotus' || geomType === 'stellatedPolyhedron') {
      mainGeo = new THREE.ConeGeometry(0.8, 2.0, 4);
    } else if (geomType === 'floatingMonolith') {
      mainGeo = new THREE.BoxGeometry(0.9, 2.7, 0.35);
    } else if (geomType === 'digitalPrism' || geomType === 'facetedGemstone') {
      mainGeo = new THREE.OctahedronGeometry(1.5, 0);
    } else if (geomType === 'waveMesh' || geomType === 'soundwaveTerrain') {
      mainGeo = new THREE.PlaneGeometry(3.8, 3.8, 18, 18);
    } else if (geomType === 'geodesicDome' || geomType === 'hexShield' || geomType === 'neuralSynapse') {
      mainGeo = new THREE.IcosahedronGeometry(1.6, 2);
    } else if (geomType === 'dnaHelix') {
      mainGeo = new THREE.TorusKnotGeometry(1.1, 0.28, 120, 24, 2, 5);
    } else if (geomType === 'fractalPyramid') {
      mainGeo = new THREE.TetrahedronGeometry(1.6, 0);
    } else if (geomType === 'floatingAsteroids') {
      mainGeo = new THREE.DodecahedronGeometry(1.5, 1);
    } else {
      mainGeo = new THREE.IcosahedronGeometry(1.5, 1);
    }

    const mainMat = new THREE.MeshPhysicalMaterial({
      color: initialPalette.primary,
      roughness: 0.15,
      metalness: 0.1,
      transmission: 0.8,
      ior: 1.5,
      thickness: 1.5,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    const mainMesh = new THREE.Mesh(mainGeo, mainMat);
    shapesGroup.add(mainMesh);

    // Orbiting Glass Halo Ring
    const ringGeo = new THREE.TorusGeometry(1.4, 0.04, 16, 100);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.4,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.scale.set(1.8, 1.8, 1.8);
    shapesGroup.add(ringMesh);

    // Small Satellite Gem
    const satGeo = new THREE.OctahedronGeometry(1, 0);
    const satMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.3,
      transmission: 0.85,
      ior: 1.6,
      thickness: 1.0,
      transparent: true,
    });
    const satMesh = new THREE.Mesh(satGeo, satMat);
    satMesh.scale.set(0.45, 0.45, 0.45);
    satMesh.position.set(-1.8, -1, -0.8);
    shapesGroup.add(satMesh);

    // 3. Particle Galaxy (600+ particles)
    const particleCount = ${threeDConfig.particleCount || 600};
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = (Math.random() - 0.5) * 20;
      positions[i + 2] = (Math.random() - 0.5) * 15;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.06,
      color: initialPalette.secondary,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
    });
    const particleField = new THREE.Points(particleGeo, particleMat);
    scene.add(particleField);

    // Dynamic Theme Color Switcher
    update3DTheme = function (theme) {
      const pal = theme3DColors[theme] || theme3DColors.light;
      if (mainMat) mainMat.color.set(pal.primary);
      if (particleMat) particleMat.color.set(pal.secondary);
      if (primaryPointLight) primaryPointLight.color.set(pal.primary);
      if (accentPointLight) accentPointLight.color.set(pal.accent);
    };

    // Apply current theme
    update3DTheme(currentTheme);

    // Mouse Tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('resize', () => {
      const mobile = window.innerWidth < 768;
      shapesGroup.position.set(mobile ? 0 : 1.8, mobile ? 0.2 : 0, mobile ? -1 : 0);
      shapesGroup.scale.set(mobile ? 0.7 : 1, mobile ? 0.7 : 1, mobile ? 0.7 : 1);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      // Primary mesh rotation and bobbing
      mainMesh.rotation.x = time * 0.2;
      mainMesh.rotation.y = time * 0.25;
      mainMesh.position.y = Math.sin(time * 0.8) * 0.25;

      // Orbiting glass halo ring
      ringMesh.rotation.x = Math.PI / 2 + Math.sin(time * 0.4) * 0.2;
      ringMesh.rotation.y = time * 0.1;

      // Satellite gem orbiting and undulation
      satMesh.rotation.x = -time * 0.15;
      satMesh.rotation.z = time * 0.3;
      satMesh.position.y = -0.5 + Math.cos(time * 0.7) * 0.2;

      // Interactive mouse parallax tilt
      shapesGroup.rotation.y = targetX * 0.25;
      shapesGroup.rotation.x = -targetY * 0.15;

      // Particle galaxy rotation
      particleField.rotation.y = time * 0.03;
      particleField.rotation.x = Math.sin(time * 0.02) * 0.1;

      renderer.render(scene, camera);
    }

    animate();
  } catch (e) {
    console.info('Three.js initialized in fallback mode:', e);
  }
}

// Cursor Spotlight Glow
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;

  window.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

// 3D Perspective Tilt on Hover with RAF optimization to eliminate scroll/mouse lag
function initTiltCards() {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    let ticking = false;
    card.addEventListener('mousemove', (e) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const rotateX = -(y / (rect.height / 2)) * 6;
        const rotateY = (x / (rect.width / 2)) * 6;
        card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale3d(1.02, 1.02, 1.02)';
        ticking = false;
      });
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
}

// Magnetic Button Interaction
function initMagneticButtons() {
  const btns = document.querySelectorAll('.magnetic-btn');
  btns.forEach((btn) => {
    let ticking = false;
    btn.addEventListener('mousemove', (e) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = 'translate(' + (x * 0.25) + 'px, ' + (y * 0.25) + 'px)';
        ticking = false;
      });
    }, { passive: true });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0px, 0px)';
    });
  });
}

// Universal Butter-Smooth Scroll Navigation
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// Interactive Contact Form Handling
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    feedback.textContent = '✓ Thank you! Your message has been received successfully.';
    feedback.style.display = 'block';
    form.reset();
    setTimeout(() => {
      feedback.style.display = 'none';
    }, 5000);
  });
}
`;

  // Project slug for names
  const slug = fullName.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'portfolio';

  // 5. package.json
  const packageJson = JSON.stringify(
    {
      name: `${slug}-portfolio`,
      version: '1.0.0',
      type: 'module',
      description: `${fullName}'s 3D Portfolio Website generated by FolioVerse AI`,
      scripts: {
        dev: 'vite',
        start: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      devDependencies: {
        vite: '^6.0.0',
      },
    },
    null,
    2
  );

  // 6. vite.config.js
  const viteConfig = `/** @type {import('vite').UserConfig} */
export default {
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
  },
};
`;

  // 7. .vscode/tasks.json (Default build task for VS Code)
  const vscodeTasksJson = JSON.stringify(
    {
      version: '2.0.0',
      tasks: [
        {
          label: 'Run Portfolio (Vite Dev Server)',
          type: 'npm',
          script: 'dev',
          isBackground: true,
          problemMatcher: [],
          group: {
            kind: 'build',
            isDefault: true,
          },
          detail: 'Starts the Vite development server and opens http://localhost:3000 in your browser',
        },
      ],
    },
    null,
    2
  );

  // 8. .vscode/launch.json (F5 Launch configuration for VS Code)
  const vscodeLaunchJson = JSON.stringify(
    {
      version: '0.2.0',
      configurations: [
        {
          type: 'chrome',
          request: 'launch',
          name: 'Launch Portfolio in Chrome',
          url: 'http://localhost:3000',
          webRoot: '${workspaceFolder}',
        },
        {
          type: 'msedge',
          request: 'launch',
          name: 'Launch Portfolio in Edge',
          url: 'http://localhost:3000',
          webRoot: '${workspaceFolder}',
        },
      ],
    },
    null,
    2
  );

  // 9. .vscode/settings.json
  const vscodeSettingsJson = JSON.stringify(
    {
      'liveServer.settings.port': 5500,
      'liveServer.settings.root': '/',
      'editor.formatOnSave': true,
    },
    null,
    2
  );

  // 10. config/site.json
  const siteJson = JSON.stringify(
    {
      title: `${fullName} - Portfolio`,
      profession,
      theme,
      colors,
      fonts,
      threeDConfig,
      lastUpdated: new Date().toISOString(),
    },
    null,
    2
  );

  // 11. README.md (Comprehensive VS Code Runnable Guide)
  const readmeMd = `# ${fullName} — 3D Portfolio Website

> Production-ready 3D portfolio website generated by **FolioVerse AI**. Built with modern HTML5, CSS3, JavaScript, and Three.js.

---

## ⚡ How to Run in VS Code (Choose any option)

### Option 1: Zero-Install Instant Run (Recommended)
1. Open this unzipped folder in **VS Code** (\`File -> Open Folder...\`).
2. Right-click on **\`index.html\`** in the VS Code file explorer.
3. Select **"Open with Live Server"** (or simply double-click \`index.html\` in your file manager).
4. Your 3D website is immediately live with working animations, light/dark themes, and 3D WebGL background!

---

### Option 2: Run with Node.js & Vite Dev Server
1. Open this folder in **VS Code**.
2. Open the built-in terminal (\`Ctrl + \`\` or \`Terminal -> New Terminal\`).
3. Run the following commands:
   \`\`\`bash
   # 1. Install dependencies
   npm install

   # 2. Start the local dev server
   npm run dev
   \`\`\`
4. Your website will automatically open at **\`http://localhost:3000\`** with instant hot reloading!

---

### Option 3: Use the VS Code Shortcut
- Press **\`Ctrl + Shift + B\`** (or **\`Cmd + Shift + B\`** on macOS).
- VS Code will automatically start the Vite dev server using the pre-configured \`.vscode/tasks.json\`.

---

## 📂 Project Structure

\`\`\`
├── index.html           # Main semantic HTML structure & components
├── styles.css           # Responsive styling with Light & Dark theme variables
├── animations.css       # 3D keyframe animations & pulse effects
├── script.js            # Three.js 3D canvas, skills filter tabs, theme toggle & interactions
├── package.json         # Modern Vite development configuration
├── vite.config.js       # Vite server configuration (port 3000)
├── .vscode/
│   ├── tasks.json       # VS Code default build/dev task
│   ├── launch.json      # VS Code F5 Chrome/Edge debugging setup
│   └── settings.json    # Live Server settings
├── config/
│   └── site.json        # Portfolio data and color tokens
└── README.md            # Getting started guide
\`\`\`

---

## 🌟 Included Features

- **Light & Dark Theme Switcher**: Toggle with the Sun/Moon button in the navbar (defaults to Light Mode, persists in localStorage).
- **Interactive Three.js 3D Canvas**: Real-time WebGL mesh and particle field responding smoothly to mouse movements.
- **Skills Category Filter**: Interactive category tabs to filter competencies without any fake percentages.
- **Featured Projects**: Includes direct cover images, bullet point accomplishment formatting, and dedicated **"Live Project Demo"** and **"Source Code"** buttons.
- **Academics & Certifications**: Education timeline with grade badges and credential links.
- **Coding Profiles**: Integrated GitHub statistics and LeetCode problem-solving metrics.
- **Interactive Contact Form**: Client-side validation and instant message delivery feedback.
- **Mobile Responsive**: Fluid typography and flex/grid layout matching modern 2026 aesthetics across phone, tablet, laptop, and desktop.

---

*Generated by FolioVerse AI*
`;

  return {
    'index.html': indexHtml,
    'styles.css': stylesCss,
    'animations.css': animationsCss,
    'script.js': scriptJs,
    'package.json': packageJson,
    'vite.config.js': viteConfig,
    '.vscode/tasks.json': vscodeTasksJson,
    '.vscode/launch.json': vscodeLaunchJson,
    '.vscode/settings.json': vscodeSettingsJson,
    'config/site.json': siteJson,
    'README.md': readmeMd,
  };
}

export function streamZipArchive(portfolio: PortfolioData, res: Response) {
  const files = generateStandaloneProjectFiles(portfolio);
  const archive = archiver('zip', { zlib: { level: 9 } });

  const slug = portfolio.fullName.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'portfolio';
  res.attachment(`${slug}-portfolio.zip`);
  archive.pipe(res);

  for (const [filePath, content] of Object.entries(files)) {
    archive.append(content, { name: filePath });
  }

  archive.finalize();
}
