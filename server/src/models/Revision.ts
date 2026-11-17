import mongoose, { Schema, Document } from 'mongoose';
import { RevisionSnapshot } from '../types.js';

export interface IRevisionDocument extends Omit<RevisionSnapshot, 'id'>, Document {
  id: string;
}

const RevisionSchema = new Schema<IRevisionDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    portfolioId: { type: String, required: true, index: true },
    version: { type: Number, required: true },
    title: { type: String, required: true },
    timestamp: { type: String, default: () => new Date().toISOString() },
    data: { type: Schema.Types.Mixed, required: true },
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

export const RevisionModel = mongoose.models.Revision || mongoose.model<IRevisionDocument>('Revision', RevisionSchema);
