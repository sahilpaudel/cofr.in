import React, { useState } from 'react';
import ModalShell from './ModalShell.jsx';
import { Icon } from '../icons/Icon.jsx';
import { SUPPORT_EMAIL, buildErrorMailto, buildErrorReportText } from '../lib/errorReport.js';

export default function ReportErrorModal({ onClose }) {
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const mailtoHref = buildErrorMailto({ note });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildErrorReportText({ note }));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <ModalShell onClose={onClose} maxWidth={480}>
      <div className="modal-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, border: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--negative)',
          }}>
            <Icon name="alert" size={16} stroke={1.6} />
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 2 }}>Support</div>
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 20, letterSpacing: '-0.02em', margin: 0 }}>
              Report an error
            </h2>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close" style={{ color: 'var(--text-faint)', padding: 4 }}>
          <Icon name="close" size={16} stroke={1.5} />
        </button>
      </div>

      <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.6, margin: 0 }}>
          Spotted a bug or something broken? This opens your email app to{' '}
          <span style={{ color: 'var(--text)' }}>{SUPPORT_EMAIL}</span> with your page route and browser info — no financial data is ever included.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label className="field-label" htmlFor="report-error-note">What happened? (optional)</label>
          <textarea
            id="report-error-note"
            rows={4}
            placeholder="e.g. Clicked on a statement and the page froze…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid var(--line)',
              borderRadius: 10,
              background: 'var(--surface-2)',
              color: 'var(--text)',
              fontSize: 13.5,
              resize: 'vertical',
            }}
          />
        </div>
      </div>

      <div className="modal-footer">
        <button
          type="button"
          className="btn-ghost"
          onClick={handleCopy}
          style={{ fontSize: 12 }}
        >
          {copied ? '✓ Copied' : 'Copy details'}
        </button>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <a
            href={mailtoHref}
            className="btn-primary"
            onClick={onClose}
            style={{ textDecoration: 'none' }}
          >
            <Icon name="mail" size={14} stroke={1.8} />
            Email {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </ModalShell>
  );
}
