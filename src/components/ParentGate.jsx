import { useId, useState } from 'react';
import { makeMathQuestion, checkMathAnswer } from '../lib/gate.js';
import { verifyPin } from '../lib/pin.js';
import Icon from './Icon.jsx';

export const LOCK_NOTE =
  'This is a light family lock to keep little fingers out, not real security. Anyone with access to this device could reset it.';

/**
 * Grown-ups check: a sum (default) or the parent PIN. Calls onPass() when
 * answered correctly. Used for the Grown-ups area and before every AI request.
 */
export default function ParentGate({ settings, onPass, onCancel, intro }) {
  const uid = useId();
  const isPin = settings.gateMode === 'pin' && settings.pinHash;
  const [question, setQuestion] = useState(() => makeMathQuestion());
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const ok = isPin ? await verifyPin(value, settings) : checkMathAnswer(question, value);
    setBusy(false);
    if (ok) {
      setValue('');
      onPass();
      return;
    }
    const n = tries + 1;
    setTries(n);
    setValue('');
    if (!isPin && n % 2 === 0) {
      setQuestion(makeMathQuestion());
      setError('Not quite. Here is a new question.');
    } else setError(isPin ? 'That PIN is not right. Try again.' : 'Not quite. Try again.');
  };

  return (
    <form className="gate stack" onSubmit={submit} aria-labelledby={`${uid}-h`}>
      <h2 id={`${uid}-h`} className="gate-title">
        <Icon name="lock" /> Grown-ups only
      </h2>
      {intro && <p>{intro}</p>}
      <div className="field">
        <label htmlFor={`${uid}-in`}>
          {isPin ? (
            'Enter the parent PIN'
          ) : (
            <>
              What is <span className="gate-q" aria-hidden="true">{question.text}</span>
              <span className="visually-hidden">{question.spoken}</span>?
            </>
          )}
        </label>
        <input
          id={`${uid}-in`}
          type={isPin ? 'password' : 'text'}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          maxLength={isPin ? 6 : 4}
          value={value}
          onChange={(e) => {
            setValue(e.target.value.replace(/\D/g, ''));
            setError('');
          }}
          autoFocus
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${uid}-err` : undefined}
        />
      </div>
      {error && (
        <p id={`${uid}-err`} className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn primary" disabled={busy || !value || (isPin && value.length < 4)}>
          Continue
        </button>
      </div>
      <p className="small muted">{LOCK_NOTE}</p>
      {isPin && (
        <details className="small">
          <summary>Forgot the PIN?</summary>
          <p className="muted">
            Only a salted hash of the PIN is stored, so it cannot be shown. To start over, clear this site's data in your browser
            settings (this also erases saved stories and settings; import a backup afterwards if you have one).
          </p>
        </details>
      )}
    </form>
  );
}
