// INR-first formatters. Lakh/Crore aware.

export function fmtINR(n, opts = {}) {
  const { compact = false, sign = false } = opts;
  if (n == null || isNaN(n)) return '—';
  const abs = Math.abs(n);
  let body;
  if (compact && abs >= 1_00_00_000) {
    body = (n / 1_00_00_000).toFixed(2) + ' Cr';
  } else if (compact && abs >= 1_00_000) {
    body = (n / 1_00_000).toFixed(2) + ' L';
  } else {
    body = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
  }
  const prefix = n < 0 ? '−' : sign ? '+' : '';
  return `${prefix}₹${body.replace('-', '')}`;
}

// Compact single-line format for tight spaces: ₹1.2k, ₹12k, ₹1.2L, ₹1.2Cr
export function fmtCompactINR(n) {
  if (!n) return '–';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(1)}Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(1)}L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(abs >= 1e4 ? 0 : 1)}k`;
  return `${sign}₹${Math.round(abs)}`;
}

export function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Short "12 Jun" style for cards and inline displays
export function fmtDateShort(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
