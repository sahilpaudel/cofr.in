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

export default function StatementAnalyzerGuideView() {
  const howto = GUIDE_HOWTOS['/statement-analyzer'];
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', paddingTop: 28 }}>
      <GuideBreadcrumbs currentTitle="PDF Statement Analyzer" />

      <GuideHero
        eyebrow="Guide · Statement Analyzer"
        title="Analyze bank, credit card, loan, and NPS PDF statements locally."
        lead="Extract opening and closing balances, credit card total due and due dates, NPS valuations, and categorized transactions right in your browser — with zero server uploads and optional read-only Gmail statement sync."
        badges={[
          'HDFC · ICICI · Kotak · Axis · DCB',
          'KFintech & Protean NPS',
          'UPI, Card, NEFT & ATM breakdown',
          'Zero server PDF uploads',
        ]}
      />

      <GuideSection
        id="supported-statements"
        eyebrow="Supported formats"
        title="Built for Indian bank, card, loan, and NPS PDFs"
        intro="Coffer reconstructs PDF table rows locally with pdf.js and matches statement ownership via the last 4 account digits before updating your balances."
      >
        <GuideCardGrid
          items={[
            {
              title: 'Bank account statements',
              body: 'Supports HDFC, ICICI (Cr/Dr and DATE MODE layouts), Kotak Mahindra, Axis Bank, and DCB Bank consolidated balance-only statements.',
            },
            {
              title: 'Credit card statements',
              body: 'Parses HDFC and standard credit card PDFs for total amount due, minimum due, due date, credit limits, and itemized card spend.',
            },
            {
              title: 'NPS Tier-1 & Tier-2 statements',
              body: 'Extracts contributions, valuation, and statement period from both KFintech (KCRA) and Protean CRA (NSDL) NPS statements.',
            },
            {
              title: 'Loan & spending insights',
              body: 'Tracks loan statement summaries and automatically categorizes transactions into Food, Travel, Shopping, Utilities, and payment modes (UPI, POS, ATM, NEFT).',
            },
          ]}
        />
      </GuideSection>

      <GuideSection
        id="how-to-analyze"
        eyebrow="Workflow"
        title={howto.name}
        intro={howto.description}
      >
        <GuideSteps
          steps={howto.steps.map((text, idx) => ({
            title: ['Pick an account or open Statements', 'Upload PDF or sync via Gmail', 'Verify summary and apply balance'][idx],
            body: text,
          }))}
        />
      </GuideSection>

      <GuideFAQSection faqs={GUIDE_FAQS['/statement-analyzer']} />
      <RelatedGuides currentPath="/statement-analyzer" />
    </div>
  );
}
