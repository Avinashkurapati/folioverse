import { create } from 'zustand';
import { api } from '../services/api';

export type AITone = 'professional' | 'concise' | 'recruiter' | 'ats';

export interface FieldAIState {
  status: 'idle' | 'loading' | 'success' | 'error';
  originalText: string;
  generatedText: string;
  error: string | null;
  tone: AITone;
  providerUsed: string;
  isFallback: boolean;
  showDiff: boolean;
}

interface GenerateParams {
  fieldKey: string;
  fieldType: string;
  currentValue: string;
  tone?: AITone;
  context?: Record<string, any>;
}

interface FieldAIStore {
  fields: Record<string, FieldAIState>;
  generateField: (params: GenerateParams) => Promise<void>;
  setTone: (fieldKey: string, tone: AITone) => void;
  toggleDiff: (fieldKey: string) => void;
  clearField: (fieldKey: string) => void;
  clearAll: () => void;
}

export const useFieldAIStore = create<FieldAIStore>((set, get) => ({
  fields: {},

  generateField: async ({ fieldKey, fieldType, currentValue, tone = 'professional', context = {} }) => {
    const existing = get().fields[fieldKey];
    if (existing?.status === 'loading') return; // Prevent duplicate concurrent requests

    set((state) => ({
      fields: {
        ...state.fields,
        [fieldKey]: {
          status: 'loading',
          originalText: currentValue,
          generatedText: existing?.generatedText || '',
          error: null,
          tone: tone || existing?.tone || 'professional',
          providerUsed: existing?.providerUsed || '',
          isFallback: existing?.isFallback || false,
          showDiff: existing?.showDiff || false,
        },
      },
    }));

    try {
      const res = await api.aiEnhanceField({
        field: fieldType,
        content: currentValue,
        tone,
        context,
      });

      set((state) => ({
        fields: {
          ...state.fields,
          [fieldKey]: {
            status: 'success',
            originalText: currentValue,
            generatedText: res.enhancedText,
            error: null,
            tone,
            providerUsed: res.providerUsed,
            isFallback: res.isFallback,
            showDiff: false,
          },
        },
      }));
    } catch (err: any) {
      set((state) => ({
        fields: {
          ...state.fields,
          [fieldKey]: {
            status: 'error',
            originalText: currentValue,
            generatedText: existing?.generatedText || '',
            error: err.message || 'AI generation failed. Please try again.',
            tone,
            providerUsed: '',
            isFallback: false,
            showDiff: false,
          },
        },
      }));
    }
  },

  setTone: (fieldKey: string, tone: AITone) => {
    set((state) => {
      const current = state.fields[fieldKey];
      if (!current) return state;
      return {
        fields: {
          ...state.fields,
          [fieldKey]: { ...current, tone },
        },
      };
    });
  },

  toggleDiff: (fieldKey: string) => {
    set((state) => {
      const current = state.fields[fieldKey];
      if (!current) return state;
      return {
        fields: {
          ...state.fields,
          [fieldKey]: { ...current, showDiff: !current.showDiff },
        },
      };
    });
  },

  clearField: (fieldKey: string) => {
    set((state) => {
      const updated = { ...state.fields };
      delete updated[fieldKey];
      return { fields: updated };
    });
  },

  clearAll: () => {
    set({ fields: {} });
  },
}));

