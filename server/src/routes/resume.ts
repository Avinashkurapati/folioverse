import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { extractTextFromFile, parseAndGeneratePortfolio } from '../services/resumeParser.js';
import { store } from '../services/store.js';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getUploadsDirectory(): string {
  if (process.env.UPLOADS_DIR) {
    return path.resolve(process.env.UPLOADS_DIR);
  }
  const candidates = [
    path.resolve(process.cwd(), 'uploads'),
    path.resolve(__dirname, '../../uploads'),
    path.resolve(__dirname, '../../../uploads'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

const uploadsDir = getUploadsDirectory();
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `resume-${Date.now()}-${Math.random().toString(36).substr(2, 6)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.docx', '.txt', '.doc'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext) || file.mimetype.includes('text') || file.mimetype.includes('pdf') || file.mimetype.includes('officedocument')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, and TXT files are supported'));
    }
  },
});

const router = Router();

// Upload Resume file & Generate Portfolio
router.post(
  '/upload',
  authMiddleware,
  upload.single('resume'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No resume file uploaded' });
        return;
      }

      const filePath = req.file.path;
      const rawText = await extractTextFromFile(filePath, req.file.mimetype);

      if (!rawText || rawText.trim().length < 20) {
        res.status(400).json({
          error: 'Could not extract text from the uploaded file. Please ensure the document contains readable text.',
        });
        return;
      }

      // Generate portfolio with Multi-AI failover
      const { portfolio, providerUsed, isFallback } = await parseAndGeneratePortfolio(
        rawText,
        req.file.originalname
      );

      if (req.user) {
        portfolio.userId = req.user.userId;
      }

      // Save generated portfolio in store
      store.savePortfolio(portfolio);

      // Record resume
      store.saveResume({
        id: `res-${Date.now()}`,
        userId: req.user?.userId,
        userName: portfolio.fullName || req.user?.email || 'Creator',
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        uploadedAt: new Date().toISOString(),
        status: 'completed',
        parsedData: {
          fullName: portfolio.fullName,
          profession: portfolio.profession,
          skillsCount: portfolio.skills.length,
          projectsCount: portfolio.projects.length,
        },
      });

      store.addActivityLog({
        actorId: req.user?.userId || 'guest',
        actorName: portfolio.fullName || 'Guest Creator',
        actorEmail: req.user?.email || portfolio.contactEmail || 'creator@folioverse.ai',
        action: 'RESUME_UPLOADED',
        category: 'resume',
        details: `Uploaded "${req.file.originalname}" (${Math.round(req.file.size / 1024)} KB) and extracted ${portfolio.projects.length} projects via ${providerUsed}`,
        status: 'success',
      });

      res.status(200).json({
        success: true,
        portfolio,
        providerUsed,
        isFallback,
        extractedChars: rawText.length,
      });
    } catch (err: any) {
      console.error('[Resume Route] Upload error:', err);
      if (req.file) {
        store.saveResume({
          id: `res-${Date.now()}`,
          userId: req.user?.userId,
          userName: req.user?.email || 'Creator',
          filename: req.file.filename,
          originalName: req.file.originalname,
          fileSize: req.file.size,
          mimeType: req.file.mimetype,
          uploadedAt: new Date().toISOString(),
          status: 'failed',
          errorMessage: err.message || 'AI extraction failed',
          parsedData: null,
        });

        store.addActivityLog({
          actorId: req.user?.userId || 'guest',
          actorName: req.user?.email || 'Guest Creator',
          actorEmail: req.user?.email || 'guest@folioverse.ai',
          action: 'RESUME_EXTRACTION_FAILED',
          category: 'resume',
          details: `Extraction failed for "${req.file.originalname}": ${err.message || 'Unknown error'}`,
          status: 'error',
        });
      }
      res.status(500).json({ error: err.message || 'Failed to process resume' });
    }
  }
);

// Parse Raw Text & Generate Portfolio
router.post(
  '/parse-text',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { text } = req.body;
      const normalizedText = typeof text === 'string'
        ? text
        : Array.isArray(text)
        ? text.join('\n')
        : typeof text === 'object' && text !== null
        ? JSON.stringify(text)
        : String(text || '');

      if (!normalizedText || normalizedText.trim().length < 20) {
        res.status(400).json({ error: 'Text must be at least 20 characters' });
        return;
      }

      const { portfolio, providerUsed, isFallback } = await parseAndGeneratePortfolio(normalizedText);

      if (req.user) {
        portfolio.userId = req.user.userId;
      }

      store.savePortfolio(portfolio);

      res.json({
        success: true,
        portfolio,
        providerUsed,
        isFallback,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to process text' });
    }
  }
);

export default router;
