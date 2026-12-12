import { useState } from 'react';
import { api } from '../api/client';
import { MODES } from '../utils/constants';
import { StatusBanner } from './StatusBanner';

export function ModeSwitchCard({ user, onUserUpdated }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSelectMode(nextMode) {
    if (saving || nextMode === user.mode) return;
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await api.updateMode(nextMode);
      onUserUpdated(updated);
      const chosen = MODES.find((m) => m.value === nextMode);
      setSuccess(`Mode switched to ${chosen ? chosen.label : nextMode}.`);
    } catch (err) {
      setError(err.message || 'Could not update your mode.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card stack-md" aria-labelledby="mode-heading">
      <div>
        <h2 id="mode-heading">Current mode</h2>
        <p className="field-hint">
          Switch between looking for a room and hosting a shared flat anytime.
        </p>
      </div>

      <StatusBanner tone="error" message={error} onDismiss={() => setError('')} />
      <StatusBanner tone="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="stack-md" role="group" aria-label="Account mode">
        {MODES.map((option) => {
          const isSelected = user.mode === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={saving}
              aria-pressed={isSelected}
              onClick={() => handleSelectMode(option.value)}
              className="card-subtle"
              style={{
                textAlign: 'left',
                borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                background: isSelected ? 'var(--accent-soft)' : 'var(--surface-subtle)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <strong style={{ color: 'var(--ink)' }}>{option.label}</strong>
                {isSelected ? <span className="pill pill-accent">Active</span> : null}
              </div>
              <p className="field-hint" style={{ marginTop: 4 }}>
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
