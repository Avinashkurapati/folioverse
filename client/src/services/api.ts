import { PortfolioData, AIGatewayStatus, AIRoutingMode, AIProviderId, RevisionSnapshot } from '../types';

const rawEnvApiUrl = (((import.meta as any).env?.VITE_API_URL as string) || '').trim().replace(/\/+$/, '');
const envApiUrl = rawEnvApiUrl.endsWith('/api') ? rawEnvApiUrl.slice(0, -4) : rawEnvApiUrl;
export const BASE_URL = envApiUrl;
export const API_BASE = BASE_URL ? `${BASE_URL}/api` : '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('folioverse_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  // Resume upload & parse
  async uploadResume(file: File): Promise<{
    portfolio: PortfolioData;
    providerUsed: string;
    isFallback: boolean;
    extractedChars: number;
  }> {
    const formData = new FormData();
    formData.append('resume', file);

    const res = await fetch(`${API_BASE}/resume/upload`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to upload and parse resume');
    }
    return res.json();
  },

  async parseText(text: string): Promise<{
    portfolio: PortfolioData;
    providerUsed: string;
    isFallback: boolean;
  }> {
    const res = await fetch(`${API_BASE}/resume/parse-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to parse resume text');
    }
    return res.json();
  },

  // Portfolio CRUD & Revisions
  async savePortfolio(portfolio: PortfolioData): Promise<{ portfolio: PortfolioData }> {
    const res = await fetch(`${API_BASE}/portfolio/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(portfolio),
    });
    if (!res.ok) throw new Error('Failed to save portfolio');
    return res.json();
  },

  async getMyPortfolios(): Promise<PortfolioData[]> {
    const res = await fetch(`${API_BASE}/portfolio/my`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return [];
    return res.json();
  },

  async deletePortfolio(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/portfolio/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return false;
    const data = await res.json();
    return !!data.success;
  },

  async getRevisions(portfolioId: string): Promise<RevisionSnapshot[]> {
    const res = await fetch(`${API_BASE}/portfolio/${portfolioId}/revisions`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return [];
    return res.json();
  },

  // Multi-AI Gateway
  async getAIHealth(): Promise<AIGatewayStatus> {
    const res = await fetch(`${API_BASE}/ai/health`);
    if (!res.ok) throw new Error('Failed to fetch AI health');
    return res.json();
  },

  async setAIRoutingMode(mode: AIRoutingMode, manualProviderId?: AIProviderId) {
    const res = await fetch(`${API_BASE}/ai/routing-mode`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ mode, manualProviderId }),
    });
    return res.json();
  },

  async updateAIKeys(providerId: AIProviderId, keys: string[]) {
    const res = await fetch(`${API_BASE}/ai/update-keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ providerId, keys }),
    });
    return res.json();
  },

  async aiChat(message: string, currentPortfolio: PortfolioData): Promise<{
    reply: string;
    updatedPortfolio: PortfolioData;
    actionApplied: boolean;
  }> {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ message, currentPortfolio }),
    });
    if (!res.ok) throw new Error('AI Chat request failed');
    return res.json();
  },

  async aiEnhance(section: string, content: string, profession: string): Promise<{
    enhancedText: string;
    providerUsed: string;
    isFallback: boolean;
  }> {
    const res = await fetch(`${API_BASE}/ai/enhance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ section, content, profession }),
    });
    if (!res.ok) throw new Error('AI Enhancement failed');
    return res.json();
  },

  async aiEnhanceField(params: {
    field: string;
    content: string;
    tone?: 'professional' | 'concise' | 'recruiter' | 'ats';
    context?: Record<string, any>;
  }): Promise<{
    enhancedText: string;
    originalText: string;
    field: string;
    tone: string;
    providerUsed: string;
    isFallback: boolean;
  }> {
    const res = await fetch(`${API_BASE}/ai/field-enhance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Field AI generation failed');
    }
    return res.json();
  },

  async aiSuggestSkills(context: {
    profession?: string;
    bio?: string;
    experiences?: any[];
    projects?: any[];
    currentSkills?: any[];
  }): Promise<{
    suggestedSkills: Array<{ name: string; category: any; level: number }>;
    providerUsed: string;
    isFallback: boolean;
  }> {
    const res = await fetch(`${API_BASE}/ai/suggest-skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(context),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Skill suggestion failed');
    }
    return res.json();
  },

  async aiSuggestProjectTech(context: {
    projectTitle?: string;
    projectSubtitle?: string;
    projectDescription?: string;
    currentTech?: string[];
  }): Promise<{
    suggestedTechnologies: string[];
    providerUsed: string;
    isFallback: boolean;
  }> {
    const res = await fetch(`${API_BASE}/ai/suggest-project-tech`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(context),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Project tech suggestion failed');
    }
    return res.json();
  },

  // Export & Local Files
  async getExportFiles(portfolio: PortfolioData): Promise<Record<string, string>> {
    const res = await fetch(`${API_BASE}/export/files`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(portfolio),
    });
    if (!res.ok) throw new Error('Failed to generate export files');
    const data = await res.json();
    return data.files;
  },

  async downloadZip(portfolio: PortfolioData) {
    const res = await fetch(`${API_BASE}/export/download-zip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(portfolio),
    });
    if (!res.ok) throw new Error('Failed to generate zip download');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${portfolio.fullName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-portfolio.zip`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Admin Endpoints (PDF Requirements)
  async getAdminOverview() {
    const res = await fetch(`${API_BASE}/admin/overview`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch admin overview stats');
    return res.json();
  },

  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch admin stats');
    return res.json();
  },

  async getAdminUsers(params?: { search?: string; role?: string; status?: string }) {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.role) query.append('role', params.role);
    if (params?.status) query.append('status', params.status);
    const res = await fetch(`${API_BASE}/admin/users?${query.toString()}`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },

  async updateUserRole(userId: string, role: 'admin' | 'user') {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ role }),
    });
    return res.json();
  },

  async toggleUserSuspend(userId: string) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/suspend`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async deleteUser(userId: string) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async getAdminResumes() {
    const res = await fetch(`${API_BASE}/admin/resumes`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch resumes');
    return res.json();
  },

  async retryResumeJob(resumeId: string) {
    const res = await fetch(`${API_BASE}/admin/resumes/${resumeId}/retry`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async deleteResumeJob(resumeId: string) {
    const res = await fetch(`${API_BASE}/admin/resumes/${resumeId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async getAdminPortfolios(params?: { status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);
    const res = await fetch(`${API_BASE}/admin/portfolios?${query.toString()}`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch portfolios');
    return res.json();
  },

  async togglePortfolioPublish(portfolioId: string) {
    const res = await fetch(`${API_BASE}/admin/portfolios/${portfolioId}/publish`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async updatePortfolioModeration(portfolioId: string, status: 'clean' | 'flagged' | 'reviewed') {
    const res = await fetch(`${API_BASE}/admin/portfolios/${portfolioId}/moderation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  async deletePortfolioAdmin(portfolioId: string) {
    const res = await fetch(`${API_BASE}/admin/portfolios/${portfolioId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async getAdminTemplates() {
    const res = await fetch(`${API_BASE}/admin/templates`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch templates');
    return res.json();
  },

  async toggleTemplate(templateId: string) {
    const res = await fetch(`${API_BASE}/admin/templates/${templateId}/toggle`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async getAdminPublished() {
    const res = await fetch(`${API_BASE}/admin/published`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch published websites');
    return res.json();
  },

  async getAdminAnalytics() {
    const res = await fetch(`${API_BASE}/admin/analytics`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  async getAdminAnnouncements() {
    const res = await fetch(`${API_BASE}/admin/announcements`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch announcements');
    return res.json();
  },

  async createAnnouncement(data: { title: string; message: string; type: string; targetAudience: string }) {
    const res = await fetch(`${API_BASE}/admin/announcements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async toggleAnnouncement(id: string) {
    const res = await fetch(`${API_BASE}/admin/announcements/${id}/toggle`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async deleteAnnouncement(id: string) {
    const res = await fetch(`${API_BASE}/admin/announcements/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async getAdminLogs(category?: string, limit = 100) {
    const query = new URLSearchParams();
    if (category) query.append('category', category);
    query.append('limit', String(limit));
    const res = await fetch(`${API_BASE}/admin/logs?${query.toString()}`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch activity logs');
    return res.json();
  },

  async getAdminSettings() {
    const res = await fetch(`${API_BASE}/admin/settings`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch system settings');
    return res.json();
  },

  async updateAdminSettings(settings: any) {
    const res = await fetch(`${API_BASE}/admin/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(settings),
    });
    return res.json();
  },

  async getAdminHealth() {
    const res = await fetch(`${API_BASE}/admin/system/health`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch system health');
    return res.json();
  },

  // Integrations
  async getGitHubStats(username: string) {
    const res = await fetch(`${API_BASE}/integrations/github/${encodeURIComponent(username)}`);
    if (!res.ok) return null;
    return res.json();
  },

  async getLeetCodeStats(username: string) {
    const res = await fetch(`${API_BASE}/integrations/leetcode/${encodeURIComponent(username)}`);
    if (!res.ok) return null;
    return res.json();
  },
};
