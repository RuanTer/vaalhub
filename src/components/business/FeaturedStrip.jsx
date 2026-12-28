import { useEffect, useState } from 'react';
import { staticFetch } from '../../lib/staticApi';
import BusinessCard from './BusinessCard';
import FeaturedCard from './FeaturedCard';

/**
 * Swipeable row of featured (paid) businesses, for the home page and town pages. Hidden when there are none.
 * Service pages show them through TownResults, and only the ones that offer that service.
 */
export default function FeaturedStrip({ title = 'Featured businesses', location = '' }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const p = new URLSearchParams({ limit: '12' });
    if (location) p.set('location', location);
    staticFetch(`/api/businesses/featured?${p}`).then((r) => r.json()).then((d) => setItems(d.data || [])).catch(() => {});
  }, [location]);

  if (!items.length) return null;
  return (
    <section className="py-6">
      <div className="container-page flex items-end justify-between">
        <h2 className="section-title">{title}</h2>
        <span className="text-xs font-medium text-ink-muted">Promoted</span>
      </div>
      <div className="container-page">
      {items.length === 1 && <div className="mt-3"><FeaturedCard biz={items[0]} /></div>}
      {items.length === 2 && (
        <div className="mt-3 grid grid-cols-2 gap-3 lg:max-w-2xl">
          {items.map((b) => <BusinessCard key={b.business_id} biz={b} variant="tile" featured />)}
        </div>
      )}
      {items.length > 2 && <div className="mt-3 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
        {items.map((b) => (
          <div key={b.business_id} className="w-[200px] sm:w-[230px] shrink-0 snap-start">
            <BusinessCard biz={b} variant="tile" featured />
          </div>
        ))}
      </div>}
      </div>
    </section>
  );
}
