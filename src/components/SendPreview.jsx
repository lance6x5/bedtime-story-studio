import { useId, useMemo, useState } from 'react';
import { buildPreview } from '../lib/preview.js';
import { maskKey } from '../lib/keyStore.js';
import { FRIEND_TOKEN } from '../lib/name.js';
import { RETRY_NOTE_EXAMPLE } from '../lib/generate.js';

/**
 * Shows exactly what a story request will send, before it is sent:
 * destination, model, masked key, the locked instructions, the story
 * choices and the raw request body (built by the provider's own request
 * builder, so it is the real request).
 */
export default function SendPreview({ provider, model, maxTokens, apiKey, request, childName }) {
  const uid = useId();
  const [tab, setTab] = useState('readable');
  const { system, prompt, friendName, custom } = request;
  const pv = useMemo(
    () => buildPreview(provider, { key: apiKey, model, maxTokens, system, prompt }),
    [provider, apiKey, model, maxTokens, system, prompt]
  );

  return (
    <div className="send-preview">
      <dl className="pv-facts">
        <div>
          <dt>Sent to</dt>
          <dd>
            <code>{pv.host}</code> ({provider.shortLabel})
          </dd>
        </div>
        <div>
          <dt>Model</dt>
          <dd>
            <code>{model}</code>
          </dd>
        </div>
        <div>
          <dt>Key</dt>
          <dd>{provider.needsKey ? <code>{apiKey ? maskKey(apiKey) : 'not set'}</code> : 'none (local Ollama)'}</dd>
        </div>
        <div>
          <dt>Size</dt>
          <dd>{pv.chars.toLocaleString()} characters</dd>
        </div>
      </dl>
      <ul className="pv-notes small">
        <li>Only what is shown below is sent: no saved stories, no settings, no other keys. Moonpage has no server.</li>
        {friendName === FRIEND_TOKEN && (
          <li>
            Your child's name is <strong>not</strong> sent: the request uses the placeholder <code>{FRIEND_TOKEN}</code>, and
            {childName ? ` “${childName}”` : ' the name'} is put back in on this device.
          </li>
        )}
        {friendName && friendName !== FRIEND_TOKEN && (
          <li className="warning">You chose to send your child's first name (“{friendName}”) to the provider.</li>
        )}
        {custom?.replaced?.length > 0 && (
          <li>
            Trademarked character names in the custom hero ({custom.replaced.join(', ')}) were replaced with an original
            character before sending.
          </li>
        )}
        <li>
          If the reply is not valid story JSON or fails the on-device safety check, Moonpage sends the same request once more with
          a short correction note added at the end of the user message (example below), then stops.
        </li>
      </ul>

      <div className="segmented-btns" role="group" aria-label="Preview format">
        <button type="button" aria-pressed={tab === 'readable'} onClick={() => setTab('readable')}>
          Readable
        </button>
        <button type="button" aria-pressed={tab === 'raw'} onClick={() => setTab('raw')}>
          Raw request
        </button>
      </div>
      {tab === 'readable' ? (
        <div className="pv-readable">
          <h3 id={`${uid}-sys`}>Locked instructions (system message)</h3>
          <pre className="raw pv-box" tabIndex={0} aria-labelledby={`${uid}-sys`}>
            {system}
          </pre>
          <h3 id={`${uid}-usr`}>Story choices (user message)</h3>
          <pre className="raw pv-box" tabIndex={0} aria-labelledby={`${uid}-usr`}>
            {prompt}
          </pre>
          <h3 id={`${uid}-retry`}>Correction note (only added on the single retry)</h3>
          <pre className="raw pv-box" tabIndex={0} aria-labelledby={`${uid}-retry`}>
            {RETRY_NOTE_EXAMPLE.trim()}
          </pre>
        </div>
      ) : (
        <pre className="raw pv-box" tabIndex={0} aria-label="Raw request">
          {`${pv.method} ${pv.url}\n`}
          {Object.entries(pv.headers)
            .map(([k, v]) => `${k}: ${v}`)
            .join('\n')}
          {`\n\n${pv.bodyText}`}
        </pre>
      )}
    </div>
  );
}
