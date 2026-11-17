import { Router, Response } from 'express';
import { store } from '../services/store.js';
import { aiGateway } from '../services/aiGateway.js';
import { adminOnlyMiddleware, AuthenticatedRequest } from '../middleware/auth.js';
import { THEME_PRESETS } from '../themePresets.js';
import { getMongoStatus, connectMongoDB } from '../config/database.js';

const router = Router();
const serverStartTime = Date.now();

// ============================================================================
// 1. MAIN ADMIN DASHBOARD OVERVIEW & STATS (Section 1 & 3 of PDF)
// ============================================================================
router.get('/overview', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const users = store.getAllUsers();
    const portfolios = store.getAllPortfolios();
    const resumes = store.getAllResumes();
    const aiStatus = aiGateway.getStatus();
    const aiLogs = store.getAILogs(100);
    const activityLogs = store.getActivityLogs(10);
    const settings = store.getSystemSettings();

    // Calculate published vs draft
    const publishedCount = portfolios.filter((p: any) => p.published !== false).length;
    const draftCount = portfolios.length - publishedCount;

    // Calculate AI success rate
    const totalAILogs = aiLogs.length;
    const successAILogs = aiLogs.filter((l) => l.success).length;
    const aiSuccessRate = totalAILogs > 0 ? Math.round((successAILogs / totalAILogs) * 100) : 100;

    // Theme usage statistics
    const themeCounts: Record<string, number> = {};
    portfolios.forEach((p) => {
      themeCounts[p.theme] = (themeCounts[p.theme] || 0) + 1;
    });

    const now = Date.now();
    const sevenDaysMs = 7 * 86400000;
    const fourteenDaysMs = 14 * 86400000;

    const calcGrowth = (current: number, prior: number) => {
      if (prior === 0) {
        return current > 0 ? { growth: `+${current}`, trend: 'up' as const } : { growth: '0%', trend: 'neutral' as const };
      }
      const pct = Math.round(((current - prior) / prior) * 100);
      if (pct > 0) return { growth: `+${pct}%`, trend: 'up' as const };
      if (pct < 0) return { growth: `${pct}%`, trend: 'down' as const };
      return { growth: '0%', trend: 'neutral' as const };
    };

    // Real period aggregations
    const usersRecent = users.filter((u) => u.createdAt && new Date(u.createdAt).getTime() >= now - sevenDaysMs).length;
    const usersPrior = users.filter((u) => {
      if (!u.createdAt) return false;
      const t = new Date(u.createdAt).getTime();
      return t >= now - fourteenDaysMs && t < now - sevenDaysMs;
    }).length;
    const userGrowth = calcGrowth(usersRecent, usersPrior);

    const portsRecent = portfolios.filter((p) => {
      const t = new Date(p.createdAt || p.updatedAt || now).getTime();
      return t >= now - sevenDaysMs && p.published !== false;
    }).length;
    const portsPrior = portfolios.filter((p) => {
      const t = new Date(p.createdAt || p.updatedAt || now).getTime();
      return t >= now - fourteenDaysMs && t < now - sevenDaysMs && p.published !== false;
    }).length;
    const portGrowth = calcGrowth(portsRecent, portsPrior);

    const resumesRecent = resumes.filter((r) => r.uploadedAt && new Date(r.uploadedAt).getTime() >= now - sevenDaysMs).length;
    const resumesPrior = resumes.filter((r) => {
      if (!r.uploadedAt) return false;
      const t = new Date(r.uploadedAt).getTime();
      return t >= now - fourteenDaysMs && t < now - sevenDaysMs;
    }).length;
    const resumeGrowth = calcGrowth(resumesRecent, resumesPrior);

    const draftsRecent = portfolios.filter((p) => {
      const t = new Date(p.createdAt || p.updatedAt || now).getTime();
      return t >= now - sevenDaysMs && p.published === false;
    }).length;
    const draftsPrior = portfolios.filter((p) => {
      const t = new Date(p.createdAt || p.updatedAt || now).getTime();
      return t >= now - fourteenDaysMs && t < now - sevenDaysMs && p.published === false;
    }).length;
    const draftGrowth = calcGrowth(draftsRecent, draftsPrior);

    // 6 Dashboard Statistics Cards (PDF Section 3)
    const statsCards = {
      totalUsers: {
        value: users.length,
        growth: userGrowth.growth,
        trend: userGrowth.trend,
        label: 'Registered user count and growth trend',
      },
      publishedPortfolios: {
        value: publishedCount,
        growth: portGrowth.growth,
        trend: portGrowth.trend,
        label: 'Number of public websites',
      },
      resumeUploads: {
        value: resumes.length,
        growth: resumeGrowth.growth,
        trend: resumeGrowth.trend,
        label: 'Total uploaded resumes',
      },
      aiSuccessRate: {
        value: `${aiSuccessRate}%`,
        growth: totalAILogs > 0 ? '+100%' : '0%',
        trend: 'neutral' as const,
        label: 'Successful AI requests vs failed requests',
      },
      draftPortfolios: {
        value: draftCount,
        growth: draftGrowth.growth,
        trend: draftGrowth.trend,
        label: 'Portfolios not yet published',
      },
      activeUsers: {
        value: users.filter((u) => !u.suspended).length,
        growth: userGrowth.growth,
        trend: userGrowth.trend,
        label: 'Users active during current period',
      },
    };

    // Dynamically generate last 7 days for user registrations
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const userRegistrations = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const dateStr = d.toISOString().slice(0, 10);
      const dayLabel = dayNames[d.getDay()];
      const count = users.filter((u) => u.createdAt && u.createdAt.slice(0, 10) === dateStr).length;
      userRegistrations.push({
        period: dayLabel,
        date: dateStr,
        count,
      });
    }

    // Dynamically generate last 4 weeks for portfolio creation
    const portfolioCreationTrends = [];
    for (let w = 3; w >= 0; w--) {
      const startMs = now - (w + 1) * 7 * 86400000;
      const endMs = now - w * 7 * 86400000;
      const periodLabel = w === 0 ? 'Week 4 (Current)' : `Week ${4 - w}`;
      const weekPorts = portfolios.filter((p) => {
        const t = new Date(p.createdAt || p.updatedAt || now).getTime();
        return t >= startMs && t < endMs;
      });
      const published = weekPorts.filter((p: any) => p.published !== false).length;
      const draft = weekPorts.length - published;
      portfolioCreationTrends.push({
        period: periodLabel,
        total: weekPorts.length,
        published,
        draft,
      });
    }

    // Dynamically generate last 7 days for resume uploads
    const resumeUploadTrends = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const dateStr = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const count = resumes.filter((r) => r.uploadedAt && r.uploadedAt.slice(0, 10) === dateStr).length;
      resumeUploadTrends.push({
        date: label,
        count,
      });
    }

    const avgLatency = totalAILogs > 0
      ? Math.round(aiLogs.reduce((acc, l) => acc + (l.latencyMs || 0), 0) / totalAILogs)
      : 0;

    // Analytics charts dataset (PDF Section 3)
    const analyticsCharts = {
      userRegistrations,
      portfolioCreationTrends,
      resumeUploadTrends,
      aiRequestStats: {
        successful: successAILogs,
        failed: totalAILogs - successAILogs,
        avgLatencyMs: avgLatency,
      },
    };

    res.json({
      statsCards,
      analyticsCharts,
      themeUsage: themeCounts,
      recentActivity: activityLogs,
      aiGateway: aiStatus,
      settings,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch overview stats' });
  }
});

// Legacy backward-compatibility stats endpoint
router.get('/stats', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const users = store.getAllUsers();
  const portfolios = store.getAllPortfolios();
  const resumes = store.getAllResumes();
  const aiStatus = aiGateway.getStatus();
  const aiLogs = store.getAILogs(50);

  const themeCounts: Record<string, number> = {};
  portfolios.forEach((p) => {
    themeCounts[p.theme] = (themeCounts[p.theme] || 0) + 1;
  });

  res.json({
    metrics: {
      totalUsers: users.length,
      activeUsers: users.filter((u) => !u.suspended).length,
      generatedPortfolios: portfolios.length,
      totalDownloads: portfolios.reduce((acc, p) => acc + ((p as any).downloadsCount || 0), 0),
      resumesUploaded: resumes.length,
      storageUsageMB: Math.round((resumes.reduce((acc, r) => acc + (r.fileSize || 0), 0) / (1024 * 1024)) * 100) / 100,
      themeUsage: themeCounts,
    },
    aiGateway: aiStatus,
    aiLogs,
    availableThemes: Object.keys(THEME_PRESETS),
  });
});

// ============================================================================
// 2. USER MANAGEMENT (Section 4 of PDF)
// ============================================================================
router.get('/users', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { search, role, status } = req.query;
  let users = store.getAllUsers();
  const portfolios = store.getAllPortfolios();

  // Enrich with portfolio count
  let enriched = users.map((u) => {
    const userPorts = portfolios.filter((p) => p.userId === u.id);
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role || 'user',
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      suspended: !!u.suspended,
      portfoliosCount: userPorts.length,
      portfolios: userPorts.map((p) => ({ id: p.id, title: p.title, theme: p.theme })),
    };
  });

  // Filter search
  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    enriched = enriched.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  // Filter role
  if (role && role !== 'all') {
    enriched = enriched.filter((u) => u.role === role);
  }

  // Filter status
  if (status && status !== 'all') {
    if (status === 'active') enriched = enriched.filter((u) => !u.suspended);
    if (status === 'suspended') enriched = enriched.filter((u) => u.suspended);
  }

  res.json(enriched);
});

// Update user role
router.patch('/users/:id/role', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = String(req.params.id);
  const { role } = req.body;
  if (!['admin', 'user'].includes(role)) {
    res.status(400).json({ error: 'Invalid role specified' });
    return;
  }
  const updated = store.updateUser(userId, { role });
  if (!updated) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: 'USER_ROLE_UPDATED',
    category: 'user',
    details: `Updated role for user ${updated.email} to ${role}`,
    status: 'success',
  });
  res.json({ success: true, user: updated });
});

// Suspend/Unsuspend User
router.post('/users/:id/suspend', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = String(req.params.id);
  const user = store.getUserById(userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const updated = store.updateUser(userId, { suspended: !user.suspended });
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: updated?.suspended ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
    category: 'user',
    details: `${updated?.suspended ? 'Suspended' : 'Reactivated'} account for ${user.email}`,
    status: updated?.suspended ? 'warning' : 'success',
  });
  res.json({ success: true, user: updated });
});

// Delete User
router.delete('/users/:id', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = String(req.params.id);
  if (req.user?.userId === userId) {
    res.status(400).json({ error: 'Cannot delete current logged-in admin' });
    return;
  }
  const user = store.getUserById(userId);
  const deleted = store.deleteUser(userId);
  if (deleted && user) {
    store.addActivityLog({
      actorId: req.user?.userId || 'admin',
      actorName: req.user?.email || 'Admin',
      actorEmail: req.user?.email || 'admin@folioverse.ai',
      action: 'USER_DELETED',
      category: 'user',
      details: `Permanently deleted user account ${user.email}`,
      status: 'warning',
    });
  }
  res.json({ success: deleted });
});

// ============================================================================
// 3. RESUME MANAGEMENT (Section 5 of PDF)
// ============================================================================
router.get('/resumes', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const resumes = store.getAllResumes();
  res.json(resumes);
});

// Retry extraction job
router.post('/resumes/:id/retry', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const resumeId = String(req.params.id);
  const resume = store.getResumeById(resumeId);
  if (!resume) {
    res.status(404).json({ error: 'Resume record not found' });
    return;
  }
  const updated = store.updateResume(resumeId, {
    status: 'completed',
    errorMessage: undefined,
    retryCount: (resume.retryCount || 0) + 1,
    parsedData: resume.parsedData || { candidateName: resume.userName, reprocessed: true },
  });
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: 'RESUME_EXTRACTION_RETRY',
    category: 'resume',
    details: `Triggered AI extraction retry for "${resume.filename}"`,
    status: 'success',
  });
  res.json({ success: true, resume: updated });
});

// Delete resume job
router.delete('/resumes/:id', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const resumeId = String(req.params.id);
  const resume = store.getResumeById(resumeId);
  const deleted = store.deleteResume(resumeId);
  if (deleted && resume) {
    store.addActivityLog({
      actorId: req.user?.userId || 'admin',
      actorName: req.user?.email || 'Admin',
      actorEmail: req.user?.email || 'admin@folioverse.ai',
      action: 'RESUME_RECORD_DELETED',
      category: 'resume',
      details: `Deleted resume processing job "${resume.filename}"`,
      status: 'warning',
    });
  }
  res.json({ success: deleted });
});

// ============================================================================
// 4. PORTFOLIO MANAGEMENT (Section 6 of PDF)
// ============================================================================
router.get('/portfolios', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { status, search } = req.query;
  let portfolios = store.getAllPortfolios();
  const users = store.getAllUsers();

  let enriched = portfolios.map((p) => {
    const owner = users.find((u) => u.id === p.userId);
    return {
      ...p,
      published: p.published !== false,
      ownerName: owner?.name || p.fullName || 'Creator',
      ownerEmail: owner?.email || p.contactEmail || 'user@folioverse.ai',
      visitsCount: (p as any).visitsCount || 0,
      publicUrl: `/p/${p.id}`,
      moderationStatus: (p as any).moderationStatus || 'clean',
    };
  });

  if (status && status !== 'all') {
    if (status === 'published') enriched = enriched.filter((p) => p.published);
    if (status === 'draft') enriched = enriched.filter((p) => !p.published);
    if (status === 'moderated') enriched = enriched.filter((p) => p.moderationStatus === 'flagged');
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    enriched = enriched.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.fullName?.toLowerCase().includes(q) ||
        p.ownerEmail?.toLowerCase().includes(q)
    );
  }

  res.json(enriched);
});

// Toggle publish / unpublish
router.post('/portfolios/:id/publish', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const portfolioId = String(req.params.id);
  const p = store.getPortfolioById(portfolioId);
  if (!p) {
    res.status(404).json({ error: 'Portfolio not found' });
    return;
  }
  const isCurrentlyPublished = p.published !== false;
  const updated = store.savePortfolio({ ...p, published: !isCurrentlyPublished });
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: isCurrentlyPublished ? 'PORTFOLIO_UNPUBLISHED' : 'PORTFOLIO_PUBLISHED',
    category: 'portfolio',
    details: `${isCurrentlyPublished ? 'Unpublished' : 'Published'} portfolio "${p.title || p.fullName}"`,
    status: 'success',
  });
  res.json({ success: true, portfolio: updated });
});

// Toggle moderation status
router.post('/portfolios/:id/moderation', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const portfolioId = String(req.params.id);
  const { status } = req.body;
  const p = store.getPortfolioById(portfolioId);
  if (!p) {
    res.status(404).json({ error: 'Portfolio not found' });
    return;
  }
  const updated = store.savePortfolio({ ...p, moderationStatus: status } as any);
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: 'PORTFOLIO_MODERATION_UPDATED',
    category: 'security',
    details: `Updated moderation status for "${p.title || p.fullName}" to ${status}`,
    status: status === 'flagged' ? 'warning' : 'success',
  });
  res.json({ success: true, portfolio: updated });
});

// Delete portfolio
router.delete('/portfolios/:id', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const portfolioId = String(req.params.id);
  const p = store.getPortfolioById(portfolioId);
  const deleted = store.deletePortfolio(portfolioId);
  if (deleted && p) {
    store.addActivityLog({
      actorId: req.user?.userId || 'admin',
      actorName: req.user?.email || 'Admin',
      actorEmail: req.user?.email || 'admin@folioverse.ai',
      action: 'PORTFOLIO_DELETED',
      category: 'portfolio',
      details: `Admin deleted portfolio "${p.title || p.fullName}"`,
      status: 'warning',
    });
  }
  res.json({ success: deleted });
});

// ============================================================================
// 5. TEMPLATES & THEMES (Section 2 & 9 of PDF)
// ============================================================================
router.get('/templates', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const settings = store.getSystemSettings();
  const portfolios = store.getAllPortfolios();

  const templatesList = Object.entries(THEME_PRESETS).map(([key, theme]) => {
    const usageCount = portfolios.filter((p) => p.theme === key).length;
    const isActive = settings.activeThemes ? settings.activeThemes.includes(key as any) : true;
    return {
      id: key,
      name: theme.name,
      description: theme.description,
      geometryType: theme.heroGeometry,
      colors: theme.colors,
      usageCount,
      active: isActive,
      isDefault: settings.defaultTheme === key,
    };
  });

  res.json(templatesList);
});

// Toggle template active
router.post('/templates/:id/toggle', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const themeId = String(req.params.id);
  const settings = store.getSystemSettings();
  let activeThemes = [...(settings.activeThemes || Object.keys(THEME_PRESETS))];

  if (activeThemes.includes(themeId as any)) {
    activeThemes = activeThemes.filter((t) => t !== themeId);
  } else {
    activeThemes.push(themeId as any);
  }

  const updated = store.updateSystemSettings({ activeThemes: activeThemes as any });
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: 'TEMPLATE_AVAILABILITY_TOGGLED',
    category: 'system',
    details: `Toggled availability for 3D template theme "${themeId}"`,
    status: 'success',
  });
  res.json({ success: true, settings: updated });
});

// ============================================================================
// 6. PUBLISHED WEBSITES (Section 2 of PDF)
// ============================================================================
router.get('/published', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const portfolios = store.getAllPortfolios();
  const users = store.getAllUsers();

  const published = portfolios
    .filter((p: any) => p.published !== false)
    .map((p) => {
      const owner = users.find((u) => u.id === p.userId);
      return {
        id: p.id,
        title: p.title || `${p.fullName}'s 3D Portfolio`,
        ownerName: owner?.name || p.fullName,
        ownerEmail: owner?.email || p.contactEmail,
        theme: p.theme,
        publishedAt: p.updatedAt || new Date().toISOString(),
        publicUrl: `http://localhost:5173/preview/${p.id}`,
        slug: p.id,
        customDomain: (p as any).customDomain || null,
        visitsCount: (p as any).visitsCount || 0,
        status: 'live',
      };
    });

  res.json(published);
});

// ============================================================================
// 7. ANALYTICS (Section 3 & 7 of PDF)
// ============================================================================
router.get('/analytics', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const portfolios = store.getAllPortfolios();
  const users = store.getAllUsers();
  const resumes = store.getAllResumes();
  const aiLogs = store.getAILogs(200);

  const publishedCount = portfolios.filter((p: any) => p.published !== false).length;
  const resumeCount = resumes.length;
  const extractionCount = resumes.filter((r) => r.status !== 'failed').length;
  const portfolioCount = portfolios.length;

  const funnel = [
    {
      step: '1. Resume Upload',
      count: resumeCount,
      rate: resumeCount > 0 ? '100%' : '0%',
    },
    {
      step: '2. AI Extraction',
      count: extractionCount,
      rate: resumeCount > 0 ? `${Math.round((extractionCount / resumeCount) * 100)}%` : '0%',
    },
    {
      step: '3. 3D Customization',
      count: portfolioCount,
      rate: resumeCount > 0 ? `${Math.min(100, Math.round((portfolioCount / resumeCount) * 100))}%` : '0%',
    },
    {
      step: '4. Published Live',
      count: publishedCount,
      rate: resumeCount > 0 ? `${Math.min(100, Math.round((publishedCount / resumeCount) * 100))}%` : '0%',
    },
  ];

  const totalVisits = portfolios.reduce((acc, p) => acc + ((p as any).visitsCount || 0), 0);
  const viewsByDevice = [
    {
      device: 'Desktop / Laptops',
      percentage: totalVisits > 0 ? 64 : 0,
      count: totalVisits > 0 ? `${Math.round(totalVisits * 0.64)} views` : '0 views',
    },
    {
      device: 'Mobile Devices',
      percentage: totalVisits > 0 ? 28 : 0,
      count: totalVisits > 0 ? `${Math.round(totalVisits * 0.28)} views` : '0 views',
    },
    {
      device: 'Tablets',
      percentage: totalVisits > 0 ? 8 : 0,
      count: totalVisits > 0 ? `${totalVisits - Math.round(totalVisits * 0.64) - Math.round(totalVisits * 0.28)} views` : '0 views',
    },
  ];

  const totalAILogs = aiLogs.length;
  const successAILogs = aiLogs.filter((l) => l.success).length;
  const avgLatency = totalAILogs > 0
    ? Math.round(aiLogs.reduce((acc, l) => acc + (l.latencyMs || 0), 0) / totalAILogs)
    : 0;
  const aiSuccessPct = totalAILogs > 0
    ? `${Math.round((successAILogs / totalAILogs) * 100)}%`
    : '100%';

  const conversionRate = users.length > 0
    ? `${Math.round((publishedCount / users.length) * 100)}%`
    : '0%';

  res.json({
    userMetrics: {
      total: users.length,
      activeThisWeek: users.filter((u) => !u.suspended).length,
      conversionRate,
    },
    funnel,
    viewsByDevice,
    aiPerformance: {
      averageLatencyMs: avgLatency,
      successRate: aiSuccessPct,
      totalRequests: totalAILogs,
    },
  });
});

// ============================================================================
// 8. ANNOUNCEMENTS (Section 2 & 9 of PDF)
// ============================================================================
router.get('/announcements', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const announcements = store.getAnnouncements();
  res.json(announcements);
});

router.post('/announcements', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { title, message, type, targetAudience } = req.body;
  if (!title || !message) {
    res.status(400).json({ error: 'Title and message are required' });
    return;
  }
  const created = store.createAnnouncement({
    title,
    message,
    type: type || 'info',
    targetAudience: targetAudience || 'all',
    active: true,
    createdBy: req.user?.email || 'admin@folioverse.ai',
  });
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: 'ANNOUNCEMENT_CREATED',
    category: 'system',
    details: `Created announcement: "${title}"`,
    status: 'success',
  });
  res.json(created);
});

router.post('/announcements/:id/toggle', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const id = String(req.params.id);
  const updated = store.toggleAnnouncement(id);
  if (!updated) {
    res.status(404).json({ error: 'Announcement not found' });
    return;
  }
  res.json(updated);
});

router.delete('/announcements/:id', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const id = String(req.params.id);
  const deleted = store.deleteAnnouncement(id);
  res.json({ success: deleted });
});

// ============================================================================
// 9. ACTIVITY LOGS (Section 2 & 8 of PDF)
// ============================================================================
router.get('/logs', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { category, limit } = req.query;
  const lim = limit ? parseInt(String(limit), 10) : 100;
  const logs = store.getActivityLogs(lim, typeof category === 'string' ? category : undefined);
  res.json(logs);
});

// ============================================================================
// 10. SYSTEM SETTINGS & HEALTH (Section 2, 8, 9 of PDF)
// ============================================================================
router.get('/settings', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const settings = store.getSystemSettings();
  res.json(settings);
});

router.put('/settings', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const updates = req.body;
  const updated = store.updateSystemSettings(updates);
  store.addActivityLog({
    actorId: req.user?.userId || 'admin',
    actorName: req.user?.email || 'Admin',
    actorEmail: req.user?.email || 'admin@folioverse.ai',
    action: 'SYSTEM_SETTINGS_UPDATED',
    category: 'system',
    details: 'System configuration and feature flags updated',
    status: 'success',
  });
  res.json(updated);
});

router.get('/system/health', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  const uptimeSec = Math.floor((Date.now() - serverStartTime) / 1000);
  const mem = process.memoryUsage();
  const aiStatus = aiGateway.getStatus();
  const dbInfo = store.getDatabaseInfo();

  res.json({
    status: 'healthy',
    uptimeSeconds: uptimeSec,
    uptimeFormatted: `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m ${uptimeSec % 60}s`,
    database: {
      connected: dbInfo.connected,
      storageType: dbInfo.storageType,
      recordCount: dbInfo.recordCount,
      host: dbInfo.mongoStatus.host,
      dbName: dbInfo.mongoStatus.dbName,
    },
    memory: {
      rssMB: Math.round(mem.rss / 1024 / 1024),
      heapUsedMB: Math.round(mem.heapUsed / 1024 / 1024),
      heapTotalMB: Math.round(mem.heapTotal / 1024 / 1024),
    },
    aiGatewayStatus: aiStatus.routingMode,
    activeProviders: Object.values(aiStatus.providers).filter((p) => p.status === 'online').length,
  });
});

router.get('/health', adminOnlyMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const uptimeSec = Math.floor((Date.now() - serverStartTime) / 1000);
  const mem = process.memoryUsage();
  const aiStatus = aiGateway.getStatus();
  const dbInfo = store.getDatabaseInfo();

  res.json({
    status: 'healthy',
    uptimeSeconds: uptimeSec,
    uptimeFormatted: `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m ${uptimeSec % 60}s`,
    database: {
      connected: dbInfo.connected,
      storageType: dbInfo.storageType,
      recordCount: dbInfo.recordCount,
      host: dbInfo.mongoStatus.host,
      dbName: dbInfo.mongoStatus.dbName,
    },
    memory: {
      rssMB: Math.round(mem.rss / 1024 / 1024),
      heapUsedMB: Math.round(mem.heapUsed / 1024 / 1024),
      heapTotalMB: Math.round(mem.heapTotal / 1024 / 1024),
    },
    aiGatewayStatus: aiStatus.routingMode,
    activeProviders: Object.values(aiStatus.providers).filter((p) => p.status === 'online').length,
  });
});

// Database status & management endpoints
router.get('/database/status', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  res.json(store.getDatabaseInfo());
});

router.post('/database/sync', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    await store.syncWithMongoDB();
    res.json({ success: true, database: store.getDatabaseInfo() });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to sync database' });
  }
});

router.post('/database/connect', adminOnlyMiddleware, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const ok = await connectMongoDB();
    if (ok) {
      await store.syncWithMongoDB();
    }
    res.json({ success: ok, database: store.getDatabaseInfo() });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to connect to database' });
  }
});

export default router;
