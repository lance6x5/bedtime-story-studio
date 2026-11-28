/**
 * Pure helpers for read-aloud: word and sentence offsets for highlighting,
 * voice ordering and speech rates. The browser speechSynthesis calls live in
 * the Reader component.
 */

/** Words with their character offsets: [{ word, start, end }]. */
export function tokenizeWords(text) {
  const out = [];
  const re = /\S+/g;
  let m;
  while ((m = re.exec(String(text ?? '')))) out.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  return out;
}

/** Index of the word containing (or starting after) a character offset; -1 if none. */
export function wordIndexAt(tokens, charIndex) {
  if (!tokens.length || charIndex < 0) return -1;
  for (let i = 0; i < tokens.length; i++) {
    if (charIndex < tokens[i].end) return i;
  }
  return tokens.length - 1;
}

/**
 * Split text into sentences with offsets so long pages are spoken in short
 * utterances (some browsers stop speaking long utterances part-way).
 * @returns {{ text: string, start: number }[]}
 */
export function splitSentences(text) {
  const s = String(text ?? '');
  const out = [];
  const re = /[^.!?…]+(?:[.!?…]+["'”’)]*|$)/g;
  let m;
  while ((m = re.exec(s))) {
    if (!m[0]) {
      re.lastIndex++;
      continue;
    }
    const lead = m[0].match(/^\s*/)[0].length;
    const body = m[0].slice(lead).trimEnd();
    if (body) out.push({ text: body, start: m.index + lead });
  }
  return out;
}

/** Sleepy mode reads more slowly and a little lower. */
export function speechParams(rate, sleepy) {
  const r = Math.min(1.5, Math.max(0.5, Number(rate) || 0.9));
  return sleepy ? { rate: Math.max(0.5, Math.round(r * 0.8 * 100) / 100), pitch: 0.9 } : { rate: r, pitch: 1 };
}

/** English voices first (preferring the page language), then the rest, alphabetically. */
export function sortVoices(voices, lang = 'en') {
  const base = String(lang).slice(0, 2).toLowerCase();
  const score = (v) => (String(v.lang).toLowerCase().startsWith(base) ? 0 : 1);
  return [...voices].sort((a, b) => score(a) - score(b) || String(a.name).localeCompare(String(b.name)));
}

/** Seconds to wait before Sleepy mode turns the page when not reading aloud. */
export function autoTurnSeconds(text, wpm = 90) {
  const words = tokenizeWords(text).length;
  return Math.max(6, Math.round((words / wpm) * 60) + 2);
}
