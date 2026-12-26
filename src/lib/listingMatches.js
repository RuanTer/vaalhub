import { useEffect, useState } from 'react';
import { staticFetch } from './staticApi';

/** Listings whose name looks like what the owner is typing. */
export function useListingMatches(name, limit = 5) {
  const q = name.trim();
  const [found, setFound] = useState({ q: '', items: [] });
  useEffect(() => {
    if (q.length < 3) return undefined;
    let alive = true;
    const t = setTimeout(() => {
      staticFetch(`/api/businesses/by-name?name=${encodeURIComponent(q)}&limit=${limit}`)
        .then((r) => r.json()).then((d) => { if (alive) setFound({ q, items: d.data || [] }); }).catch(() => {});
    }, 200);
    return () => { alive = false; clearTimeout(t); };
  }, [q, limit]);
  return { items: q.length >= 3 && found.q === q ? found.items : [], done: found.q === q };
}

/** Listings that already use this phone number. */
export function usePhoneMatches(phone) {
  const digits = phone.replace(/\D/g, '').slice(-9);
  const [found, setFound] = useState({ digits: '', items: [] });
  useEffect(() => {
    if (digits.length !== 9) return undefined;
    let alive = true;
    const t = setTimeout(() => {
      staticFetch(`/api/businesses/by-phone?phone=${digits}`)
        .then((r) => r.json()).then((d) => { if (alive) setFound({ digits, items: d.data || [] }); }).catch(() => {});
    }, 300);
    return () => { alive = false; clearTimeout(t); };
  }, [digits]);
  return digits.length === 9 && found.digits === digits ? found.items : [];
}
