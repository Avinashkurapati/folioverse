import mongoose, { Schema, Document } from 'mongoose';
import { Announcement } from '../types.js';

export interface IAnnouncementDocument extends Omit<Announcement, 'id'>, Document {
  id: string;
}

const AnnouncementSchema = new Schema<IAnnouncementDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'warning', 'success', 'maintenance'], default: 'info' },
    targetAudience: { type: String, enum: ['all', 'users', 'admins'], default: 'all' },
    active: { type: Boolean, default: true, index: true },
    createdAt: { type: String, default: () => new Date().toISOString() },
    createdBy: { type: String, default: 'admin' },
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

export const AnnouncementModel = mongoose.models.Announcement || mongoose.model<IAnnouncementDocument>('Announcement', AnnouncementSchema);
