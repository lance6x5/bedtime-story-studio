import { describe, it, expect } from 'vitest';
import { makeMathQuestion, checkMathAnswer, isUnlocked, UNLOCK_MS } from '../src/lib/gate.js';
import { createPinRecord, verifyPin, isValidPin, hashPin } from '../src/lib/pin.js';
import { tokenizeWords, wordIndexAt, splitSentences, speechParams, sortVoices, autoTurnSeconds } from '../src/lib/speech.js';
import { buildBackup, parseBackup, mergeById } from '../src/lib/backup.js';
import { makeRecord, normalizeRecord, toggleFavorite, filterStories, sortStories } from '../src/lib/library.js';
import { migrateSettings, DEFAULT_SETTINGS } from '../src/lib/settings.js';
import { SAMPLE_STORIES } from '../src/lib/samples.js';
import { normalizeChoices } from '../src/lib/options.js';

const seq = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('parent gate: math question', () => {
  it('makes a multiplication question', () => {
    const q = makeMathQuestion(seq(0.1, 0, 0.99));
    expect(q.text).toBe('6 × 12');
    expect(q.answer).toBe(72);
  });
  it('makes an addition question', () => {
    const q = makeMathQuestion(seq(0.9, 0, 0));
    expect(q.text).toBe('23 + 14');
    expect(q.answer).toBe(37);
  });
  it('answers are always at least 36 (not guessable by a toddler)', () => {
    for (let i = 0; i < 200; i++) expect(makeMathQuestion().answer).toBeGreaterThanOrEqual(36);
  });
  it('checks answers strictly', () => {
    const q = { answer: 42 };
    expect(checkMathAnswer(q, ' 42 ')).toBe(true);
    expect(checkMathAnswer(q, '41')).toBe(false);
    expect(checkMathAnswer(q, '42abc')).toBe(false);
    expect(checkMathAnswer(q, '')).toBe(false);
  });
  it('unlock expires', () => {
    expect(isUnlocked(1000 + UNLOCK_MS, 1000)).toBe(true);
    expect(isUnlocked(1000, 1001)).toBe(false);
    expect(isUnlocked(null)).toBe(false);
  });
});

describe('parent gate: PIN (salted SHA-256, never the PIN itself)', () => {
  it('stores only salt + hash and verifies', async () => {
    const rec = await createPinRecord('2468');
    expect(Object.keys(rec).sort()).toEqual(['pinHash', 'pinSalt']);
    expect(rec.pinHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(rec)).not.toContain('2468');
    expect(await verifyPin('2468', rec)).toBe(true);
    expect(await verifyPin('1357', rec)).toBe(false);
  });
  it('uses a random salt', async () => {
    const a = await createPinRecord('1234');
    const b = await createPinRecord('1234');
    expect(a.pinSalt).not.toBe(b.pinSalt);
    expect(a.pinHash).not.toBe(b.pinHash);
    expect(await hashPin('1234', a.pinSalt)).toBe(a.pinHash);
  });
  it('validates PIN format', () => {
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('1234567')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
    expect(isValidPin('123456')).toBe(true);
  });
});

describe('read-aloud helpers', () => {
  it('tokenizes words with offsets and finds the word at a char index', () => {
    const t = tokenizeWords('Hop, hop  hop!');
    expect(t.map((w) => w.word)).toEqual(['Hop,', 'hop', 'hop!']);
    expect(t[1]).toEqual({ word: 'hop', start: 5, end: 8 });
    expect(wordIndexAt(t, 0)).toBe(0);
    expect(wordIndexAt(t, 6)).toBe(1);
    expect(wordIndexAt(t, 8)).toBe(2);
    expect(wordIndexAt(t, 99)).toBe(2);
    expect(wordIndexAt([], 3)).toBe(-1);
  });
  it('splits sentences with offsets', () => {
    const text = 'Pip yawned. "Goodnight!" said Owl. The end';
    const s = splitSentences(text);
    expect(s.map((x) => x.text)).toEqual(['Pip yawned.', '"Goodnight!"', 'said Owl.', 'The end']);
    for (const x of s) expect(text.slice(x.start, x.start + x.text.length)).toBe(x.text);
  });
  it('sleepy mode is slower and lower', () => {
    expect(speechParams(1, false)).toEqual({ rate: 1, pitch: 1 });
    expect(speechParams(1, true)).toEqual({ rate: 0.8, pitch: 0.9 });
    expect(speechParams(0.5, true).rate).toBe(0.5);
    expect(speechParams('junk', false).rate).toBe(0.9);
  });
  it('sorts English voices first', () => {
    const v = sortVoices([{ name: 'Z', lang: 'fr-FR' }, { name: 'B', lang: 'en-GB' }, { name: 'A', lang: 'en-US' }]);
    expect(v.map((x) => x.name)).toEqual(['A', 'B', 'Z']);
  });
  it('auto page-turn waits at least a few seconds', () => {
    expect(autoTurnSeconds('one two')).toBe(6);
    expect(autoTurnSeconds('word '.repeat(90))).toBe(62);
  });
});

describe('library and backups', () => {
  const story = SAMPLE_STORIES[0];
  it('makes and normalises records', () => {
    const rec = makeRecord(story, { choices: story.choices, now: 5 });
    expect(rec.id).toMatch(/^s-/);
    expect(rec.source).toBe('ai');
    expect(normalizeRecord(rec)).toEqual(rec);
    expect(normalizeRecord({ id: 'x', title: 'no pages' })).toBeNull();
    expect(normalizeRecord(null)).toBeNull();
  });
  it('favourites and filters', () => {
    const a = makeRecord(story, { now: 1 });
    const b = makeRecord(story, { now: 2 });
    let fav = toggleFavorite([], a.id);
    expect(fav).toEqual([a.id]);
    const all = [a, b, SAMPLE_STORIES[1]];
    expect(filterStories(all, 'favorites', fav)).toEqual([a]);
    expect(filterStories(all, 'mine')).toHaveLength(2);
    expect(filterStories(all, 'samples')).toHaveLength(1);
    expect(sortStories([a, b])[0]).toBe(b);
    fav = toggleFavorite(fav, a.id);
    expect(fav).toEqual([]);
  });
  it('round-trips a backup without samples, keys or the PIN', () => {
    const rec = makeRecord(story, { choices: story.choices });
    const settings = { ...DEFAULT_SETTINGS, ageRange: '6-8', childName: 'Maya', pinHash: 'ab', pinSalt: 'cd' };
    const b = buildBackup({ stories: [rec, SAMPLE_STORIES[1]], favorites: [rec.id], settings });
    expect(b.stories).toHaveLength(1);
    const text = JSON.stringify(b);
    expect(text).not.toContain('Maya');
    expect(text).not.toContain('pinHash');
    expect(text).not.toContain('provider');
    const p = parseBackup(JSON.parse(text));
    expect(p.ok).toBe(true);
    expect(p.stories).toEqual([rec]);
    expect(p.storySettings).toEqual({ ageRange: '6-8' });
    const withName = buildBackup({ stories: [], favorites: [], settings, includeName: true });
    expect(parseBackup(withName).storySettings.childName).toBe('Maya');
  });
  it('rejects foreign and future backups and skips bad stories', () => {
    expect(parseBackup({ app: 'other', version: 1 }).ok).toBe(false);
    expect(parseBackup({ app: 'moonpage', version: 99 }).ok).toBe(false);
    expect(parseBackup([]).ok).toBe(false);
    const p = parseBackup({ app: 'moonpage', version: 1, stories: [{ id: 'bad' }, makeRecord(story)] });
    expect(p.stories).toHaveLength(1);
    expect(p.skipped).toBe(1);
  });
  it('merges by id', () => {
    expect(mergeById([{ id: 'a', v: 1 }], [{ id: 'a', v: 2 }, { id: 'b' }])).toEqual([{ id: 'a', v: 2 }, { id: 'b' }]);
    expect(mergeById([{ id: 'a' }], [{ id: 'b' }], 'replace')).toEqual([{ id: 'b' }]);
  });
});

describe('settings migration', () => {
  it('defaults safely', () => {
    const s = migrateSettings(null);
    expect(s.ageRange).toBe('3-5');
    expect(s.sendChildName).toBe(false);
    expect(s.gateMode).toBe('math');
  });
  it('cleans bad values', () => {
    const s = migrateSettings({ ageRange: '99', childName: '<Maya>', sendChildName: 'yes', gateMode: 'pin', rate: 9, apiKey: 'nope' });
    expect(s.ageRange).toBe('3-5');
    expect(s.childName).toBe('Maya');
    expect(s.sendChildName).toBe(false);
    expect(s.gateMode).toBe('math'); // no PIN hash stored -> back to math
    expect(s.rate).toBe(1.5);
    expect('apiKey' in s).toBe(false);
  });
  it('normalises builder choices', () => {
    expect(normalizeChoices({ hero: 'unicorn', length: '8' })).toMatchObject({ hero: 'bunny', length: 8 });
  });
});
