import mongoose, { Schema, Document } from 'mongoose';

export interface IAILogDocument extends Document {
  id: string;
  timestamp: string;
  provider: string;
  latencyMs: number;
  success: boolean;
  error?: string;
}

const AILogSchema = new Schema<IAILogDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    timestamp: { type: String, default: () => new Date().toISOString(), index: true },
    provider: { type: String, required: true, index: true },
    latencyMs: { type: Number, default: 0 },
    success: { type: Boolean, default: true },
    error: { type: String },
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

export const AILogModel = mongoose.models.AILog || mongoose.model<IAILogDocument>('AILog', AILogSchema);
