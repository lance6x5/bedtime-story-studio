/**
 * Parent gate helpers. The default gate is a sum that is easy for a grown-up
 * and hard for a young child (two-digit addition or a times-table question).
 * Optionally a PIN (see pin.js: only a salted SHA-256 hash is stored).
 * Either way this is a light family lock, not real security.
 */

/** Unlocking lasts this long (memory only), so one grown-up check covers a few actions. */
export const UNLOCK_MS = 5 * 60 * 1000;

/**
 * Make a question. `rand` returns a float in [0, 1) (injectable for tests).
 * @returns {{ text: string, spoken: string, answer: number }}
 */
export function makeMathQuestion(rand = Math.random) {
  const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
  if (rand() < 0.5) {
    const a = int(6, 12);
    const b = int(6, 12);
    return { text: `${a} × ${b}`, spoken: `${a} times ${b}`, answer: a * b };
  }
  const a = int(23, 68);
  const b = int(14, 29);
  return { text: `${a} + ${b}`, spoken: `${a} plus ${b}`, answer: a + b };
}

/** True when the typed answer matches (spaces ignored; digits only). */
export function checkMathAnswer(question, input) {
  const s = String(input ?? '').replace(/\s+/g, '');
  if (!/^\d{1,4}$/.test(s)) return false;
  return Number(s) === question.answer;
}

export function isUnlocked(unlockedUntil, now = Date.now()) {
  return typeof unlockedUntil === 'number' && unlockedUntil > now;
}
