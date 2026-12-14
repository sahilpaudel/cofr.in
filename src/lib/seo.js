export const SITE_URL = 'https://cofr.in';
export const SITE_NAME = 'Coffer';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const REPO_URL = 'https://github.com/sahilpaudel/cofr.in';
export const SEO_LASTMOD = '2026-12-14';

export const PUBLIC_SEO = {
  '/': {
    title: 'Coffer — Free Wealth Management Platform & Private Net Worth Tracker',
    description:
      'A free wealth management platform that runs privately on your device. Track net worth, bank accounts, mutual funds, stocks, NPS, cards, loans, and goals.',
    canonical: `${SITE_URL}/`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'Coffer — Free Wealth Management Platform & Private Net Worth Tracker',
    changefreq: 'weekly',
    priority: '1.0',
  },
  '/net-worth-tracker': {
    title: 'Private Net Worth & Family Wealth Tracker — Coffer',
    description:
      'Track net worth across 10 asset and liability types including bank accounts, mutual funds, stocks, NPS, gold, real estate, crypto, cards, and loans on-device.',
    canonical: `${SITE_URL}/net-worth-tracker`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'Coffer Private Net Worth and Family Wealth Tracker',
    changefreq: 'monthly',
    priority: '0.9',
  },
  '/cas-import': {
    title: 'CDSL & NSDL CAS Import — Mutual Fund & Demat Tracker | Coffer',
    description:
      'Import CDSL and NSDL Consolidated Account Statement (CAS) PDFs directly in your browser. Auto-populate mutual fund folios and demat holdings with zero server uploads.',
    canonical: `${SITE_URL}/cas-import`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'Coffer CDSL and NSDL CAS Import Tool',
    changefreq: 'monthly',
    priority: '0.9',
  },
  '/statement-analyzer': {
    title: 'Free PDF Bank, Credit Card & NPS Statement Analyzer | Coffer',
    description:
      'Analyze HDFC, ICICI, Kotak, Axis, DCB Bank, credit card, loan, and KFintech or Protean NPS PDF statements locally in your browser or via read-only Gmail sync.',
    canonical: `${SITE_URL}/statement-analyzer`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'Coffer Local PDF Statement Analyzer',
    changefreq: 'monthly',
    priority: '0.9',
  },
  '/expense-subscription-tracker': {
    title: 'Private Expense, Split IOU & Subscription Tracker | Coffer',
    description:
      'Log daily expenses, track split IOUs, detect recurring subscriptions and SIP renewals, and link savings goals to asset accounts — encrypted locally with AES-256-GCM.',
    canonical: `${SITE_URL}/expense-subscription-tracker`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'Coffer Expense, Split IOU, Subscription and Goal Tracker',
    changefreq: 'monthly',
    priority: '0.8',
  },
  '/about': {
    title: 'About Coffer — Free Wealth Management Platform & Security FAQ',
    description:
      'Explore Coffer, a free on-device wealth management platform with 10 account types, local PDF statement analysis, CAS import, and AES-256-GCM encryption.',
    canonical: `${SITE_URL}/about`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'About Coffer — Architecture, Features, and Security FAQ',
    changefreq: 'monthly',
    priority: '0.9',
  },
  '/privacy': {
    title: 'Privacy Policy — Coffer',
    description:
      'Coffer Privacy Policy: all financial data stays encrypted in your browser with no server database, no cross-site tracking cookies, and optional read-only Gmail access.',
    canonical: `${SITE_URL}/privacy`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'Coffer Privacy Policy',
    changefreq: 'yearly',
    priority: '0.4',
  },
  '/terms': {
    title: 'Terms of Service — Coffer',
    description:
      'Terms of Service for Coffer (cofr.in), a free, open-source, on-device personal wealth tracker released under the MIT Licence.',
    canonical: `${SITE_URL}/terms`,
    robots: 'index, follow',
    ogType: 'website',
    ogAlt: 'Coffer Terms of Service',
    changefreq: 'yearly',
    priority: '0.4',
  },
};

export const PUBLIC_PATHS = new Set(Object.keys(PUBLIC_SEO));

export const VIEW_TITLES = {
  dashboard: 'Overview — Coffer',
  accounts: 'Accounts — Coffer',
  expenses: 'Expenses — Coffer',
  goals: 'Goals — Coffer',
  subscriptions: 'Subscriptions — Coffer',
  insurance: 'Insurance — Coffer',
  statements: 'Statements — Coffer',
  statement: 'Statement Report — Coffer',
  import: 'Import CAS — Coffer',
  about: PUBLIC_SEO['/about'].title,
  privacy: PUBLIC_SEO['/privacy'].title,
  terms: PUBLIC_SEO['/terms'].title,
};

export const FAQS = [
  {
    q: 'Is Coffer a completely free wealth management platform?',
    a: 'Yes. Coffer is a 100% free, open-source personal wealth management platform with no subscriptions, no paywalls, and no cloud accounts. Everything runs locally on your device.',
  },
  {
    q: 'What happens if I clear my browser data?',
    a: "Your encrypted data is stored in browser storage. Clearing it will erase everything permanently. Export a backup from the top bar regularly — it's a single encrypted JSON file you can re-import on any device or browser.",
  },
  {
    q: 'Can I access Coffer on multiple devices?',
    a: "Yes — use Device Sync (the repeat icon in the top bar). Generate a 6-digit code on the source device, enter it on the target, and your full vault transfers in seconds. Alternatively, export a backup from one device and import it on another. Either way, the two copies are independent after the transfer; updating one doesn't automatically update the other.",
  },
  {
    q: 'What encryption does Coffer use?',
    a: 'AES-256-GCM with a key derived from your vault PIN via PBKDF2 (100,000 iterations, SHA-256 HMAC). Each record is encrypted independently. The derived key is held only in memory and is cleared when you close the tab.',
  },
  {
    q: 'Is the vault data safe during device sync?',
    a: 'Yes. Before anything leaves your device, the vault is encrypted with AES-256-GCM using a key derived from the 6-digit code via PBKDF2 (100,000 iterations). The relay only receives ciphertext — Cloudflare cannot read your data. The encrypted blob is keyed only by the code, auto-deleted after 5 minutes, and no account, identity, or IP is attached to it. The decryption key exists only on the two devices that know the code.',
  },
  {
    q: "What if I try to import someone else's backup?",
    a: "Coffer detects vault mismatches by comparing the encrypted salt in the backup against the one on your device. If they differ, import is blocked and you're shown a warning. You can download your current data first, then choose to erase and import — after which you'll need the original backup's PIN to unlock.",
  },
  {
    q: 'Does the Gmail sync store my emails?',
    a: 'No. Gmail sync uses a standard OAuth flow (read-only scope). It fetches only the matching statement email for the selected account, extracts and parses the PDF attachment locally in your browser, then discards everything. Your Gmail credentials are never stored.',
  },
  {
    q: "What's the difference between the two export formats?",
    a: 'Migration (JSON) is an encrypted full backup intended for restoring Coffer on another device — it requires your vault PIN to use. Personal Analysis (XLSX or CSV) is an unencrypted spreadsheet for offline analysis in Excel, Google Sheets, or Numbers; it contains all your accounts, transactions, and subscriptions in three sheets.',
  },
  {
    q: 'What is a CAS and how do I import it?',
    a: 'A Consolidated Account Statement (CAS) is issued by CDSL or NSDL and lists all your mutual fund folios and demat holdings in one PDF. Go to the Import screen, pick the CAS option, and upload the PDF. Coffer will auto-create accounts for each fund folio and demat entry.',
  },
  {
    q: 'Is there a mobile app?',
    a: 'Coffer runs in any modern browser. On iOS and Android you can add it to your home screen (via Share → Add to Home Screen on iOS, or the browser menu on Android) for a native app-like experience.',
  },
  {
    q: 'What if I forget my vault PIN?',
    a: 'Without your vault PIN the encrypted data cannot be decrypted — there is no "forgot PIN" flow. If you have a recent backup export and remember the PIN you used when exporting, you can use "Clear all data" and re-import. Otherwise the data is unrecoverable.',
  },
  {
    q: 'Are statement PDFs sent to any server?',
    a: 'Never. PDFs are processed entirely inside your browser using the pdf.js library. Text is extracted locally, parsed locally, and stored locally in encrypted form. No file is uploaded anywhere.',
  },
  {
    q: 'Can I use Coffer offline?',
    a: 'Yes. Once the page has loaded, Coffer works completely offline. The only features that require internet are Gmail sync (fetching a statement email) and the initial page load.',
  },
];

export const HOME_FAQS = [
  FAQS[0],
  FAQS[3],
  FAQS[8],
  FAQS[11],
];

export const GUIDE_FAQS = {
  '/net-worth-tracker': [
    FAQS[0],
    {
      q: 'What asset and liability types can I track in Coffer?',
      a: 'Coffer supports 10 account types: bank accounts, mutual funds, stocks, NPS (Tier-1 and Tier-2), gold, real estate, crypto, cash, credit cards, and loans — with individual and combined family net worth totals.',
    },
    FAQS[2],
    FAQS[7],
  ],
  '/cas-import': [
    FAQS[8],
    {
      q: 'Which CAS formats are supported?',
      a: 'Coffer parses CDSL and NSDL Consolidated Account Statement (CAS) PDFs directly in your browser using pdf.js, including mutual fund folios and demat holdings.',
    },
    {
      q: 'Can Coffer fetch my CDSL CAS from Gmail?',
      a: 'Yes. If you authorize optional read-only Gmail access (gmail.readonly), Coffer can locate your latest CAS statement email, extract the PDF attachment locally in your browser, and never upload your file or credentials.',
    },
    FAQS[11],
  ],
  '/statement-analyzer': [
    FAQS[11],
    {
      q: 'Which bank, card, and NPS statement PDFs are supported?',
      a: 'Coffer includes tailored parsing for HDFC, ICICI, Kotak Mahindra, Axis, and DCB Bank consolidated statements, HDFC credit card statements, loan statements, and NPS statements from both KFintech (KCRA) and Protean CRA (NSDL).',
    },
    {
      q: 'How does Coffer handle password-protected statement PDFs?',
      a: 'When a PDF requires a password, Coffer prompts you locally, decrypts it in-browser, and can save the password encrypted under a device-local AES-256-GCM key so future imports for that account unlock smoothly.',
    },
    FAQS[6],
  ],
  '/expense-subscription-tracker': [
    {
      q: 'How does split and IOU tracking work in Coffer?',
      a: 'You can log shared expenses as lent or borrowed, monitor aging with automatic day badges, and mark IOUs as settled while keeping an archived history.',
    },
    {
      q: 'Can Coffer detect recurring subscriptions automatically?',
      a: 'Yes. You can add recurring bills, SIPs, or utilities manually, or scan statements and read-only Gmail subjects to identify recurring charges and advance renewal dates when paid.',
    },
    {
      q: 'How do financial goals stay updated?',
      a: 'Each goal links to one or more asset accounts in your vault, so goal progress updates automatically whenever linked account balances change.',
    },
    FAQS[12],
  ],
};

export const GUIDE_HOWTOS = {
  '/cas-import': {
    name: 'How to import a CDSL or NSDL CAS PDF into Coffer',
    description: 'Parse your Consolidated Account Statement PDF locally in your browser without uploading financial data.',
    steps: [
      'Open Coffer and unlock or create your on-device vault PIN.',
      'Navigate to the Import screen and select the CAS PDF option.',
      'Upload your CDSL or NSDL CAS PDF (or fetch it from read-only Gmail), enter the PDF password if locked, and confirm to populate your mutual fund and demat accounts.',
    ],
  },
  '/statement-analyzer': {
    name: 'How to analyze a bank, credit card, loan, or NPS PDF statement locally',
    description: 'Extract balances, due dates, and categorized transactions inside your browser using pdf.js.',
    steps: [
      'Select an account in Coffer or open the Statements view.',
      'Upload a statement PDF from your device or fetch the latest matching statement via optional read-only Gmail OAuth.',
      'Review the extracted summary, category breakdown, and payment modes (UPI, card, NEFT, ATM), and apply the updated balance or credit card due amount to your account.',
    ],
  },
};

function faqEntity(items) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function buildRouteJsonLd(routePath) {
  const normalized = routePath.replace(/\/$/, '') || '/';
  const meta = PUBLIC_SEO[normalized];
  if (!meta) return '';

  const websiteId = `${SITE_URL}/#website`;
  const appId = `${SITE_URL}/#webapp`;
  const publisher = {
    '@type': 'Person',
    name: 'Sahil Paudel',
    url: SITE_URL,
  };

  if (normalized === '/') {
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': websiteId,
            name: SITE_NAME,
            alternateName: ['Coffer Wealth Management Platform', 'Free Wealth Management Platform'],
            url: `${SITE_URL}/`,
            description: meta.description,
            inLanguage: 'en',
            publisher,
          },
          {
            '@type': 'WebApplication',
            '@id': appId,
            name: SITE_NAME,
            alternateName: ['Coffer Wealth Management Platform', 'Free Wealth Management Platform'],
            url: `${SITE_URL}/`,
            description:
              'Free, private, on-device personal wealth management platform — track net worth, bank accounts, mutual funds, stocks, NPS, credit cards, loans, expenses, goals, and subscriptions with AES-256-GCM encryption.',
            applicationCategory: 'FinanceApplication',
            applicationSubCategory: 'PersonalFinanceApplication',
            keywords:
              'free wealth management platform, private net worth tracker, on-device finance tracker, CDSL CAS import, NSDL CAS import, PDF bank statement analyzer, NPS tracker, subscription tracker',
            operatingSystem: 'Any',
            browserRequirements: 'Requires JavaScript. Works in modern desktop and mobile browsers.',
            softwareVersion: '0.1.0',
            inLanguage: 'en',
            isAccessibleForFree: true,
            license: 'https://opensource.org/licenses/MIT',
            codeRepository: REPO_URL,
            countriesSupported: 'IN',
            screenshot: OG_IMAGE_URL,
            author: publisher,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR',
            },
            featureList: [
              'Free personal wealth management platform',
              'Net worth tracking across 10 asset and liability types',
              'Family member net worth breakdown',
              'PDF and Gmail bank, credit card, loan, and NPS statement analysis',
              'CDSL and NSDL Consolidated Account Statement (CAS) import',
              'Expense logging, insights, and split/IOU tracking',
              'Recurring subscription detection and renewal tracking',
              'Financial goal tracking linked to asset accounts',
              'AES-256-GCM on-device vault encryption and 6-digit encrypted device sync',
              'Encrypted JSON backup and XLSX/CSV spreadsheet export',
            ],
          },
          faqEntity(HOME_FAQS),
        ],
      },
      null,
      2
    );
  }

  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${meta.canonical}#webpage`,
      name: meta.title,
      url: meta.canonical,
      description: meta.description,
      inLanguage: 'en',
      dateModified: SEO_LASTMOD,
      isPartOf: { '@id': websiteId },
      about: { '@id': appId },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: meta.title, item: meta.canonical },
      ],
    },
  ];

  if (normalized === '/about') {
    graph.push(faqEntity(FAQS));
  } else if (GUIDE_FAQS[normalized]) {
    graph.push(faqEntity(GUIDE_FAQS[normalized]));
  }

  if (GUIDE_HOWTOS[normalized]) {
    const howto = GUIDE_HOWTOS[normalized];
    graph.push({
      '@type': 'HowTo',
      name: howto.name,
      description: howto.description,
      step: howto.steps.map((text, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text,
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

function setMeta(selector, attrName, attrVal, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeLink(rel) {
  document.head.querySelector(`link[rel="${rel}"]`)?.remove();
}

function setJsonLd(jsonStr) {
  let el = document.head.querySelector('script[type="application/ld+json"]');
  if (!jsonStr) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.setAttribute('type', 'application/ld+json');
    document.head.appendChild(el);
  }
  el.textContent = jsonStr;
}

/**
 * Sync document head metadata (title, description, canonical, robots, OG/Twitter, JSON-LD)
 * for the active route. Protected app routes default to noindex, nofollow.
 */
export function applyRouteSeo(path, view = null) {
  if (typeof document === 'undefined') return;
  const normalized = path.replace(/\/$/, '') || '/';
  const pub = PUBLIC_SEO[normalized];

  if (pub) {
    document.title = pub.title;
    setMeta('meta[name="description"]', 'name', 'description', pub.description);
    setMeta('meta[name="robots"]', 'name', 'robots', pub.robots);
    setLink('canonical', pub.canonical);
    setMeta('meta[property="og:type"]', 'property', 'og:type', pub.ogType);
    setMeta('meta[property="og:url"]', 'property', 'og:url', pub.canonical);
    setMeta('meta[property="og:title"]', 'property', 'og:title', pub.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', pub.description);
    setMeta('meta[property="og:image"]', 'property', 'og:image', OG_IMAGE_URL);
    setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', pub.ogAlt);
    setMeta('meta[name="twitter:url"]', 'name', 'twitter:url', pub.canonical);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', pub.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', pub.description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', OG_IMAGE_URL);
    setMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', pub.ogAlt);
    setJsonLd(buildRouteJsonLd(normalized));
    return;
  }

  document.title = (view && VIEW_TITLES[view]) || `${SITE_NAME} — Private Wealth Tracker`;
  setMeta('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow');
  removeLink('canonical');
  setJsonLd('');
}
