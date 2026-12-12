import { DEFAULT_PROVIDER, getProvider, PROVIDER_IDS } from './providers/index.js';
import { AGES } from './options.js';
import { sanitizeChildName } from './name.js';

/** Small settings kept in localStorage (never an API key - see keyStore.js). */
const KEY = 'moonpage.settings';

/** A story JSON of up to ~1,000 words needs room; still clamped by clampMaxTokens. */
export const STORY_MAX_TOKENS = 4096;

export const DEFAULT_SETTINGS = {
  theme: 'system', // 'system' | 'light' | 'dark'
  provider: DEFAULT_PROVIDER,
  models: {}, // providerId -> model id, or 'custom'
  customModels: {}, // providerId -> free-text model id
  fetchedModels: {}, // providerId -> [{ id, label }] from "Refresh models"
  maxTokens: STORY_MAX_TOKENS,
  // Story settings (Grown-ups area). The child's name never leaves this device
  // unless sendChildName is turned on (see name.js).
  ageRange: '3-5',
  childName: '',
  sendChildName: false,
  // Parent gate: 'math' (a sum for grown-ups) or 'pin' (only a salted SHA-256 hash is stored, see pin.js).
  gateMode: 'math',
  pinSalt: '',
  pinHash: '',
  // Read-aloud (not secret, so kept outside the gate).
  voiceURI: '',
  rate: 0.9,
  sleepy: false,
  // Story text size in the reader: 1 (normal) to 4 (largest). Not secret.
  textSize: 2,
};

export const TEXT_SIZES = [1, 2, 3, 4];

/** Normalise stored settings (unknown fields dropped, maps forced to objects). */
export function migrateSettings(raw) {
  const s = { ...DEFAULT_SETTINGS };
  if (raw && typeof raw === 'object') {
    for (const k of Object.keys(DEFAULT_SETTINGS)) if (k in raw) s[k] = raw[k];
  }
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : {});
  s.models = obj(s.models);
  s.customModels = obj(s.customModels);
  s.fetchedModels = obj(s.fetchedModels);
  if (!['system', 'light', 'dark'].includes(s.theme)) s.theme = 'system';
  if (!PROVIDER_IDS.includes(s.provider)) s.provider = DEFAULT_PROVIDER;
  if (!AGES.some((a) => a.id === s.ageRange)) s.ageRange = DEFAULT_SETTINGS.ageRange;
  s.childName = sanitizeChildName(s.childName);
  s.sendChildName = s.sendChildName === true;
  s.pinSalt = typeof s.pinSalt === 'string' ? s.pinSalt : '';
  s.pinHash = typeof s.pinHash === 'string' ? s.pinHash : '';
  s.gateMode = s.gateMode === 'pin' && s.pinHash && s.pinSalt ? 'pin' : 'math';
  s.voiceURI = typeof s.voiceURI === 'string' ? s.voiceURI : '';
  const r = Number(s.rate);
  s.rate = Number.isFinite(r) ? Math.min(1.5, Math.max(0.5, r)) : DEFAULT_SETTINGS.rate;
  s.sleepy = s.sleepy === true;
  s.textSize = TEXT_SIZES.includes(Number(s.textSize)) ? Number(s.textSize) : DEFAULT_SETTINGS.textSize;
  return s;
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    return migrateSettings(raw ? JSON.parse(raw) : null);
  } catch {
    return migrateSettings(null);
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or unavailable - settings just won't persist */
  }
}

export function clearSettings() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** The model selection for a provider: a model id or 'custom'. */
export function selectedModel(s, providerId = s.provider) {
  return s.models?.[providerId] || getProvider(providerId).defaultModel;
}

/** Resolve the effective model id for a provider (default: the active one). */
export function effectiveModel(s, providerId = s.provider) {
  const provider = getProvider(providerId);
  const sel = selectedModel(s, providerId);
  if (sel === 'custom') return String(s.customModels?.[providerId] || '').trim() || provider.defaultModel;
  return sel;
}

/** Patch helper: set one provider's entry in a per-provider map. */
export function withProviderValue(s, field, providerId, value) {
  return { [field]: { ...(s[field] || {}), [providerId]: value } };
}
