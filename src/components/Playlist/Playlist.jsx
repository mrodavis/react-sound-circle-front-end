// src/components/Playlist/Playlist.jsx
import { useContext, useEffect, useMemo, useState } from 'react';
import styles from './Playlist.module.css';
import { api } from '../../services/api';
import { UserContext } from '../../contexts/UserContext.jsx';

const placeholder = 'https://via.placeholder.com/64?text=%E2%99%AA';

export default function Playlist() {
  const { user } = useContext(UserContext) || {};

  // Fallback: decode userId from JWT if context doesn't have it yet
  const userId = useMemo(() => {
    if (user?._id) return user._id;
    try {
      const t = localStorage.getItem('token');
      if (!t) return null;
      const payload = JSON.parse(atob((t.split('.')[1] || '').replace(/-/g, '+').replace(/_/g, '/')));
      return payload?.payload?._id || payload?._id || null;
    } catch { return null; }
  }, [user]);

  const [loading, setLoading] = useState(true);
  const [playlist, setPlaylist] = useState([]);
  const [error, setError] = useState('');

  // search state
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // quick add (brand-new track)
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');

  // load my playlist
  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        if (!userId) return;
        const items = await api.getPlaylist(userId); // GET /users/:id/jukebox
        if (!ignore) setPlaylist(Array.isArray(items) ? items : []);
      } catch (e) {
        if (!ignore) setError(e.message || 'Failed to load playlist');
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [userId]);

  // search existing tracks
  async function searchTracks(e) {
    e?.preventDefault?.();
    if (!q.trim()) return;
    setSearching(true);
    setError('');
    try {
      const data = await api.listTracks({ q, limit: 10 });
      setResults(Array.isArray(data?.items) ? data.items : []);
    } catch (e) {
      setError(e.message || 'Search failed');
    } finally {
      setSearching(false);
    }
  }

  // add existing track by id
  async function addById(trackId) {
    if (!userId) return setError('Please sign in.');
    try {
      await api.addToPlaylist(userId, { trackId });
      const items = await api.getPlaylist(userId);
      setPlaylist(Array.isArray(items) ? items : []);
    } catch (e) {
      setError(e.message || 'Failed to add');
    }
  }

  // add brand-new track (find-or-create on server)
  async function addCustom(e) {
    e?.preventDefault?.();
    if (!newTitle.trim() || !newArtist.trim()) return;
    if (!userId) return setError('Please sign in.');
    setError('');
    try {
      await api.addToPlaylist(userId, {
        track: { title: newTitle.trim(), artist: newArtist.trim() }
      });
      const items = await api.getPlaylist(userId);
      setPlaylist(Array.isArray(items) ? items : []);
      setNewTitle(''); setNewArtist('');
    } catch (e) {
      setError(e.message || 'Failed to add track');
    }
  }

  // remove from my playlist
  async function removeFromPlaylist(trackId) {
    if (!userId) return setError('Please sign in.');
    try {
      const items = await api.removeFromPlaylist(userId, trackId);
      setPlaylist(Array.isArray(items) ? items : []);
    } catch (e) {
      setError(e.message || 'Failed to remove');
    }
  }

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>Playlist</h1>

        {/* Search existing tracks */}
        <form onSubmit={searchTracks} className={styles.search}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tracks (title or artist)…"
          />
          <button type="submit" disabled={searching}>
            {searching ? 'Searching…' : 'Search'}
          </button>
        </form>
      </header>

      {error && <div className={styles.error}>{error}</div>}
      {!userId && <p className={styles.muted}>Please sign in to view and edit your playlist.</p>}

      {/* Quick Add: brand-new track */}
      {!!userId && (
        <form onSubmit={addCustom} className={styles.quickAdd}>
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New track title"
          />
          <input
            value={newArtist}
            onChange={(e) => setNewArtist(e.target.value)}
            placeholder="Artist"
          />
          <button type="submit" disabled={!newTitle.trim() || !newArtist.trim()}>
            Add Track
          </button>
        </form>
      )}

      {/* My playlist */}
      <section>
        <h2 className={styles.sectionTitle}>Your Tracks</h2>
        {loading ? (
          <p>Loading…</p>
        ) : (playlist.length === 0 ? (
          <p className={styles.muted}>No tracks yet. Search above or use “Add Track”.</p>
        ) : (
          <div className={styles.list}>
            {playlist.map((t, idx) => (
              <TrackRow
                key={t._id || t.key || idx}
                t={t}
                onRemove={() => removeFromPlaylist(t._id)}
              />
            ))}
          </div>
        ))}
      </section>

      {/* Search results */}
      {results.length > 0 && (
        <section>
          <h2 className={styles.sectionTitle}>Search Results</h2>
          <div className={styles.list}>
            {results.map((t, idx) => (
              <TrackRow
                key={t._id || t.key || idx}
                t={t}
                onAdd={() => addById(t._id)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function TrackRow({ t, onAdd, onRemove }) {
  const cover = t.coverArtUrl || placeholder;
  const canPlay = Boolean(t.soundClipUrl);
  const play = () => { if (canPlay) new Audio(t.soundClipUrl).play(); };

  return (
    <div className={styles.row}>
      <img className={styles.thumb} src={cover} alt="" />
      <div className={styles.meta}>
        <div className={styles.title}>{t.title || 'Untitled'}</div>
        <div className={styles.artist}>{t.artist || 'Unknown artist'}</div>
      </div>
      <div className={styles.actions}>
        <button onClick={play} disabled={!canPlay}>Play</button>
        {onAdd && <button onClick={onAdd}>Add</button>}
        {onRemove && <button onClick={onRemove}>Delete</button>}
      </div>
    </div>
  );
}
