import React from 'react';
import { buildErrorMailto } from '../lib/errorReport.js';

const FEATURES = [
  {
    label: 'Net worth & family tracking',
    desc: 'Track 10 account types — bank accounts, mutual funds, stocks, NPS, gold, real estate, crypto, cash, credit cards, and loans — with per-member family totals.',
  },
  {
    label: 'PDF & Gmail statement analysis',
    desc: 'Upload bank, credit card, loan, or NPS PDF statements — or fetch them via read-only Gmail OAuth — to update balances and auto-categorise transactions locally.',
  },
  {
    label: 'CDSL & NSDL CAS import',
    desc: 'Drop in your Consolidated Account Statement PDF (CDSL, NSDL, CAMS, or KFintech) to auto-populate mutual fund folios and broker demat holdings.',
  },
  {
    label: 'Expenses, splits & goals',
    desc: 'Log daily expenses by category, track IOUs and split balances with friends, and link asset accounts to visual savings goals.',
  },
  {
    label: 'Subscription tracker',
    desc: 'Track recurring bills — streaming, SIPs, utilities — detect renewals from statements or Gmail, and roll due dates forward when paid.',
  },
  {
    label: 'AES-256-GCM & device sync',
    desc: 'Everything is encrypted on-device with your vault PIN. Transfer your vault between devices with a 6-digit code or export encrypted JSON, XLSX, or CSV.',
  },
];

export default function LandingPage() {
  const hasVault = !!localStorage.getItem('coffer.vault.salt');

  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      WebkitOverflowScrolling: 'touch',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--ink)',
      color: 'var(--text)',
    }}>
      {/* Nav */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 28px',
        borderBottom: '1px solid var(--line)',
      }}>
        <a href="/" style={{ fontFamily: 'Fraunces, serif', fontSize: 22, letterSpacing: '-0.03em', textDecoration: 'none', color: 'var(--text)' }}>
          Coffer
        </a>
        <nav aria-label="Primary" style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <a href="/about" style={{ fontSize: 12, color: 'var(--text-faint)', textDecoration: 'none' }}>About</a>
          <a href="/privacy" style={{ fontSize: 12, color: 'var(--text-faint)', textDecoration: 'none' }}>Privacy</a>
          <a href="/terms"   style={{ fontSize: 12, color: 'var(--text-faint)', textDecoration: 'none' }}>Terms</a>
          <a
            href="/dashboard"
            rel="nofollow"
            style={{
              fontSize: 12, fontWeight: 500,
              padding: '6px 12px', borderRadius: 8,
              border: '1px solid var(--line)',
              color: 'var(--text)', textDecoration: 'none',
            }}
          >
            Open app →
          </a>
        </nav>
      </header>

      {/* Hero */}
      <main style={{ flex: 1 }}>
        <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 24px 40px', textAlign: 'center' }}>
          <div style={{
            display: 'inline-block', fontSize: 10, letterSpacing: '0.2em',
            textTransform: 'uppercase', color: 'var(--accent-text)',
            border: '1px solid var(--line)', borderRadius: 20,
            padding: '4px 14px', marginBottom: 28,
          }}>
            Free Wealth Management Platform · On-Device
          </div>

          <h1 style={{
            fontFamily: 'Fraunces, serif',
            fontSize: 'clamp(36px, 8vw, 72px)',
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            margin: '0 0 20px',
            maxWidth: 680,
          }}>
            Your wealth, <br />only on your device.
          </h1>

          <p style={{
            fontSize: 16, color: 'var(--text-dim)', maxWidth: 540,
            lineHeight: 1.65, margin: '0 0 36px',
          }}>
            Coffer is a free wealth management platform built to run privately on your device. Track bank accounts, mutual funds, stocks, NPS, credit cards, loans, expenses, goals, and subscriptions — AES-256 encrypted in your browser with zero servers.
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
            <a
              href="/dashboard"
              rel="nofollow"
              style={{
                display: 'inline-block',
                padding: '14px 32px', borderRadius: 12, fontSize: 15, fontWeight: 600,
                background: 'var(--text)', color: 'var(--ink)',
                textDecoration: 'none',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.opacity = '0.85'; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
            >
              {hasVault ? 'Open Coffer →' : 'Get started free →'}
            </a>
            <a
              href="/about"
              style={{
                display: 'inline-block',
                padding: '14px 24px', borderRadius: 12, fontSize: 14, fontWeight: 500,
                border: '1px solid var(--line)', color: 'var(--text-dim)',
                textDecoration: 'none',
              }}
            >
              How it works →
            </a>
          </div>

          <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 14 }}>
            No account required. Works offline after load. Data stays on your device.
          </p>

          {/* Data recency notice */}
          <div style={{
            marginTop: 28, padding: '12px 20px',
            border: '1px solid var(--line)', borderRadius: 10,
            background: 'var(--surface)', maxWidth: 480,
            fontSize: 12, color: 'var(--text-faint)', lineHeight: 1.6,
          }}>
            Data shown in Coffer reflects the last available statement or sync — not live balances. To get current figures, download a fresh statement from your bank and upload it at cofr.in.
          </div>
        </section>

        {/* Features */}
        <section aria-labelledby="features-heading" style={{ padding: '48px 24px', maxWidth: 920, margin: '0 auto', width: '100%' }}>
          <h2 id="features-heading" style={{
            fontFamily: 'Fraunces, serif', fontSize: 28, letterSpacing: '-0.03em',
            textAlign: 'center', margin: '0 0 28px', fontWeight: 400,
          }}>
            A complete wealth management platform in one quiet place
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 16,
          }}>
            {FEATURES.map(f => (
              <article key={f.label} style={{
                padding: '20px 22px',
                border: '1px solid var(--line)',
                borderRadius: 14,
                background: 'var(--surface)',
              }}>
                <h3 style={{ fontSize: 13.5, fontWeight: 600, margin: '0 0 8px' }}>{f.label}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-faint)', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </article>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <a href="/about#faq" style={{ fontSize: 13, color: 'var(--accent-text)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>
              Explore architecture, account types &amp; FAQ →
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '24px',
        borderTop: '1px solid var(--line)',
        fontSize: 11, color: 'var(--text-faint)',
        display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center',
      }}>
        <div>Built in India 💚 for the world</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', opacity: 0.7, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span>© {new Date().getFullYear()} Coffer</span>
          <span style={{ color: 'var(--line)' }}>·</span>
          <a href="/about" style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>About</a>
          <span style={{ color: 'var(--line)' }}>·</span>
          <a href="/privacy" style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>Privacy</a>
          <span style={{ color: 'var(--line)' }}>·</span>
          <a href="/terms" style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>Terms</a>
          <span style={{ color: 'var(--line)' }}>·</span>
          <a href={buildErrorMailto()} style={{ color: 'var(--text-faint)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>Report an error</a>
        </div>
      </footer>
    </div>
  );
}
