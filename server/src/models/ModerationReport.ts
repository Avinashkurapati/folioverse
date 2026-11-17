import mongoose, { Schema, Document } from 'mongoose';
import { ModerationReport } from '../types.js';

export interface IModerationReportDocument extends Omit<ModerationReport, 'id'>, Document {
  id: string;
}

const ModerationReportSchema = new Schema<IModerationReportDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    portfolioId: { type: String, required: true, index: true },
    portfolioTitle: { type: String, default: '' },
    reporterEmail: { type: String, default: '' },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    createdAt: { type: String, default: () => new Date().toISOString() },
    notes: { type: String, default: '' },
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

export const ModerationReportModel =
  mongoose.models.ModerationReport || mongoose.model<IModerationReportDocument>('ModerationReport', ModerationReportSchema);
