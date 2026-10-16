import { Router, Request, Response } from 'express';
import { generateStandaloneProjectFiles, streamZipArchive } from '../services/localExporter.js';
import { store } from '../services/store.js';
import { PortfolioData } from '../types.js';

const router = Router();

// Generate file map for Local File System Access API writing
router.post('/files', (req: Request, res: Response): void => {
  try {
    const portfolio: PortfolioData = req.body;
    if (!portfolio || !portfolio.fullName) {
      res.status(400).json({ error: 'Valid portfolio data required' });
      return;
    }

    const files = generateStandaloneProjectFiles(portfolio);
    res.json({ success: true, files });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate files' });
  }
});

// Download full project ZIP
router.post('/download-zip', (req: Request, res: Response): void => {
  try {
    const portfolio: PortfolioData = req.body;
    if (!portfolio || !portfolio.fullName) {
      res.status(400).json({ error: 'Valid portfolio data required' });
      return;
    }

    streamZipArchive(portfolio, res);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate zip' });
  }
});

// Standalone HTML Preview Endpoint
router.get('/preview/:id', (req: Request, res: Response): void => {
  try {
    const portfolioId = String(req.params.id);
    const portfolio = store.getPortfolioById(portfolioId);
    if (!portfolio) {
      res.status(404).send('Portfolio not found');
      return;
    }

    const files = generateStandaloneProjectFiles(portfolio);
    res.setHeader('Content-Type', 'text/html');
    res.send(files['index.html']);
  } catch (err: any) {
    res.status(500).send('Error rendering preview: ' + err.message);
  }
});

export default router;
