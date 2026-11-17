import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import {
  StoredUser,
  PortfolioData,
  ResumeRecord,
  RevisionSnapshot,
  Announcement,
  ActivityLogItem,
  ModerationReport,
  SystemSettingsConfig,
} from '../types.js';
import { isMongoConnected, getMongoStatus } from '../config/database.js';
import {
  UserModel,
  PortfolioModel,
  ResumeModel,
  RevisionModel,
  AnnouncementModel,
  ActivityLogModel,
  ModerationReportModel,
  SystemSettingsModel,
  AILogModel,
} from '../models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getDbPath(): string {
  if (process.env.DB_PATH) {
    return path.resolve(process.env.DB_PATH);
  }
  const candidates = [
    path.resolve(process.cwd(), 'database/store.json'),
    path.resolve(__dirname, '../../database/store.json'),
    path.resolve(__dirname, '../../../database/store.json'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

const DB_PATH = getDbPath();

interface DatabaseSchema {
  users: StoredUser[];
  portfolios: PortfolioData[];
  resumes: ResumeRecord[];
  revisions: RevisionSnapshot[];
  announcements: Announcement[];
  activityLogs: ActivityLogItem[];
  moderationReports: ModerationReport[];
  settings: SystemSettingsConfig;
  aiLogs: Array<{
    id: string;
    timestamp: string;
    provider: string;
    latencyMs: number;
    success: boolean;
    error?: string;
  }>;
}

class ResilientStore {
  private data: DatabaseSchema;
  public models = {
    User: UserModel,
    Portfolio: PortfolioModel,
    Resume: ResumeModel,
    Revision: RevisionModel,
    Announcement: AnnouncementModel,
    ActivityLog: ActivityLogModel,
    ModerationReport: ModerationReportModel,
    SystemSettings: SystemSettingsModel,
    AILog: AILogModel,
  };

  constructor() {
    this.data = {
      users: [],
      portfolios: [],
      resumes: [],
      revisions: [],
      announcements: [],
      activityLogs: [],
      moderationReports: [],
      settings: {
        siteName: 'Portfolio Builder AI',
        maintenanceMode: false,
        allowUserRegistrations: true,
        enableAIChatCopilot: true,
        enableMobileWebGL: true,
        maxResumeUploadSizeMB: 15,
        rateLimitPerMinute: 60,
        defaultTheme: 'skeomorphism',
        activeThemes: [
          'skeomorphism',
          'pure-clay',
          'neomorphism',
          'lux-glass',
          'spatial-ui',
          'developer',
          'midnight-glass',
          'royal-violet',
          'obsidian-crystal',
          'creative-creator',
          'glass',
        ],
      },
      aiLogs: [],
    };
    this.init();
  }

  private init() {
    try {
      const dbDir = path.dirname(DB_PATH);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = {
          ...this.data,
          ...parsed,
          settings: { ...this.data.settings, ...(parsed.settings || {}) },
          announcements: parsed.announcements || [],
          activityLogs: parsed.activityLogs || [],
          moderationReports: parsed.moderationReports || [],
        };
        // Ensure default seed data exists if empty
        if (!this.data.users || this.data.users.length === 0) {
          this.seedInitialData();
          this.persist();
        }
      } else {
        this.seedInitialData();
        this.persist();
      }
    } catch (err) {
      console.warn('[Store] Warning initializing store file, initializing fresh memory store:', err);
      this.seedInitialData();
    }
  }

  private seedInitialData() {
    const defaultPassword = 'password123';
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(defaultPassword, salt);

    this.data.users = [
      {
        id: 'user-admin-avinash',
        email: 'avinashkurapati10@gmail.com',
        passwordHash: hash,
        name: 'Avinash Kurapati',
        role: 'admin',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-admin-01',
        email: 'admin@folioverse.ai',
        passwordHash: hash,
        name: 'System Admin',
        role: 'admin',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        createdAt: new Date().toISOString(),
      },
    ];

    this.data.portfolios = [];
    this.data.resumes = [];
    this.data.revisions = [];
    this.data.announcements = [];
    this.data.activityLogs = [];
    this.data.moderationReports = [];
    this.data.aiLogs = [];
  }

  private persist() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[Store] Failed to write database store:', err);
    }
  }

  /**
   * Sync memory/JSON store with MongoDB on connection.
   * If MongoDB is empty, seeds it from local data.
   * If MongoDB already has records, hydrates local store from MongoDB.
   */
  public async syncWithMongoDB(): Promise<void> {
    if (!isMongoConnected()) return;

    try {
      const userCount = await UserModel.countDocuments();

      if (userCount === 0) {
        console.log('🌱 [MongoDB] Empty database detected. Seeding initial data from local store...');

        if (this.data.users.length > 0) {
          await UserModel.insertMany(this.data.users, { ordered: false }).catch(() => {});
        }
        if (this.data.portfolios.length > 0) {
          await PortfolioModel.insertMany(this.data.portfolios, { ordered: false }).catch(() => {});
        }
        if (this.data.resumes.length > 0) {
          await ResumeModel.insertMany(this.data.resumes, { ordered: false }).catch(() => {});
        }
        if (this.data.revisions.length > 0) {
          await RevisionModel.insertMany(this.data.revisions, { ordered: false }).catch(() => {});
        }
        if (this.data.announcements.length > 0) {
          await AnnouncementModel.insertMany(this.data.announcements, { ordered: false }).catch(() => {});
        }
        if (this.data.activityLogs.length > 0) {
          await ActivityLogModel.insertMany(this.data.activityLogs, { ordered: false }).catch(() => {});
        }
        if (this.data.moderationReports.length > 0) {
          await ModerationReportModel.insertMany(this.data.moderationReports, { ordered: false }).catch(() => {});
        }
        if (this.data.settings) {
          await SystemSettingsModel.findOneAndUpdate({}, this.data.settings, { upsert: true });
        }
        if (this.data.aiLogs && this.data.aiLogs.length > 0) {
          await AILogModel.insertMany(this.data.aiLogs, { ordered: false }).catch(() => {});
        }

        console.log(`✅ [MongoDB] Seeding completed: ${this.data.users.length} users, ${this.data.portfolios.length} portfolios.`);
      } else {
        // Hydrate from MongoDB
        console.log('📥 [MongoDB] Hydrating application store from MongoDB...');
        const [mongoUsers, mongoPortfolios, mongoResumes, mongoRevisions, mongoAnnouncements, mongoLogs, mongoReports, mongoSettings, mongoAILogs] =
          await Promise.all([
            UserModel.find().lean(),
            PortfolioModel.find().lean(),
            ResumeModel.find().lean(),
            RevisionModel.find().lean(),
            AnnouncementModel.find().lean(),
            ActivityLogModel.find().sort({ timestamp: -1 }).limit(500).lean(),
            ModerationReportModel.find().lean(),
            SystemSettingsModel.findOne().lean(),
            AILogModel.find().sort({ timestamp: -1 }).limit(200).lean(),
          ]);

        if (mongoUsers.length > 0) this.data.users = mongoUsers as any;
        if (mongoPortfolios.length > 0) this.data.portfolios = mongoPortfolios as any;
        if (mongoResumes.length > 0) this.data.resumes = mongoResumes as any;
        if (mongoRevisions.length > 0) this.data.revisions = mongoRevisions as any;
        if (mongoAnnouncements.length > 0) this.data.announcements = mongoAnnouncements as any;
        if (mongoLogs.length > 0) this.data.activityLogs = mongoLogs as any;
        if (mongoReports.length > 0) this.data.moderationReports = mongoReports as any;
        if (mongoSettings) {
          const { _id, __v, extraSettings, ...rest } = mongoSettings as any;
          this.data.settings = { ...this.data.settings, ...rest, ...(extraSettings || {}) };
        }
        if (mongoAILogs.length > 0) this.data.aiLogs = mongoAILogs as any;

        this.persist();
        console.log(`✅ [MongoDB] Hydrated store: ${this.data.users.length} users, ${this.data.portfolios.length} portfolios loaded.`);
      }
    } catch (err: any) {
      console.warn('[MongoDB] Sync error:', err.message);
    }
  }

  // Users
  getUserByEmail(email: string): StoredUser | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  getUserById(id: string): StoredUser | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  getAllUsers(): StoredUser[] {
    return this.data.users;
  }

  createUser(user: StoredUser): StoredUser {
    this.data.users.push(user);
    this.persist();

    if (isMongoConnected()) {
      UserModel.findOneAndUpdate({ id: user.id }, user, { upsert: true, new: true }).catch((err) =>
        console.warn('[MongoDB] Failed to persist user:', err.message)
      );
    }

    return user;
  }

  updateUser(id: string, updates: Partial<StoredUser>): StoredUser | null {
    const idx = this.data.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.persist();

    if (isMongoConnected()) {
      UserModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).catch((err) =>
        console.warn('[MongoDB] Failed to update user:', err.message)
      );
    }

    return this.data.users[idx];
  }

  deleteUser(id: string): boolean {
    const initialLen = this.data.users.length;
    this.data.users = this.data.users.filter((u) => u.id !== id);
    if (this.data.users.length !== initialLen) {
      this.persist();

      if (isMongoConnected()) {
        UserModel.deleteOne({ id }).catch((err) => console.warn('[MongoDB] Failed to delete user:', err.message));
      }

      return true;
    }
    return false;
  }

  // Portfolios
  getPortfoliosByUserId(userId: string): PortfolioData[] {
    return this.data.portfolios.filter((p) => p.userId === userId);
  }

  getPortfolioById(id: string): PortfolioData | undefined {
    return this.data.portfolios.find((p) => p.id === id);
  }

  getAllPortfolios(): PortfolioData[] {
    return this.data.portfolios;
  }

  savePortfolio(portfolio: PortfolioData): PortfolioData {
    const idx = this.data.portfolios.findIndex((p) => p.id === portfolio.id);
    if (idx >= 0) {
      this.data.portfolios[idx] = portfolio;
    } else {
      this.data.portfolios.unshift(portfolio);
    }
    this.persist();

    if (isMongoConnected()) {
      PortfolioModel.findOneAndUpdate({ id: portfolio.id }, portfolio, { upsert: true, new: true }).catch((err) =>
        console.warn('[MongoDB] Failed to persist portfolio:', err.message)
      );
    }

    return portfolio;
  }

  deletePortfolio(id: string): boolean {
    const initialLen = this.data.portfolios.length;
    this.data.portfolios = this.data.portfolios.filter((p) => p.id !== id);
    if (this.data.portfolios.length !== initialLen) {
      this.persist();

      if (isMongoConnected()) {
        PortfolioModel.deleteOne({ id }).catch((err) => console.warn('[MongoDB] Failed to delete portfolio:', err.message));
      }

      return true;
    }
    return false;
  }

  // Resumes
  saveResume(record: ResumeRecord): ResumeRecord {
    this.data.resumes.unshift(record);
    this.persist();

    if (isMongoConnected()) {
      ResumeModel.findOneAndUpdate({ id: record.id }, record, { upsert: true, new: true }).catch((err) =>
        console.warn('[MongoDB] Failed to persist resume:', err.message)
      );
    }

    return record;
  }

  getAllResumes(): ResumeRecord[] {
    return this.data.resumes;
  }

  getResumeById(id: string): ResumeRecord | undefined {
    return this.data.resumes.find((r) => r.id === id);
  }

  updateResume(id: string, updates: Partial<ResumeRecord>): ResumeRecord | null {
    const idx = this.data.resumes.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    this.data.resumes[idx] = { ...this.data.resumes[idx], ...updates };
    this.persist();

    if (isMongoConnected()) {
      ResumeModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).catch((err) =>
        console.warn('[MongoDB] Failed to update resume:', err.message)
      );
    }

    return this.data.resumes[idx];
  }

  deleteResume(id: string): boolean {
    const initial = this.data.resumes.length;
    this.data.resumes = this.data.resumes.filter((r) => r.id !== id);
    if (this.data.resumes.length !== initial) {
      this.persist();

      if (isMongoConnected()) {
        ResumeModel.deleteOne({ id }).catch((err) => console.warn('[MongoDB] Failed to delete resume:', err.message));
      }

      return true;
    }
    return false;
  }

  // Revisions
  saveRevision(revision: RevisionSnapshot): RevisionSnapshot {
    this.data.revisions.unshift(revision);
    // Keep max 50 revisions per portfolio
    const portfolioRevs = this.data.revisions.filter((r) => r.portfolioId === revision.portfolioId);
    if (portfolioRevs.length > 50) {
      const toRemove = portfolioRevs.slice(50).map((r) => r.id);
      this.data.revisions = this.data.revisions.filter((r) => !toRemove.includes(r.id));
      if (isMongoConnected()) {
        RevisionModel.deleteMany({ id: { $in: toRemove } }).catch(() => {});
      }
    }
    this.persist();

    if (isMongoConnected()) {
      RevisionModel.findOneAndUpdate({ id: revision.id }, revision, { upsert: true, new: true }).catch((err) =>
        console.warn('[MongoDB] Failed to persist revision:', err.message)
      );
    }

    return revision;
  }

  getRevisionsByPortfolioId(portfolioId: string): RevisionSnapshot[] {
    return this.data.revisions
      .filter((r) => r.portfolioId === portfolioId)
      .sort((a, b) => b.version - a.version);
  }

  // AI Logs
  addAILog(entry: { provider: string; latencyMs: number; success: boolean; error?: string }) {
    const entryObj = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.data.aiLogs.unshift(entryObj);
    if (this.data.aiLogs.length > 200) {
      this.data.aiLogs = this.data.aiLogs.slice(0, 200);
    }
    this.persist();

    if (isMongoConnected()) {
      AILogModel.create(entryObj).catch((err) => console.warn('[MongoDB] Failed to persist AI log:', err.message));
    }
  }

  getAILogs(limit = 50) {
    return this.data.aiLogs.slice(0, limit);
  }

  // Announcements
  getAnnouncements(): Announcement[] {
    return this.data.announcements || [];
  }

  createAnnouncement(item: Omit<Announcement, 'id' | 'createdAt'>): Announcement {
    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...item,
    };
    if (!this.data.announcements) this.data.announcements = [];
    this.data.announcements.unshift(newAnn);
    this.persist();

    if (isMongoConnected()) {
      AnnouncementModel.create(newAnn).catch((err) =>
        console.warn('[MongoDB] Failed to persist announcement:', err.message)
      );
    }

    return newAnn;
  }

  toggleAnnouncement(id: string): Announcement | null {
    if (!this.data.announcements) return null;
    const item = this.data.announcements.find((a) => a.id === id);
    if (!item) return null;
    item.active = !item.active;
    this.persist();

    if (isMongoConnected()) {
      AnnouncementModel.findOneAndUpdate({ id }, { $set: { active: item.active } }).catch((err) =>
        console.warn('[MongoDB] Failed to toggle announcement:', err.message)
      );
    }

    return item;
  }

  deleteAnnouncement(id: string): boolean {
    if (!this.data.announcements) return false;
    const initial = this.data.announcements.length;
    this.data.announcements = this.data.announcements.filter((a) => a.id !== id);
    if (this.data.announcements.length !== initial) {
      this.persist();

      if (isMongoConnected()) {
        AnnouncementModel.deleteOne({ id }).catch((err) =>
          console.warn('[MongoDB] Failed to delete announcement:', err.message)
        );
      }

      return true;
    }
    return false;
  }

  // Activity Logs
  getActivityLogs(limit = 100, category?: string): ActivityLogItem[] {
    let logs = this.data.activityLogs || [];
    if (category && category !== 'all') {
      logs = logs.filter((l) => l.category === category);
    }
    return logs.slice(0, limit);
  }

  addActivityLog(item: Omit<ActivityLogItem, 'id' | 'timestamp'>) {
    const log: ActivityLogItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString(),
      ...item,
    };
    if (!this.data.activityLogs) this.data.activityLogs = [];
    this.data.activityLogs.unshift(log);
    if (this.data.activityLogs.length > 500) {
      this.data.activityLogs = this.data.activityLogs.slice(0, 500);
    }
    this.persist();

    if (isMongoConnected()) {
      ActivityLogModel.create(log).catch((err) =>
        console.warn('[MongoDB] Failed to persist activity log:', err.message)
      );
    }

    return log;
  }

  // Moderation Reports
  getModerationReports(): ModerationReport[] {
    return this.data.moderationReports || [];
  }

  updateModerationReport(id: string, updates: Partial<ModerationReport>): ModerationReport | null {
    if (!this.data.moderationReports) return null;
    const idx = this.data.moderationReports.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    this.data.moderationReports[idx] = { ...this.data.moderationReports[idx], ...updates };
    this.persist();

    if (isMongoConnected()) {
      ModerationReportModel.findOneAndUpdate({ id }, { $set: updates }).catch((err) =>
        console.warn('[MongoDB] Failed to update moderation report:', err.message)
      );
    }

    return this.data.moderationReports[idx];
  }

  // Settings
  getSystemSettings(): SystemSettingsConfig {
    return this.data.settings;
  }

  updateSystemSettings(updates: Partial<SystemSettingsConfig>): SystemSettingsConfig {
    this.data.settings = { ...this.data.settings, ...updates };
    this.persist();

    if (isMongoConnected()) {
      SystemSettingsModel.findOneAndUpdate({}, { $set: updates }, { upsert: true }).catch((err) =>
        console.warn('[MongoDB] Failed to persist settings:', err.message)
      );
    }

    return this.data.settings;
  }

  getSetting(key: string, defaultValue: any = null): any {
    return (this.data.settings as any)[key] ?? defaultValue;
  }

  setSetting(key: string, value: any) {
    (this.data.settings as any)[key] = value;
    this.persist();

    if (isMongoConnected()) {
      SystemSettingsModel.findOneAndUpdate({}, { $set: { [`extraSettings.${key}`]: value } }, { upsert: true }).catch(
        (err) => console.warn('[MongoDB] Failed to persist single setting:', err.message)
      );
    }
  }

  // System Database Info
  getDatabaseInfo() {
    const mongoStatus = getMongoStatus();
    const totalRecords =
      this.data.users.length +
      this.data.portfolios.length +
      this.data.resumes.length +
      this.data.revisions.length +
      this.data.announcements.length +
      this.data.activityLogs.length;

    return {
      connected: mongoStatus.connected,
      storageType: mongoStatus.storageType,
      recordCount: totalRecords,
      details: {
        users: this.data.users.length,
        portfolios: this.data.portfolios.length,
        resumes: this.data.resumes.length,
        revisions: this.data.revisions.length,
        announcements: this.data.announcements.length,
        activityLogs: this.data.activityLogs.length,
      },
      mongoStatus,
    };
  }
}

export const store = new ResilientStore();
