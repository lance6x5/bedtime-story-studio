import { describe, it, expect } from 'vitest';
import { extractJson, validateStory, parseStoryReply, wordCount, LIMITS } from '../src/lib/story.js';
import { normalizeTag, normalizeTags, composeScene } from '../src/lib/scenes.js';
import { SAMPLE_STORIES } from '../src/lib/samples.js';
import { checkStory } from '../src/lib/safety.js';
import { normalizeRecord } from '../src/lib/library.js';

const good = {
  title: 'Moss and the Moon',
  pages: [
    { text: 'Moss the bunny looked up at the moon.', scene: ['forest', 'night', 'bunny'] },
    { text: 'The moon smiled back, and Moss fell asleep.', scene: ['forest', 'stars'] },
  ],
  moral: 'The moon watches over us all.',
};

describe('extractJson', () => {
  it('parses plain JSON', () => {
    expect(extractJson(JSON.stringify(good)).title).toBe('Moss and the Moon');
  });
  it('parses JSON inside a code fence', () => {
    expect(extractJson('```json\n' + JSON.stringify(good) + '\n```').pages).toHaveLength(2);
  });
  it('parses JSON surrounded by chatter', () => {
    expect(extractJson('Here is your story:\n' + JSON.stringify(good) + '\nSweet dreams!').moral).toBe(good.moral);
  });
  it('throws on empty, missing or broken JSON', () => {
    expect(() => extractJson('')).toThrow('empty');
    expect(() => extractJson('Once upon a time')).toThrow('did not contain');
    expect(() => extractJson('{"title": "x", "pages": [}')).toThrow('not valid JSON');
  });
});

describe('validateStory', () => {
  it('accepts a good story and normalises it', () => {
    const r = validateStory({ ...good, title: '  Moss   and the Moon ' });
    expect(r.ok).toBe(true);
    expect(r.story.title).toBe('Moss and the Moon');
    expect(r.story.pages[0].scene).toEqual(['forest', 'night', 'bunny']);
  });
  it('rejects non-objects and arrays', () => {
    expect(validateStory(null).ok).toBe(false);
    expect(validateStory([good]).ok).toBe(false);
    expect(validateStory('story').ok).toBe(false);
  });
  it('reports missing title, moral and pages', () => {
    const r = validateStory({ pages: 'nope' });
    expect(r.ok).toBe(false);
    expect(r.errors.join(' ')).toContain('"title" is missing');
    expect(r.errors.join(' ')).toContain('"moral" is missing');
    expect(r.errors.join(' ')).toContain('"pages" must be an array');
  });
  it('rejects too few / too many pages and empty pages', () => {
    expect(validateStory({ ...good, pages: [good.pages[0]] }).ok).toBe(false);
    const many = Array.from({ length: LIMITS.maxPages + 1 }, () => good.pages[0]);
    expect(validateStory({ ...good, pages: many }).ok).toBe(false);
    const r = validateStory({ ...good, pages: [good.pages[0], { text: '   ', scene: [] }] });
    expect(r.errors).toContain('page 2 has no text');
  });
  it('rejects over-long fields', () => {
    expect(validateStory({ ...good, title: 'x'.repeat(LIMITS.titleMax + 1) }).ok).toBe(false);
    expect(validateStory({ ...good, moral: 'x'.repeat(LIMITS.moralMax + 1) }).ok).toBe(false);
    const long = { text: 'word '.repeat(400), scene: [] };
    expect(validateStory({ ...good, pages: [good.pages[0], long] }).ok).toBe(false);
  });
  it('drops unknown scene tags, maps aliases, accepts string tags and adds the setting', () => {
    const r = validateStory(
      {
        ...good,
        pages: [
          { text: 'One.', scene: ['Woods', 'NIGHT', 'laser beam', 'teddy bear'] },
          { text: 'Two.', tags: 'sea, sunny, boat' },
        ],
      },
      { setting: 'forest' }
    );
    expect(r.ok).toBe(true);
    expect(r.story.pages[0].scene).toEqual(['forest', 'night', 'teddy']);
    expect(r.story.pages[1].scene).toEqual(['forest', 'ocean', 'day', 'boat']);
  });
  it('accepts plain string pages and normalises the friend placeholder', () => {
    const r = validateStory({ ...good, pages: ['Hello [ Friend ].', 'Goodnight [friend].'] });
    expect(r.ok).toBe(true);
    expect(r.story.pages[0].text).toBe('Hello [FRIEND].');
    expect(r.story.pages[1].text).toBe('Goodnight [FRIEND].');
  });
});

describe('parseStoryReply', () => {
  it('never throws and returns errors for junk', () => {
    const r = parseStoryReply('Sorry, I cannot help with that.');
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toContain('JSON');
  });
  it('counts words', () => {
    expect(wordCount(validateStory(good).story)).toBe(16);
  });
});

describe('scene tags', () => {
  it('normalises tags and aliases', () => {
    expect(normalizeTag(' Space Station ')).toBe('space-station');
    expect(normalizeTag('rabbit')).toBe('bunny');
    expect(normalizeTag('dragonfire')).toBeNull();
    expect(normalizeTags(['moon', 'Moon', 'x'])).toEqual(['moon']);
  });
  it('composes a scene with sensible defaults', () => {
    const s = composeScene(['night', 'owl', 'lantern'], { setting: 'forest', hero: 'bunny' });
    expect(s.background).toBe('forest');
    expect(s.time).toBe('night');
    expect(s.weather).toContain('stars');
    expect(s.hero).toBe('bunny');
    expect(s.companions).toEqual(['owl']);
    expect(s.props).toEqual(['lantern']);
    expect(s.moon).toBe(true);
  });
  it('space is always night and the custom hero becomes a sprite', () => {
    const s = composeScene(['space-station', 'day', 'rain'], { hero: 'custom' });
    expect(s.time).toBe('night');
    expect(s.weather).toEqual(['stars']);
    expect(s.hero).toBe('sprite');
  });
  it('shows the friend when tagged', () => {
    expect(composeScene(['friend']).friend).toBe(true);
    expect(composeScene([]).friend).toBe(false);
  });
});

describe('bundled sample stories', () => {
  it('has several samples', () => {
    expect(SAMPLE_STORIES.length).toBeGreaterThanOrEqual(4);
  });
  for (const s of SAMPLE_STORIES) {
    it(`"${s.title}" passes the validator and the safety filter`, () => {
      const v = validateStory(s, { setting: s.choices.setting });
      expect(v.ok).toBe(true);
      expect(v.story.pages.every((p) => p.scene.length >= 2)).toBe(true);
      const safety = checkStory(v.story);
      expect(safety.issues).toEqual([]);
      expect(normalizeRecord(s)?.source).toBe('sample');
    });
  }
});
