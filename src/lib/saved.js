import { useSyncExternalStore } from 'react';

/** Businesses a visitor saved. Kept only on their own phone or computer; nothing is sent anywhere. */
const KEY = 'vaalhub_saved';
const listeners = new Set();

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}
let ids = typeof window === 'undefined' ? [] : read();
const tell = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === KEY) { ids = read(); tell(); } });
}

export function toggleSaved(id) {
  ids = ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids];
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* private browsing: kept until the page closes */ }
  tell();
}

export function useSaved() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => ids, () => ids);
}
