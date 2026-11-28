/**
 * Scene tag vocabulary shared by the AI prompt, the story validator and the
 * SVG illustration composer. The model may only use these tags; anything
 * else is dropped during validation.
 */

export const BACKGROUND_TAGS = ['forest', 'ocean', 'space-station', 'castle', 'backyard'];
export const TIME_TAGS = ['day', 'sunset', 'night'];
export const WEATHER_TAGS = ['clear', 'clouds', 'rain', 'snow', 'rainbow', 'stars', 'fireflies'];
export const CHARACTER_TAGS = ['bunny', 'robot', 'dragon', 'explorer', 'friend', 'owl', 'cat', 'fish', 'bird', 'butterfly', 'snail', 'frog'];
export const PROP_TAGS = [
  'tree', 'flower', 'mushroom', 'moon', 'star', 'book', 'lantern', 'boat', 'shell', 'rocket', 'planet',
  'crown', 'kite', 'ball', 'teddy', 'blanket', 'cake', 'gift', 'tent', 'map', 'cocoa', 'bed', 'swing', 'bridge',
];

export const ALL_TAGS = [...BACKGROUND_TAGS, ...TIME_TAGS, ...WEATHER_TAGS, ...CHARACTER_TAGS, ...PROP_TAGS];
const TAG_SET = new Set(ALL_TAGS);

/** Common variations the model might write, mapped to our tags. */
const ALIASES = {
  woods: 'forest', woodland: 'forest', trees: 'tree', sea: 'ocean', beach: 'ocean', seaside: 'ocean',
  space: 'space-station', 'space station': 'space-station', spaceship: 'space-station', station: 'space-station',
  garden: 'backyard', yard: 'backyard', home: 'backyard', palace: 'castle',
  morning: 'day', daytime: 'day', sunny: 'day', evening: 'sunset', dusk: 'sunset', bedtime: 'night', nighttime: 'night',
  cloudy: 'clouds', cloud: 'clouds', rainy: 'rain', snowy: 'snow', starry: 'stars', firefly: 'fireflies',
  rabbit: 'bunny', astronaut: 'explorer', kitten: 'cat', kitty: 'cat', flowers: 'flower', mushrooms: 'mushroom',
  books: 'book', lamp: 'lantern', ship: 'boat', shells: 'shell', 'teddy bear': 'teddy', presents: 'gift', present: 'gift',
  'hot cocoa': 'cocoa', 'hot chocolate': 'cocoa', butterflies: 'butterfly', birds: 'bird', fishes: 'fish',
};

/** Normalise one tag: lower-case, trimmed, alias-mapped; null if unknown. */
export function normalizeTag(tag) {
  const t = String(tag ?? '').toLowerCase().trim().replace(/[_]+/g, '-').replace(/\s+/g, ' ');
  if (TAG_SET.has(t)) return t;
  if (ALIASES[t]) return ALIASES[t];
  const dashed = t.replace(/ /g, '-');
  if (TAG_SET.has(dashed)) return dashed;
  return null;
}

/** Accept an array or a comma/space separated string; keep known tags, no duplicates. */
export function normalizeTags(input) {
  let list = [];
  if (Array.isArray(input)) list = input;
  else if (typeof input === 'string') list = input.split(/[,;|]/);
  const out = [];
  for (const raw of list) {
    const t = normalizeTag(raw);
    if (t && !out.includes(t)) out.push(t);
  }
  return out.slice(0, 8);
}

/**
 * Turn a page's scene tags into a concrete illustration plan.
 * @param {string[]} tags
 * @param {{ setting?: string, hero?: string, showFriend?: boolean }} ctx story-level defaults
 */
export function composeScene(tags = [], ctx = {}) {
  const has = (list) => tags.find((t) => list.includes(t));
  const background = has(BACKGROUND_TAGS) || (BACKGROUND_TAGS.includes(ctx.setting) ? ctx.setting : 'forest');
  let time = has(TIME_TAGS) || 'day';
  if (background === 'space-station') time = 'night';
  let weather = tags.filter((t) => WEATHER_TAGS.includes(t) && t !== 'clear');
  if (background === 'space-station') weather = weather.filter((w) => w === 'stars');
  if (time === 'night' && !weather.includes('stars') && !weather.includes('rain') && !weather.includes('snow')) weather.push('stars');
  const heroTag = ['bunny', 'robot', 'dragon', 'explorer'];
  const hero = heroTag.includes(ctx.hero) ? ctx.hero : has(heroTag) || 'sprite';
  const companions = tags.filter((t) => CHARACTER_TAGS.includes(t) && !heroTag.includes(t) && t !== 'friend').slice(0, 2);
  const friend = Boolean(ctx.showFriend) || tags.includes('friend');
  // The moon and stars props are drawn by the sky, so they are not repeated as props.
  const props = tags.filter((t) => PROP_TAGS.includes(t) && !(t === 'moon' && time === 'night')).slice(0, 3);
  const moon = time === 'night' || tags.includes('moon');
  return { background, time, weather: weather.slice(0, 2), hero, companions, friend, props, moon };
}
