import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import { POPULAR_SERVICES } from '../config/constants';
import { serviceIcon } from '../config/serviceIcons';
import { staticFetch } from '../lib/staticApi';
import BusinessCard from './business/BusinessCard';
import FeaturedStrip from './business/FeaturedStrip';

/** Top of every town page: search the town, pick a service, see well-reviewed businesses. */
export default function TownBusinessStrip({ townName, townSlug }) {
  const navigate = useNavigate();
  const [count, setCount] = useState(null);
  const [top, setTop] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    staticFetch(`/api/businesses?location=${encodeURIComponent(townName)}&limit=500`)
      .then((r) => r.json())
      .then((d) => {
        setCount(d.total ?? null);
        const ranked = [...(d.data || [])]
          .filter((b) => b.logo_url || b.google_photo_url)
          .sort((a, b) => (b.google_rating || 0) * Math.log10((b.google_review_count || 0) + 10)
            - (a.google_rating || 0) * Math.log10((a.google_review_count || 0) + 10));
        setTop(ranked.slice(0, 6));
      })
      .catch(() => {});
  }, [townName]);

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams({ location: townName });
    if (q.trim()) p.set('search', q.trim());
    navigate(`/businesses?${p}`);
  };

  return (
    <>
      <section className="bg-white border-b border-black/5">
        <div className="container-page py-6 sm:py-10">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-vaal-orange-700">Town guide</p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold">{townName} businesses</h1>
          <p className="mt-1 text-[15px] text-ink-muted">
            {count ? `${count.toLocaleString()} local businesses listed in ${townName}.` : `Local businesses in ${townName}.`}
          </p>
          <form onSubmit={search} role="search" className="mt-4 max-w-xl">
            <label htmlFor="town-search" className="sr-only">Search {townName}</label>
            <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white p-1.5 focus-within:border-vaal-orange-500">
              <Search className="ml-2.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input id="town-search" type="search" enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)}
                placeholder={`Search ${townName}`} className="min-w-0 flex-1 bg-transparent py-2.5 text-base focus:outline-none" />
              <button type="submit" className="btn-primary min-h-[44px] px-4">Search</button>
            </div>
          </form>
        </div>
      </section>

      <section className="container-page pt-6">
        <h2 className="section-title">Services in {townName}</h2>
        <div className="mt-3 -mx-4 px-4 flex gap-2.5 overflow-x-auto no-scrollbar snap-x sm:mx-0 sm:px-0 sm:grid sm:grid-cols-4 lg:grid-cols-6 sm:overflow-visible">
          {POPULAR_SERVICES.map((s) => {
            const Icon = serviceIcon(s.slug);
            return (
              <Link key={s.slug} to={`/businesses/services/${s.slug}/${townSlug}`}
                className="card flex w-[104px] shrink-0 snap-start flex-col items-center gap-2 px-2 py-3.5 text-center active:scale-[.97] transition-transform hover:shadow-lift sm:w-auto">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-vaal-orange-50">
                  <Icon className="h-5 w-5 text-vaal-orange-600" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-semibold leading-tight">{s.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <FeaturedStrip title={`Featured in ${townName}`} location={townName} />

      {top.length > 0 && (
        <section className="container-page py-6">
          <div className="flex items-end justify-between">
            <h2 className="section-title">Well reviewed in {townName}</h2>
            <Link to={`/businesses?location=${encodeURIComponent(townName)}`} className="link-more">See all <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            {top.map((b) => <BusinessCard key={b.business_id} biz={b} />)}
          </div>
        </section>
      )}
    </>
  );
}
