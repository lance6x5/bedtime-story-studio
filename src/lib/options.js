/**
 * Story builder choices: heroes, settings, lessons, moods, lengths and age
 * ranges. Everything here is original (no existing characters).
 */

export const HEROES = [
  { id: 'bunny', label: 'Brave bunny', prompt: 'a brave little bunny' },
  { id: 'robot', label: 'Curious robot', prompt: 'a curious little robot' },
  { id: 'dragon', label: 'Little dragon', prompt: 'a little dragon who is still learning to fly' },
  { id: 'explorer', label: 'Space explorer', prompt: 'a young space explorer' },
  { id: 'custom', label: 'Make your own', prompt: '' },
];

export const SETTINGS = [
  { id: 'forest', label: 'Forest', prompt: 'a quiet forest' },
  { id: 'ocean', label: 'Ocean', prompt: 'a calm seaside and ocean' },
  { id: 'space-station', label: 'Space station', prompt: 'a friendly space station among the stars' },
  { id: 'castle', label: 'Castle', prompt: 'a cosy castle on a hill' },
  { id: 'backyard', label: 'Backyard', prompt: 'a backyard garden at home' },
];

export const LESSONS = [
  { id: 'sharing', label: 'Sharing', prompt: 'sharing' },
  { id: 'brave', label: 'Being brave', prompt: 'being brave' },
  { id: 'kindness', label: 'Kindness', prompt: 'kindness' },
  { id: 'new-things', label: 'Trying new things', prompt: 'trying new things' },
  { id: 'patience', label: 'Patience', prompt: 'patience' },
];

export const MOODS = [
  { id: 'cozy', label: 'Cozy', prompt: 'cozy and soothing' },
  { id: 'funny', label: 'Funny', prompt: 'gently funny and silly' },
  { id: 'adventurous', label: 'Adventurous', prompt: 'a gentle, low-stakes adventure' },
];

/** Minutes of read-aloud time -> number of pages and words before age scaling. */
export const LENGTHS = [
  { id: 3, label: '3 minutes', pages: 5, words: 330 },
  { id: 5, label: '5 minutes', pages: 7, words: 550 },
  { id: 8, label: '8 minutes', pages: 10, words: 880 },
];

export const AGES = [
  {
    id: '3-5',
    label: 'Ages 3–5',
    factor: 0.75,
    style: 'very simple words, short sentences (about 5–8 words), gentle repetition and sound words',
  },
  {
    id: '6-8',
    label: 'Ages 6–8',
    factor: 1,
    style: 'simple, warm vocabulary with a few interesting words, sentences of about 8–12 words',
  },
  {
    id: '9-11',
    label: 'Ages 9–11',
    factor: 1.15,
    style: 'richer vocabulary and descriptive language, varied sentences, still calm and easy to follow',
  },
];

export const DEFAULT_CHOICES = {
  hero: 'bunny',
  customHero: '',
  setting: 'forest',
  lesson: 'kindness',
  mood: 'cozy',
  length: 3,
};

const ids = (list) => list.map((x) => x.id);
const pick = (list, v, fallback) => (ids(list).includes(v) ? v : fallback);

/** Clean up stored or imported builder choices. */
export function normalizeChoices(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  return {
    hero: pick(HEROES, c.hero, DEFAULT_CHOICES.hero),
    customHero: String(c.customHero ?? '').slice(0, 40),
    setting: pick(SETTINGS, c.setting, DEFAULT_CHOICES.setting),
    lesson: pick(LESSONS, c.lesson, DEFAULT_CHOICES.lesson),
    mood: pick(MOODS, c.mood, DEFAULT_CHOICES.mood),
    length: pick(LENGTHS, Number(c.length), DEFAULT_CHOICES.length),
  };
}

export const find = (list, id) => list.find((x) => x.id === id) || list[0];

/**
 * "Surprise me": a random hero (never "make your own"), place, lesson and
 * mood. The length stays as chosen, because that is about bedtime, not
 * taste. The result always differs from the current choices.
 */
export function surpriseChoices(current = DEFAULT_CHOICES, rand = Math.random) {
  const base = normalizeChoices(current);
  const pickOne = (list) => list[Math.min(list.length - 1, Math.floor(rand() * list.length))].id;
  const heroes = HEROES.filter((h) => h.id !== 'custom');
  for (let i = 0; i < 8; i++) {
    const next = { ...base, hero: pickOne(heroes), setting: pickOne(SETTINGS), lesson: pickOne(LESSONS), mood: pickOne(MOODS) };
    if (next.hero !== base.hero || next.setting !== base.setting || next.lesson !== base.lesson || next.mood !== base.mood) return next;
  }
  // Very unlucky dice (or a fixed test random): move to the next place so something changes.
  const at = SETTINGS.findIndex((s) => s.id === base.setting);
  return { ...base, hero: base.hero === 'custom' ? heroes[0].id : base.hero, setting: SETTINGS[(at + 1) % SETTINGS.length].id };
}

const PLACE_PHRASES = {
  forest: 'in the quiet forest',
  ocean: 'by the calm sea',
  'space-station': 'on a friendly space station',
  castle: 'in a cozy castle on a hill',
  backyard: 'in the garden at home',
};

/** One sentence describing the chosen story, for the cover preview. */
export function describeChoices(choices, customHeroText = '') {
  const c = normalizeChoices(choices);
  const hero = c.hero === 'custom' ? customHeroText.trim() || 'a hero of your own' : find(HEROES, c.hero).prompt;
  const mood = { cozy: 'A cozy', funny: 'A funny', adventurous: 'An adventurous' }[c.mood] || 'A';
  const place = PLACE_PHRASES[c.setting] || `in ${find(SETTINGS, c.setting).prompt}`;
  const lesson = find(LESSONS, c.lesson).prompt;
  return `${mood} story about ${hero} ${place}, all about ${lesson}.`;
}

/** Target page count and total words for a length + age range. */
export function storyTargets(length, ageId) {
  const len = find(LENGTHS, Number(length));
  const age = find(AGES, ageId);
  const words = Math.round((len.words * age.factor) / 10) * 10;
  return { pages: len.pages, words, wordsPerPage: Math.round(words / len.pages) };
}
