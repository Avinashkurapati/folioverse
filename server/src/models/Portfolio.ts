import mongoose, { Schema, Document } from 'mongoose';
import { PortfolioData } from '../types.js';

export interface IPortfolioDocument extends Omit<PortfolioData, 'id'>, Document {
  id: string;
}

const PortfolioSchema = new Schema<IPortfolioDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    title: { type: String, default: 'My Portfolio' },
    fullName: { type: String, required: true, default: 'Creator' },
    tagline: { type: String, default: '' },
    bio: { type: String, default: '' },
    aboutMe: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    resumePdfUrl: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    location: { type: String, default: '' },
    profession: { type: String, default: 'Software Engineer' },
    theme: { type: String, default: 'skeomorphism', index: true },
    layout: { type: String, default: 'landing' },
    colors: { type: Schema.Types.Mixed, default: {} },
    fonts: { type: Schema.Types.Mixed, default: {} },
    sections: { type: Schema.Types.Mixed, default: [] },
    socials: { type: Schema.Types.Mixed, default: {} },
    skills: { type: Schema.Types.Mixed, default: [] },
    experiences: { type: Schema.Types.Mixed, default: [] },
    projects: { type: Schema.Types.Mixed, default: [] },
    educations: { type: Schema.Types.Mixed, default: [] },
    certifications: { type: Schema.Types.Mixed, default: [] },
    achievements: { type: Schema.Types.Mixed, default: [] },
    services: { type: Schema.Types.Mixed, default: [] },
    testimonials: { type: Schema.Types.Mixed, default: [] },
    codingStats: { type: Schema.Types.Mixed, default: {} },
    seo: { type: Schema.Types.Mixed, default: {} },
    threeDConfig: { type: Schema.Types.Mixed, default: {} },
    published: { type: Boolean, default: true, index: true },
    visitsCount: { type: Number, default: 0 },
    moderationStatus: { type: String, enum: ['clean', 'flagged', 'reviewed'], default: 'clean' },
    customDomain: { type: String, default: '' },
    createdAt: { type: String, default: () => new Date().toISOString() },
    updatedAt: { type: String, default: () => new Date().toISOString() },
    version: { type: Number, default: 1 },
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

export const PortfolioModel = mongoose.models.Portfolio || mongoose.model<IPortfolioDocument>('Portfolio', PortfolioSchema);
