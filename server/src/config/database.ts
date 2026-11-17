import mongoose from 'mongoose';
import dns from 'dns';

// Fix for Windows / ISP DNS querySrv ECONNREFUSED with MongoDB Atlas SRV records
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore if custom DNS cannot be set
}

export interface DatabaseStatus {
  connected: boolean;
  readyState: number;
  stateText: string;
  dbName: string;
  host: string;
  uriMasked: string;
  storageType: string;
}

let isInitialized = false;

export function maskMongoUri(uri: string): string {
  try {
    return uri.replace(/\/\/(.*?):(.*?)@/, '//$1:****@');
  } catch {
    return 'mongodb://***';
  }
}

export async function connectMongoDB(): Promise<boolean> {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/folioverse';
  const masked = maskMongoUri(uri);

  if (isInitialized && mongoose.connection.readyState === 1) {
    return true;
  }

  // Set mongoose options
  mongoose.set('strictQuery', false);

  // Setup event handlers once
  if (!isInitialized) {
    mongoose.connection.on('connected', () => {
      console.log(`🌿 [MongoDB] Connection established to "${mongoose.connection.name}" at ${mongoose.connection.host}`);
    });

    mongoose.connection.on('error', (err) => {
      console.warn(`⚠️  [MongoDB] Connection warning/error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('🔌 [MongoDB] Connection disconnected. App operating in local fallback mode.');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 [MongoDB] Reconnected to database.');
    });

    isInitialized = true;
  }

  try {
    console.log(`⏳ [MongoDB] Connecting to ${masked}...`);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
      autoIndex: true,
    });
    console.log(`✅ [MongoDB] Successfully connected to database: "${mongoose.connection.name}"`);
    return true;
  } catch (err: any) {
    console.warn(`⚠️  [MongoDB] Connection failed (${err.message}). FolioVerse AI is running in resilient local JSON storage mode.`);
    console.log(`💡 [MongoDB Tip] To connect to MongoDB, ensure a local instance is running or provide a valid MONGODB_URI in your .env file.`);
    return false;
  }
}

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function getMongoStatus(): DatabaseStatus {
  const stateMap: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const readyState = mongoose.connection.readyState;
  const connected = readyState === 1;
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/folioverse';

  return {
    connected,
    readyState,
    stateText: stateMap[readyState] || 'unknown',
    dbName: mongoose.connection.name || 'folioverse',
    host: mongoose.connection.host || '127.0.0.1',
    uriMasked: maskMongoUri(uri),
    storageType: connected ? 'MongoDB (Mongoose)' : 'Local JSON Store (MongoDB Offline)',
  };
}

export async function disconnectMongoDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('🔌 [MongoDB] Gracefully disconnected');
  }
}
