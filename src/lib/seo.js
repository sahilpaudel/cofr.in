export const SITE_URL = 'https://cofr.in';
export const SITE_NAME = 'Coffer';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

export const PUBLIC_SEO = {
  '/': {
    title: 'Coffer — Free Wealth Management Platform & Net Worth Tracker',
    description:
      'A free wealth management platform that runs privately on your device. Track net worth, bank accounts, mutual funds, stocks, NPS, cards, loans, and goals.',
    canonical: `${SITE_URL}/`,
    robots: 'index, follow',
    ogType: 'website',
  },
  '/about': {
    title: 'About Coffer — Free Wealth Management Platform & Security FAQ',
    description:
      'Explore Coffer, a free on-device wealth management platform with 10 account types, local PDF statement analysis, CAS import, and AES-256 encryption.',
    canonical: `${SITE_URL}/about`,
    robots: 'index, follow',
    ogType: 'website',
  },
  '/privacy': {
    title: 'Privacy Policy — Coffer',
    description:
      'Coffer Privacy Policy: all financial data stays encrypted in your browser with no server database, no cross-site tracking cookies, and optional read-only Gmail access.',
    canonical: `${SITE_URL}/privacy`,
    robots: 'index, follow',
    ogType: 'website',
  },
  '/terms': {
    title: 'Terms of Service — Coffer',
    description:
      'Terms of Service for Coffer (cofr.in), a free, open-source, on-device personal wealth tracker released under the MIT Licence.',
    canonical: `${SITE_URL}/terms`,
    robots: 'index, follow',
    ogType: 'website',
  },
};

export const VIEW_TITLES = {
  dashboard:     'Overview — Coffer',
  accounts:      'Accounts — Coffer',
  expenses:      'Expenses — Coffer',
  goals:         'Goals — Coffer',
  subscriptions: 'Subscriptions — Coffer',
  insurance:     'Insurance — Coffer',
  statements:    'Statements — Coffer',
  statement:     'Statement Report — Coffer',
  import:        'Import CAS — Coffer',
  about:         PUBLIC_SEO['/about'].title,
  privacy:       PUBLIC_SEO['/privacy'].title,
  terms:         PUBLIC_SEO['/terms'].title,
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

/**
 * Sync document head metadata (title, description, canonical, robots, OG/Twitter)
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
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', pub.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', pub.description);
    return;
  }

  document.title = (view && VIEW_TITLES[view]) || `${SITE_NAME} — Private Wealth Tracker`;
  setMeta('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow');
  setLink('canonical', `${SITE_URL}${normalized}`);
}
