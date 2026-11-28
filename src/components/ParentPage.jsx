import { useId, useRef, useState } from 'react';
import ParentGate from './ParentGate.jsx';
import AiSettings from './AiSettings.jsx';
import SendPreview from './SendPreview.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Icon from './Icon.jsx';
import { AGES } from '../lib/options.js';
import { FRIEND_TOKEN, sanitizeChildName } from '../lib/name.js';
import { buildStoryRequest } from '../lib/generate.js';
import { getProvider } from '../lib/providers/index.js';
import { effectiveModel } from '../lib/settings.js';
import { createPinRecord, isValidPin } from '../lib/pin.js';
import { buildBackup, parseBackup, mergeById } from '../lib/backup.js';
import { downloadJson, readFileText } from '../lib/browser.js';
import { APP_VERSION } from '../lib/feedback.js';
import { BLOCKED_TERMS, TRADEMARKS } from '../lib/safety.js';

const SECTIONS = [
  ['story', 'Story settings'],
  ['ai', 'AI and keys'],
  ['preview', 'What will be sent'],
  ['safety', 'Safety'],
  ['lock', 'Parent lock'],
  ['data', 'Your data'],
  ['more', 'More apps'],
];

function StorySettings({ settings, onChange }) {
  const uid = useId();
  const [name, setName] = useState(settings.childName);
  return (
    <>
      <fieldset className="field">
        <legend>Age range (adjusts vocabulary and length)</legend>
        <div className="radio-row">
          {AGES.map((a) => (
            <label key={a.id} className="radio">
              <input type="radio" name={`${uid}-age`} checked={settings.ageRange === a.id} onChange={() => onChange({ ageRange: a.id })} /> {a.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor={`${uid}-name`}>Child's first name (optional, becomes the hero's friend)</label>
        <input
          id={`${uid}-name`}
          value={name}
          maxLength={24}
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            const clean = sanitizeChildName(name);
            setName(clean);
            onChange({ childName: clean });
          }}
        />
        <p className="small muted">Stored only in this browser. Leave empty for stories without a friend.</p>
      </div>
      <div className="field checkbox-field">
        <label>
          <input type="checkbox" checked={settings.sendChildName} onChange={(e) => onChange({ sendChildName: e.target.checked })} /> Send the
          name to the AI provider
        </label>
        <p className="small muted">
          Off (recommended): the request contains only the placeholder <code>{FRIEND_TOKEN}</code>. Moonpage saves stories with
          the placeholder and swaps your child's name back in on this device when the story is shown, read aloud or printed. On:
          the real first name is included in the request so the AI can use it naturally.
        </p>
      </div>
      <div className="field">
        <label htmlFor={`${uid}-theme`}>Theme</label>
        <select id={`${uid}-theme`} value={settings.theme} onChange={(e) => onChange({ theme: e.target.value })}>
          <option value="system">Match system</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
    </>
  );
}

function LockSettings({ settings, onChange, notify }) {
  const uid = useId();
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState('');
  const hasPin = settings.gateMode === 'pin' && settings.pinHash;
  const digits = (set) => (e) => {
    set(e.target.value.replace(/\D/g, ''));
    setError('');
  };
  const save = async (e) => {
    e.preventDefault();
    if (!isValidPin(pin)) return setError('PIN must be 4 to 6 digits.');
    if (pin !== pin2) return setError('The two PINs do not match.');
    const rec = await createPinRecord(pin);
    onChange({ ...rec, gateMode: 'pin' });
    setPin('');
    setPin2('');
    notify('Parent PIN saved');
    return undefined;
  };
  return (
    <>
      <p>
        Current lock: <strong>{hasPin ? 'parent PIN' : 'a grown-up maths question'}</strong>. The lock protects this area and is
        asked before every new AI story. Once passed it stays open for 5 minutes (or until you press Lock).
      </p>
      <form className="grid-2" onSubmit={save}>
        <div className="field">
          <label htmlFor={`${uid}-p1`}>{hasPin ? 'New PIN' : 'Set a PIN instead (4 to 6 digits)'}</label>
          <input id={`${uid}-p1`} type="password" inputMode="numeric" autoComplete="new-password" maxLength={6} value={pin} onChange={digits(setPin)} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-p2`}>Confirm PIN</label>
          <input id={`${uid}-p2`} type="password" inputMode="numeric" autoComplete="new-password" maxLength={6} value={pin2} onChange={digits(setPin2)} />
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions start">
          <button type="submit" className="btn primary" disabled={!pin}>
            {hasPin ? 'Change PIN' : 'Use this PIN'}
          </button>
          {hasPin && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                onChange({ gateMode: 'math', pinHash: '', pinSalt: '' });
                notify('PIN removed; the maths question is back');
              }}
            >
              Remove PIN (use maths question)
            </button>
          )}
        </div>
      </form>
      <p className="small muted">
        Only a salted SHA-256 hash of the PIN is stored in this browser, never the PIN itself. This is a light family lock, not
        real security.
      </p>
    </>
  );
}

function DataSection({ stories, favorites, settings, onImport, onReset, notify }) {
  const uid = useId();
  const fileRef = useRef(null);
  const [includeName, setIncludeName] = useState(false);
  const [pending, setPending] = useState(null);
  const [mode, setMode] = useState('merge');
  const [msg, setMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const mine = stories.filter((s) => s.source !== 'sample');

  const pick = async (file) => {
    if (!file) return;
    setMsg('');
    try {
      const parsed = parseBackup(JSON.parse(await readFileText(file)));
      if (!parsed.ok) setMsg(parsed.error);
      else setPending(parsed);
    } catch {
      setMsg('That file is not valid JSON.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <>
      <p className="muted">
        Everything stays in this browser: {mine.length} saved AI {mine.length === 1 ? 'story' : 'stories'}, favourites and
        settings. Back up as a JSON file so nothing is trapped in one browser. Backups never contain API keys, AI settings or
        the PIN.
      </p>
      <div className="field checkbox-field">
        <label>
          <input type="checkbox" checked={includeName} onChange={(e) => setIncludeName(e.target.checked)} /> Include the child's
          first name in the backup
        </label>
      </div>
      <div className="actions start">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            downloadJson(buildBackup({ stories, favorites, settings, includeName }), `moonpage-backup-${new Date().toISOString().slice(0, 10)}.json`);
            notify('Backup downloaded');
          }}
        >
          Export backup (JSON)
        </button>
        <label className="btn file-btn">
          Import backup…
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={(e) => pick(e.target.files?.[0])} className="visually-hidden" />
        </label>
      </div>
      {pending && (
        <div className="panel inner">
          <p>
            Found {pending.stories.length} {pending.stories.length === 1 ? 'story' : 'stories'}
            {pending.skipped ? ` (${pending.skipped} invalid item${pending.skipped === 1 ? '' : 's'} will be skipped)` : ''}.
          </p>
          <fieldset className="radio-row">
            <legend className="visually-hidden">Import mode</legend>
            <label className="radio">
              <input type="radio" name={`${uid}-mode`} checked={mode === 'merge'} onChange={() => setMode('merge')} /> Merge with my stories
            </label>
            <label className="radio">
              <input type="radio" name={`${uid}-mode`} checked={mode === 'replace'} onChange={() => setMode('replace')} /> Replace my stories
            </label>
          </fieldset>
          <div className="actions start">
            <button
              type="button"
              className="btn primary"
              onClick={async () => {
                try {
                  await onImport(pending, mode);
                  setMsg(`Imported ${pending.stories.length} ${pending.stories.length === 1 ? 'story' : 'stories'}.`);
                  setPending(null);
                } catch (e) {
                  setMsg(e.message || 'Import failed.');
                }
              }}
            >
              Import
            </button>
            <button type="button" className="btn" onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {msg && (
        <p role="status" className="small">
          {msg}
        </p>
      )}
      <h3>Reset</h3>
      <p className="small muted">Deletes saved stories, favourites, story settings, the parent PIN and any remembered keys from this browser.</p>
      <button type="button" className="btn danger" onClick={() => setConfirmReset(true)}>
        Reset all data…
      </button>
      {confirmReset && (
        <ConfirmDialog
          title="Reset all data?"
          message="This permanently deletes everything Moonpage saved in this browser. Ready-made stories stay. Consider exporting a backup first."
          confirmLabel="Reset everything"
          danger
          requireText="RESET"
          onConfirm={onReset}
          onClose={() => setConfirmReset(false)}
        />
      )}
    </>
  );
}

/** The Grown-ups area: behind the parent gate. */
export default function ParentPage({ settings, onChange, keyStore, onKeyChange, unlocked, onUnlock, onLock, choices, stories, favorites, onImport, onReset, notify }) {
  const uid = useId();
  if (!unlocked) {
    return (
      <section className="narrow" aria-label="Grown-ups area">
        <div className="panel">
          <ParentGate settings={settings} onPass={onUnlock} intro="Settings, the AI key and the parent lock live here." />
        </div>
      </section>
    );
  }
  const provider = getProvider(settings.provider);
  const request = buildStoryRequest(choices, settings);
  const tmCount = TRADEMARKS.length;
  const blockedCount = Object.values(BLOCKED_TERMS).reduce((n, l) => n + l.length, 0);

  return (
    <section aria-labelledby={`${uid}-h`} className="parent">
      <div className="parent-head">
        <h1 id={`${uid}-h`}>Grown-ups</h1>
        <button type="button" className="btn icon-text" onClick={onLock}>
          <Icon name="lock" /> Lock
        </button>
      </div>
      <nav aria-label="Grown-ups sections" className="toc">
        <ul>
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#/parent`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(`p-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="panel" id="p-story">
        <h2>Story settings</h2>
        <StorySettings settings={settings} onChange={onChange} />
      </div>

      <div className="panel" id="p-ai">
        <h2>AI and keys (bring your own key)</h2>
        <AiSettings settings={settings} onChange={onChange} keyStore={keyStore} onKeyChange={onKeyChange} notify={notify} />
      </div>

      <div className="panel" id="p-preview">
        <h2>What will be sent</h2>
        <p className="small muted">
          This is the exact request for the child's current choices on the Make a story page. Before every new story you see it
          again and press Send yourself.
        </p>
        <SendPreview
          provider={provider}
          model={effectiveModel(settings)}
          maxTokens={settings.maxTokens}
          apiKey={keyStore.get(provider.id)}
          request={request}
          childName={settings.childName}
        />
      </div>

      <div className="panel" id="p-safety">
        <h2>Safety</h2>
        <ul className="ticks">
          <li>
            <strong>Locked instructions.</strong> Every request uses the same built-in system prompt (shown above): gentle and
            age-appropriate, no violence, scary content, romance or real people, a calm and positive ending, and only original
            characters. It cannot be edited in the app.
          </li>
          <li>
            <strong>Original characters only.</strong> If a custom hero names a well-known character ({tmCount} names are
            checked), Moonpage swaps it for an original one before sending.
          </li>
          <li>
            <strong>Checked on this device.</strong> Each story must be valid story JSON and pass a word check ({blockedCount}{' '}
            scary, violent, romantic, grown-up or unkind words, plus trademarked names). If not, Moonpage retries once, then
            gives up kindly.
          </li>
          <li>
            <strong>A grown-up approves every request.</strong> No filter is perfect, so please read new stories before bedtime
            the first few times. Report problems with the Feedback menu.
          </li>
        </ul>
      </div>

      <div className="panel" id="p-lock">
        <h2>Parent lock</h2>
        <LockSettings settings={settings} onChange={onChange} notify={notify} />
      </div>

      <div className="panel" id="p-data">
        <h2>Your data</h2>
        <DataSection stories={stories} favorites={favorites} settings={settings} onImport={onImport} onReset={onReset} notify={notify} />
      </div>

      <div className="panel" id="p-more">
        <h2>More from Silverlight DevTech</h2>
        <ul className="link-list">
          <li>
            <a href="https://lance6x5.github.io/" target="_blank" rel="noopener noreferrer">
              Family Arcade
            </a>{' '}
            <span className="small muted">— gentle browser games for the family, each in its own app (see the Games category).</span>
          </li>
          <li>
            <a href="https://lance6x5.github.io/prompt-library/" target="_blank" rel="noopener noreferrer">
              Promptvault
            </a>{' '}
            <span className="small muted">— a private prompt library (Moonpage shares its AI provider code).</span>
          </li>
          <li>
            <a href="https://lance6x5.github.io/private-file-toolkit/" target="_blank" rel="noopener noreferrer">
              Fileward
            </a>{' '}
            <span className="small muted">— private file tools that never upload your files.</span>
          </li>
          <li>
            <a href="https://lance6x5.github.io/" target="_blank" rel="noopener noreferrer">
              All apps
            </a>
          </li>
        </ul>
        <h3>About</h3>
        <p className="small muted">
          Moonpage v{APP_VERSION}. No AI model is downloaded or run in your browser: new stories come from the AI provider you pick
          with your own key, only after you approve the request. Ready-made stories, pictures, read-aloud and printing all work
          offline on this device.
        </p>
      </div>
    </section>
  );
}
