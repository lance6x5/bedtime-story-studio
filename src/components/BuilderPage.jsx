import { useId, useMemo, useState } from 'react';
import { HEROES, SETTINGS, LESSONS, MOODS, LENGTHS, AGES, find, surpriseChoices, describeChoices } from '../lib/options.js';
import { sanitizeCustomHero } from '../lib/safety.js';
import Scene from './art/Scene.jsx';
import { HEROES_ART } from './art/characters.jsx';
import Icon from './Icon.jsx';
import Moon from './Moon.jsx';

/** A group of big tap targets (radio buttons styled as picture cards or chips). */
function Choices({ legend, hint, name, options, value, onChange, render, variant = 'cards' }) {
  return (
    <fieldset className={`choices choices-${variant}`}>
      <legend>{legend}</legend>
      {hint && <p className="choices-hint">{hint}</p>}
      <div className="choice-grid">
        {options.map((o) => {
          const on = String(value) === String(o.id);
          return (
            <label key={o.id} className={`choice${on ? ' selected' : ''}`}>
              <input type="radio" name={name} value={o.id} checked={on} onChange={() => onChange(o.id)} />
              {render ? render(o) : null}
              <span className="choice-label">{o.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function HeroThumb({ id }) {
  const C = HEROES_ART[id === 'custom' ? 'sprite' : id];
  return (
    <svg className="choice-art" viewBox="-50 -100 100 106" aria-hidden="true">
      <ellipse className="choice-art-wash" cx="0" cy="-44" rx="44" ry="42" />
      <C />
    </svg>
  );
}

const LESSON_ICON = { sharing: 'heartbook', brave: 'star', kindness: 'sparkle', 'new-things': 'next', patience: 'moon' };
const LENGTH_PHASE = { 3: 0.3, 5: 0.6, 8: 1 };

/** Kid-friendly story builder: mostly taps, with a live picture-book cover. */
export default function BuilderPage({ choices, setChoices, settings, aiReady, onMake, busy }) {
  const uid = useId();
  const [announce, setAnnounce] = useState('');
  const [shuffles, setShuffles] = useState(0);
  const set = (patch) => setChoices((c) => ({ ...c, ...patch }));
  const custom = useMemo(() => (choices.hero === 'custom' ? sanitizeCustomHero(choices.customHero) : null), [choices.hero, choices.customHero]);
  const age = find(AGES, settings.ageRange);
  const length = find(LENGTHS, choices.length);
  const blocked = custom?.blocked.length > 0;
  const summary = describeChoices(choices, custom?.text || '');

  const surprise = () => {
    const next = surpriseChoices(choices);
    setChoices(next);
    setShuffles((n) => n + 1);
    setAnnounce(`Surprise! ${describeChoices(next)}`);
  };

  const makeLabel = (
    <>
      <Icon name="sparkle" size={22} /> Make my story
    </>
  );

  return (
    <section aria-labelledby={`${uid}-h`} className="builder">
      <div className="builder-cover">
        <h1 id={`${uid}-h`}>Let's make a bedtime story</h1>
        <p className="lede">Tap what you like best. A grown-up checks the request, and then the story moon writes it.</p>
        <figure className="paper cover-card" key={shuffles}>
          <Scene
            tags={[choices.setting, 'sunset', 'stars']}
            setting={choices.setting}
            hero={choices.hero}
            showFriend={Boolean(settings.childName)}
            title={`Cover picture: ${summary}`}
            className="cover-scene"
          />
          <figcaption>
            <span className="cover-summary">{summary}</span>
            <span className="cover-meta">
              About {length.label} · written for {age.label.toLowerCase()}
            </span>
          </figcaption>
        </figure>
        <div className="make-row">
          <button type="button" className="btn primary big" onClick={onMake} disabled={busy || blocked}>
            {makeLabel}
          </button>
          <button type="button" className="btn quiet big" onClick={surprise}>
            <Icon name="shuffle" size={22} /> Surprise me
          </button>
        </div>
        {!aiReady && (
          <p className="cover-note">
            New stories need a grown-up to switch on story writing in <a href="#/parent">Grown-ups</a>. The ready-made stories work
            right away.
          </p>
        )}
        <a className="ready-link" href="#/library">
          <Icon name="book" size={18} /> Or read a ready-made story
        </a>
      </div>

      <div className="builder-steps">
        <Choices
          legend="Who is the hero?"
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
              placeholder="a sleepy otter who loves boats"
              autoComplete="off"
              aria-invalid={blocked || undefined}
              aria-describedby={`${uid}-custom-help`}
            />
            <p id={`${uid}-custom-help`} className="hint">
              Up to 40 letters. Moonpage only uses brand-new characters.
            </p>
            {custom?.replaced.length > 0 && (
              <p className="hint" role="status">
                Your hero will be <strong>{custom.text}</strong>, a brand-new character just for you.
              </p>
            )}
            {blocked && (
              <p className="error" role="alert">
                That hero is a bit much for bedtime. Try a gentler one, like a sleepy otter.
              </p>
            )}
          </div>
        )}

        <Choices
          legend="Where does it happen?"
          name="setting"
          options={SETTINGS}
          value={choices.setting}
          onChange={(setting) => set({ setting })}
          render={(o) => <Scene tags={[o.id, 'day']} setting={o.id} hero="none" still decorative className="choice-scene" />}
        />
        <Choices
          legend="What will the hero learn?"
          name="lesson"
          options={LESSONS}
          value={choices.lesson}
          onChange={(lesson) => set({ lesson })}
          variant="chips"
          render={(o) => <Icon name={LESSON_ICON[o.id]} size={22} className="choice-icon" />}
        />
        <Choices legend="What kind of story?" name="mood" options={MOODS} value={choices.mood} onChange={(mood) => set({ mood })} variant="chips" />
        <Choices
          legend="How long?"
          hint="The moon shows how long: a crescent for a quick story, a full moon for a long one."
          name="length"
          options={LENGTHS}
          value={choices.length}
          onChange={(len) => set({ length: Number(len) })}
          variant="chips"
          render={(o) => <Moon phase={LENGTH_PHASE[o.id]} size={26} className="choice-moon" />}
        />
      </div>

      <div className="make-bar">
        <button type="button" className="btn quiet round-lg" onClick={surprise} aria-label="Surprise me: pick for me">
          <Icon name="shuffle" size={24} />
        </button>
        <button type="button" className="btn primary big" onClick={onMake} disabled={busy || blocked}>
          {makeLabel}
        </button>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}
