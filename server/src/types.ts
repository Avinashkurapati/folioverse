// FolioVerse AI - Server TypeScript Definitions

export type ProfessionType =
  | 'Full-Stack Engineer'
  | 'Frontend Engineer'
  | 'Backend / Cloud Architect'
  | 'AI / ML Engineer'
  | 'DevOps / SRE'
  | 'UI/UX Designer'
  | 'Data Scientist'
  | 'Mobile App Developer'
  | 'Cybersecurity Engineer'
  | 'Product Manager'
  | 'Software Engineer';

export type ThemeName =
  | 'lux-glass'
  | 'skeomorphism'
  | 'minimalism'
  | 'neomorphism'
  | 'liquid-glass'
  | 'spatial-ui'
  | 'minimal'
  | 'glass'
  | 'developer'
  | 'corporate'
  | 'midnight-glass'
  | 'obsidian-crystal'
  | 'creative-creator'
  | 'royal-violet'
  | 'pure-clay';

export type LayoutType =
  | 'landing'
  | 'split'
  | 'sidebar'
  | 'creative'
  | 'grid'
  | 'magazine'
  | 'agency'
  | 'minimal';

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  card: string;
  text: string;
  textMuted: string;
  border: string;
  glow: string;
  buttonText: string;
}

export interface FontConfig {
  headingFont: string;
  bodyFont: string;
  codeFont: string;
  sizeScale: number;
  headingWeight?: string;
  letterSpacing?: string;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  portfolio?: string;
  leetcode?: string;
  codechef?: string;
  hackerrank?: string;
  codeforces?: string;
  email?: string;
  phone?: string;
  instagram?: string;
  youtube?: string;
  discord?: string;
  facebook?: string;
  threads?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  grade?: string;
  achievements?: string[];
  location?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  description: string;
  highlights: string[];
  technologies: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  longDescription?: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  featured?: boolean;
  metrics?: string;
}

export interface SkillItem {
  name: string;
  level: number;
  category: 'Frontend' | 'Backend' | 'Database' | 'Cloud & DevOps' | 'AI & Data' | 'Tools & Other' | 'Soft Skills';
  icon?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
  badgeUrl?: string;
  description?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  date?: string;
  metric?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
  deliverables?: string[];
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  content: string;
  avatarUrl?: string;
  rating?: number;
}

export interface CodingStats {
  github?: {
    username: string;
    totalRepos: number;
    totalStars: number;
    topLanguages: { name: string; percentage: number }[];
    contributions: number;
  };
  leetcode?: {
    username: string;
    ranking: number;
    solvedTotal: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
  };
  codeforces?: {
    username: string;
    rating: number;
    rank: string;
  };
  customProfiles?: {
    id: string;
    platformName: string;
    username: string;
    metricLabel1?: string;
    metricValue1?: string | number;
    metricLabel2?: string;
    metricValue2?: string | number;
    profileUrl?: string;
  }[];
}

export interface SectionConfig {
  id: string;
  name: string;
  title: string;
  subtitle?: string;
  visible: boolean;
  order: number;
}

export type HeroGeometryType =
  | 'torusKnot'
  | 'quantumTesseract'
  | 'cyberVortex'
  | 'neuralSynapse'
  | 'crystallineLotus'
  | 'floatingMonolith'
  | 'gyroscopeChronos'
  | 'digitalPrism'
  | 'topologicalKlein'
  | 'matrixDataCube'
  | 'geodesicDome'
  | 'warpTunnel'
  | 'stargatePortal'
  | 'stellatedPolyhedron'
  | 'twistedToroid'
  | 'orbitalConstellation'
  | 'cyberCityGrid'
  | 'soundwaveTerrain'
  | 'dnaHelix'
  | 'fractalPyramid'
  | 'floatingAsteroids'
  | 'hexShield'
  | 'prismaticCore'
  | 'infiniteRings'
  | 'facetedGemstone'
  | 'waveMesh'
  | 'cubes'
  | 'themeCustom'
  | 'icosahedron'
  | 'rings'
  | 'blobs'
  | 'dodecahedron'
  | 'helix';

export interface PortfolioData {
  id: string;
  userId?: string;
  title: string;
  fullName: string;
  tagline: string;
  bio: string;
  aboutMe?: string;
  avatarUrl?: string;
  logoUrl?: string;
  resumePdfUrl?: string;
  contactEmail: string;
  contactPhone?: string;
  location?: string;
  profession: ProfessionType;
  theme: ThemeName;
  layout: LayoutType;
  colors: ColorPalette;
  fonts: FontConfig;
  sections: SectionConfig[];
  socials: SocialLinks;
  skills: SkillItem[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  educations: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  codingStats?: CodingStats;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    ogImage?: string;
  };
  threeDConfig: {
    heroGeometry: HeroGeometryType;
    particleCount: number;
    interactiveParticles: boolean;
    bloomIntensity: number;
    glassReflectivity: number;
    wireframe?: boolean;
    speed?: number;
    particleColor?: string;
    geometryColor?: string;
  };
  published?: boolean;
  visitsCount?: number;
  moderationStatus?: 'clean' | 'flagged' | 'reviewed';
  customDomain?: string;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export type AIProviderId = 'gemini' | 'groq' | 'openrouter' | 'cerebras';

export type AIRoutingMode =
  | 'priority'
  | 'round-robin'
  | 'lowest-latency'
  | 'least-recently-used'
  | 'cost-aware'
  | 'manual';

export interface AIProviderKeyStatus {
  keyId: string;
  maskedKey: string;
  status: 'active' | 'rate-limited' | 'quota-exceeded' | 'invalid' | 'disabled';
  lastUsed?: string;
  failureCount: number;
  cooldownUntil?: string;
}

export interface AIProviderHealth {
  id: AIProviderId;
  name: string;
  enabled: boolean;
  status: 'online' | 'degraded' | 'offline';
  averageLatencyMs: number;
  successRate: number;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  tokensConsumed: number;
  lastSuccessfulRequest?: string;
  activeKeyMasked?: string;
  keys: AIProviderKeyStatus[];
  model: string;
}

export interface AIGatewayStatus {
  routingMode: AIRoutingMode;
  manualProviderId?: AIProviderId;
  providers: Record<AIProviderId, AIProviderHealth>;
  recentFailovers: {
    timestamp: string;
    fromProvider: string;
    toProvider: string;
    reason: string;
  }[];
  totalGatewayRequests: number;
  fallbackCount: number;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthResponse {
  user: UserProfile;
  token: string;
}

export interface RevisionSnapshot {
  id: string;
  portfolioId: string;
  version: number;
  title: string;
  timestamp: string;
  data: PortfolioData;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: 'user' | 'admin';
}

export interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'user' | 'admin';
  avatarUrl?: string;
  createdAt: string;
  suspended?: boolean;
}

export interface ResumeRecord {
  id: string;
  userId?: string;
  userName?: string;
  filename: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  parsedData: any;
  status?: 'completed' | 'processing' | 'failed';
  errorMessage?: string;
  retryCount?: number;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'maintenance';
  targetAudience: 'all' | 'users' | 'admins';
  active: boolean;
  createdAt: string;
  createdBy: string;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  category: 'user' | 'resume' | 'portfolio' | 'ai' | 'security' | 'system';
  details: string;
  ipAddress?: string;
  status: 'success' | 'warning' | 'error';
}

export interface ModerationReport {
  id: string;
  portfolioId: string;
  portfolioTitle: string;
  reporterEmail: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: string;
  notes?: string;
}

export interface SystemSettingsConfig {
  siteName: string;
  maintenanceMode: boolean;
  allowUserRegistrations: boolean;
  enableAIChatCopilot: boolean;
  enableMobileWebGL: boolean;
  maxResumeUploadSizeMB: number;
  rateLimitPerMinute: number;
  defaultTheme: ThemeName;
  activeThemes: ThemeName[];
}

