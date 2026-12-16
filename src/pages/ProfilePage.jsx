import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { ModeSwitchCard } from '../components/ModeSwitchCard';
import { ProfilePhotoCard } from '../components/ProfilePhotoCard';
import { StatusBanner } from '../components/StatusBanner';
import { useAuth } from '../hooks/useAuth';
import {
  DIET_OPTIONS,
  GENDER_OPTIONS,
  OCCUPATION_OPTIONS,
} from '../utils/constants';
import { formatDate } from '../utils/formatters';

function buildProfileForm(user) {
  return {
    name: user.name || '',
    gender: user.gender || '',
    diet: user.diet || '',
    occupation_category: user.occupation_category || '',
    occupation_text: user.occupation_text || '',
    hometown_city: user.hometown_city || '',
  };
}

export function ProfilePage({ onNavigate }) {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState(() => buildProfileForm(user));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleSaveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      name: form.name.trim(),
      gender: form.gender || null,
      diet: form.diet || null,
      occupation_category: form.occupation_category || null,
      occupation_text: form.occupation_text.trim() || null,
      hometown_city: form.hometown_city.trim() || null,
    };

    try {
      const updated = await api.updateMe(payload);
      setUser(updated);
      setForm(buildProfileForm(updated));
      setSuccess('Profile saved.');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyId() {
    try {
      await navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  }

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your profile</h1>
          <p className="page-subtitle">
            Keep your personal details, photo, and room-share mode up to date.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('space')}
        >
          Open My space
        </button>
      </div>

      <div className="workspace-grid">
        <div className="stack-md">
          <ProfilePhotoCard user={user} onUserUpdated={setUser} />
          <ModeSwitchCard user={user} onUserUpdated={setUser} />

          <section className="card stack-md" aria-labelledby="account-meta-heading">
            <h2 id="account-meta-heading">Account details</h2>
            <div className="field">
              <span className="field-legend">User ID</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>{user.id}</code>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopyId}
                >
                  {copiedId ? 'Copied' : 'Copy ID'}
                </button>
              </div>
            </div>
            <p className="field-hint">Joined {formatDate(user.created_at)}</p>
          </section>
        </div>

        <section className="card stack-md" aria-labelledby="edit-profile-heading">
          <div>
            <h2 id="edit-profile-heading">Personal details</h2>
            <p className="field-hint">
              These details help prospective flatmates learn about your lifestyle.
            </p>
          </div>

          <StatusBanner tone="error" message={error} onDismiss={() => setError('')} />
          <StatusBanner tone="success" message={success} onDismiss={() => setSuccess('')} />

          <form onSubmit={handleSaveProfile} className="form-grid">
            <div className="field">
              <label htmlFor="prof-name">Full name</label>
              <input
                id="prof-name"
                type="text"
                required
                maxLength={100}
                className="input"
                value={form.name}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
              />
            </div>

            <div className="field">
              <label htmlFor="prof-hometown">Hometown city</label>
              <input
                id="prof-hometown"
                type="text"
                maxLength={100}
                className="input"
                value={form.hometown_city}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, hometown_city: event.target.value }))
                }
              />
            </div>

            <div className="field">
              <label htmlFor="prof-gender">Gender</label>
              <select
                id="prof-gender"
                className="select"
                value={form.gender}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, gender: event.target.value }))
                }
              >
                <option value="">Not specified</option>
                {GENDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="prof-diet">Diet</label>
              <select
                id="prof-diet"
                className="select"
                value={form.diet}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, diet: event.target.value }))
                }
              >
                <option value="">Not specified</option>
                {DIET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="prof-occ-cat">Occupation category</label>
              <select
                id="prof-occ-cat"
                className="select"
                value={form.occupation_category}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    occupation_category: event.target.value,
                  }))
                }
              >
                <option value="">Not specified</option>
                {OCCUPATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="prof-occ-text">Role / workplace / college</label>
              <input
                id="prof-occ-text"
                type="text"
                maxLength={200}
                className="input"
                value={form.occupation_text}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, occupation_text: event.target.value }))
                }
              />
            </div>

            <div className="form-actions field-full">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving changes...' : 'Save changes'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={saving}
                onClick={() => {
                  setForm(buildProfileForm(user));
                  setError('');
                  setSuccess('');
                }}
              >
                Reset
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
