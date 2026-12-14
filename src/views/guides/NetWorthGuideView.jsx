import React from 'react';
import { ACCOUNT_TYPES } from '../../lib/accountTypes.js';
import { GUIDE_FAQS } from '../../lib/seo.js';
import {
  GuideBreadcrumbs,
  GuideCardGrid,
  GuideFAQSection,
  GuideHero,
  GuideSection,
  RelatedGuides,
} from '../../components/GuideLayout.jsx';

const TYPE_SUMMARY = {
  bank: 'Savings, current, salary, NRE/NRO accounts, and fixed deposits.',
  mutualFund: 'Equity, debt, hybrid, and ELSS mutual fund folios with units and NAV.',
  stock: 'Direct equity shares, ETFs, and demat holdings.',
  nps: 'National Pension System Tier-1 and Tier-2 retirement accounts.',
  gold: 'Physical gold, Sovereign Gold Bonds (SGB), digital gold, and gold ETFs.',
  realestate: 'Residential, commercial, or land holdings tracked at current market value.',
  crypto: 'Bitcoin, Ethereum, and digital asset holdings valued in INR.',
  cash: 'Cash in hand, wallets, and liquid emergency reserves.',
  creditCard: 'Outstanding credit card dues, limits, and payment due dates.',
  loan: 'Home loans, car loans, personal loans, and EMI balances.',
};

export default function NetWorthGuideView() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', paddingTop: 28 }}>
      <GuideBreadcrumbs currentTitle="Net Worth & Family Tracker" />

      <GuideHero
        eyebrow="Guide · Net Worth Tracker"
        title="Track your net worth and family wealth privately on your device."
        lead="Coffer brings together 10 asset and liability types into one quiet dashboard — encrypted with AES-256-GCM in your browser, with per-member family totals, zero servers, and instant XLSX/CSV or encrypted JSON export."
        badges={[
          '10 asset & liability types',
          'Family member totals',
          'AES-256-GCM vault',
          '6-digit encrypted device sync',
        ]}
      />

      <GuideSection
        id="account-types"
        eyebrow="Supported accounts"
        title="10 asset and liability types in one balance sheet"
        intro="Every account is classified as an asset or liability, grouped on your Overview and Accounts screens, and tallied into real-time net worth."
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
          {Object.entries(ACCOUNT_TYPES).map(([key, meta]) => (
            <article key={key} style={{ padding: '16px 18px', border: '1px solid var(--line)', borderRadius: 12, background: 'var(--surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <h3 style={{ fontSize: 13.5, fontWeight: 600, margin: 0 }}>{meta.label}</h3>
                <span style={{
                  fontSize: 9.5,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: meta.kind === 'asset' ? 'var(--positive)' : 'var(--negative)',
                }}>
                  {meta.kind}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-faint)', lineHeight: 1.55, margin: 0 }}>
                {TYPE_SUMMARY[key]}
              </p>
            </article>
          ))}
        </div>
      </GuideSection>

      <GuideSection
        id="family-and-sync"
        eyebrow="Family & portability"
        title="Built for individuals, households, and multiple devices"
        intro="Assign ownership to family members, move your vault between devices without an account, and export spreadsheets whenever you want."
      >
        <GuideCardGrid
          items={[
            {
              title: 'Family member net worth',
              body: 'Create profiles for spouse, parents, or children. View combined household net worth or filter accounts by individual member.',
            },
            {
              title: 'PBKDF2 + AES-256-GCM vault',
              body: 'Your vault PIN derives an encryption key via PBKDF2 (100,000 iterations, SHA-256). Each record is encrypted locally before reaching browser storage.',
            },
            {
              title: '6-digit encrypted device sync',
              body: 'Transfer your full vault to another phone or laptop using a temporary 6-digit code. Data is encrypted client-side before leaving your device and auto-expires after 5 minutes.',
            },
            {
              title: 'Encrypted JSON, XLSX & CSV',
              body: 'Download an encrypted JSON backup for migration or export an XLSX workbook / CSV ZIP containing Accounts, Transactions, and Subscriptions sheets.',
            },
          ]}
        />
      </GuideSection>

      <GuideFAQSection faqs={GUIDE_FAQS['/net-worth-tracker']} />
      <RelatedGuides currentPath="/net-worth-tracker" />
    </div>
  );
}
