import React, { createContext, useContext, useState } from 'react';

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹',   locale: 'en-IN', indianCompact: true,  label: 'Indian Rupee' },
  USD: { code: 'USD', symbol: '$',   locale: 'en-US', indianCompact: false, label: 'US Dollar' },
  EUR: { code: 'EUR', symbol: '€',   locale: 'en-IE', indianCompact: false, label: 'Euro' },
  GBP: { code: 'GBP', symbol: '£',   locale: 'en-GB', indianCompact: false, label: 'British Pound' },
  AED: { code: 'AED', symbol: 'AED ', locale: 'en-AE', indianCompact: false, label: 'UAE Dirham' },
  SGD: { code: 'SGD', symbol: 'S$',  locale: 'en-SG', indianCompact: false, label: 'Singapore Dollar' },
  CAD: { code: 'CAD', symbol: 'CA$', locale: 'en-CA', indianCompact: false, label: 'Canadian Dollar' },
  AUD: { code: 'AUD', symbol: 'A$',  locale: 'en-AU', indianCompact: false, label: 'Australian Dollar' },
  JPY: { code: 'JPY', symbol: '¥',   locale: 'ja-JP', indianCompact: false, label: 'Japanese Yen' },
};

const STORAGE_KEY = 'coffer.currency';

export function getCurrencyCode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && CURRENCIES[saved]) return saved;
  } catch {}
  return 'INR';
}

export function getCurrency() {
  return CURRENCIES[getCurrencyCode()] || CURRENCIES.INR;
}

const CurrencyContext = createContext({
  code: 'INR',
  currency: CURRENCIES.INR,
  symbol: '₹',
  setCurrency: () => {},
});

export function CurrencyProvider({ children }) {
  const [code, setCode] = useState(getCurrencyCode);

  const setCurrency = (nextCode) => {
    if (!CURRENCIES[nextCode]) return;
    try { localStorage.setItem(STORAGE_KEY, nextCode); } catch {}
    setCode(nextCode);
  };

  const currency = CURRENCIES[code] || CURRENCIES.INR;

  return (
    <CurrencyContext.Provider value={{ code, currency, symbol: currency.symbol, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
