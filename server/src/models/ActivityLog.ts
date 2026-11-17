import mongoose, { Schema, Document } from 'mongoose';
import { ActivityLogItem } from '../types.js';

export interface IActivityLogDocument extends Omit<ActivityLogItem, 'id'>, Document {
  id: string;
}

const ActivityLogSchema = new Schema<IActivityLogDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    timestamp: { type: String, default: () => new Date().toISOString(), index: true },
    actorId: { type: String, default: 'system' },
    actorName: { type: String, default: 'System' },
    actorEmail: { type: String, default: 'system@folioverse.ai' },
    action: { type: String, required: true },
    category: {
      type: String,
      enum: ['user', 'resume', 'portfolio', 'ai', 'security', 'system'],
      default: 'system',
      index: true,
    },
    details: { type: String, default: '' },
    ipAddress: { type: String },
    status: { type: String, enum: ['success', 'warning', 'error'], default: 'success' },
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

export const ActivityLogModel = mongoose.models.ActivityLog || mongoose.model<IActivityLogDocument>('ActivityLog', ActivityLogSchema);
