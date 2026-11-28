import { useId, useMemo } from 'react';
import { HEROES, SETTINGS, LESSONS, MOODS, LENGTHS, AGES, find } from '../lib/options.js';
import { sanitizeCustomHero } from '../lib/safety.js';
import Scene from './art/Scene.jsx';
import { HEROES_ART } from './art/characters.jsx';
import Icon from './Icon.jsx';

/** A row of big tap targets (radio buttons styled as cards). */
function Choices({ legend, name, options, value, onChange, render }) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      <div className="choice-grid">
        {options.map((o) => (
          <label key={o.id} className={`choice${String(value) === String(o.id) ? ' selected' : ''}`}>
            <input type="radio" name={name} value={o.id} checked={String(value) === String(o.id)} onChange={() => onChange(o.id)} />
            {render ? render(o) : null}
            <span className="choice-label">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function HeroThumb({ id }) {
  const C = HEROES_ART[id === 'custom' ? 'sprite' : id];
  return (
    <svg className="choice-art" viewBox="-45 -95 90 100" aria-hidden="true">
      <C />
    </svg>
  );
}

const LESSON_ICON = { sharing: 'sparkle', brave: 'star', kindness: 'sparkle', 'new-things': 'next', patience: 'moon' };

/** Kid-friendly story builder: mostly taps. */
export default function BuilderPage({ choices, setChoices, settings, aiReady, onMake, busy }) {
  const uid = useId();
  const set = (patch) => setChoices((c) => ({ ...c, ...patch }));
  const custom = useMemo(() => (choices.hero === 'custom' ? sanitizeCustomHero(choices.customHero) : null), [choices.hero, choices.customHero]);
  const age = find(AGES, settings.ageRange);

  return (
    <section aria-labelledby={`${uid}-h`} className="builder">
      <div className="builder-hero">
        <Scene
          tags={[choices.setting, 'sunset', 'stars']}
          setting={choices.setting}
          hero={choices.hero}
          showFriend={Boolean(settings.childName)}
          title="Your story so far"
          className="builder-scene"
        />
        <div className="builder-intro">
          <h1 id={`${uid}-h`}>Let's make a bedtime story</h1>
          <p className="muted">
            Tap your favourites, then press the big button. Stories are written for {age.label.toLowerCase()} (a grown-up can
            change this).
          </p>
        </div>
      </div>

      <Choices
        legend="1. Who is the hero?"
        name="hero"
        options={HEROES}
        value={choices.hero}
        onChange={(hero) => set({ hero })}
        render={(o) => <HeroThumb id={o.id} />}
      />
      {choices.hero === 'custom' && (
        <div className="field custom-hero">
          <label htmlFor={`${uid}-custom`}>Describe your hero</label>
          <input
            id={`${uid}-custom`}
            value={choices.customHero}
            maxLength={40}
            onChange={(e) => set({ customHero: e.target.value })}
            placeholder="e.g. a sleepy purple otter"
            autoComplete="off"
          />
          {custom?.replaced.length > 0 && (
            <p className="hint" role="status">
              Moonpage only uses brand-new characters, so your hero will be <strong>{custom.text}</strong>.
            </p>
          )}
          {custom?.blocked.length > 0 && (
            <p className="error" role="alert">
              Let's pick a gentler hero for bedtime.
            </p>
          )}
        </div>
      )}

      <Choices
        legend="2. Where does it happen?"
        name="setting"
        options={SETTINGS}
        value={choices.setting}
        onChange={(setting) => set({ setting })}
        render={(o) => <Scene tags={[o.id, 'day']} setting={o.id} hero="none" still decorative className="choice-scene" />}
      />
      <Choices
        legend="3. What will the hero learn?"
        name="lesson"
        options={LESSONS}
        value={choices.lesson}
        onChange={(lesson) => set({ lesson })}
        render={(o) => <Icon name={LESSON_ICON[o.id]} size={28} className="choice-icon" />}
      />
      <Choices legend="4. What kind of story?" name="mood" options={MOODS} value={choices.mood} onChange={(mood) => set({ mood })} />
      <Choices legend="5. How long?" name="length" options={LENGTHS} value={choices.length} onChange={(length) => set({ length: Number(length) })} />

      <div className="make-row">
        <button type="button" className="btn primary big" onClick={onMake} disabled={busy || custom?.blocked.length > 0}>
          <Icon name="sparkle" size={24} /> Make my story!
        </button>
        <a className="btn big" href="#/library">
          <Icon name="book" size={24} /> Read a ready-made story
        </a>
      </div>
      {!aiReady && (
        <p className="small muted center">
          New stories need a grown-up to turn on AI in the <a href="#/parent">Grown-ups</a> area. Ready-made stories work right
          away.
        </p>
      )}
    </section>
  );
}
