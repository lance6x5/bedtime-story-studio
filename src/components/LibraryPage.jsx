import { useId, useState } from 'react';
import Scene from './art/Scene.jsx';
import Icon from './Icon.jsx';
import Moon from './Moon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { filterStories } from '../lib/library.js';
import { personalizeStory } from '../lib/name.js';
import { readingMinutes } from '../lib/story.js';
import { latestInProgress } from '../lib/bookmarks.js';
import { readingPhase } from '../lib/moon.js';

const FILTERS = [
  ['all', 'All stories'],
  ['favorites', 'Favourites'],
  ['mine', 'Our stories'],
  ['samples', 'Ready-made'],
];

function EmptyShelf({ filter, onShowAll }) {
  if (filter === 'favorites')
    return (
      <div className="empty paper">
        <Icon name="star" size={32} className="empty-icon" />
        <h2>No favourites yet</h2>
        <p>Tap the star on a story you love, and it will wait for you here.</p>
        <button type="button" className="btn" onClick={onShowAll}>
          Show all stories
        </button>
      </div>
    );
  if (filter === 'mine')
    return (
      <div className="empty paper">
        <Icon name="sparkle" size={32} className="empty-icon" />
        <h2>No stories of your own yet</h2>
        <p>Pick a hero, a place and a lesson, and Moonpage will write a story just for you. It stays on this device.</p>
        <a className="btn primary" href="#/">
          Make a story
        </a>
      </div>
    );
  return (
    <div className="empty paper">
      <h2>The shelf is empty</h2>
      <p>Nothing matches here yet.</p>
      <button type="button" className="btn" onClick={onShowAll}>
        Show all stories
      </button>
    </div>
  );
}

/** Saved stories (AI) + bundled samples, favourites, read / print / delete, and "continue reading". */
export default function LibraryPage({ stories, favorites, bookmarks, childName, onToggleFavorite, onDelete, loaded }) {
  const uid = useId();
  const [filter, setFilter] = useState('all');
  const [confirm, setConfirm] = useState(null);
  const list = filterStories(stories, filter, favorites);
  const fav = new Set(favorites);
  const resume = latestInProgress(bookmarks, stories);
  const resumeStory = resume ? personalizeStory(resume.story, childName) : null;

  return (
    <section aria-labelledby={`${uid}-h`} className="library">
      <div className="page-head">
        <h1 id={`${uid}-h`}>Story library</h1>
        <p className="lede">Every story is kept on this device, so you can read it again any night without using AI.</p>
      </div>

      {resumeStory && (
        <a className="resume paper" href={`#/read/${resumeStory.id}`}>
          <Moon phase={readingPhase(resume.bookmark.page, resumeStory.pages.length)} size={48} className="resume-moon" />
          <span className="resume-text">
            <span className="resume-label">Continue reading</span>
            <span className="resume-title">{resumeStory.title}</span>
            <span className="resume-meta">
              Page {resume.bookmark.page + 1} of {resumeStory.pages.length}
            </span>
          </span>
          <Icon name="next" size={24} className="resume-arrow" />
        </a>
      )}

      <div className="segmented-btns filter" role="group" aria-label="Show">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>
      {!loaded ? (
        <ul className="story-grid" aria-busy="true" aria-label="Loading stories">
          {[0, 1, 2].map((i) => (
            <li key={i} className="story-card skeleton paper" aria-hidden="true">
              <span className="skeleton-pic" />
              <span className="skeleton-line" />
              <span className="skeleton-line short" />
            </li>
          ))}
        </ul>
      ) : list.length === 0 ? (
        <EmptyShelf filter={filter} onShowAll={() => setFilter('all')} />
      ) : (
        <ul className="story-grid">
          {list.map((raw) => {
            const st = personalizeStory(raw, childName);
            const mark = bookmarks?.[st.id];
            return (
              <li key={st.id} className="story-card paper">
                <a href={`#/read/${st.id}`} className="story-card-link">
                  <Scene tags={st.pages[0]?.scene} setting={st.choices?.setting} hero={st.choices?.hero} still decorative className="card-scene" />
                  <span className="story-card-title">{st.title}</span>
                </a>
                <p className="story-meta">
                  {st.source === 'sample' ? 'Ready-made' : 'Made with AI'} · {st.pages.length} pages · about {readingMinutes(st)} min
                  {mark && mark.page < st.pages.length ? (
                    <span className="story-progress"> · on page {mark.page + 1}</span>
                  ) : null}
                </p>
                <p className="story-moral">{st.moral}</p>
                <div className="card-actions">
                  <button
                    type="button"
                    className={`icon-btn${fav.has(st.id) ? ' fav-on' : ''}`}
                    aria-pressed={fav.has(st.id)}
                    aria-label={`Favourite: ${st.title}`}
                    title={fav.has(st.id) ? 'Remove from favourites' : 'Add to favourites'}
                    onClick={() => onToggleFavorite(st.id)}
                  >
                    <Icon name="star" />
                  </button>
                  <a className="icon-btn" href={`#/print/${st.id}`} aria-label={`Print: ${st.title}`} title="Print a booklet">
                    <Icon name="print" />
                  </a>
                  {st.source !== 'sample' && (
                    <button type="button" className="icon-btn" aria-label={`Delete: ${st.title}`} title="Delete" onClick={() => setConfirm(raw)}>
                      <Icon name="trash" />
                    </button>
                  )}
                  <a className="btn primary small-btn" href={`#/read/${st.id}`} aria-label={`Read: ${st.title}`}>
                    <Icon name="book" size={18} /> Read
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
          message={`“${personalizeStory(confirm, childName).title}” will be removed from this device. Ready-made stories stay.`}
          confirmLabel="Delete story"
          danger
          onConfirm={() => onDelete(confirm.id)}
          onClose={() => setConfirm(null)}
        />
      )}
    </section>
  );
}
