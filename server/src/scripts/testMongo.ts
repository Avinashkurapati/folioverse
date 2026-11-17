import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectMongoDB, getMongoStatus, maskMongoUri } from '../config/database.js';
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
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function runMongoDiagnostic() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/folioverse';
  console.log('====================================================');
  console.log('🍃 FolioVerse AI - MongoDB Diagnostic & Test Suite');
  console.log('====================================================');
  console.log(`📡 Target URI: ${maskMongoUri(uri)}`);
  console.log('Connecting to MongoDB...');

  const startTime = Date.now();
  const connected = await connectMongoDB();

  if (!connected) {
    console.error('\n❌ Could not establish MongoDB connection.');
    console.log('\nTroubleshooting suggestions:');
    console.log('1. If using local MongoDB, ensure the MongoDB service or mongod is running.');
    console.log('   Command: mongod --dbpath <your-data-directory>');
    console.log('2. If using MongoDB Atlas, check that:');
    console.log('   - The MONGODB_URI in your .env contains correct username and password');
    console.log('   - Network Access in Atlas includes your current IP address (or 0.0.0.0/0)');
    console.log('3. Remember: FolioVerse AI continues running smoothly with local JSON fallback even when MongoDB is offline.');
    process.exit(1);
  }

  const duration = Date.now() - startTime;
  console.log(`\n✅ Connected in ${duration}ms!`);

  const status = getMongoStatus();
  console.log(`📊 Database Name: ${status.dbName}`);
  console.log(`🖥️  Host: ${status.host}`);

  // Query Collections
  console.log('\n📦 Inspecting Collections & Document Counts:');
  const [users, portfolios, resumes, revisions, announcements, activityLogs, moderationReports, settings, aiLogs] =
    await Promise.all([
      UserModel.countDocuments(),
      PortfolioModel.countDocuments(),
      ResumeModel.countDocuments(),
      RevisionModel.countDocuments(),
      AnnouncementModel.countDocuments(),
      ActivityLogModel.countDocuments(),
      ModerationReportModel.countDocuments(),
      SystemSettingsModel.countDocuments(),
      AILogModel.countDocuments(),
    ]);

  console.log(`  - Users:               ${users}`);
  console.log(`  - Portfolios:          ${portfolios}`);
  console.log(`  - Resumes:             ${resumes}`);
  console.log(`  - Revisions:           ${revisions}`);
  console.log(`  - Announcements:       ${announcements}`);
  console.log(`  - Activity Logs:       ${activityLogs}`);
  console.log(`  - Moderation Reports:  ${moderationReports}`);
  console.log(`  - Settings Configs:    ${settings}`);
  console.log(`  - AI Gateway Logs:     ${aiLogs}`);

  console.log('\n🎉 MongoDB Diagnostic completed successfully!');
  await mongoose.disconnect();
  process.exit(0);
}

runMongoDiagnostic().catch((err) => {
  console.error('Fatal error during diagnostic:', err);
  process.exit(1);
});
