import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHashRoute, navigate } from './hooks.js';
import { loadSettings, saveSettings, clearSettings, effectiveModel } from './lib/settings.js';
import { createKeyStore } from './lib/keyStore.js';
import { PROVIDER_IDS, getProvider } from './lib/providers/index.js';
import { getAll, put, remove, replaceAll, loadDraft, saveDraft, loadFavorites, saveFavorites, loadBookmarks, saveBookmarks, clearAllData } from './lib/db.js';
import { normalizeChoices, DEFAULT_CHOICES, storyTargets } from './lib/options.js';
import { buildStoryRequest, generateStory } from './lib/generate.js';
import { makeRecord, normalizeRecord, sortStories, toggleFavorite } from './lib/library.js';
import { mergeById } from './lib/backup.js';
import { SAMPLE_STORIES, SAMPLE_IDS } from './lib/samples.js';
import { UNLOCK_MS, isUnlocked } from './lib/gate.js';
import { normalizeBookmarks, setBookmark, resumePage } from './lib/bookmarks.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import BuilderPage from './components/BuilderPage.jsx';
import LibraryPage from './components/LibraryPage.jsx';
import ReaderPage from './components/ReaderPage.jsx';
import PrintPage from './components/PrintPage.jsx';
import ParentPage from './components/ParentPage.jsx';
import ApproveDialog from './components/ApproveDialog.jsx';
import Modal from './components/Modal.jsx';
import Icon from './components/Icon.jsx';
import Moon from './components/Moon.jsx';

/** Friendly words for the child, plus a detail line for the grown-up. */
function failureMessage(gen) {
  if (gen.reason === 'api') return { kid: "The story machine couldn't connect. Ask a grown-up to check.", detail: gen.message };
  if (gen.reason === 'unsafe-input') return { kid: "Let's pick a gentler hero for bedtime.", detail: '' };
  if (gen.reason === 'unsafe')
    return {
      kid: "That story wasn't quite right for bedtime, so we didn't keep it. Let's try different choices!",
      detail: `Rejected twice by the on-device safety check (${(gen.errors || []).slice(0, 4).join(', ')}).`,
    };
  return {
    kid: "The story got a bit jumbled. Let's try again!",
    detail: `The AI reply was not valid story JSON twice (${(gen.errors || []).slice(0, 3).join('; ')}).`,
  };
}

export default function App() {
  const route = useHashRoute();
  const [settings, setSettings] = useState(loadSettings);
  const keyStore = useMemo(() => createKeyStore(undefined, PROVIDER_IDS.filter((id) => id !== 'ollama')), []);
  const [, setKeyVersion] = useState(0);
  const [stories, setStories] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [bookmarks, setBookmarks] = useState(() => normalizeBookmarks(loadBookmarks()));
  const [choices, setChoices] = useState(() => normalizeChoices(loadDraft() || DEFAULT_CHOICES));
  const [unlockedUntil, setUnlockedUntil] = useState(0); // memory only
  const [now, setNow] = useState(Date.now());
  const [approve, setApprove] = useState(null); // story request awaiting a grown-up
  const [askGrownup, setAskGrownup] = useState(false);
  const [gen, setGen] = useState({ status: 'idle' });
  const genCtrl = useRef(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3500);
  }, []);

  useEffect(() => {
    let alive = true;
    getAll('stories').then((list) => {
      if (!alive) return;
      setStories(sortStories(list.map(normalizeRecord).filter(Boolean)));
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Re-check the parent unlock once a minute so it expires on its own.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const unlocked = isUnlocked(unlockedUntil, now);
  const unlock = () => {
    const t = Date.now();
    setNow(t);
    setUnlockedUntil(t + UNLOCK_MS);
  };

  // Theme + Sleepy mode on the root element.
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-sleepy', settings.sleepy);
  }, [settings.sleepy]);

  useEffect(() => {
    saveDraft(choices);
  }, [choices]);

  const updateSettings = useCallback((patch) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const allStories = useMemo(() => [...stories, ...SAMPLE_STORIES], [stories]);
  const provider = getProvider(settings.provider);
  const aiReady = !provider.needsKey || keyStore.has(provider.id);

  const onToggleFavorite = (id) => {
    setFavorites((f) => {
      const next = toggleFavorite(f, id);
      saveFavorites(next);
      return next;
    });
  };

  const onPageChange = useCallback((id, page, total) => {
    setBookmarks((m) => {
      const cur = m[id];
      if ((page < 1 || page >= total) && !cur) return m;
      if (cur && cur.page === page) return m;
      const next = setBookmark(m, id, page, total);
      saveBookmarks(next);
      return next;
    });
  }, []);

  const onDelete = async (id) => {
    if (SAMPLE_IDS.has(id)) return;
    await remove('stories', id);
    setStories((list) => list.filter((s) => s.id !== id));
    setFavorites((f) => {
      const next = f.filter((x) => x !== id);
      saveFavorites(next);
      return next;
    });
    notify('Story deleted');
  };

  const onMake = () => {
    if (!aiReady) {
      setAskGrownup(true);
      return;
    }
    const request = buildStoryRequest(choices, settings);
    if (request.blocked) {
      setGen({ status: 'error', reason: 'unsafe-input' });
      return;
    }
    setApprove(request);
  };

  const send = async () => {
    const request = approve;
    setApprove(null);
    const ctrl = new AbortController();
    genCtrl.current = ctrl;
    // Roughly how many characters the reply will be, so the moon can wax as the words arrive.
    const expected = storyTargets(request.choices.length, settings.ageRange).words * 6.5 + 400;
    setGen({ status: 'running', attempt: 1, chars: 0, expected });
    try {
      const res = await generateStory({
        provider,
        apiKey: keyStore.get(provider.id),
        model: effectiveModel(settings),
        maxTokens: settings.maxTokens,
        request,
        signal: ctrl.signal,
        onText: (t) => setGen((g) => (g.status === 'running' ? { ...g, chars: g.chars + t.length } : g)),
        onAttempt: (attempt) => setGen((g) => (g.status === 'running' ? { ...g, attempt, chars: 0 } : g)),
      });
      if (!res.ok) {
        setGen({ status: 'error', reason: res.reason, errors: res.errors });
        return;
      }
      const rec = makeRecord(res.story, { choices: request.choices });
      setStories((list) => sortStories([rec, ...list]));
      try {
        await put('stories', rec);
      } catch (e) {
        notify(e.message || 'Could not save the story on this device');
      }
      setGen({ status: 'idle' });
      navigate(`/read/${rec.id}`);
    } catch (err) {
      if (err?.kind === 'aborted') setGen({ status: 'idle' });
      else setGen({ status: 'error', reason: 'api', message: err?.message || 'Unexpected error.' });
    } finally {
      if (genCtrl.current === ctrl) genCtrl.current = null;
    }
  };

  const onImport = async (pending, mode) => {
    const next = sortStories(mergeById(stories, pending.stories, mode));
    await replaceAll('stories', next);
    setStories(next);
    const fav = mode === 'replace' ? pending.favorites : [...new Set([...favorites, ...pending.favorites])];
    setFavorites(fav);
    saveFavorites(fav);
    if (Object.keys(pending.storySettings).length) updateSettings(pending.storySettings);
  };

  const onReset = async () => {
    await clearAllData();
    clearSettings();
    keyStore.forgetAll();
    setStories([]);
    setFavorites([]);
    setBookmarks({});
    setChoices(normalizeChoices(DEFAULT_CHOICES));
    setSettings(loadSettings());
    setKeyVersion((v) => v + 1);
    setUnlockedUntil(0);
    notify('All Moonpage data on this device was deleted');
  };

  const [page, param] = (() => {
    const parts = route.split('?')[0].split('/').filter(Boolean);
    return [`/${parts[0] || ''}`, parts[1] ? decodeURIComponent(parts[1]) : ''];
  })();

  let content;
  if (page === '/library') {
    content = (
      <LibraryPage
        stories={allStories}
        favorites={favorites}
        bookmarks={bookmarks}
        childName={settings.childName}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        loaded={loaded}
      />
    );
  } else if (page === '/read' || page === '/print') {
    const story = allStories.find((s) => s.id === param);
    if (!story) {
      content = loaded ? (
        <section className="narrow empty paper">
          <h1>We couldn't find that story</h1>
          <p>It may have been deleted, or it was saved in a different browser.</p>
          <a className="btn primary" href="#/library">
            Go to the library
          </a>
        </section>
      ) : (
        <p className="muted" role="status">
          Opening the book…
        </p>
      );
    } else if (page === '/read') {
      content = (
        <ReaderPage
          key={story.id}
          story={story}
          settings={settings}
          onSettingsChange={updateSettings}
          isFavorite={favorites.includes(story.id)}
          onToggleFavorite={() => onToggleFavorite(story.id)}
          initialPage={resumePage(bookmarks, story)}
          onPageChange={(page, total) => onPageChange(story.id, page, total)}
        />
      );
    } else content = <PrintPage story={story} childName={settings.childName} />;
  } else if (page === '/parent') {
    content = (
      <ParentPage
        settings={settings}
        onChange={updateSettings}
        keyStore={keyStore}
        onKeyChange={() => setKeyVersion((v) => v + 1)}
        unlocked={unlocked}
        onUnlock={unlock}
        onLock={() => {
          setUnlockedUntil(0);
          notify('Grown-ups area locked');
        }}
        choices={choices}
        stories={allStories}
        favorites={favorites}
        onImport={onImport}
        onReset={onReset}
        notify={notify}
      />
    );
  } else {
    content = (
      <BuilderPage choices={choices} setChoices={setChoices} settings={settings} aiReady={aiReady} onMake={onMake} busy={gen.status === 'running'} />
    );
  }

  const fail = gen.status === 'error' ? failureMessage(gen) : null;

  return (
    <div className="app">
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>
      <Header route={page} />
      <main id="main" tabIndex={-1} className="main">
        {content}
      </main>
      <Footer />

      {approve && (
        <ApproveDialog
          settings={settings}
          keyStore={keyStore}
          request={approve}
          unlocked={unlocked}
          onUnlock={unlock}
          onSend={send}
          onClose={() => setApprove(null)}
        />
      )}

      {askGrownup && (
        <Modal title="Ask a grown-up" onClose={() => setAskGrownup(false)}>
          <p>
            To make brand-new stories, a grown-up needs to add an AI key in the Grown-ups area. Until then, there are ready-made
            stories to enjoy!
          </p>
          <div className="actions">
            <a className="btn" href="#/parent" onClick={() => setAskGrownup(false)}>
              Grown-ups area
            </a>
            <a className="btn primary" href="#/library" onClick={() => setAskGrownup(false)}>
              Read a ready-made story
            </a>
          </div>
        </Modal>
      )}

      {gen.status === 'running' && (
        <div className="making" role="dialog" aria-modal="true" aria-labelledby="making-title">
          <div className="making-card">
            <Moon phase={Math.min(0.96, 0.06 + (gen.chars || 0) / (gen.expected || 4000))} size={120} className="making-moon" />
            <h2 id="making-title">Writing your story…</h2>
            <p aria-live="polite">
              {gen.attempt > 1 ? 'Polishing it to make it just right…' : gen.chars > 0 ? 'The words are arriving. Watch the moon grow.' : 'Asking the story moon…'}
            </p>
            <button type="button" className="btn quiet" onClick={() => genCtrl.current?.abort()} autoFocus>
              <Icon name="stop" /> Stop
            </button>
          </div>
        </div>
      )}

      {fail && (
        <Modal title="Oops!" onClose={() => setGen({ status: 'idle' })}>
          <p className="big-text">{fail.kid}</p>
          {fail.detail && <p className="small muted">For grown-ups: {fail.detail}</p>}
          <div className="actions">
            <a className="btn" href="#/library" onClick={() => setGen({ status: 'idle' })}>
              Read a ready-made story
            </a>
            <button type="button" className="btn primary" onClick={() => setGen({ status: 'idle' })}>
              OK
            </button>
          </div>
        </Modal>
      )}

      <div className="toast" role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
