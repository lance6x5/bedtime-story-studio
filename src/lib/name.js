/**
 * The child's first name stays on this device.
 *
 * By default the request to the AI provider contains only the placeholder
 * FRIEND_TOKEN; the story is saved with the placeholder and the real name is
 * swapped in locally whenever the story is shown, read aloud or printed.
 * Only if a grown-up turns on "Send the name to the AI provider" is the real
 * name put into the request.
 */
export const FRIEND_TOKEN = '[FRIEND]';
/** Used when a story has the placeholder but no name is set (any more). */
export const FALLBACK_FRIEND = 'Sunny';

const TOKEN_RE = /\[\s*friend\s*\]/gi;

/** Letters (any script), spaces, hyphens and apostrophes; max 24 characters. */
export function sanitizeChildName(input) {
  return String(input ?? '')
    .replace(/[^\p{L}\s'’-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}

/** The friend name to put in the request: '', the placeholder, or (opt-in) the real name. */
export function friendNameForRequest({ childName = '', sendChildName = false } = {}) {
  const name = sanitizeChildName(childName);
  if (!name) return '';
  return sendChildName ? name : FRIEND_TOKEN;
}

/** Replace the placeholder with the child's name (or a friendly fallback). Local only. */
export function swapInName(text, childName) {
  const name = sanitizeChildName(childName) || FALLBACK_FRIEND;
  return String(text ?? '').replace(TOKEN_RE, name);
}

/** Normalise placeholder variants the model may produce ("[Friend]", "[ FRIEND ]") to FRIEND_TOKEN. */
export function normalizeToken(text) {
  return String(text ?? '').replace(TOKEN_RE, FRIEND_TOKEN);
}

/** Apply swapInName to every text field of a story (for display/print). */
export function personalizeStory(story, childName) {
  if (!story) return story;
  return {
    ...story,
    title: swapInName(story.title, childName),
    moral: swapInName(story.moral, childName),
    pages: story.pages.map((p) => ({ ...p, text: swapInName(p.text, childName) })),
  };
}
