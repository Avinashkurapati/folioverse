import mongoose, { Schema, Document } from 'mongoose';
import { SystemSettingsConfig } from '../types.js';

export interface ISystemSettingsDocument extends SystemSettingsConfig, Document {
  extraSettings?: Record<string, any>;
}

const SystemSettingsSchema = new Schema<ISystemSettingsDocument>(
  {
    siteName: { type: String, default: 'Portfolio Builder AI' },
    maintenanceMode: { type: Boolean, default: false },
    allowUserRegistrations: { type: Boolean, default: true },
    enableAIChatCopilot: { type: Boolean, default: true },
    enableMobileWebGL: { type: Boolean, default: true },
    maxResumeUploadSizeMB: { type: Number, default: 15 },
    rateLimitPerMinute: { type: Number, default: 60 },
    defaultTheme: { type: String, default: 'skeomorphism' },
    activeThemes: {
      type: [String],
      default: [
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
    extraSettings: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const SystemSettingsModel =
  mongoose.models.SystemSettings || mongoose.model<ISystemSettingsDocument>('SystemSettings', SystemSettingsSchema);
