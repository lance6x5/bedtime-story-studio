import { describe, it, expect } from 'vitest';
import {
  checkText,
  checkStory,
  substituteTrademarks,
  sanitizeCustomHero,
  describeIssues,
  foldText,
  TRADEMARKS,
  BLOCKED_TERMS,
} from '../src/lib/safety.js';

const story = (text, extra = {}) => ({
  title: 'A Quiet Night',
  pages: [{ text: 'The bunny yawned.', scene: [] }, { text, scene: [] }],
  moral: 'Rest is good.',
  ...extra,
});

describe('safety filter: blocked words', () => {
  it('passes a gentle story', () => {
    expect(checkStory(story('The stars twinkled and everyone drifted off to sleep.')).ok).toBe(true);
  });
  it('rejects scary, violent, romantic, grown-up and unkind words', () => {
    const cases = {
      scary: 'A ghost floated by the window.',
      violent: 'The knight drew his sword.',
      romantic: 'The prince gave her a kiss.',
      grownUp: 'Father poured a glass of wine.',
      unkind: 'You are so stupid, said the fox.',
    };
    for (const [category, text] of Object.entries(cases)) {
      const r = checkStory(story(text));
      expect(r.ok).toBe(false);
      expect(r.issues[0].category).toBe(category);
      expect(r.issues[0].where).toBe('page 2');
    }
  });
  it('matches whole words only, ignoring case', () => {
    expect(checkText('A warm, cosy war-free scarf').some((i) => i.term === 'war')).toBe(true); // "war" is a whole word here
    expect(checkText('The warm sun and a wardrobe of hats.')).toEqual([]);
    expect(checkText('Ice cream for everyone!')).toEqual([]);
    expect(checkText('Studio lights and a diet of dreams.')).toEqual([]);
    expect(checkText('A MONSTER appeared.')[0].term).toBe('monster');
  });
  it('matches multi-word terms across spaces and hyphens', () => {
    expect(checkText('They fell in love at once.').some((i) => i.term === 'fell in love')).toBe(true);
    expect(checkText('Shut-up, said the crow.').some((i) => i.term === 'shut up')).toBe(true);
  });
  it('checks the title and moral too', () => {
    const r = checkStory(story('Fine.', { title: 'The Haunted Hill', moral: 'Never fight.' }));
    expect(r.issues.map((i) => i.where)).toEqual(['title', 'moral']);
  });
  it('keeps every blocked list non-empty and lower-case', () => {
    for (const terms of Object.values(BLOCKED_TERMS)) {
      expect(terms.length).toBeGreaterThan(0);
      expect(terms.every((t) => t === t.toLowerCase())).toBe(true);
    }
  });
});

describe('safety filter: trademarked characters', () => {
  it('rejects stories that name trademarked characters', () => {
    const r = checkStory(story('Then Pikachu and Elsa came to play.'));
    expect(r.ok).toBe(false);
    expect(r.issues.map((i) => i.term).sort()).toEqual(['Elsa', 'Pikachu']);
    expect(r.issues.every((i) => i.type === 'trademark')).toBe(true);
  });
  it('ignores accents and spacing variants', () => {
    expect(checkText('A Pokémon ran by.').some((i) => i.term === 'Pokemon')).toBe(true);
    expect(checkText('spider man waved').some((i) => i.type === 'trademark')).toBe(true);
  });
  it("allows the child's real first name when it was sent on purpose", () => {
    expect(checkStory(story('Elsa hugged the bunny goodnight.')).ok).toBe(false);
    expect(checkStory(story('Elsa hugged the bunny goodnight.'), { allow: ['Elsa'] }).ok).toBe(true);
  });
  it('describes issues for the retry note without echoing the whole story', () => {
    const r = checkStory(story('Batman met a ghost.'));
    const d = describeIssues(r.issues);
    expect(d).toContain('ghost');
    expect(d).toContain('Batman');
    expect(d).toContain('original characters');
  });
});

describe('trademark substitution rule', () => {
  it('replaces trademarked names with original characters', () => {
    const r = substituteTrademarks('Peppa Pig and Pikachu');
    expect(r.text).toBe('a playful piglet and a sparkly yellow critter');
    expect(r.replaced.sort()).toEqual(['Peppa Pig', 'Pikachu']);
  });
  it('prefers the longest match ("Mickey Mouse" over shorter names)', () => {
    expect(substituteTrademarks('Mickey Mouse').text).toBe('a cheerful mouse');
    expect(substituteTrademarks('Sonic the Hedgehog').text).toBe('a speedy hedgehog');
  });
  it('is case- and accent-insensitive and keeps surrounding text', () => {
    const r = substituteTrademarks('my friend ELSA from the snow');
    expect(r.text).toBe('my friend a snow princess from the snow');
    expect(substituteTrademarks('a Pokémon pal').text).toBe('a a pocket-sized creature pal');
  });
  it('leaves original heroes alone', () => {
    const r = substituteTrademarks('a purple cat who loves soup');
    expect(r.text).toBe('a purple cat who loves soup');
    expect(r.replaced).toEqual([]);
  });
  it('every replacement is itself free of trademarks and blocked words', () => {
    for (const t of TRADEMARKS) expect(checkText(t.replacement)).toEqual([]);
  });
});

describe('custom hero sanitising', () => {
  it('substitutes, trims and limits length', () => {
    const r = sanitizeCustomHero('  Spider-Man <script>  ');
    expect(r.text).toBe('a kind caped helper script');
    expect(r.replaced).toEqual(['Spider-Man']);
    expect(sanitizeCustomHero('x'.repeat(80)).text.length).toBeLessThanOrEqual(40);
  });
  it('flags unsafe words', () => {
    expect(sanitizeCustomHero('a zombie unicorn').blocked).toEqual(['zombie']);
    expect(sanitizeCustomHero('a sleepy otter').blocked).toEqual([]);
  });
  it('folds text', () => {
    expect(foldText('Café’s')).toBe("cafe's");
  });
});
