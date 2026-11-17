import mongoose, { Schema, Document } from 'mongoose';
import { ResumeRecord } from '../types.js';

export interface IResumeDocument extends Omit<ResumeRecord, 'id'>, Document {
  id: string;
}

const ResumeSchema = new Schema<IResumeDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    userName: { type: String },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'application/pdf' },
    uploadedAt: { type: String, default: () => new Date().toISOString() },
    parsedData: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ['completed', 'processing', 'failed'], default: 'completed' },
    errorMessage: { type: String },
    retryCount: { type: Number, default: 0 },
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

export const ResumeModel = mongoose.models.Resume || mongoose.model<IResumeDocument>('Resume', ResumeSchema);
