/**
 * "Pick up where you left off": the last page read in each story, kept only
 * in this browser (localStorage, see db.js). A finished story drops its
 * bookmark, so "Continue reading" only offers stories still in progress.
 */

export const MAX_BOOKMARKS = 50;

/** Clean a stored value: { [storyId]: { page, total, at } }. Invalid entries are dropped. */
export function normalizeBookmarks(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, b] of Object.entries(raw)) {
    if (!id || typeof id !== 'string' || id.length > 64 || !b || typeof b !== 'object') continue;
    const page = Number(b.page);
    const total = Number(b.total);
    const at = Number(b.at);
    if (!Number.isInteger(page) || !Number.isInteger(total) || page < 1 || total < 2 || page >= total) continue;
    out[id] = { page, total, at: Number.isFinite(at) ? at : 0 };
  }
  return out;
}

/**
 * Record that page `page` (0-based) of a `total`-page story is open.
 * Page 0 and the end page clear the bookmark: there is nothing to resume.
 * Keeps at most MAX_BOOKMARKS, dropping the oldest.
 */
export function setBookmark(map, id, page, total, now = Date.now()) {
  const next = { ...normalizeBookmarks(map) };
  if (!Number.isInteger(page) || page < 1 || page >= total) {
    delete next[id];
    return next;
  }
  next[id] = { page, total, at: now };
  const ids = Object.keys(next);
  if (ids.length > MAX_BOOKMARKS) {
    ids
      .sort((a, b) => next[a].at - next[b].at)
      .slice(0, ids.length - MAX_BOOKMARKS)
      .forEach((x) => delete next[x]);
  }
  return next;
}

/** The page to open a story at: the bookmark if it still fits the story, else 0. */
export function resumePage(map, story) {
  const b = normalizeBookmarks(map)[story?.id];
  const total = story?.pages?.length || 0;
  return b && b.page < total ? b.page : 0;
}

/** The most recently read unfinished story, with its bookmark, or null. */
export function latestInProgress(map, stories) {
  const clean = normalizeBookmarks(map);
  let best = null;
  for (const s of stories) {
    const b = clean[s.id];
    if (!b || b.page >= s.pages.length) continue;
    if (!best || b.at > best.bookmark.at) best = { story: s, bookmark: b };
  }
  return best;
}
