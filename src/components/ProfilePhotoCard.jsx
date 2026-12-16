import { useId, useRef, useState } from 'react';
import { api, resolveAssetUrl } from '../api/client';
import {
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_SIZE_BYTES,
} from '../utils/constants';
import { StatusBanner } from './StatusBanner';

export function ProfilePhotoCard({ user, onUserUpdated }) {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const photoSrc = resolveAssetUrl(
    user.profile_photo_thumb_url || user.profile_photo_url,
  );
  const initials = (user.name || 'R')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  async function handleUpload(event) {
    event.preventDefault();
    if (!selectedFile) {
      setError('Choose an image file before uploading.');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const updated = await api.uploadPhoto(selectedFile);
      onUserUpdated(updated);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setSuccess('Profile photo updated.');
    } catch (err) {
      setError(err.message || 'Failed to upload photo.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="card stack-md" aria-labelledby="photo-heading">
      <div className="profile-summary-row">
        <div className="avatar-frame">
          {user.has_profile_photo && photoSrc ? (
            <img src={photoSrc} alt={`${user.name} profile`} />
          ) : (
            <span aria-hidden="true">{initials || 'R'}</span>
          )}
        </div>
        <div>
          <h2 id="photo-heading">{user.name}</h2>
          <p className="field-hint">{user.email}</p>
          <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span
              className={`pill ${user.phone_verified ? 'pill-accent' : 'pill-amber'}`}
            >
              {user.phone_verified ? 'Phone verified' : 'Verification pending'}
            </span>
          </div>
        </div>
      </div>

      <StatusBanner tone="error" message={error} onDismiss={() => setError('')} />
      <StatusBanner tone="success" message={success} onDismiss={() => setSuccess('')} />

      <form onSubmit={handleUpload} className="stack-md">
        <div className="field">
          <label htmlFor={inputId}>Profile photo</label>
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="input"
            onChange={(event) => {
              const file = event.target.files?.[0] || null;
              if (file && !ALLOWED_PHOTO_MIME_TYPES.includes(file.type)) {
                setSelectedFile(null);
                setError('Please choose a JPEG, PNG, WebP, or GIF image.');
                event.target.value = '';
                return;
              }
              if (file && file.size > MAX_PHOTO_SIZE_BYTES) {
                setSelectedFile(null);
                setError('Image must be 5 MB or smaller.');
                event.target.value = '';
                return;
              }
              setSelectedFile(file);
              setError('');
            }}
          />
        </div>
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-secondary btn-sm"
            disabled={uploading || !selectedFile}
          >
            {uploading ? 'Uploading...' : 'Upload photo'}
          </button>
        </div>
      </form>
    </section>
  );
}
