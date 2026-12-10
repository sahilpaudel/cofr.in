export const SUPPORT_EMAIL = 'sahilpaudel@gmail.com';

export function buildErrorReportText({ error, info, note = '' } = {}) {
  const lines = [
    note ? note.trim() : 'Describe what you were doing when the issue happened:',
    '',
    '--- Technical details (no financial data included) ---',
    `Page: ${typeof window !== 'undefined' ? window.location.pathname : 'unknown'}`,
    `Time: ${new Date().toISOString()}`,
    `Browser: ${typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'}`,
  ];

  if (error) {
    const msg = error?.message || String(error);
    lines.push(`Error: ${msg}`);
    if (error?.stack) {
      lines.push('', 'Stack:', String(error.stack).split('\n').slice(0, 6).join('\n'));
    }
  }

  if (info?.componentStack) {
    lines.push('', 'Component:', String(info.componentStack).trim().split('\n').slice(0, 6).join('\n'));
  }

  return lines.join('\n');
}

export function buildErrorMailto({ error, info, note = '' } = {}) {
  const subject = error
    ? `Coffer Error Report: ${String(error?.message || error).slice(0, 60)}`
    : 'Coffer Issue / Error Report';
  const body = buildErrorReportText({ error, info, note });
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
