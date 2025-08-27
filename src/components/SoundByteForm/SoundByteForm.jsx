// src/components/SoundByteForm/SoundByteForm.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from './SoundByteForm.module.css';
import { api } from '../../services/api';

const EMPTY = {
  artist: '',
  title: '',
  album: '',           // UI-only; not sent to API
  url: '',
  coverArtUrl: '',
  genre: '',
  caption: '',         // <-- use caption, not notes/text
};

export default function SoundByteForm() {
  const { soundByteId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(!!soundByteId);
  const [error, setError] = useState('');

  // Load existing SoundByte when editing
  useEffect(() => {
    let ignore = false;

    async function load() {
      if (!soundByteId) return;
      try {
        const s = await api.getSoundByte(soundByteId); // auth-protected
        if (ignore) return;
        setFormData({
          artist: s.artist || '',
          title: s.title || '',
          album: '', // no album on BE; keep as UI field only
          url: s.soundClipUrl || s.sourceUrl || '',
          coverArtUrl: s.coverArtUrl || '',
          genre: s.genre || '',
          caption: s.caption || '',
        });
      } catch (e) {
        if (!ignore) setError(e.message || 'Failed to load SoundByte');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
      setFormData(EMPTY);
    };
  }, [soundByteId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      caption: formData.caption.trim(),
      track: {
        title: formData.title.trim(),
        artist: formData.artist.trim(),
        soundClipUrl: formData.url.trim() || undefined,
        coverArtUrl: formData.coverArtUrl.trim() || undefined,
        genre: formData.genre.trim() || undefined,
      },
    };

    try {
      if (soundByteId) {
        await api.updateSoundByte(soundByteId, payload);
      } else {
        await api.createSoundByte(payload);
      }
      navigate('/'); // go back to feed (or wherever you want)
    } catch (e) {
      setError(e.message || 'Failed to save SoundByte');
    }
  };

  const disabled =
    !formData.title.trim() || !formData.artist.trim() || !formData.caption.trim();

  return (
    <main className={styles.container}>
      <h1>{soundByteId ? 'Edit SoundByte' : 'New SoundByte'}</h1>

      {error && <div style={{ color: '#b91c1c', marginBottom: 12 }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="artist-input">Artist</label>
        <input
          required
          type="text"
          name="artist"
          id="artist-input"
          value={formData.artist}
          onChange={handleChange}
        />

        <label htmlFor="title-input">Title</label>
        <input
          required
          type="text"
          name="title"
          id="title-input"
          value={formData.title}
          onChange={handleChange}
        />

        <label htmlFor="album-input">Album (optional)</label>
        <input
          type="text"
          name="album"
          id="album-input"
          value={formData.album}
          onChange={handleChange}
        />

        <label htmlFor="url-input">Audio URL (optional)</label>
        <input
          type="url"
          name="url"
          id="url-input"
          placeholder="https://…"
          value={formData.url}
          onChange={handleChange}
        />

        <label htmlFor="coverArtUrl-input">Cover Art URL (optional)</label>
        <input
          type="url"
          name="coverArtUrl"
          id="coverArtUrl-input"
          placeholder="https://…"
          value={formData.coverArtUrl}
          onChange={handleChange}
        />

        <label htmlFor="genre-input">Genre (optional)</label>
        <input
          type="text"
          name="genre"
          id="genre-input"
          value={formData.genre}
          onChange={handleChange}
        />

        <label htmlFor="caption-input">Caption</label>
        <textarea
          required
          name="caption"
          id="caption-input"
          rows={4}
          value={formData.caption}
          onChange={handleChange}
        />

        <button type="submit" disabled={disabled}>
          {loading ? 'Saving…' : 'SUBMIT'}
        </button>
      </form>
    </main>
  );
}
