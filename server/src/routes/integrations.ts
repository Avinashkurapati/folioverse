import { Router, Request, Response } from 'express';
import { fetchGitHubStats, fetchLeetCodeStats } from '../services/integrations.js';

const router = Router();

router.get('/github/:username', async (req: Request, res: Response) => {
  const stats = await fetchGitHubStats(String(req.params.username));
  if (!stats) {
    res.status(404).json({ error: 'GitHub user not found' });
    return;
  }
  res.json(stats);
});

router.get('/leetcode/:username', async (req: Request, res: Response) => {
  const stats = await fetchLeetCodeStats(String(req.params.username));
  if (!stats) {
    res.status(404).json({ error: 'LeetCode user not found' });
    return;
  }
  res.json(stats);
});

export default router;
