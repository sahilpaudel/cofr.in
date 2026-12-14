import React from 'react';
import { GUIDE_FAQS } from '../../lib/seo.js';
import {
  GuideBreadcrumbs,
  GuideCardGrid,
  GuideFAQSection,
  GuideHero,
  GuideSection,
  RelatedGuides,
} from '../../components/GuideLayout.jsx';

export default function ExpenseSubscriptionGuideView() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', paddingTop: 28 }}>
      <GuideBreadcrumbs currentTitle="Expenses, Splits & Subscriptions" />

      <GuideHero
        eyebrow="Guide · Daily Cashflow & Goals"
        title="Track daily expenses, split IOUs, recurring subscriptions, and goals in one vault."
        lead="Go beyond net worth snapshots. Log daily spending with weekly and calendar insights, keep tabs on who owes you, monitor recurring subscriptions and SIPs, and link savings goals directly to your asset accounts."
        badges={[
          'Expense & calendar insights',
          'Split & IOU aging tracker',
          'Subscription renewal tracking',
          'Account-linked savings goals',
        ]}
      />

      <GuideSection
        id="cashflow-tools"
        eyebrow="Everyday finance"
        title="Four private tools for cashflow and saving"
      >
        <GuideCardGrid
          items={[
            {
              title: 'Daily expense logger & insights',
              body: 'Record expenses in seconds by category and inspect monthly accordions, weekly bars, day-of-week patterns, and daily spend heatmaps.',
            },
            {
              title: 'Split expenses & IOU aging',
              body: 'Track money lent or borrowed with friends. Aging badges highlight overdue balances at 14, 30, and 60 days, while settled IOUs stay archived.',
            },
            {
              title: 'Subscription & bill renewals',
              body: 'See monthly and yearly recurring totals across streaming, utilities, and SIPs. Scan Gmail subjects for forgotten renewals and roll due dates forward when marked paid.',
            },
            {
              title: 'Live asset-linked goals',
              body: 'Set a target amount and optional deadline, link any combination of asset accounts, and watch goal progress update automatically as balances grow.',
            },
          ]}
        />
      </GuideSection>

      <GuideFAQSection faqs={GUIDE_FAQS['/expense-subscription-tracker']} />
      <RelatedGuides currentPath="/expense-subscription-tracker" />
    </div>
  );
}
