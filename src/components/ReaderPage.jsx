import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import Scene from './art/Scene.jsx';
import Icon from './Icon.jsx';
import { personalizeStory } from '../lib/name.js';
import { tokenizeWords, wordIndexAt, splitSentences, speechParams, sortVoices, autoTurnSeconds } from '../lib/speech.js';
import { isEditable } from '../lib/browser.js';

const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

/** Voices load asynchronously in some browsers. */
function useVoices() {
  const [voices, setVoices] = useState([]);
  useEffect(() => {
    const s = synth();
    if (!s) return undefined;
    const load = () => setVoices(sortVoices(s.getVoices(), document.documentElement.lang || 'en'));
    load();
    s.addEventListener?.('voiceschanged', load);
    return () => s.removeEventListener?.('voiceschanged', load);
  }, []);
  return voices;
}

/** Page text with the word being read highlighted. */
function HighlightedText({ text, tokens, current }) {
  const parts = [];
  let pos = 0;
  tokens.forEach((t, i) => {
    if (t.start > pos) parts.push(text.slice(pos, t.start));
    parts.push(
      <span key={i} className={i === current ? 'word current' : 'word'}>
        {t.word}
      </span>
    );
    pos = t.end;
  });
  if (pos < text.length) parts.push(text.slice(pos));
  return <p className="story-text">{parts}</p>;
}

/**
 * Story reader: one page at a time with its illustration, page turns by
 * swipe, tap, buttons or arrow keys, read-aloud with word highlighting,
 * voice + speed controls and Sleepy mode (dimmer, slower, auto page-turn).
 */
export default function ReaderPage({ story, settings, onSettingsChange, isFavorite, onToggleFavorite }) {
  const uid = useId();
  const s = useMemo(() => personalizeStory(story, settings.childName), [story, settings.childName]);
  const total = s.pages.length;
  const [index, setIndex] = useState(0); // total === "The End" page
  const [reading, setReading] = useState(false);
  const [word, setWord] = useState(-1);
  const [showVoice, setShowVoice] = useState(false);
  const voices = useVoices();
  const canSpeak = Boolean(synth()) && typeof window.SpeechSynthesisUtterance === 'function';
  const runRef = useRef(0);
  const turnTimer = useRef(null);
  const touch = useRef(null);
  const textRef = useRef(null);
  const sleepy = settings.sleepy;
  const atEnd = index >= total;
  const page = atEnd ? null : s.pages[index];
  const tokens = useMemo(() => (page ? tokenizeWords(page.text) : []), [page]);

  const go = useCallback(
    (to) => {
      clearTimeout(turnTimer.current);
      setWord(-1);
      setIndex((i) => Math.max(0, Math.min(total, typeof to === 'function' ? to(i) : to)));
    },
    [total]
  );
  const next = useCallback(() => go((i) => i + 1), [go]);
  const prev = useCallback(() => go((i) => i - 1), [go]);

  const stopSpeech = useCallback(() => {
    runRef.current++;
    synth()?.cancel();
    setWord(-1);
  }, []);

  // Stop speaking when leaving the reader.
  useEffect(() => () => {
    runRef.current++;
    synth()?.cancel();
    clearTimeout(turnTimer.current);
  }, []);

  // Speak the current page sentence by sentence (long utterances can stall in some browsers).
  useEffect(() => {
    if (!reading || !canSpeak) return undefined;
    const sp = synth();
    sp.cancel();
    const run = ++runRef.current;
    if (atEnd) {
      const u = new SpeechSynthesisUtterance(`The end. ${s.moral}`);
      const p = speechParams(settings.rate, sleepy);
      u.rate = p.rate;
      u.pitch = p.pitch;
      const v = voices.find((x) => x.voiceURI === settings.voiceURI);
      if (v) u.voice = v;
      u.onend = () => run === runRef.current && setReading(false);
      sp.speak(u);
      return undefined;
    }
    const sentences = splitSentences(page.text);
    let i = 0;
    const speakNext = () => {
      if (run !== runRef.current) return;
      if (i >= sentences.length) {
        setWord(-1);
        if (sleepy) turnTimer.current = setTimeout(() => run === runRef.current && next(), 1500);
        return;
      }
      const sentence = sentences[i++];
      const u = new SpeechSynthesisUtterance(sentence.text);
      const p = speechParams(settings.rate, sleepy);
      u.rate = p.rate;
      u.pitch = p.pitch;
      const v = voices.find((x) => x.voiceURI === settings.voiceURI);
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      }
      u.onstart = () => run === runRef.current && setWord(wordIndexAt(tokens, sentence.start));
      u.onboundary = (e) => {
        if (run !== runRef.current || (e.name && e.name !== 'word')) return;
        setWord(wordIndexAt(tokens, sentence.start + e.charIndex));
      };
      u.onend = speakNext;
      u.onerror = (e) => {
        if (run !== runRef.current || e.error === 'interrupted' || e.error === 'canceled') return;
        setReading(false);
      };
      sp.speak(u);
    };
    speakNext();
    return () => {
      runRef.current++;
      sp.cancel();
      clearTimeout(turnTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reading, index, settings.voiceURI, settings.rate, sleepy, voices.length]);

  // Sleepy mode without read-aloud: turn pages on a gentle timer.
  useEffect(() => {
    if (!sleepy || reading || atEnd) return undefined;
    const t = setTimeout(next, autoTurnSeconds(page.text) * 1000);
    return () => clearTimeout(t);
  }, [sleepy, reading, atEnd, page, next]);

  // Arrow keys turn pages.
  useEffect(() => {
    const onKey = (e) => {
      if (isEditable(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest?.('dialog')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  // Swipe (touch) and tap (left/right half of the picture).
  const onTouchStart = (e) => {
    const t = e.changedTouches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) next();
      else prev();
    }
  };
  const onPictureClick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width / 3) prev();
    else next();
  };

  const toggleReading = () => {
    if (reading) {
      setReading(false);
      stopSpeech();
    } else setReading(true);
  };

  const scenes = s.pages.map((p) => p.scene);
  const heroId = story.choices?.hero;

  return (
    <article className="reader" aria-labelledby={`${uid}-title`} data-sleepy={sleepy || undefined}>
      <header className="reader-head">
        <h1 id={`${uid}-title`}>{s.title}</h1>
        <div className="reader-tools">
          <button
            type="button"
            className={`btn icon-text${isFavorite ? ' fav-on' : ''}`}
            aria-pressed={isFavorite}
            onClick={onToggleFavorite}
          >
            <Icon name="star" /> {isFavorite ? 'Favourite' : 'Add to favourites'}
          </button>
          <a className="btn icon-text" href={`#/print/${story.id}`}>
            <Icon name="print" /> Print
          </a>
        </div>
      </header>

      <div className="reader-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {!atEnd ? (
          <>
            <button type="button" className="picture-btn" onClick={onPictureClick} aria-label="Turn the page (tap the left side to go back)">
              <Scene
                key={index}
                tags={scenes[index]}
                setting={story.choices?.setting}
                hero={heroId}
                showFriend={false}
                className="page-scene"
              />
            </button>
            <div className="story-text-wrap" ref={textRef} aria-live="off">
              <HighlightedText text={page.text} tokens={tokens} current={word} />
            </div>
          </>
        ) : (
          <div className="the-end">
            <Scene tags={['night', 'stars', 'moon']} setting={story.choices?.setting} hero={heroId} className="page-scene" title="The end: the hero asleep under the stars" />
            <h2>The End</h2>
            <p className="moral">{s.moral}</p>
            <p className="goodnight">Goodnight, sleep tight.</p>
            <div className="actions center">
              <button type="button" className="btn" onClick={() => go(0)}>
                Read it again
              </button>
              <a className="btn primary" href="#/library">
                Choose another story
              </a>
            </div>
          </div>
        )}
      </div>

      <nav className="page-nav" aria-label="Pages">
        <button type="button" className="btn round" onClick={prev} disabled={index === 0} aria-label="Previous page">
          <Icon name="prev" size={26} />
        </button>
        <p className="page-count" aria-live="polite">
          {atEnd ? 'The End' : `Page ${index + 1} of ${total}`}
        </p>
        <button type="button" className="btn round" onClick={next} disabled={atEnd} aria-label="Next page">
          <Icon name="next" size={26} />
        </button>
      </nav>

      <div className="reader-controls">
        {canSpeak ? (
          <button type="button" className="btn primary icon-text" onClick={toggleReading} aria-pressed={reading}>
            <Icon name={reading ? 'stop' : 'play'} /> {reading ? 'Stop reading' : 'Read to me'}
          </button>
        ) : (
          <p className="small muted">Read-aloud is not available in this browser.</p>
        )}
        <button
          type="button"
          className={`btn icon-text${sleepy ? ' sleepy-on' : ''}`}
          aria-pressed={sleepy}
          onClick={() => onSettingsChange({ sleepy: !sleepy })}
        >
          <Icon name="moon" /> Sleepy mode {sleepy ? 'on' : 'off'}
        </button>
        {canSpeak && (
          <button type="button" className="btn icon-text" aria-expanded={showVoice} aria-controls={`${uid}-voice`} onClick={() => setShowVoice((v) => !v)}>
            <Icon name="voice" /> Voice
          </button>
        )}
      </div>
      {sleepy && (
        <p className="small muted center">
          Sleepy mode: dimmer colours, a slower voice, and pages turn by themselves.
        </p>
      )}

      {showVoice && canSpeak && (
        <div id={`${uid}-voice`} className="panel voice-panel">
          <div className="field">
            <label htmlFor={`${uid}-voice-sel`}>Voice</label>
            <select id={`${uid}-voice-sel`} value={settings.voiceURI} onChange={(e) => onSettingsChange({ voiceURI: e.target.value })}>
              <option value="">Browser default</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`${uid}-rate`}>
              Speed: {Number(settings.rate).toFixed(1)}×{sleepy ? ' (slower in Sleepy mode)' : ''}
            </label>
            <input
              id={`${uid}-rate`}
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={settings.rate}
              onChange={(e) => onSettingsChange({ rate: Number(e.target.value) })}
            />
          </div>
          <p className="small muted">Voices come from your device and browser; some read aloud without highlighting each word.</p>
        </div>
      )}
    </article>
  );
}
