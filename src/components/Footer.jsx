import React from 'react';
import { buildErrorMailto } from '../lib/errorReport.js';

export default function Footer({ onAbout, onReportError }) {
  return (
    <footer className="footer">
      <div className="footer-inner" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6 }}>
        <div className="flex items-center gap-2" style={{ justifyContent: 'center' }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--positive)', display: 'inline-block', flexShrink: 0,
          }} />
          All data stored locally · never leaves this device
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>
          Built in India 💚 for the world 
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-faint)', opacity: 0.6, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span>© {new Date().getFullYear()} Coffer · v0.1</span>
          {onAbout && (
            <>
              <span style={{ color: 'var(--line)' }}>·</span>
              <button
                onClick={onAbout}
                style={{ fontSize: 11, color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}
              >
                About
              </button>
            </>
          )}
          <span style={{ color: 'var(--line)' }}>·</span>
          <a href="/privacy" style={{ fontSize: 11, color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>
            Privacy
          </a>
          <span style={{ color: 'var(--line)' }}>·</span>
          <a href="/terms" style={{ fontSize: 11, color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>
            Terms
          </a>
          <span style={{ color: 'var(--line)' }}>·</span>
          {onReportError ? (
            <button
              onClick={onReportError}
              style={{ fontSize: 11, color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}
            >
              Report an error
            </button>
          ) : (
            <a
              href={buildErrorMailto()}
              style={{ fontSize: 11, color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}
            >
              Report an error
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
