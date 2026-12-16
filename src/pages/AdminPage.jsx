import { useEffect, useState } from 'react';
import { api, resolveAssetUrl } from '../api/client';
import { StatusBanner } from '../components/StatusBanner';
import { useAuth } from '../hooks/useAuth';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function AdminPage() {
  const { user } = useAuth();
  const [userId, setUserId] = useState('');
  const [reason, setReason] = useState('');
  const [loadingAction, setLoadingAction] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [adminUser, setAdminUser] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [isObjectUrl, setIsObjectUrl] = useState(false);

  useEffect(() => {
    return () => {
      if (isObjectUrl && photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [isObjectUrl, photoPreviewUrl]);

  function clearPhotoPreview() {
    if (isObjectUrl && photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoPreviewUrl('');
    setIsObjectUrl(false);
  }

  async function runAction(actionName, fn) {
    const trimmedId = userId.trim();
    if (!UUID_PATTERN.test(trimmedId)) {
      setError('Enter a valid user UUID first.');
      return;
    }

    setLoadingAction(actionName);
    setError('');
    setSuccess('');

    try {
      const result = await fn(trimmedId, reason.trim() || null);
      setAdminUser(result);
      setSuccess(`Action "${actionName}" completed for ${result.name}.`);
    } catch (err) {
      setError(err.message || `Failed to run "${actionName}".`);
    } finally {
      setLoadingAction('');
    }
  }

  async function handleViewPhoto() {
    const trimmedId = userId.trim();
    if (!UUID_PATTERN.test(trimmedId)) {
      setError('Enter a valid user UUID first.');
      return;
    }

    setLoadingAction('photo');
    setError('');
    setSuccess('');
    clearPhotoPreview();

    try {
      const result = await api.viewAdminUserPhoto(trimmedId);
      if (result instanceof Blob) {
        const objectUrl = URL.createObjectURL(result);
        setPhotoPreviewUrl(objectUrl);
        setIsObjectUrl(true);
        setSuccess('Loaded user photo.');
      } else if (result && typeof result === 'object') {
        const resolved = resolveAssetUrl(
          result.url || result.profile_photo_url || result.photo_url,
        );
        if (resolved) {
          setPhotoPreviewUrl(resolved);
          setIsObjectUrl(false);
          setSuccess('Loaded user photo.');
        } else {
          setSuccess('Photo endpoint responded with no image URL.');
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to load user photo.');
    } finally {
      setLoadingAction('');
    }
  }

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin moderation tools</h1>
          <p className="page-subtitle">
            Verify, block, unblock, or moderate user photos by user UUID. Requires an
            admin or moderator account.
          </p>
        </div>
      </div>

      <StatusBanner tone="error" message={error} onDismiss={() => setError('')} />
      <StatusBanner tone="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="grid-2">
        <section className="card stack-md" aria-labelledby="admin-controls-heading">
          <h2 id="admin-controls-heading">Target user</h2>

          <div className="field">
            <label htmlFor="admin-user-id">User UUID</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                id="admin-user-id"
                type="text"
                className="input"
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                style={{ flex: 1, minWidth: 220 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setUserId(user.id)}
              >
                Use my ID
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="admin-reason">Moderation reason (optional)</label>
            <textarea
              id="admin-reason"
              rows={3}
              maxLength={500}
              className="textarea"
              placeholder="Note why this action was taken"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={Boolean(loadingAction)}
              onClick={() => runAction('verify', api.verifyAdminUser)}
            >
              {loadingAction === 'verify' ? 'Verifying...' : 'Verify user'}
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={Boolean(loadingAction)}
              onClick={() => runAction('block', api.blockAdminUser)}
            >
              {loadingAction === 'block' ? 'Blocking...' : 'Block user'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={Boolean(loadingAction)}
              onClick={() => runAction('unblock', api.unblockAdminUser)}
            >
              {loadingAction === 'unblock' ? 'Unblocking...' : 'Unblock user'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={Boolean(loadingAction)}
              onClick={handleViewPhoto}
            >
              {loadingAction === 'photo' ? 'Loading...' : 'View photo'}
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={Boolean(loadingAction)}
              onClick={() =>
                runAction('remove photo', async (id, note) => {
                  const res = await api.removeAdminUserPhoto(id, note);
                  clearPhotoPreview();
                  return res;
                })
              }
            >
              {loadingAction === 'remove photo' ? 'Removing...' : 'Remove photo'}
            </button>
          </div>
        </section>

        <section className="card stack-md" aria-labelledby="admin-result-heading">
          <h2 id="admin-result-heading">Inspection result</h2>

          {adminUser ? (
            <div className="stack-md">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="pill">{adminUser.role}</span>
                <span
                  className={`pill ${
                    adminUser.phone_verified ? 'pill-accent' : 'pill-amber'
                  }`}
                >
                  {adminUser.phone_verified ? 'Verified' : 'Unverified'}
                </span>
                <span
                  className={`pill ${adminUser.is_blocked ? 'pill-danger' : 'pill-accent'}`}
                >
                  {adminUser.is_blocked ? 'Blocked' : 'Active'}
                </span>
              </div>

              <div className="stack-md" style={{ gap: 6 }}>
                <div>
                  <strong>{adminUser.name}</strong>
                </div>
                <div className="field-hint">{adminUser.email}</div>
                <div className="field-hint">Phone: {adminUser.phone}</div>
                <code style={{ fontSize: '0.78rem', wordBreak: 'break-all' }}>
                  {adminUser.id}
                </code>
              </div>
            </div>
          ) : (
            <p className="field-hint">
              Run any moderation action to inspect the target user record.
            </p>
          )}

          {photoPreviewUrl ? (
            <div className="stack-md">
              <span className="field-legend">User photo</span>
              <img
                src={photoPreviewUrl}
                alt="Moderated user profile"
                style={{
                  maxWidth: '100%',
                  maxHeight: 280,
                  objectFit: 'contain',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                }}
              />
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
