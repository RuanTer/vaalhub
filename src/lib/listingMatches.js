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
