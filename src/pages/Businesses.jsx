import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { BadgeCheck, ChevronDown, Plus, MapPin } from 'lucide-react';
import { buildPageMeta } from '../hooks/useSEO';
import { TOWNS } from '../config/constants';
import BusinessCard from '../components/business/BusinessCard';
import SponsorBanner from '../components/ui/SponsorBanner';
import { staticFetch } from '../lib/staticApi';
import SearchBox from '../components/ui/SearchBox';
import { trackSearch } from '../lib/track';

const STEP = 20;
const CATEGORIES = ['Accommodation', 'Automotive', 'Beauty & Wellness', 'Community', 'Construction', 'Education', 'Entertainment', 'Healthcare', 'Industrial', 'Professional Services', 'Restaurant', 'Retail', 'Service'];

// Remembers how many results were showing, so Back returns to the same place in the list.
const shownMemory = new Map();

function readFilters(search) {
  const p = new URLSearchParams(search);
  return {
    location: p.get('location') || '',
    category: p.get('category') || '',
    search: p.get('search') || p.get('q') || '',
    tag: p.get('tag') || '',
    verified: p.get('verified') === '1',
  };
}

export default function Businesses() {
  const location = useLocation();
  const navigate = useNavigate();
  const filters = useMemo(() => readFilters(location.search), [location.search]);
  const filterKey = JSON.stringify(filters);

  // Local text while typing; follows the address when filters change elsewhere (e.g. Clear all).
  const [typed, setTyped] = useState({ for: filters.search, value: filters.search });
  const text = typed.for === filters.search ? typed.value : filters.search;
  const setText = (value) => setTyped({ for: filters.search, value });

  // How many results to show. Remembered per search so Back lands on the same spot.
  const [more, setMore] = useState({ key: filterKey, n: shownMemory.get(filterKey) || STEP });
  const shown = more.key === filterKey ? more.n : (shownMemory.get(filterKey) || STEP);
  const showMore = () => setMore({ key: filterKey, n: shown + STEP });

  const [result, setResult] = useState({ key: '', items: [], total: 0, error: null, meta: {} });
  const requestKey = `${filterKey}|${shown}`;
  const loading = result.key !== requestKey;
  const { items, total, error, meta = {} } = result;
  const [tags, setTags] = useState([]);
  const debounce = useRef(null);

  // Filters live in the address, so links can be shared and Back works.
  const setFilter = (patch) => {
    const next = { ...filters, ...patch };
    const p = new URLSearchParams();
    if (next.search) p.set('search', next.search);
    if (next.location) p.set('location', next.location);
    if (next.category) p.set('category', next.category);
    if (next.tag) p.set('tag', next.tag);
    if (next.verified) p.set('verified', '1');
    const qs = p.toString();
    navigate(`/businesses${qs ? `?${qs}` : ''}`, { replace: true, preventScrollReset: true });
  };

  useEffect(() => { shownMemory.set(filterKey, shown); }, [filterKey, shown]);

  useEffect(() => {
    staticFetch('/api/business-tags').then((r) => r.json()).then((d) => setTags(d.popular || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    const p = new URLSearchParams({ status: 'published', limit: String(shown), offset: '0' });
    if (filters.location) p.set('location', filters.location);
    if (filters.category) p.set('category', filters.category);
    if (filters.search) p.set('search', filters.search);
    if (filters.tag) p.set('tag', filters.tag);
    if (filters.verified) p.set('verified', '1');
    staticFetch(`/api/businesses?${p}`)
      .then((r) => r.json())
      .then((d) => { if (alive) setResult({ key: requestKey, items: d.data || [], total: d.total || 0, error: null, meta: d.search || {} }); })
      .catch(() => { if (alive) setResult({ key: requestKey, items: [], total: 0, error: 'The directory could not load. Please check your connection and try again.', meta: {} }); });
    return () => { alive = false; };
  }, [requestKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!filters.search || loading) return undefined;
    const t = setTimeout(() => trackSearch(filters.search, total, filters.location), 1500);
    return () => clearTimeout(t);
  }, [filters.search, filters.location, total, loading]);

  const onType = (v) => {
    setText(v);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => setFilter({ search: v.trim() }), 300);
  };

  const active = [filters.location, filters.category, filters.search, filters.tag, filters.verified].filter(Boolean).length;
  const searchTown = !filters.location && meta.town && !meta.widened ? meta.town : '';
  const heading = [filters.search && `"${filters.search}"`, filters.category, filters.location && `in ${filters.location}`].filter(Boolean).join(' ');

  return (
    <div>
      <Helmet>
        {buildPageMeta({
          title: filters.location ? `Businesses in ${filters.location}` : 'Business Directory: Vaal Triangle',
          description: 'Search local businesses across Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville: trades, health, cars, food, shops and professional services.',
          path: '/businesses',
        })}
      </Helmet>

      {/* Search and filters stay at the top while scrolling */}
      <div className="sticky top-[100px] z-30 border-b border-black/5 bg-canvas/95 backdrop-blur">
        <div className="container-page pt-3 pb-2.5">
          <h1 className="sr-only">Vaal Triangle business directory</h1>
          <SearchBox
            id="dir-search"
            value={text}
            onChange={onType}
            onSubmit={(v) => { clearTimeout(debounce.current); setText(v); setFilter({ search: v }); }}
            location={filters.location}
            placeholder="Search name, service or keyword"
          />

          <div className="mt-2.5 -mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <label className={`relative ${filters.category ? 'chip-active' : 'chip'} pr-8`}>
              <span>{filters.category || 'Category'}</span>
              <ChevronDown className="absolute right-2.5 h-4 w-4" aria-hidden="true" />
              <select
                value={filters.category}
                onChange={(e) => setFilter({ category: e.target.value })}
                className="absolute inset-0 opacity-0 cursor-pointer"
                aria-label="Category"
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => setFilter({ verified: !filters.verified })} className={filters.verified ? 'chip-active' : 'chip'} aria-pressed={filters.verified}>
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />Verified
            </button>
            <span className="h-6 w-px shrink-0 bg-black/10" aria-hidden="true" />
            {TOWNS.map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setFilter({ location: filters.location === t.name ? '' : t.name })}
                className={filters.location === t.name ? 'chip-active' : 'chip'}
                aria-pressed={filters.location === t.name}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-page py-4">
        {tags.length > 0 && !filters.search && (
          <div className="-mx-4 px-4 mb-3 flex gap-1.5 overflow-x-auto no-scrollbar" aria-label="Popular searches">
            {tags.slice(0, 16).map((t) => (
              <button
                key={t.tag}
                type="button"
                onClick={() => setFilter({ tag: filters.tag === t.tag ? '' : t.tag })}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium ${
                  filters.tag === t.tag ? 'bg-vaal-orange-600 text-white' : 'bg-white text-ink-soft border border-black/5'
                }`}
              >
                {t.tag}
              </button>
            ))}
          </div>
        )}

        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm text-ink-muted" aria-live="polite">
            {loading && !items.length ? 'Loading...' : `${total.toLocaleString()} ${total === 1 ? 'business' : 'businesses'}${heading ? ` for ${heading}` : ''}`}
          </p>
          {active > 0 && (
            <button type="button" onClick={() => navigate('/businesses', { replace: true })} className="text-sm font-semibold text-vaal-orange-700">
              Clear all
            </button>
          )}
        </div>

        {!loading && filters.search && (meta.corrected || meta.widened || meta.loose || searchTown) && (
          <div className="mb-3 space-y-1.5 text-sm">
            {meta.corrected && (
              <p className="text-ink-soft">Showing results for <button type="button" onClick={() => setFilter({ search: meta.corrected })} className="font-semibold text-vaal-orange-700 underline underline-offset-2">{meta.corrected}</button></p>
            )}
            {meta.widened && <p className="text-ink-soft">Nothing for that in {meta.town} yet, so these are from the rest of the Vaal.</p>}
            {meta.loose && !meta.widened && <p className="text-ink-soft">No business matches every word. These are the closest matches.</p>}
            {searchTown && (
              <p className="flex flex-wrap items-center gap-2 text-ink-soft">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{searchTown} and businesses serving the whole Vaal</span>
                <button type="button" onClick={() => setFilter({ location: searchTown })} className="font-semibold text-vaal-orange-700">Only {searchTown}</button>
              </p>
            )}
          </div>
        )}

        {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}

        {!error && !loading && items.length === 0 && (
          <div className="card p-8 text-center">
            <h2 className="text-lg font-semibold">No businesses match that</h2>
            <p className="mt-1 text-sm text-ink-muted">Try a simpler word, like the service you need ("plumber", "tyres"), or clear the filters.</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-2 justify-center">
              {active > 0 && <button type="button" onClick={() => navigate('/businesses', { replace: true })} className="btn-secondary">Clear filters</button>}
              <Link to="/add-business" className="btn-primary"><Plus className="h-4 w-4" />Add a business</Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((b) => <BusinessCard key={b.business_id} biz={b} />)}
        </div>

        {items.length < total && (
          <div className="mt-5 flex flex-col items-center gap-2">
            <button type="button" onClick={showMore} disabled={loading} className="btn-secondary w-full sm:w-auto sm:px-10">
              {loading ? 'Loading...' : `Show more (${(total - items.length).toLocaleString()} left)`}
            </button>
          </div>
        )}

        <div className="mt-8 space-y-3">
          <SponsorBanner className="!px-0" />
          <div className="card flex items-center justify-between gap-3 p-4">
            <p className="text-[15px]"><span className="font-semibold">Missing a business?</span> <span className="text-ink-muted">Listing is free.</span></p>
            <Link to="/add-business" className="btn-primary shrink-0 min-h-[40px] px-4 text-sm">Add it</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
