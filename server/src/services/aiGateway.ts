import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  AIProviderId,
  AIRoutingMode,
  AIProviderHealth,
  AIGatewayStatus,
  AIProviderKeyStatus,
} from '../types.js';
import { store } from './store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load root and server .env files with override
dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: true });
dotenv.config({ path: path.resolve(__dirname, '../../../.env'), override: true });
dotenv.config({ override: true });

interface ProviderConfig {
  id: AIProviderId;
  name: string;
  defaultModel: string;
  keys: string[];
  endpoint: string;
}

export interface AIRequestOptions {
  systemInstruction?: string;
  jsonMode?: boolean;
  fallbackGenerator?: () => string;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
}

export function extractAndParseJSON<T>(rawText: string): T {
  let text = (rawText || '').trim();

  // 1. Direct parse attempt
  try {
    return JSON.parse(text);
  } catch (_) {}

  // 2. Extract from markdown code fence
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    const fenceContent = fenceMatch[1].trim();
    try {
      return JSON.parse(fenceContent);
    } catch (_) {
      text = fenceContent;
    }
  }

  // 3. Extract outermost object { ... }
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const candidate = text.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(candidate);
    } catch (_) {
      // Try stripping trailing commas before } or ]
      const repaired = candidate.replace(/,\s*([}\]])/g, '$1');
      try {
        return JSON.parse(repaired);
      } catch (_) {}
    }
  }

  // 4. Extract outermost array [ ... ]
  const firstBracket = text.indexOf('[');
  const lastBracket = text.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
    const candidate = text.slice(firstBracket, lastBracket + 1);
    try {
      return JSON.parse(candidate);
    } catch (_) {
      const repaired = candidate.replace(/,\s*([}\]])/g, '$1');
      try {
        return JSON.parse(repaired);
      } catch (_) {}
    }
  }

  throw new Error(`Could not parse valid JSON from AI response: ${text.slice(0, 120)}...`);
}

export class MultiAIGateway {
  private routingMode: AIRoutingMode = 'priority';
  private manualProviderId: AIProviderId = 'gemini';
  private roundRobinIndex = 0;

  private providers: Record<AIProviderId, {
    config: ProviderConfig;
    health: AIProviderHealth;
    activeKeyIndex: number;
  }>;

  private failoverHistory: Array<{
    timestamp: string;
    fromProvider: string;
    toProvider: string;
    reason: string;
  }> = [];

  private totalGatewayRequests = 0;
  private fallbackCount = 0;

  constructor() {
    this.providers = {
      gemini: {
        config: {
          id: 'gemini',
          name: 'Google Gemini',
          defaultModel: 'gemini-2.5-flash',
          keys: this.loadKeysFromEnv('GEMINI_KEY', 'GEMINI_KEYS', 'GOOGLE_API_KEY'),
          endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
        },
        health: this.createInitialHealth('gemini', 'Google Gemini', 'gemini-2.5-flash'),
        activeKeyIndex: 0,
      },
      groq: {
        config: {
          id: 'groq',
          name: 'Groq',
          defaultModel: 'openai/gpt-oss-120b',
          keys: this.loadKeysFromEnv('GROQ_KEY', 'GROQ_KEYS', 'GROQ_API_KEY'),
          endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        },
        health: this.createInitialHealth('groq', 'Groq', 'openai/gpt-oss-120b'),
        activeKeyIndex: 0,
      },
      openrouter: {
        config: {
          id: 'openrouter',
          name: 'OpenRouter',
          defaultModel: 'meta-llama/llama-3.3-70b-instruct',
          keys: this.loadKeysFromEnv('OPENROUTER_KEY', 'OPENROUTER_KEYS', 'OPENROUTER_API_KEY'),
          endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        },
        health: this.createInitialHealth('openrouter', 'OpenRouter', 'meta-llama/llama-3.3-70b-instruct'),
        activeKeyIndex: 0,
      },
      cerebras: {
        config: {
          id: 'cerebras',
          name: 'Cerebras',
          defaultModel: 'llama-3.3-70b',
          keys: this.loadKeysFromEnv('CEREBRAS_KEY', 'CEREBRAS_KEYS', 'CEREBRAS_API_KEY'),
          endpoint: 'https://api.cerebras.ai/v1/chat/completions',
        },
        health: this.createInitialHealth('cerebras', 'Cerebras', 'llama-3.3-70b'),
        activeKeyIndex: 0,
      },
    };

    // Load persisted settings if any
    const savedMode = store.getSetting('aiRoutingMode');
    if (savedMode) this.routingMode = savedMode;
    const savedManual = store.getSetting('manualProviderId');
    if (savedManual) this.manualProviderId = savedManual;

    this.initKeyStatuses();
  }

  public reloadKeys(): void {
    dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: true });
    dotenv.config({ path: path.resolve(__dirname, '../../../.env'), override: true });
    dotenv.config({ override: true });

    if (this.providers.gemini) {
      this.providers.gemini.config.keys = this.loadKeysFromEnv('GEMINI_KEY', 'GEMINI_KEYS', 'GOOGLE_API_KEY');
    }
    if (this.providers.groq) {
      this.providers.groq.config.keys = this.loadKeysFromEnv('GROQ_KEY', 'GROQ_KEYS', 'GROQ_API_KEY');
    }
    if (this.providers.openrouter) {
      this.providers.openrouter.config.keys = this.loadKeysFromEnv('OPENROUTER_KEY', 'OPENROUTER_KEYS', 'OPENROUTER_API_KEY');
    }
    if (this.providers.cerebras) {
      this.providers.cerebras.config.keys = this.loadKeysFromEnv('CEREBRAS_KEY', 'CEREBRAS_KEYS', 'CEREBRAS_API_KEY');
    }
    this.initKeyStatuses();
  }

  private loadKeysFromEnv(...names: string[]): string[] {
    const keys: string[] = [];
    for (const name of names) {
      const val = process.env[name];
      if (val) {
        val.split(',').forEach((k) => {
          const trimmed = k.trim();
          if (trimmed && !keys.includes(trimmed)) keys.push(trimmed);
        });
      }
      // Check numbered suffixes like GEMINI_KEY_1, GEMINI_KEY_2
      for (let i = 1; i <= 10; i++) {
        const suffixed = process.env[`${name}_${i}`];
        if (suffixed && !keys.includes(suffixed.trim())) {
          keys.push(suffixed.trim());
        }
      }
    }
    return keys;
  }

  private maskKey(key: string): string {
    if (!key || key.length < 8) return '****';
    return `${key.slice(0, 3)}...${key.slice(-4)}`;
  }

  private createInitialHealth(id: AIProviderId, name: string, model: string): AIProviderHealth {
    return {
      id,
      name,
      enabled: true,
      status: 'online',
      averageLatencyMs: 0,
      successRate: 100,
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      tokensConsumed: 0,
      model,
      keys: [],
    };
  }

  private initKeyStatuses() {
    for (const id of Object.keys(this.providers) as AIProviderId[]) {
      const p = this.providers[id];
      p.health.keys = p.config.keys.map((key, i) => ({
        keyId: `${id}-key-${i + 1}`,
        maskedKey: this.maskKey(key),
        status: 'active',
        failureCount: 0,
      }));
      if (p.health.keys.length > 0) {
        p.health.activeKeyMasked = p.health.keys[0].maskedKey;
      }
    }
  }

  public getStatus(): AIGatewayStatus {
    const healthMap: Record<AIProviderId, AIProviderHealth> = {} as any;
    for (const id of Object.keys(this.providers) as AIProviderId[]) {
      healthMap[id] = { ...this.providers[id].health };
    }
    return {
      routingMode: this.routingMode,
      manualProviderId: this.manualProviderId,
      providers: healthMap,
      recentFailovers: this.failoverHistory.slice(-20),
      totalGatewayRequests: this.totalGatewayRequests,
      fallbackCount: this.fallbackCount,
    };
  }

  public setRoutingMode(mode: AIRoutingMode, manualId?: AIProviderId) {
    this.routingMode = mode;
    store.setSetting('aiRoutingMode', mode);
    if (manualId) {
      this.manualProviderId = manualId;
      store.setSetting('manualProviderId', manualId);
    }
  }

  public updateProviderKeys(providerId: AIProviderId, keys: string[]) {
    if (!this.providers[providerId]) return;
    this.providers[providerId].config.keys = keys.filter((k) => k.trim().length > 0);
    this.providers[providerId].activeKeyIndex = 0;
    this.initKeyStatuses();
  }

  public setProviderEnabled(providerId: AIProviderId, enabled: boolean) {
    if (this.providers[providerId]) {
      this.providers[providerId].health.enabled = enabled;
    }
  }

  // Determine provider execution order based on routing mode
  private getOrderedProviders(): AIProviderId[] {
    const allIds: AIProviderId[] = ['gemini', 'groq', 'openrouter', 'cerebras'];
    const activeIds = allIds.filter((id) => this.providers[id].health.enabled);

    switch (this.routingMode) {
      case 'manual':
        return [this.manualProviderId, ...activeIds.filter((id) => id !== this.manualProviderId)];

      case 'round-robin': {
        if (activeIds.length === 0) return allIds;
        this.roundRobinIndex = (this.roundRobinIndex + 1) % activeIds.length;
        const rotated = [
          ...activeIds.slice(this.roundRobinIndex),
          ...activeIds.slice(0, this.roundRobinIndex),
        ];
        return rotated;
      }

      case 'lowest-latency':
        return [...activeIds].sort((a, b) => {
          const latA = this.providers[a].health.averageLatencyMs || 999999;
          const latB = this.providers[b].health.averageLatencyMs || 999999;
          return latA - latB;
        });

      case 'least-recently-used':
        return [...activeIds].sort((a, b) => {
          const timeA = this.providers[a].health.lastSuccessfulRequest
            ? new Date(this.providers[a].health.lastSuccessfulRequest!).getTime()
            : 0;
          const timeB = this.providers[b].health.lastSuccessfulRequest
            ? new Date(this.providers[b].health.lastSuccessfulRequest!).getTime()
            : 0;
          return timeA - timeB;
        });

      case 'cost-aware':
        // Groq / Cerebras have very generous free tier, then Gemini, then OpenRouter
        const costRank: Record<AIProviderId, number> = { groq: 1, cerebras: 2, gemini: 3, openrouter: 4 };
        return [...activeIds].sort((a, b) => costRank[a] - costRank[b]);

      case 'priority':
      default:
        return activeIds;
    }
  }

  // Get active key for a provider with auto-cooldown reset
  private getActiveKeyForProvider(providerId: AIProviderId): { key: string; index: number } | null {
    const p = this.providers[providerId];
    if (!p || p.config.keys.length === 0) return null;

    const now = Date.now();
    // Check if any key can exit cooldown
    p.health.keys.forEach((k) => {
      if (k.cooldownUntil && new Date(k.cooldownUntil).getTime() <= now) {
        k.status = 'active';
        k.cooldownUntil = undefined;
        k.failureCount = 0;
      }
    });

    const activeIndices = p.health.keys
      .map((k, i) => (k.status === 'active' ? i : -1))
      .filter((i) => i >= 0);

    if (activeIndices.length === 0) return null;

    // Use current or next available
    if (activeIndices.includes(p.activeKeyIndex)) {
      return { key: p.config.keys[p.activeKeyIndex], index: p.activeKeyIndex };
    }

    p.activeKeyIndex = activeIndices[0];
    p.health.activeKeyMasked = p.health.keys[p.activeKeyIndex].maskedKey;
    return { key: p.config.keys[p.activeKeyIndex], index: p.activeKeyIndex };
  }

  // Mark key failure and rotate
  private markKeyFailure(providerId: AIProviderId, keyIndex: number, reason: string) {
    const p = this.providers[providerId];
    if (!p) return;
    const keyStatus = p.health.keys[keyIndex];
    if (keyStatus) {
      keyStatus.failureCount += 1;
      keyStatus.status = 'rate-limited';
      // 5-minute cooldown
      keyStatus.cooldownUntil = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    }

    // Advance to next key
    const nextActive = p.health.keys.findIndex((k) => k.status === 'active');
    if (nextActive >= 0) {
      p.activeKeyIndex = nextActive;
      p.health.activeKeyMasked = p.health.keys[nextActive].maskedKey;
    } else {
      p.health.status = 'offline';
    }
  }

  // Record successful request metrics
  private recordSuccess(providerId: AIProviderId, latencyMs: number, tokens = 0) {
    const p = this.providers[providerId];
    if (!p) return;
    p.health.successfulRequests += 1;
    p.health.totalRequests += 1;
    p.health.tokensConsumed += tokens;
    p.health.lastSuccessfulRequest = new Date().toISOString();
    p.health.status = 'online';

    // Update moving average latency
    if (p.health.averageLatencyMs === 0) {
      p.health.averageLatencyMs = latencyMs;
    } else {
      p.health.averageLatencyMs = Math.round(p.health.averageLatencyMs * 0.8 + latencyMs * 0.2);
    }

    p.health.successRate = Math.round(
      (p.health.successfulRequests / p.health.totalRequests) * 100
    );

    store.addAILog({ provider: p.config.name, latencyMs, success: true });
  }

  // Record failed request
  private recordFailure(providerId: AIProviderId, errorMsg: string, latencyMs: number) {
    const p = this.providers[providerId];
    if (!p) return;
    p.health.failedRequests += 1;
    p.health.totalRequests += 1;
    p.health.successRate = Math.round(
      (p.health.successfulRequests / p.health.totalRequests) * 100
    );
    if (p.health.failedRequests > 3) {
      p.health.status = 'degraded';
    }

    store.addAILog({ provider: p.config.name, latencyMs, success: false, error: errorMsg });
  }

  // Dispatch API Call to specific provider
  private async callProvider(
    providerId: AIProviderId,
    apiKey: string,
    prompt: string,
    systemInstruction?: string,
    jsonMode = false,
    options?: {
      maxTokens?: number;
      temperature?: number;
      timeoutMs?: number;
    }
  ): Promise<{ text: string; tokens: number }> {
    const startTime = Date.now();
    const temperature = options?.temperature ?? (jsonMode ? 0.1 : 0.7);
    const maxTokens = options?.maxTokens ?? (jsonMode ? 4096 : 2048);
    const timeoutMs = options?.timeoutMs ?? 60000;

    if (providerId === 'gemini') {
      const p = this.providers.gemini;
      const model = p?.health?.model || p?.config?.defaultModel || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const body: any = {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemInstruction ? `[SYSTEM: ${systemInstruction}]\n\n` : ''}${prompt}` }],
          },
        ],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
          topK: 40,
          topP: 0.95,
        },
      };
      if (jsonMode) {
        body.generationConfig.responseMimeType = 'application/json';
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Gemini HTTP ${res.status}: ${errorText}`);
      }

      const data: any = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!text.trim()) {
        throw new Error('Gemini returned empty text');
      }
      const tokens = data.usageMetadata?.totalTokenCount || 200;
      return { text, tokens };
    }

    // OpenAI-compatible format for Groq, OpenRouter, Cerebras
    const p = this.providers[providerId];
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: 'system', content: systemInstruction });
    }
    messages.push({ role: 'user', content: prompt });

    const payload: any = {
      model: p.health.model || p.config.defaultModel,
      messages,
      temperature,
      max_tokens: maxTokens,
    };
    if (jsonMode && providerId !== 'cerebras') {
      payload.response_format = { type: 'json_object' };
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };
    if (providerId === 'openrouter') {
      headers['HTTP-Referer'] = 'https://folioverse.ai';
      headers['X-Title'] = 'FolioVerse AI';
    }

    const res = await fetch(p.config.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`${p.config.name} HTTP ${res.status}: ${errorText}`);
    }

    const data: any = await res.json();
    const text = data.choices?.[0]?.message?.content || '';
    if (!text.trim()) {
      throw new Error(`${p.config.name} returned empty text`);
    }
    const tokens = data.usage?.total_tokens || 150;
    return { text, tokens };
  }

  // Central execute with multi-key rotation and multi-provider failover
  public async executeAIRequest(
    prompt: string,
    options: AIRequestOptions = {}
  ): Promise<{ text: string; providerUsed: string; isFallback: boolean }> {
    this.totalGatewayRequests += 1;
    
    // Automatically reload keys from environment if currently empty
    const totalKeys = Object.values(this.providers).reduce((sum, p) => sum + p.config.keys.length, 0);
    if (totalKeys === 0) {
      this.reloadKeys();
    }

    const providerOrder = this.getOrderedProviders();
    let lastError: Error | null = null;

    for (let i = 0; i < providerOrder.length; i++) {
      const providerId = providerOrder[i];
      const p = this.providers[providerId];

      // Try keys for this provider
      while (true) {
        const keyInfo = this.getActiveKeyForProvider(providerId);
        if (!keyInfo) break; // No more active keys for this provider, failover to next provider

        const startTime = Date.now();
        try {
          const result = await this.callProvider(
            providerId,
            keyInfo.key,
            prompt,
            options.systemInstruction,
            options.jsonMode,
            {
              maxTokens: options.maxTokens,
              temperature: options.temperature,
              timeoutMs: options.timeoutMs,
            }
          );
          const latency = Date.now() - startTime;
          this.recordSuccess(providerId, latency, result.tokens);
          return {
            text: result.text,
            providerUsed: p.config.name,
            isFallback: false,
          };
        } catch (err: any) {
          const latency = Date.now() - startTime;
          lastError = err;
          const msg = err.message || 'Unknown error';
          console.warn(`[AI Gateway] ${p.config.name} (Key ${keyInfo.index + 1}) failed: ${msg}`);

          this.recordFailure(providerId, msg, latency);
          this.markKeyFailure(providerId, keyInfo.index, msg);

          // Log failover switch
          const nextProviderId = providerOrder[i + 1] || 'Offline Heuristic Engine';
          this.failoverHistory.push({
            timestamp: new Date().toISOString(),
            fromProvider: `${p.config.name} (Key ${keyInfo.index + 1})`,
            toProvider: nextProviderId,
            reason: msg.slice(0, 120),
          });
        }
      }
    }

    // If all providers failed or no keys configured: Graceful Offline Heuristic Fallback!
    this.fallbackCount += 1;
    console.warn('[AI Gateway] All remote AI providers unavailable or unconfigured. Triggering intelligent heuristic fallback.');
    if (options.fallbackGenerator) {
      const fallbackContent = options.fallbackGenerator();
      return {
        text: fallbackContent,
        providerUsed: 'FolioVerse Heuristic Engine (Offline)',
        isFallback: true,
      };
    }

    throw new Error(
      `All AI providers are temporarily unavailable (${lastError?.message || 'No active keys configured'}).`
    );
  }

  // High-level method: generate structured JSON
  public async generateStructuredJSON<T>(
    prompt: string,
    systemInstruction: string,
    fallbackGenerator?: () => T,
    options?: {
      maxTokens?: number;
      temperature?: number;
      timeoutMs?: number;
    }
  ): Promise<{ data: T; providerUsed: string; isFallback: boolean }> {
    const wrappedPrompt = `${prompt}\n\nIMPORTANT: Return ONLY a valid JSON object matching the requested schema. No markdown backticks, no markdown text outside the JSON.`;
    const res = await this.executeAIRequest(wrappedPrompt, {
      systemInstruction,
      jsonMode: true,
      maxTokens: options?.maxTokens ?? 4096,
      temperature: options?.temperature ?? 0.1,
      timeoutMs: options?.timeoutMs ?? 60000,
      fallbackGenerator: fallbackGenerator ? () => JSON.stringify(fallbackGenerator()) : undefined,
    });

    try {
      const parsed: T = extractAndParseJSON<T>(res.text);
      return { data: parsed, providerUsed: res.providerUsed, isFallback: res.isFallback };
    } catch (parseErr) {
      if (fallbackGenerator) {
        console.warn('[AI Gateway] JSON parse error, using fallbackGenerator:', parseErr);
        return {
          data: fallbackGenerator(),
          providerUsed: 'FolioVerse Heuristic Engine (Fallback)',
          isFallback: true,
        };
      }
      throw parseErr;
    }
  }
}

export const aiGateway = new MultiAIGateway();
