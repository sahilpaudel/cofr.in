import React from 'react';

const RELATED_GUIDES = [
  { href: '/net-worth-tracker', title: 'Net Worth & Family Tracker', desc: '10 asset and liability types, family totals, and encrypted sync.' },
  { href: '/cas-import', title: 'CDSL & NSDL CAS Import', desc: 'Parse Consolidated Account Statement PDFs locally in-browser.' },
  { href: '/statement-analyzer', title: 'PDF Statement Analyzer', desc: 'Analyze bank, credit card, loan, and NPS statements with zero uploads.' },
  { href: '/expense-subscription-tracker', title: 'Expenses, Splits & Subscriptions', desc: 'Daily expense insights, split IOUs, renewals, and linked goals.' },
];

export function GuideBreadcrumbs({ currentTitle }) {
  return (
    <nav aria-label="Breadcrumb" style={{ fontSize: 11.5, color: 'var(--text-faint)', marginBottom: 20, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <a href="/" style={{ color: 'var(--text-faint)', textDecoration: 'none' }}>Coffer</a>
      <span aria-hidden="true">/</span>
      <span style={{ color: 'var(--text-dim)' }}>{currentTitle}</span>
    </nav>
  );
}

export function GuideHero({ eyebrow, title, lead, badges = [] }) {
  return (
    <section style={{ paddingTop: 40, paddingBottom: 48, borderBottom: '1px solid var(--line)' }}>
      <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--accent-text)', marginBottom: 12 }}>
        {eyebrow}
      </div>
      <h1 style={{
        fontFamily: 'Fraunces, serif',
        fontSize: 'clamp(32px, 5vw, 54px)',
        letterSpacing: '-0.035em',
        lineHeight: 1.08,
        margin: '0 0 18px',
        maxWidth: 740,
      }}>
        {title}
      </h1>
      <p style={{ fontSize: 15.5, color: 'var(--text-dim)', lineHeight: 1.7, maxWidth: 640, margin: '0 0 28px' }}>
        {lead}
      </p>
      {badges.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
          {badges.map((b) => (
            <span key={b} style={{
              fontSize: 11.5,
              padding: '5px 12px',
              borderRadius: 20,
              border: '1px solid var(--line)',
              color: 'var(--text-dim)',
              background: 'var(--surface)',
            }}>
              {b}
            </span>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <a
          href="/dashboard"
          rel="nofollow"
          style={{
            display: 'inline-block',
            padding: '12px 26px',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 600,
            background: 'var(--text)',
            color: 'var(--ink)',
            textDecoration: 'none',
          }}
        >
          Open Coffer free →
        </a>
        <a
          href="/about"
          style={{
            display: 'inline-block',
            padding: '12px 20px',
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 500,
            border: '1px solid var(--line)',
            color: 'var(--text-dim)',
            textDecoration: 'none',
          }}
        >
          Security architecture →
        </a>
      </div>
    </section>
  );
}

export function GuideSection({ id, eyebrow, title, intro, children }) {
  return (
    <section id={id} style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1px solid var(--line)' }}>
      {eyebrow && (
        <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10 }}>
          {eyebrow}
        </div>
      )}
      <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 28, letterSpacing: '-0.03em', margin: '0 0 12px', lineHeight: 1.15 }}>
        {title}
      </h2>
      {intro && (
        <p style={{ fontSize: 14, color: 'var(--text-dim)', lineHeight: 1.7, maxWidth: 620, margin: '0 0 28px' }}>
          {intro}
        </p>
      )}
      {children}
    </section>
  );
}

export function GuideCardGrid({ items }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
      {items.map((item) => (
        <article key={item.title} style={{ padding: '20px', border: '1px solid var(--line)', borderRadius: 14, background: 'var(--surface)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text)' }}>{item.title}</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-faint)', lineHeight: 1.65, margin: 0 }}>{item.body}</p>
        </article>
      ))}
    </div>
  );
}

export function GuideSteps({ steps }) {
  return (
    <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 680 }}>
      {steps.map((s, i) => (
        <li key={s.title} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: '18px 20px', border: '1px solid var(--line)', borderRadius: 12, background: 'var(--surface)' }}>
          <span style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            flexShrink: 0,
            background: 'var(--accent-bg)',
            color: 'var(--accent-bg-text)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Fraunces, serif',
            fontSize: 14,
            fontWeight: 600,
          }}>
            {i + 1}
          </span>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px', color: 'var(--text)' }}>{s.title}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-faint)', lineHeight: 1.65, margin: 0 }}>{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function GuideFAQSection({ faqs }) {
  if (!faqs?.length) return null;
  return (
    <section id="faq" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1px solid var(--line)' }}>
      <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10 }}>
        Frequently asked questions
      </div>
      <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 28, letterSpacing: '-0.03em', margin: '0 0 24px', lineHeight: 1.15 }}>
        Questions &amp; answers
      </h2>
      <dl style={{ margin: 0, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {faqs.map((f) => (
          <div key={f.q} style={{ padding: '18px 20px', border: '1px solid var(--line)', borderRadius: 12, background: 'var(--surface)' }}>
            <dt style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>{f.q}</dt>
            <dd style={{ margin: 0, fontSize: 13, color: 'var(--text-faint)', lineHeight: 1.65 }}>{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function RelatedGuides({ currentPath }) {
  const others = RELATED_GUIDES.filter((g) => g.href !== currentPath);
  return (
    <section style={{ paddingTop: 48, paddingBottom: 64 }}>
      <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10 }}>
        Explore more
      </div>
      <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 24, letterSpacing: '-0.03em', margin: '0 0 20px' }}>
        More Coffer guides
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        {others.map((g) => (
          <a
            key={g.href}
            href={g.href}
            style={{
              display: 'block',
              padding: '18px 20px',
              border: '1px solid var(--line)',
              borderRadius: 12,
              background: 'var(--surface)',
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>{g.title} →</div>
            <div style={{ fontSize: 12, color: 'var(--text-faint)', lineHeight: 1.55 }}>{g.desc}</div>
          </a>
        ))}
      </div>
    </section>
  );
}
