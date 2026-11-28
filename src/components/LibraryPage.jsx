import { useId, useState } from 'react';
import Scene from './art/Scene.jsx';
import Icon from './Icon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { filterStories } from '../lib/library.js';
import { personalizeStory } from '../lib/name.js';
import { readingMinutes } from '../lib/story.js';

const FILTERS = [
  ['all', 'All stories'],
  ['favorites', 'Favourites'],
  ['mine', 'Our stories'],
  ['samples', 'Ready-made'],
];

/** Saved stories (AI) + bundled samples, favourites, read / print / delete. */
export default function LibraryPage({ stories, favorites, childName, onToggleFavorite, onDelete, loaded }) {
  const uid = useId();
  const [filter, setFilter] = useState('all');
  const [confirm, setConfirm] = useState(null);
  const list = filterStories(stories, filter, favorites);
  const fav = new Set(favorites);

  return (
    <section aria-labelledby={`${uid}-h`}>
      <h1 id={`${uid}-h`}>Story library</h1>
      <p className="muted">Stories are saved on this device, so you can read them again any time without using AI.</p>
      <div className="segmented-btns filter" role="group" aria-label="Show">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>
      {!loaded ? (
        <p className="muted">Loading stories…</p>
      ) : list.length === 0 ? (
        <p className="empty">
          {filter === 'favorites'
            ? 'No favourites yet. Tap the star on a story to keep it here.'
            : filter === 'mine'
              ? 'No stories made yet. Make one on the Make a story page.'
              : 'No stories here yet.'}
        </p>
      ) : (
        <ul className="story-grid">
          {list.map((raw) => {
            const st = personalizeStory(raw, childName);
            return (
              <li key={st.id} className="story-card">
                <a href={`#/read/${st.id}`} className="story-card-link">
                  <Scene tags={st.pages[0]?.scene} setting={st.choices?.setting} hero={st.choices?.hero} still decorative className="card-scene" />
                  <span className="story-card-title">{st.title}</span>
                </a>
                <p className="small muted">
                  {st.source === 'sample' ? 'Ready-made' : 'Made with AI'} · {st.pages.length} pages · about {readingMinutes(st)} min
                </p>
                <p className="small story-moral">{st.moral}</p>
                <div className="card-actions">
                  <button
                    type="button"
                    className={`icon-btn${fav.has(st.id) ? ' fav-on' : ''}`}
                    aria-pressed={fav.has(st.id)}
                    aria-label={`Favourite: ${st.title}`}
                    onClick={() => onToggleFavorite(st.id)}
                  >
                    <Icon name="star" />
                  </button>
                  <a className="icon-btn" href={`#/print/${st.id}`} aria-label={`Print: ${st.title}`}>
                    <Icon name="print" />
                  </a>
                  {st.source !== 'sample' && (
                    <button type="button" className="icon-btn" aria-label={`Delete: ${st.title}`} onClick={() => setConfirm(raw)}>
                      <Icon name="trash" />
                    </button>
                  )}
                  <a className="btn primary small-btn" href={`#/read/${st.id}`}>
                    Read
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {confirm && (
        <ConfirmDialog
          title="Delete this story?"
          message={`“${personalizeStory(confirm, childName).title}” will be removed from this device.`}
          confirmLabel="Delete"
          danger
          onConfirm={() => onDelete(confirm.id)}
          onClose={() => setConfirm(null)}
        />
      )}
    </section>
  );
}
