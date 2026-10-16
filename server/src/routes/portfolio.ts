import { Router, Response } from 'express';
import { store } from '../services/store.js';
import { optionalAuthMiddleware, AuthenticatedRequest } from '../middleware/auth.js';
import { PortfolioData, RevisionSnapshot } from '../types.js';

const router = Router();

// Save or update portfolio
router.post('/save', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const portfolio: PortfolioData = req.body;
    if (!portfolio || !portfolio.id) {
      res.status(400).json({ error: 'Invalid portfolio data' });
      return;
    }

    if (req.user) {
      portfolio.userId = req.user.userId;
    }

    if (!portfolio.createdAt) {
      portfolio.createdAt = new Date().toISOString();
    }
    portfolio.updatedAt = new Date().toISOString();
    portfolio.version = (portfolio.version || 1) + 1;

    // Create automatic revision snapshot
    const revision: RevisionSnapshot = {
      id: `rev-${Date.now()}`,
      portfolioId: portfolio.id,
      version: portfolio.version,
      title: `Revision v${portfolio.version} (${new Date().toLocaleTimeString()})`,
      timestamp: new Date().toISOString(),
      data: portfolio,
    };
    store.saveRevision(revision);

    const isPublishAction = portfolio.published !== false;
    store.addActivityLog({
      actorId: req.user?.userId || 'guest',
      actorName: portfolio.fullName || 'Creator',
      actorEmail: req.user?.email || portfolio.contactEmail || 'user@folioverse.ai',
      action: isPublishAction ? 'PORTFOLIO_PUBLISHED' : 'PORTFOLIO_SAVED',
      category: 'portfolio',
      details: `${isPublishAction ? 'Published live' : 'Saved draft'} portfolio "${portfolio.title || portfolio.fullName}" with ${portfolio.theme} theme`,
      status: 'success',
    });

    const saved = store.savePortfolio(portfolio);
    res.json({ success: true, portfolio: saved });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to save portfolio' });
  }
});

// Get user portfolios
router.get('/my', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (req.user) {
      const list = store.getPortfoliosByUserId(req.user.userId);
      res.json(list);
    } else {
      // Guest: return guest-created portfolios (without userId) or empty
      const guestList = store.getAllPortfolios().filter((p) => !p.userId);
      res.json(guestList);
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch portfolios' });
  }
});

// Get portfolio by ID (tracks real visits)
router.get('/:id', async (req, res: Response): Promise<void> => {
  try {
    const portfolio = store.getPortfolioById(req.params.id);
    if (!portfolio) {
      res.status(404).json({ error: 'Portfolio not found' });
      return;
    }
    // Increment real visits count
    portfolio.visitsCount = (portfolio.visitsCount || 0) + 1;
    store.savePortfolio(portfolio);
    res.json(portfolio);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch portfolio' });
  }
});

// Delete portfolio
router.delete('/:id', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const existing = store.getPortfolioById(id);
    const deleted = store.deletePortfolio(id);
    if (deleted && existing) {
      store.addActivityLog({
        actorId: req.user?.userId || 'guest',
        actorName: req.user?.email || existing.fullName || 'User',
        actorEmail: req.user?.email || existing.contactEmail || 'user@folioverse.ai',
        action: 'PORTFOLIO_DELETED',
        category: 'portfolio',
        details: `Deleted portfolio "${existing.title || existing.fullName}"`,
        status: 'warning',
      });
    }
    res.json({ success: deleted });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to delete portfolio' });
  }
});

// Get revisions for portfolio
router.get('/:id/revisions', async (req, res: Response): Promise<void> => {
  try {
    const revisions = store.getRevisionsByPortfolioId(String(req.params.id));
    res.json(revisions);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch revisions' });
  }
});

export default router;
