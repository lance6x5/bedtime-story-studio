/**
 * JSON export / import of the family's data: saved AI stories, favourites
 * and story settings (age range; the child's name only if the grown-up ticks
 * "include the name"). API keys, the parent PIN hash and AI settings are
 * never included.
 */
import { normalizeRecord } from './library.js';
import { AGES } from './options.js';
import { sanitizeChildName } from './name.js';

export const BACKUP_APP = 'moonpage';
export const BACKUP_VERSION = 1;
export const MAX_STORIES = 1000;

export function buildBackup({ stories, favorites, settings, includeName = false }, now = new Date()) {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    stories: stories.filter((s) => s.source !== 'sample'),
    favorites: [...favorites],
    storySettings: {
      ageRange: settings.ageRange,
      ...(includeName && settings.childName ? { childName: settings.childName } : {}),
    },
  };
}

/**
 * Validate a parsed backup file.
 * @returns {{ ok: true, stories, favorites, storySettings, skipped } | { ok: false, error }}
 */
export function parseBackup(json) {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return { ok: false, error: 'This is not a Moonpage backup file.' };
  if (json.app !== BACKUP_APP) return { ok: false, error: 'This file was not exported from Moonpage.' };
  if (typeof json.version !== 'number' || json.version > BACKUP_VERSION) {
    return { ok: false, error: 'This backup was made by a newer version of Moonpage. Update the app and try again.' };
  }
  let skipped = 0;
  const stories = [];
  for (const r of (Array.isArray(json.stories) ? json.stories : []).slice(0, MAX_STORIES)) {
    const n = normalizeRecord(r);
    if (n && n.source !== 'sample') stories.push(n);
    else skipped++;
  }
  const favorites = (Array.isArray(json.favorites) ? json.favorites : []).filter((x) => typeof x === 'string').slice(0, 2000);
  const ss = json.storySettings && typeof json.storySettings === 'object' ? json.storySettings : {};
  const storySettings = {};
  if (AGES.some((a) => a.id === ss.ageRange)) storySettings.ageRange = ss.ageRange;
  if (typeof ss.childName === 'string' && sanitizeChildName(ss.childName)) storySettings.childName = sanitizeChildName(ss.childName);
  return { ok: true, stories, favorites, storySettings, skipped };
}

/** "merge" keeps existing items and adds/overwrites by id; "replace" uses only the imported items. */
export function mergeById(existing, incoming, mode = 'merge') {
  if (mode === 'replace') return [...incoming];
  const map = new Map(existing.map((x) => [x.id, x]));
  for (const x of incoming) map.set(x.id, x);
  return [...map.values()];
}
