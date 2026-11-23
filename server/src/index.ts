import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resume.js';
import portfolioRoutes from './routes/portfolio.js';
import aiRoutes from './routes/ai.js';
import adminRoutes from './routes/admin.js';
import integrationsRoutes from './routes/integrations.js';
import exportRoutes from './routes/export.js';
import { connectMongoDB, disconnectMongoDB, getMongoStatus } from './config/database.js';
import { store } from './services/store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from root .env and server/.env with override
dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: true });
dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });
dotenv.config({ override: true });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// CORS Configuration supporting Vercel deployments, preview branches & custom domains
const rawClientUrl = process.env.CLIENT_URL || '';
const configuredOrigins = rawClientUrl
  ? rawClientUrl.split(',').map((u) => u.trim().replace(/\/+$/, '')).filter(Boolean)
  : [];

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (server-to-server, curl, Postman, mobile)
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/+$/, '');

    // Allow in non-production or if wildcard is explicitly configured
    if (process.env.NODE_ENV !== 'production' || configuredOrigins.includes('*')) {
      return callback(null, true);
    }

    try {
      const originHost = new URL(origin).hostname;
      if (
        configuredOrigins.includes(normalizedOrigin) ||
        /^https?:\/\/localhost(:\d+)?$/.test(normalizedOrigin) ||
        /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(normalizedOrigin) ||
        originHost.endsWith('.vercel.app') ||
        originHost.endsWith('.onrender.com')
      ) {
        return callback(null, true);
      }
    } catch {
      // Ignore URL parse error
    }

    // Permissive fallback so legitimate client deployments are not blocked
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Resilient Uploads Directory Resolution for Railway and Local Containers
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
app.use('/uploads', express.static(uploadsDir));

// Root Health & Service Discovery Route for Railway Healthcheck
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'FolioVerse AI Backend API',
    version: '2.0.0',
    health: '/api/health',
    timestamp: new Date().toISOString(),
  });
});

// Health Check
app.get('/api/health', (_req, res) => {
  const dbStatus = getMongoStatus();
  res.json({
    status: 'ok',
    service: 'FolioVerse AI Server',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    database: {
      connected: dbStatus.connected,
      storageType: dbStatus.storageType,
      dbName: dbStatus.dbName,
      host: dbStatus.host,
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/integrations', integrationsRoutes);
app.use('/api/export', exportRoutes);

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Graceful termination handling
process.on('SIGINT', async () => {
  await disconnectMongoDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectMongoDB();
  process.exit(0);
});

// Start Server
app.listen(PORT, HOST, async () => {
  console.log(`🚀 FolioVerse AI Server is running on http://${HOST}:${PORT}`);
  console.log(`⚡ Multi-AI Gateway initialized with automatic failover`);

  // Connect to MongoDB and synchronize with store
  const mongoOk = await connectMongoDB();
  if (mongoOk) {
    await store.syncWithMongoDB();
  }
});
