import Scene from './art/Scene.jsx';
import Icon from './Icon.jsx';
import { personalizeStory } from '../lib/name.js';

/** Print-friendly booklet: cover, one page per sheet with its picture, and The End. */
export default function PrintPage({ story, childName }) {
  const s = personalizeStory(story, childName);
  const hero = story.choices?.hero;
  const setting = story.choices?.setting;
  return (
    <section className="booklet" aria-label={`Printable booklet: ${s.title}`}>
      <div className="booklet-toolbar no-print">
        <a className="btn" href={`#/read/${story.id}`}>
          <Icon name="prev" /> Back to the story
        </a>
        <button type="button" className="btn primary icon-text" onClick={() => window.print()}>
          <Icon name="print" /> Print booklet
        </button>
        <p className="small muted">Tip: choose “Fit to page” and turn on background graphics for the pictures.</p>
      </div>
      <div className="booklet-page cover">
        <Scene tags={s.pages[0]?.scene} setting={setting} hero={hero} still className="booklet-scene" />
        <h1>{s.title}</h1>
        <p className="booklet-by">A Moonpage bedtime story</p>
      </div>
      {s.pages.map((p, i) => (
        <div className="booklet-page" key={i}>
          <Scene tags={p.scene} setting={setting} hero={hero} still className="booklet-scene" />
          <p className="booklet-text">{p.text}</p>
          <p className="booklet-num">{i + 1}</p>
        </div>
      ))}
      <div className="booklet-page end">
        <Scene tags={['night', 'stars', 'moon']} setting={setting} hero={hero} still className="booklet-scene" />
        <h2>The End</h2>
        <p className="booklet-text">{s.moral}</p>
      </div>
    </section>
  );
}
