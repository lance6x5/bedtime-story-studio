/**
 * AI story generation: build the request, stream the reply, validate the
 * JSON, run the on-device safety check, and retry ONCE (with a short
 * correction note) if the reply is invalid or fails the check.
 *
 * buildStoryRequest() is also used by the "what will be sent" preview, so
 * the preview always matches the real request.
 */
import { SYSTEM_PROMPT, buildUserPrompt, retryNote } from './prompt.js';
import { parseStoryReply } from './story.js';
import { checkStory, describeIssues, sanitizeCustomHero } from './safety.js';
import { FRIEND_TOKEN, friendNameForRequest } from './name.js';
import { normalizeChoices } from './options.js';

export const MAX_ATTEMPTS = 2; // the first try + one retry

/**
 * @param {object} choices builder choices
 * @param {{ ageRange: string, childName?: string, sendChildName?: boolean }} settings
 */
export function buildStoryRequest(choices, settings = {}) {
  const c = normalizeChoices(choices);
  const custom = c.hero === 'custom' ? sanitizeCustomHero(c.customHero) : { text: '', replaced: [], blocked: [] };
  const friendName = friendNameForRequest(settings);
  const prompt = buildUserPrompt(c, { ageRange: settings.ageRange, customHeroText: custom.text, friendName });
  return {
    choices: c,
    system: SYSTEM_PROMPT,
    prompt,
    friendName,
    custom,
    // The child's real name is allowed through the safety check only when it was actually sent.
    allow: friendName && friendName !== FRIEND_TOKEN ? [friendName] : [],
    blocked: custom.blocked.length > 0,
  };
}

/**
 * Generate a story. Never throws for invalid/unsafe replies; provider errors
 * (invalid key, network, Stop) are re-thrown as the provider's ApiError.
 *
 * @param {{ provider, apiKey, model, maxTokens, request, signal?, onText?, onAttempt? }} args
 * @returns {Promise<{ ok: true, story, attempts } | { ok: false, reason, attempts, errors }>}
 */
export async function generateStory({ provider, apiKey, model, maxTokens, request, signal, onText, onAttempt }) {
  if (request.blocked) return { ok: false, reason: 'unsafe-input', attempts: 0, errors: request.custom.blocked };
  let note = '';
  let last = { reason: 'invalid', errors: [] };
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    onAttempt?.(attempt);
    const res = await provider.stream({
      key: apiKey,
      model,
      maxTokens,
      system: request.system,
      prompt: request.prompt + note,
      signal,
      onText,
    });
    const parsed = parseStoryReply(res?.text, { setting: request.choices.setting });
    if (!parsed.ok) {
      last = { reason: 'invalid', errors: parsed.errors };
      note = retryNote(`its JSON was not usable (${parsed.errors.slice(0, 3).join('; ')})`);
      continue;
    }
    const safety = checkStory(parsed.story, { allow: request.allow });
    if (!safety.ok) {
      last = { reason: 'unsafe', errors: safety.issues.map((i) => `${i.term} (${i.where})`) };
      note = retryNote(describeIssues(safety.issues));
      continue;
    }
    return { ok: true, story: parsed.story, attempts: attempt };
  }
  return { ok: false, ...last, attempts: MAX_ATTEMPTS };
}

/** Example of the retry note, shown in the preview so grown-ups see every possible request. */
export const RETRY_NOTE_EXAMPLE = retryNote('<the reason, e.g. its JSON was not usable>');
