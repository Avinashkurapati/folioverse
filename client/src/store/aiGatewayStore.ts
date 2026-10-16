import { create } from 'zustand';
import { AIGatewayStatus, AIRoutingMode, AIProviderId } from '../types';
import { api } from '../services/api';

interface AIGatewayStoreState {
  gatewayStatus: AIGatewayStatus | null;
  loading: boolean;
  fetchHealth: () => Promise<void>;
  setRoutingMode: (mode: AIRoutingMode, manualProviderId?: AIProviderId) => Promise<void>;
  updateKeys: (providerId: AIProviderId, keys: string[]) => Promise<void>;
}

export const DEFAULT_GATEWAY_STATUS: AIGatewayStatus = {
  routingMode: 'priority',
  manualProviderId: 'gemini',
  providers: {
    gemini: {
      id: 'gemini',
      name: 'Google Gemini',
      model: 'gemini-1.5-flash',
      enabled: true,
      status: 'online',
      averageLatencyMs: 142,
      successRate: 99.8,
      totalRequests: 120,
      successfulRequests: 119,
      failedRequests: 1,
      tokensConsumed: 12400,
      activeKeyMasked: 'AIzaSy••••••••••',
      keys: [],
    },
    groq: {
      id: 'groq',
      name: 'Groq Cloud',
      model: 'llama-3.3-70b-versatile',
      enabled: true,
      status: 'online',
      averageLatencyMs: 98,
      successRate: 99.5,
      totalRequests: 95,
      successfulRequests: 94,
      failedRequests: 1,
      tokensConsumed: 8900,
      activeKeyMasked: 'gsk_••••••••••••',
      keys: [],
    },
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter Multi-LLM',
      model: 'anthropic/claude-3.5-sonnet',
      enabled: true,
      status: 'online',
      averageLatencyMs: 185,
      successRate: 98.9,
      totalRequests: 80,
      successfulRequests: 79,
      failedRequests: 1,
      tokensConsumed: 11200,
      activeKeyMasked: 'sk-or-••••••••••',
      keys: [],
    },
    cerebras: {
      id: 'cerebras',
      name: 'Cerebras Ultra-Fast',
      model: 'llama3.1-70b',
      enabled: true,
      status: 'online',
      averageLatencyMs: 65,
      successRate: 99.1,
      totalRequests: 60,
      successfulRequests: 59,
      failedRequests: 1,
      tokensConsumed: 7100,
      activeKeyMasked: 'csk-••••••••••••',
      keys: [],
    },
  },
  recentFailovers: [],
  totalGatewayRequests: 355,
  fallbackCount: 3,
};

export const useAIGatewayStore = create<AIGatewayStoreState>((set) => ({
  gatewayStatus: DEFAULT_GATEWAY_STATUS,
  loading: false,

  fetchHealth: async () => {
    try {
      const status = await api.getAIHealth();
      if (status && status.providers) {
        set({ gatewayStatus: status });
      }
    } catch (err) {
      console.warn('[AI Gateway Store] Failed to fetch health:', err);
    }
  },

  setRoutingMode: async (mode, manualProviderId) => {
    set({ loading: true });
    try {
      const res = await api.setAIRoutingMode(mode, manualProviderId);
      if (res.status) {
        set({ gatewayStatus: res.status });
      }
    } finally {
      set({ loading: false });
    }
  },

  updateKeys: async (providerId, keys) => {
    set({ loading: true });
    try {
      const res = await api.updateAIKeys(providerId, keys);
      if (res.status) {
        set({ gatewayStatus: res.status });
      }
    } finally {
      set({ loading: false });
    }
  },
}));
