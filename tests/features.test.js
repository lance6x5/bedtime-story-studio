import { describe, it, expect } from 'vitest';
import { normalizeBookmarks, setBookmark, resumePage, latestInProgress, MAX_BOOKMARKS } from '../src/lib/bookmarks.js';
import { surpriseChoices, describeChoices, normalizeChoices, DEFAULT_CHOICES, HEROES } from '../src/lib/options.js';
import { migrateSettings, DEFAULT_SETTINGS } from '../src/lib/settings.js';
import { moonPhasePath, readingPhase } from '../src/lib/moon.js';
import { SAMPLE_STORIES } from '../src/lib/samples.js';

describe('bookmarks (pick up where you left off)', () => {
  const story = SAMPLE_STORIES[0];
  const total = story.pages.length;

  it('remembers a page in the middle of a story', () => {
    const m = setBookmark({}, story.id, 2, total, 1000);
    expect(m[story.id]).toEqual({ page: 2, total, at: 1000 });
    expect(resumePage(m, story)).toBe(2);
  });

  it('clears the bookmark on the first page and at the end', () => {
    let m = setBookmark({}, story.id, 2, total, 1000);
    expect(setBookmark(m, story.id, 0, total)[story.id]).toBeUndefined();
    m = setBookmark(m, story.id, total, total);
    expect(m[story.id]).toBeUndefined();
    expect(resumePage(m, story)).toBe(0);
  });

  it('drops invalid stored entries and ignores bookmarks past a shorter story', () => {
    const clean = normalizeBookmarks({ a: { page: 'x', total: 5 }, b: { page: 9, total: 5 }, c: { page: 2, total: 5, at: 3 }, '': { page: 1, total: 3 } });
    expect(clean).toEqual({ c: { page: 2, total: 5, at: 3 } });
    expect(normalizeBookmarks(null)).toEqual({});
    expect(normalizeBookmarks([1, 2])).toEqual({});
    expect(resumePage({ [story.id]: { page: total - 1, total: total + 10, at: 1 } }, { ...story, pages: story.pages.slice(0, 2) })).toBe(0);
  });

  it('keeps at most MAX_BOOKMARKS, dropping the oldest', () => {
    let m = {};
    for (let i = 0; i < MAX_BOOKMARKS + 5; i++) m = setBookmark(m, `s${i}`, 1, 4, i);
    expect(Object.keys(m)).toHaveLength(MAX_BOOKMARKS);
    expect(m.s0).toBeUndefined();
    expect(m[`s${MAX_BOOKMARKS + 4}`]).toBeTruthy();
  });

  it('finds the most recently read unfinished story', () => {
    const [a, b] = SAMPLE_STORIES;
    let m = setBookmark({}, a.id, 1, a.pages.length, 10);
    m = setBookmark(m, b.id, 2, b.pages.length, 20);
    expect(latestInProgress(m, SAMPLE_STORIES).story.id).toBe(b.id);
    expect(latestInProgress({}, SAMPLE_STORIES)).toBeNull();
    // A deleted story is skipped.
    expect(latestInProgress(m, [a]).story.id).toBe(a.id);
  });
});

describe('surprise me', () => {
  it('picks valid choices, never the custom hero, and keeps the length', () => {
    for (let i = 0; i < 50; i++) {
      const c = surpriseChoices({ ...DEFAULT_CHOICES, length: 8 });
      expect(normalizeChoices(c)).toEqual(c);
      expect(c.hero).not.toBe('custom');
      expect(c.length).toBe(8);
    }
  });

  it('always changes something, even with fixed dice', () => {
    const fixed = () => 0;
    const start = surpriseChoices(DEFAULT_CHOICES, fixed);
    const again = surpriseChoices(start, fixed);
    expect(again).not.toEqual(start);
  });

  it('replaces a custom hero with a ready-made one', () => {
    const c = surpriseChoices({ ...DEFAULT_CHOICES, hero: 'custom', customHero: 'a sleepy otter' });
    expect(HEROES.map((h) => h.id)).toContain(c.hero);
    expect(c.hero).not.toBe('custom');
  });
});

describe('cover sentence', () => {
  it('describes the chosen story in plain words', () => {
    expect(describeChoices(DEFAULT_CHOICES)).toBe('A cozy story about a brave little bunny in the quiet forest, all about kindness.');
    expect(describeChoices({ ...DEFAULT_CHOICES, hero: 'custom', mood: 'adventurous' }, 'a sleepy otter')).toMatch(/^An adventurous story about a sleepy otter/);
    expect(describeChoices({ ...DEFAULT_CHOICES, hero: 'custom' }, '  ')).toContain('a hero of your own');
  });
});

describe('text size setting', () => {
  it('defaults to 2 and keeps only known sizes', () => {
    expect(DEFAULT_SETTINGS.textSize).toBe(2);
    expect(migrateSettings(null).textSize).toBe(2);
    expect(migrateSettings({ textSize: 4 }).textSize).toBe(4);
    expect(migrateSettings({ textSize: '3' }).textSize).toBe(3);
    expect(migrateSettings({ textSize: 9 }).textSize).toBe(2);
  });

  it('loads settings saved before text size existed', () => {
    const s = migrateSettings({ theme: 'dark', rate: 1.1, sleepy: true });
    expect(s).toMatchObject({ theme: 'dark', rate: 1.1, sleepy: true, textSize: 2 });
  });
});

describe('moon phase progress', () => {
  it('waxes from a thin crescent to a full moon at The End', () => {
    expect(readingPhase(0, 5)).toBeCloseTo(1 / 6);
    expect(readingPhase(5, 5)).toBe(1);
    expect(readingPhase(-3, 5)).toBeGreaterThan(0);
    expect(readingPhase(0, 0)).toBe(1);
  });

  it('draws a closed path for every phase', () => {
    for (const p of [0, 0.1, 0.5, 0.75, 1]) {
      const d = moonPhasePath(p, 10, 12, 12);
      expect(d.startsWith('M')).toBe(true);
      expect(d.trim().endsWith('Z')).toBe(true);
      expect(d).not.toMatch(/NaN/);
    }
  });
});
