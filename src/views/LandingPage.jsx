import React, { useEffect, useState } from 'react';
import PublicShell from '../components/PublicShell.jsx';
import { HOME_FAQS } from '../lib/seo.js';

const FEATURES = [
  {
    label: 'Net worth & family tracking',
    href: '/net-worth-tracker',
    linkText: 'Explore net worth tracker →',
    desc: 'Track 10 account types — bank accounts, mutual funds, stocks, NPS, gold, real estate, crypto, cash, credit cards, and loans — with per-member family totals.',
  },
  {
    label: 'PDF & Gmail statement analysis',
    href: '/statement-analyzer',
    linkText: 'Explore statement analyzer →',
    desc: 'Upload HDFC, ICICI, Kotak, Axis, DCB, credit card, loan, or KFintech/Protean NPS PDFs — or fetch via read-only Gmail OAuth — to extract balances and categories locally.',
  },
  {
    label: 'CDSL & NSDL CAS import',
    href: '/cas-import',
    linkText: 'Explore CAS import →',
    desc: 'Drop in your Consolidated Account Statement PDF (CDSL or NSDL) to auto-populate mutual fund folios and demat holdings directly in your browser.',
  },
  {
    label: 'Expenses, splits & goals',
    href: '/expense-subscription-tracker',
    linkText: 'Explore expense & goal tools →',
    desc: 'Log daily expenses by category, track IOUs and split balances with friends, and link asset accounts to visual savings goals.',
  },
  {
    label: 'Subscription tracker',
    href: '/expense-subscription-tracker',
    linkText: 'Explore subscription tracking →',
    desc: 'Track recurring bills — streaming, SIPs, utilities — detect renewals from statements or Gmail, and roll due dates forward when paid.',
  },
  {
    label: 'AES-256-GCM & device sync',
    href: '/about',
    linkText: 'Read security architecture →',
    desc: 'Everything is encrypted on-device with your vault PIN (PBKDF2 + AES-256-GCM). Sync devices with a 6-digit code or export encrypted JSON, XLSX, or CSV.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Set a local vault PIN',
    body: 'No email, phone number, or signup. Your PIN derives an AES-256-GCM key in browser memory via PBKDF2 (100,000 iterations).',
  },
  {
    step: '2',
    title: 'Import CAS or statement PDFs',
    body: 'Add accounts manually, import a CDSL or NSDL CAS PDF, or parse bank, credit card, loan, and NPS statements completely inside your browser.',
  },
  {
    step: '3',
    title: 'Track, sync, or export anytime',
    body: 'Monitor net worth, family totals, expenses, subscriptions, and goals offline — and export encrypted JSON backups or XLSX/CSV spreadsheets.',
  },
];

export default function LandingPage() {
  const [hasVault, setHasVault] = useState(false);

  useEffect(() => {
    setHasVault(!!localStorage.getItem('coffer.vault.salt'));
  }, []);

  return (
    <PublicShell currentPath="/" fullBleed>
      {/* Hero */}
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 24px 44px', textAlign: 'center' }}>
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
          fontSize: 16, color: 'var(--text-dim)', maxWidth: 560,
          lineHeight: 1.65, margin: '0 0 36px',
        }}>
          Coffer is a free wealth management platform built to run privately on your device. Track bank accounts, mutual funds, stocks, NPS, credit cards, loans, expenses, goals, and subscriptions — AES-256-GCM encrypted in your browser with zero servers.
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
            }}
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
          background: 'var(--surface)', maxWidth: 520,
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
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
            }}>
              <div>
                <h3 style={{ fontSize: 13.5, fontWeight: 600, margin: '0 0 8px' }}>{f.label}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-faint)', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
              <a href={f.href} style={{ fontSize: 12, color: 'var(--accent-text)', textDecoration: 'none', fontWeight: 500 }}>
                {f.linkText}
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" style={{ padding: '40px 24px 48px', maxWidth: 920, margin: '0 auto', width: '100%', borderTop: '1px solid var(--line)' }}>
        <h2 id="how-heading" style={{
          fontFamily: 'Fraunces, serif', fontSize: 26, letterSpacing: '-0.03em',
          textAlign: 'center', margin: '0 0 28px', fontWeight: 400,
        }}>
          Private personal finance in three steps
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {HOW_IT_WORKS.map(item => (
            <article key={item.step} style={{ padding: '20px 22px', border: '1px solid var(--line)', borderRadius: 14, background: 'var(--surface)' }}>
              <div style={{ fontSize: 11, color: 'var(--accent-text)', fontWeight: 600, marginBottom: 6 }}>Step {item.step}</div>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px' }}>{item.title}</h3>
              <p style={{ fontSize: 12.5, color: 'var(--text-faint)', lineHeight: 1.6, margin: 0 }}>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Key FAQs */}
      <section aria-labelledby="home-faq-heading" style={{ padding: '40px 24px 64px', maxWidth: 920, margin: '0 auto', width: '100%', borderTop: '1px solid var(--line)' }}>
        <h2 id="home-faq-heading" style={{
          fontFamily: 'Fraunces, serif', fontSize: 26, letterSpacing: '-0.03em',
          textAlign: 'center', margin: '0 0 24px', fontWeight: 400,
        }}>
          Common questions
        </h2>
        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, margin: 0 }}>
          {HOME_FAQS.map(f => (
            <div key={f.q} style={{ padding: '18px 20px', border: '1px solid var(--line)', borderRadius: 12, background: 'var(--surface)' }}>
              <dt style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>{f.q}</dt>
              <dd style={{ margin: 0, fontSize: 12.5, color: 'var(--text-faint)', lineHeight: 1.6 }}>{f.a}</dd>
            </div>
          ))}
        </dl>
        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <a href="/about#faq" style={{ fontSize: 13, color: 'var(--accent-text)', textDecoration: 'underline', textDecorationColor: 'var(--line)' }}>
            Explore architecture, account types &amp; all 13 FAQs →
          </a>
        </div>
      </section>
    </PublicShell>
  );
}
