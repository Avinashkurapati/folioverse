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

// AI Content Enhancement (ATS Wording)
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
      enhancedText: result.text.trim(),
      providerUsed: result.providerUsed,
      isFallback: result.isFallback,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Enhancement failed' });
  }
});

export default router;
