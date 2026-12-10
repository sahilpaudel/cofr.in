import React, { createContext, useContext, useState } from 'react';

const PrivacyContext = createContext({
  hidden: false,
  toggleHidden: () => {},
  mask: (v) => v,
});

const STORAGE_KEY = 'hide_amounts';

export function PrivacyProvider({ children }) {
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
  });

  const toggleHidden = () => {
    setHidden((prev) => {
      const next = !prev;
      try { localStorage.setItem(STORAGE_KEY, next ? '1' : '0'); } catch {}
      return next;
    });
  };

  const mask = (formatted) => {
    if (!hidden) return formatted;
    if (formatted == null || formatted === '—' || formatted === '–') return formatted;
    const str = String(formatted);
    if (str.startsWith('−') || str.startsWith('-')) return '−₹••••';
    if (str.startsWith('+')) return '+₹••••';
    return '₹••••';
  };

  return (
    <PrivacyContext.Provider value={{ hidden, toggleHidden, mask }}>
      {children}
    </PrivacyContext.Provider>
  );
}

export function usePrivacy() {
  return useContext(PrivacyContext);
}
