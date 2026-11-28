/**
 * Parsing and validation of the story JSON returned by the AI (and of
 * imported / bundled stories).
 *
 * Expected shape: { title, pages: [{ text, scene: [tags] }], moral }.
 * The parser tolerates code fences and chatter around the JSON; the
 * validator is strict about content and returns a clean, normalised story.
 */
import { normalizeTags } from './scenes.js';
import { normalizeToken } from './name.js';

export const LIMITS = {
  titleMax: 80,
  moralMax: 200,
  pageTextMax: 1200,
  minPages: 2,
  maxPages: 16,
};

/** Pull the first JSON object out of a model reply. Returns the parsed value or throws. */
export function extractJson(text) {
  const s = String(text ?? '').trim();
  if (!s) throw new Error('the reply was empty');
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : s;
  try {
    return JSON.parse(candidate);
  } catch {
    /* fall through: look for the outermost braces */
  }
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('the reply did not contain a JSON object');
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    throw new Error('the reply was not valid JSON');
  }
}

const clean = (v) =>
  typeof v === 'string'
    ? normalizeToken(v.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim())
    : '';

/**
 * Validate and normalise a story object.
 * @param {unknown} raw
 * @param {{ setting?: string, expectedPages?: number }} [opts] setting: added as a scene tag when a page has none
 * @returns {{ ok: true, story: object } | { ok: false, errors: string[] }}
 */
export function validateStory(raw, { setting } = {}) {
  const errors = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, errors: ['the reply was not a JSON object'] };
  const title = clean(raw.title);
  const moral = clean(raw.moral);
  if (!title) errors.push('"title" is missing');
  else if (title.length > LIMITS.titleMax) errors.push(`"title" is longer than ${LIMITS.titleMax} characters`);
  if (!moral) errors.push('"moral" is missing');
  else if (moral.length > LIMITS.moralMax) errors.push(`"moral" is longer than ${LIMITS.moralMax} characters`);

  const pagesIn = Array.isArray(raw.pages) ? raw.pages : null;
  const pages = [];
  if (!pagesIn) errors.push('"pages" must be an array');
  else {
    if (pagesIn.length < LIMITS.minPages) errors.push(`the story needs at least ${LIMITS.minPages} pages`);
    if (pagesIn.length > LIMITS.maxPages) errors.push(`the story has more than ${LIMITS.maxPages} pages`);
    pagesIn.slice(0, LIMITS.maxPages).forEach((p, i) => {
      const obj = typeof p === 'string' ? { text: p } : p && typeof p === 'object' ? p : {};
      const text = clean(obj.text);
      if (!text) errors.push(`page ${i + 1} has no text`);
      else if (text.length > LIMITS.pageTextMax) errors.push(`page ${i + 1} is too long`);
      let scene = normalizeTags(obj.scene ?? obj.scene_tags ?? obj.tags ?? obj.sceneTags);
      if (setting && !scene.some((t) => t === setting)) scene = [setting, ...scene].slice(0, 8);
      pages.push({ text, scene });
    });
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, story: { title, pages, moral } };
}

/** extractJson + validateStory in one step; never throws. */
export function parseStoryReply(text, opts) {
  let raw;
  try {
    raw = extractJson(text);
  } catch (e) {
    return { ok: false, errors: [e.message] };
  }
  return validateStory(raw, opts);
}

/** Total word count of a story (for display and reading-time estimates). */
export function wordCount(story) {
  return (story?.pages || []).reduce((n, p) => n + (String(p.text).match(/\S+/g)?.length || 0), 0);
}

/** Rough read-aloud minutes at a gentle bedtime pace. */
export function readingMinutes(story, wpm = 110) {
  return Math.max(1, Math.round(wordCount(story) / wpm));
}
