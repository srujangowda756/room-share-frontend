/**
 * Format an integer currency amount for display.
 * Falls back to an em dash when unset.
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '—';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

/**
 * Format an ISO date or datetime string into a readable local date.
 */
export function formatDate(value) {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

/**
 * Look up a human-friendly label from an options list.
 */
export function getOptionLabel(options, value, fallback = 'Not specified') {
  if (!value) return fallback;
  const match = options.find((item) => item.value === value);
  return match ? match.label : value;
}

/**
 * Parse an optional non-negative integer input string into number or null.
 */
export function parseOptionalInt(raw) {
  if (raw === '' || raw === null || raw === undefined) return null;
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  return Math.max(0, Math.round(num));
}

/**
 * Estimate per-person cost share client-side for live preview before saving.
 * Matches backend override-or-equal-split semantics.
 */
export function computeSharePreview(totalRaw, overrideRaw, headcount) {
  const overrideVal = parseOptionalInt(overrideRaw);
  if (overrideVal !== null) {
    return { share: overrideVal, isOverride: true };
  }
  const totalVal = parseOptionalInt(totalRaw);
  if (totalVal === null) {
    return { share: null, isOverride: false };
  }
  const safeCount = Math.max(1, Number(headcount) || 1);
  return {
    share: Math.round(totalVal / safeCount),
    isOverride: false,
  };
}
