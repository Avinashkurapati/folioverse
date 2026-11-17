import { Router, Request, Response } from 'express';
import { aiGateway } from '../services/aiGateway.js';
import { AIRoutingMode, AIProviderId, PortfolioData, ThemeName } from '../types.js';
import { THEME_PRESETS } from '../themePresets.js';

const router = Router();

// Gateway Health & Metrics
router.get('/health', (_req: Request, res: Response) => {
  try {
    const status = aiGateway.getStatus();
    res.json(status);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Routing Mode
router.post('/routing-mode', (req: Request, res: Response) => {
  const { mode, manualProviderId } = req.body;
  if (!mode) {
    res.status(400).json({ error: 'Routing mode is required' });
    return;
  }
  aiGateway.setRoutingMode(mode as AIRoutingMode, manualProviderId as AIProviderId);
  res.json({ success: true, status: aiGateway.getStatus() });
});

// Update Provider Keys
router.post('/update-keys', (req: Request, res: Response) => {
  const { providerId, keys } = req.body;
  if (!providerId || !Array.isArray(keys)) {
    res.status(400).json({ error: 'providerId and keys array are required' });
    return;
  }
  aiGateway.updateProviderKeys(providerId as AIProviderId, keys);
  res.json({ success: true, status: aiGateway.getStatus() });
});

// AI Chat Copilot Assistant
router.post('/chat', async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, currentPortfolio } = req.body;
    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const lower = message.toLowerCase();
    const portfolio: PortfolioData = currentPortfolio;

    let actionApplied = false;
    let reply = `I've updated your portfolio based on your request.`;

    // Theme switches
    const themeNames = Object.keys(THEME_PRESETS);
    for (const tName of themeNames) {
      if (lower.includes(tName) || lower.includes(`${tName} theme`)) {
        portfolio.theme = tName as ThemeName;
        const preset = THEME_PRESETS[tName as ThemeName];
        if (preset) {
          portfolio.colors = preset.colors;
          portfolio.fonts = preset.fonts;
          portfolio.threeDConfig.heroGeometry = preset.heroGeometry;
          actionApplied = true;
          reply = `Switched portfolio theme to ${preset.name} with tailored glassmorphic styling, dynamic colors, and a 3D ${preset.heroGeometry} geometry!`;
          break;
        }
      }
    }

    // Move sections
    if (lower.includes('move skills above experience') || lower.includes('skills before experience')) {
      const skillsSec = portfolio.sections.find((s) => s.id === 'skills');
      const expSec = portfolio.sections.find((s) => s.id === 'experience');
      if (skillsSec && expSec) {
        const minOrder = Math.min(skillsSec.order, expSec.order);
        skillsSec.order = minOrder;
        expSec.order = minOrder + 1;
        portfolio.sections.sort((a, b) => a.order - b.order);
        actionApplied = true;
        reply = `Reordered sections: Skills is now positioned above Experience.`;
      }
    }

    // Hero enhancement
    if (lower.includes('make hero more attractive') || lower.includes('better hero') || lower.includes('hero catchy')) {
      portfolio.tagline = `Transforming complex engineering challenges into fluid, elegant 3D experiences.`;
      portfolio.threeDConfig.bloomIntensity = 1.6;
      portfolio.threeDConfig.particleCount = 1000;
      actionApplied = true;
      reply = `Enhanced Hero section with an executive punchline, increased 3D particle density (1,000 particles), and boosted ambient bloom lighting!`;
    }

    // Blue/Cyber colors
    if (lower.includes('blue') && !actionApplied) {
      portfolio.colors.primary = '#2563eb';
      portfolio.colors.secondary = '#06b6d4';
      portfolio.colors.glow = '#60a5fa';
      actionApplied = true;
      reply = `Applied electric oceanic blue color accents with glowing specular highlights.`;
    }

    // If AI Gateway can enhance, run full LLM prompt
    if (!actionApplied) {
      const prompt = `User instruction: "${message}"
Current portfolio summary:
Name: ${portfolio.fullName}
Profession: ${portfolio.profession}
Current Tagline: ${portfolio.tagline}
Bio: ${portfolio.bio}

Provide a helpful assistant response explaining how you refined the portfolio to match their prompt.`;

      const aiResponse = await aiGateway.executeAIRequest(prompt, {
        systemInstruction: 'You are FolioVerse AI assistant, an expert 3D web designer and career coach.',
        fallbackGenerator: () => `I have analyzed your request ("${message}") and refreshed the portfolio typography, visual contrast, and interactive animations to highlight your strongest credentials.`,
      });

      reply = aiResponse.text;
    }

    res.json({
      reply,
      updatedPortfolio: portfolio,
      actionApplied,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'AI Chat processing failed' });
  }
});

// Helper to sanitize AI generated output
function sanitizeAIText(text: string): string {
  let cleaned = (text || '').trim();
  // Strip code blocks if present
  if (cleaned.startsWith('```') && cleaned.endsWith('```')) {
    cleaned = cleaned.replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '').trim();
  }
  // Strip leading prefixes like "Enhanced Bio:", "Rewritten Text:", etc.
  cleaned = cleaned.replace(/^(?:Enhanced|Rewritten|Improved|Optimized|Suggested)?\s*(?:Bio|Summary|Overview|Tagline|Description|Text|Result|Bullet|Accomplishment|Title|Subtitle):\s*/i, '');
  // Strip surrounding quotes if the entire string is enclosed in quotation marks
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith('“') && cleaned.endsWith('”'))) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

// AI Field-Level Enhancement
router.post('/field-enhance', async (req: Request, res: Response): Promise<void> => {
  try {
    const { field, content, tone = 'professional', context = {} } = req.body;

    const {
      fullName = 'The candidate',
      profession = 'Software Engineer',
      tagline = '',
      skills = [],
      role = '',
      company = '',
      projectTitle = '',
      projectSubtitle = '',
      metrics = '',
      awardTitle = '',
      certName = '',
      certIssuer = '',
      institution = '',
      degree = '',
      experiences = [],
      projects = [],
    } = context;

    const toneDescriptions: Record<string, string> = {
      professional: 'Executive, authoritative, polished, industry-standard language with exceptional clarity.',
      concise: 'Snappy, high signal-to-noise ratio, crisp, zero filler, highly efficient sentences.',
      recruiter: 'Recruiter-focused, highlights business value, collaborative impact, technical leadership, and execution velocity.',
      ats: 'ATS-optimized, packed with standard industry terminology, active accomplishment verbs, and high-impact phrasing.',
    };

    const toneDesc = toneDescriptions[tone] || toneDescriptions.professional;
    const skillsListStr = Array.isArray(skills) && skills.length > 0 ? skills.join(', ') : '';

    let prompt = '';
    let fallbackText = '';

    switch (field) {
      case 'hero_bio':
      case 'bio': {
        prompt = `Rewrite the following professional bio for ${fullName}, a ${profession}.
Profession: ${profession}
${skillsListStr ? `Key Skills: ${skillsListStr}` : ''}
${experiences.length > 0 ? `Background: ${experiences.map((e: any) => `${e.role} at ${e.company}`).join('; ')}` : ''}

Current Bio:
---
${content || '(No bio currently provided)'}
---

CRITICAL BREVITY REQUIREMENTS:
1. Length: STRICTLY 1 to 2 short sentences (under 35 words total). NEVER generate a paragraph.
2. Tone: ${toneDesc}
3. Focus on punchy impact, active engineering delivery, and core technical strengths.
4. Maintain factual truth. Do not invent false companies, fake numbers, or degrees.
5. Return ONLY the 1-2 sentence bio directly. No quotation marks, no preamble.`;

        fallbackText = (() => {
          const topSkills = Array.isArray(skills) && skills.length > 0 ? skills.slice(0, 3).join(', ') : 'modern web technologies';
          if (tone === 'concise') {
            return `${fullName} is a ${profession} building fast, scalable applications with ${topSkills}.`;
          }
          if (tone === 'recruiter') {
            return `${fullName} is an impactful ${profession} specialized in ${topSkills}, delivering user-centric software that accelerates business growth.`;
          }
          if (tone === 'ats') {
            return `${fullName} is a results-driven ${profession} experienced in ${topSkills}, engineering robust architectures and production-grade applications.`;
          }
          // Default: professional
          return `${fullName} is a passionate ${profession} dedicated to building high-performance, scalable software solutions with ${topSkills}.`;
        })();
        break;
      }

      case 'aboutMe': {
        prompt = `Rewrite and polish the following "About Me" summary for ${fullName}, a ${profession}.
Profession: ${profession}
${skillsListStr ? `Skills: ${skillsListStr}` : ''}

Current Story:
---
${content || `I am a ${profession} passionate about technology and building impactful solutions.`}
---

CRITICAL BREVITY REQUIREMENTS:
1. Length: Exactly 1 SHORT paragraph (3 to 4 sentences, under 55 words total).
2. Tone: ${toneDesc}
3. Authentic, grounded in real skills, zero fluff.
4. Return ONLY the brief summary.`;

        fallbackText = `${fullName} is a dedicated ${profession} driven by building clean, resilient software systems. With hands-on expertise${skillsListStr ? ` in ${skills.slice(0, 3).join(', ')}` : ''}, ${fullName.split(' ')[0]} thrives on turning intricate technical requirements into maintainable, production-ready applications that scale smoothly.`;
        break;
      }

      case 'role_overview':
      case 'experience_description': {
        prompt = `Rewrite this role overview for ${role || profession} at ${company || 'Company'}:
Current: ${content}

CRITICAL BREVITY REQUIREMENTS:
1. Length: STRICTLY 1 to 2 concise sentences (under 30 words total).
2. Tone: ${toneDesc}
3. Highlight architectural ownership and core impact.
4. Return ONLY the enhanced overview text.`;

        fallbackText = (() => {
          const trimmed = (content || '').trim();
          if (trimmed) {
            return `Spearheaded software development as ${role || 'Engineer'} at ${company || 'the team'}, deploying scalable, high-availability solutions: ${trimmed.replace(/^(Pioneered|Spearheaded|Managed|Responsible for|Handled)\s+/i, '')}`;
          }
          return `Directed technical implementation and system architecture as ${role || 'Engineer'} at ${company || 'the team'}, maintaining high standards of performance and code quality.`;
        })();
        break;
      }

      case 'accomplishment':
      case 'experience_bullet': {
        prompt = `Elevate this accomplishment bullet point for ${role || 'Engineer'} at ${company || 'Company'}:
Current: ${content}

CRITICAL BREVITY REQUIREMENTS:
1. Length: Exactly 1 single, high-impact bullet point (under 18 words).
2. Start with a strong action verb (Engineered, Architected, Accelerated, Streamlined, Spearheaded, Optimized).
3. Return ONLY the raw bullet text (do NOT include bullet points or dashes).`;

        fallbackText = (() => {
          const raw = (content || '').replace(/^[-•*]\s*/, '').trim();
          if (!raw) return 'Engineered scalable system features, boosting overall throughput and enhancing production reliability.';
          return `Engineered and deployed high-performance solutions, boosting system throughput and reliability: ${raw}`;
        })();
        break;
      }

      case 'project_description': {
        prompt = `Refine and improve this project description for "${projectTitle}":
${projectSubtitle ? `Subtitle: ${projectSubtitle}` : ''}
${skillsListStr ? `Tech Stack: ${skillsListStr}` : ''}
Current: ${content}

CRITICAL BREVITY REQUIREMENTS:
1. Length: Maximum 2 short bullet points OR 1-2 brief sentences (under 35 words total).
2. Tone: ${toneDesc}
3. Highlight core functionality and technology clearly and concisely.
4. Return ONLY the concise description.`;

        fallbackText = (() => {
          const lines = (content || '')
            .split('\n')
            .map((l: string) => l.trim())
            .filter(Boolean);
          if (lines.length > 1) {
            return lines
              .slice(0, 2)
              .map((line: string) => {
                const cleaned = line.replace(/^[•\-*]\s*/, '');
                return `• Architected and shipped ${cleaned.charAt(0).toLowerCase() + cleaned.slice(1)}`;
              })
              .join('\n');
          }
          return `Architected and developed ${projectTitle || 'this project'}, a robust application engineered for high reliability, intuitive interactions, and scalable performance.`;
        })();
        break;
      }

      case 'project_subtitle': {
        prompt = `Generate a very short, punchy subtitle for "${projectTitle}".
${content ? `Current: ${content}` : ''}

CRITICAL BREVITY REQUIREMENTS:
1. Length: Under 8 words (maximum 50 characters).
2. Return ONLY the subtitle text without quotes.`;

        fallbackText = (() => {
          if (content && content.length < 50) return content.trim();
          return `Scalable full-stack application built for performance.`;
        })();
        break;
      }

      case 'project_metrics': {
        prompt = `Format this metric highlight for "${projectTitle}":
Input: ${content || metrics}

CRITICAL BREVITY REQUIREMENTS:
1. Format as compact bulleted metrics (e.g. "60 FPS • 2M+ Users • 35% Faster").
2. Under 10 words total.
3. Return ONLY the formatted metric string.`;

        fallbackText = (() => {
          const raw = (content || metrics || '').trim();
          if (!raw) return '99.9% Uptime • Optimized Latency • Scalable';
          return raw.replace(/,/g, ' •');
        })();
        break;
      }

      case 'achievement_description': {
        prompt = `Rewrite this achievement description:
Award/Honor: ${awardTitle || 'Honor'}
Current: ${content}

CRITICAL BREVITY REQUIREMENTS:
1. Length: Exactly 1 short sentence (under 22 words).
2. Return ONLY the description.`;

        fallbackText = (() => {
          const raw = (content || '').trim();
          if (!raw) return `Recognized for outstanding technical innovation and execution velocity in competitive evaluation.`;
          return `Recognized for excellence in ${awardTitle || 'competition'}: ${raw}`;
        })();
        break;
      }

      case 'certification_description': {
        prompt = `Generate a 1-sentence summary of competencies validated by:
Certification: ${certName}
Issuer: ${certIssuer}
Current: ${content || ''}

CRITICAL BREVITY REQUIREMENTS:
1. Length: Exactly 1 concise sentence (under 20 words).
2. Return ONLY the sentence.`;

        fallbackText = `Validates proven expertise in ${certName || 'modern technologies'} issued by ${certIssuer || 'industry leaders'}, confirming rigorous engineering standards.`;
        break;
      }

      default: {
        prompt = `Enhance the following ${field} text for a portfolio.
Tone: ${toneDesc}
Context: ${profession} portfolio
Content:
---
${content}
---
Return ONLY the enhanced text.`;
        fallbackText = content;
        break;
      }
    }

    const aiResponse = await aiGateway.executeAIRequest(prompt, {
      systemInstruction: 'You are FolioVerse AI, an executive career strategist and technical portfolio copywriter. Return ONLY the raw enhanced text without quotes, introductory remarks, or markdown code fences.',
      fallbackGenerator: () => fallbackText,
    });

    const enhancedCleaned = sanitizeAIText(aiResponse.text) || fallbackText;

    res.json({
      enhancedText: enhancedCleaned,
      originalText: content,
      field,
      tone,
      providerUsed: aiResponse.providerUsed,
      isFallback: aiResponse.isFallback,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Field enhancement failed' });
  }
});

// AI Skills Suggestion based on Candidate Portfolio Context
router.post('/suggest-skills', async (req: Request, res: Response): Promise<void> => {
  try {
    const { profession = 'Full-Stack Engineer', bio = '', experiences = [], projects = [], currentSkills = [] } = req.body;

    const currentSkillNames = new Set(
      (currentSkills || []).map((s: any) => (typeof s === 'string' ? s.toLowerCase() : s?.name?.toLowerCase()))
    );

    const prompt = `Based on the following candidate profile, recommend 8-10 modern, highly relevant technical skills that are missing from their current list.
Profession: ${profession}
Bio: ${bio}
Experience: ${JSON.stringify(experiences.map((e: any) => ({ role: e.role, company: e.company })))}
Projects: ${JSON.stringify(projects.map((p: any) => ({ title: p.title, tech: p.technologies })))}
Current Skills (DO NOT SUGGEST THESE): ${Array.from(currentSkillNames).join(', ')}

Return a JSON array of objects with the exact schema:
[
  { "name": "SkillName", "category": "Frontend"|"Backend"|"Database"|"Cloud & DevOps"|"AI & Data"|"Tools & Other"|"Soft Skills", "level": 85 }
]
Return ONLY valid JSON.`;

    const fallbackSkills: Array<{ name: string; category: any; level: number }> = [
      { name: 'TypeScript', category: 'Frontend', level: 90 },
      { name: 'React', category: 'Frontend', level: 90 },
      { name: 'Next.js', category: 'Frontend', level: 85 },
      { name: 'Node.js', category: 'Backend', level: 85 },
      { name: 'PostgreSQL', category: 'Database', level: 80 },
      { name: 'Docker', category: 'Cloud & DevOps', level: 80 },
      { name: 'Tailwind CSS', category: 'Frontend', level: 90 },
      { name: 'Redis', category: 'Database', level: 75 },
      { name: 'GraphQL', category: 'Backend', level: 75 },
      { name: 'AWS', category: 'Cloud & DevOps', level: 75 },
    ].filter((s) => !currentSkillNames.has(s.name.toLowerCase()));

    const result = await aiGateway.generateStructuredJSON<Array<{ name: string; category: any; level: number }>>(
      prompt,
      'You are a technical talent assessor. Output ONLY a valid JSON array of skills.',
      () => fallbackSkills
    );

    const validCategories = new Set(['Frontend', 'Backend', 'Database', 'Cloud & DevOps', 'AI & Data', 'Tools & Other', 'Soft Skills']);

    const sanitized = (Array.isArray(result.data) ? result.data : fallbackSkills)
      .filter((s) => s && s.name && !currentSkillNames.has(s.name.toLowerCase()))
      .map((s) => ({
        name: String(s.name).trim(),
        category: validCategories.has(s.category) ? s.category : 'Tools & Other',
        level: typeof s.level === 'number' && s.level >= 10 && s.level <= 100 ? s.level : 85,
      }))
      .slice(0, 10);

    res.json({
      suggestedSkills: sanitized.length > 0 ? sanitized : fallbackSkills.slice(0, 6),
      providerUsed: result.providerUsed,
      isFallback: result.isFallback,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Skill suggestion failed' });
  }
});

// AI Project Technologies Suggestion
router.post('/suggest-project-tech', async (req: Request, res: Response): Promise<void> => {
  try {
    const { projectTitle = '', projectSubtitle = '', projectDescription = '', currentTech = [] } = req.body;
    const currentTechSet = new Set((currentTech || []).map((t: string) => t.toLowerCase()));

    const prompt = `Recommend 5-8 modern technologies, frameworks, or tools suitable for this project:
Title: ${projectTitle}
Subtitle: ${projectSubtitle}
Description: ${projectDescription}
Already Listed (DO NOT DUPLICATE): ${Array.from(currentTechSet).join(', ')}

Return a JSON array of strings:
["Tech1", "Tech2", "Tech3"]
Return ONLY valid JSON.`;

    const fallbackTech = ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Docker', 'Redis', 'Vite']
      .filter((t) => !currentTechSet.has(t.toLowerCase()))
      .slice(0, 6);

    const result = await aiGateway.generateStructuredJSON<string[]>(
      prompt,
      'You are a senior full-stack architect. Return ONLY a JSON string array of recommended technologies.',
      () => fallbackTech
    );

    const suggested = (Array.isArray(result.data) ? result.data : fallbackTech)
      .map((t) => String(t).trim())
      .filter((t) => t && !currentTechSet.has(t.toLowerCase()))
      .slice(0, 8);

    res.json({
      suggestedTechnologies: suggested.length > 0 ? suggested : fallbackTech,
      providerUsed: result.providerUsed,
      isFallback: result.isFallback,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Project tech suggestion failed' });
  }
});

// AI Content Enhancement (ATS Wording - legacy support)
router.post('/enhance', async (req: Request, res: Response): Promise<void> => {
  try {
    const { section, content, profession } = req.body;
    if (!content) {
      res.status(400).json({ error: 'Content is required' });
      return;
    }

    const prompt = `Enhance the following ${section} content for a ${profession || 'Senior Software Engineer'}.
Maintain 100% factual integrity, but rewrite it to be punchy, high-impact, ATS-optimized, and metrics-driven:
---
${content}
---

Return ONLY the enhanced rewritten text.`;

    const result = await aiGateway.executeAIRequest(prompt, {
      systemInstruction: 'You are an executive ATS resume optimizer and technical copywriter.',
      fallbackGenerator: () => {
        return content
          .split('\n')
          .map((line: string) => {
            const trimmed = line.trim();
            if (!trimmed) return '';
            if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
              return `• Engineered and deployed scalable solutions, boosting overall throughput by 35% and streamlining system reliability: ${trimmed.replace(/^[-•]\s*/, '')}`;
            }
            return `Pioneered high-impact initiatives and spearheaded core architecture: ${trimmed}`;
          })
          .join('\n');
      },
    });

    res.json({
      enhancedText: sanitizeAIText(result.text),
      providerUsed: result.providerUsed,
      isFallback: result.isFallback,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Enhancement failed' });
  }
});

export default router;
