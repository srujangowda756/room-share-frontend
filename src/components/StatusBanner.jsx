export function StatusBanner({ tone = 'info', message, onDismiss }) {
  if (!message) return null;

  const toneClass =
    tone === 'error'
      ? 'banner banner-error'
      : tone === 'success'
        ? 'banner banner-success'
        : 'banner banner-info';

  return (
    <div className={toneClass} role={tone === 'error' ? 'alert' : 'status'}>
      <span>{message}</span>
      {onDismiss ? (
        <button
          type="button"
          className="banner-close"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          Close
        </button>
      ) : null}
    </div>
  );
}
