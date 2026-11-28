/**
 * Story library records. AI stories are saved in IndexedDB; bundled sample
 * stories ship with the app. Favourites are a list of ids (both kinds).
 */
import { newId } from './id.js';
import { validateStory } from './story.js';
import { normalizeChoices } from './options.js';

/** Make a library record from a validated story. */
export function makeRecord(story, { choices, source = 'ai', now = Date.now() } = {}) {
  return {
    id: newId('s'),
    source,
    createdAt: now,
    choices: normalizeChoices(choices),
    title: story.title,
    pages: story.pages,
    moral: story.moral,
  };
}

/** Validate an imported/stored record; returns a clean record or null. */
export function normalizeRecord(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id) return null;
  const choices = normalizeChoices(raw.choices);
  const v = validateStory(raw, { setting: choices.setting });
  if (!v.ok) return null;
  const createdAt = Number(raw.createdAt);
  return {
    id: raw.id.slice(0, 64),
    source: raw.source === 'sample' ? 'sample' : 'ai',
    createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
    choices,
    ...v.story,
  };
}

/** Newest first. */
export function sortStories(list) {
  return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function toggleFavorite(favorites, id) {
  const set = new Set(favorites);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  return [...set];
}

/** Filter for the library view: 'all' | 'favorites' | 'mine' | 'samples'. */
export function filterStories(list, filter, favorites = []) {
  const fav = new Set(favorites);
  if (filter === 'favorites') return list.filter((s) => fav.has(s.id));
  if (filter === 'mine') return list.filter((s) => s.source !== 'sample');
  if (filter === 'samples') return list.filter((s) => s.source === 'sample');
  return list;
}
