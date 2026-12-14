import React from 'react';
import { GUIDE_FAQS, GUIDE_HOWTOS } from '../../lib/seo.js';
import {
  GuideBreadcrumbs,
  GuideCardGrid,
  GuideFAQSection,
  GuideHero,
  GuideSection,
  GuideSteps,
  RelatedGuides,
} from '../../components/GuideLayout.jsx';

export default function CasImportGuideView() {
  const howto = GUIDE_HOWTOS['/cas-import'];
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', paddingTop: 28 }}>
      <GuideBreadcrumbs currentTitle="CDSL & NSDL CAS Import" />

      <GuideHero
        eyebrow="Guide · CAS Import"
        title="Import CDSL & NSDL CAS PDFs without uploading your portfolio."
        lead="Drop in your Consolidated Account Statement (CAS) PDF from CDSL or NSDL and Coffer parses your mutual fund folios and demat holdings directly inside your browser using pdf.js — no server uploads, no PAN sharing, and no third-party aggregator logins."
        badges={[
          'CDSL & NSDL CAS PDFs',
          'Mutual fund folios & demat',
          '100% in-browser via pdf.js',
          'Optional read-only Gmail fetch',
        ]}
      />

      <GuideSection
        id="how-it-works"
        eyebrow="Step by step"
        title={howto.name}
        intro={howto.description}
      >
        <GuideSteps
          steps={howto.steps.map((text, idx) => ({
            title: ['Unlock your local vault', 'Choose CAS PDF or Gmail fetch', 'Review and import holdings'][idx],
            body: text,
          }))}
        />
      </GuideSection>

      <GuideSection
        id="cas-features"
        eyebrow="Capabilities"
        title="What Coffer extracts from your CAS statement"
      >
        <GuideCardGrid
          items={[
            {
              title: 'CDSL & NSDL format detection',
              body: 'Automatically detects CDSL and NSDL Consolidated Account Statement PDFs and extracts demat account valuations and mutual fund folio balances.',
            },
            {
              title: 'Per-family-member scoping',
              body: 'Import a CAS for yourself or a family member. Deduplication stays scoped to the selected owner so household portfolios stay cleanly separated.',
            },
            {
              title: 'No double counting',
              body: 'When an aggregate Mutual Fund Folios (CAS) entry is imported, Coffer reconciles existing imported fund entries for the same owner so totals remain accurate.',
            },
            {
              title: 'Password-protected PDF support',
              body: 'Decrypt PAN/DOB-locked CAS PDFs locally in memory. Your password and extracted holdings never leave your browser.',
            },
          ]}
        />
      </GuideSection>

      <GuideFAQSection faqs={GUIDE_FAQS['/cas-import']} />
      <RelatedGuides currentPath="/cas-import" />
    </div>
  );
}
