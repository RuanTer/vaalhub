import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, ChevronRight, ArrowRight, BadgeCheck, MessageCircle, MapPin } from 'lucide-react';
import { buildPageMeta } from '../hooks/useSEO';
import { TOWNS, POPULAR_SERVICES } from '../config/constants';
import { serviceIcon } from '../config/serviceIcons';
import FeaturedStrip from '../components/business/FeaturedStrip';
import BusinessCard from '../components/business/BusinessCard';
import SponsorBanner from '../components/ui/SponsorBanner';
import { staticFetch } from '../lib/staticApi';

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [town, setTown] = useState('');
  const [stats, setStats] = useState(null);
  const [newest, setNewest] = useState([]);
  const [news, setNews] = useState([]);

  useEffect(() => {
    staticFetch('/api/stats').then((r) => r.json()).then(setStats).catch(() => {});
    staticFetch('/api/businesses/new?limit=6').then((r) => r.json()).then((d) => setNewest(d.data || [])).catch(() => {});
    staticFetch('/api/news?limit=3').then((r) => r.json()).then((d) => setNews(d.data || [])).catch(() => {});
  }, []);

  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('search', query.trim());
    if (town) params.set('location', town);
    navigate(`/businesses${params.toString() ? `?${params}` : ''}`);
  };

  return (
    <>
      <Helmet>
        {buildPageMeta({
          title: 'Vaal Triangle Business Directory',
          description: 'Find trusted local businesses in Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville. Plumbers, electricians, mechanics, salons and more.',
          path: '/',
        })}
      </Helmet>

      {/* Search first */}
      <section className="bg-white border-b border-black/5">
        <div className="container-page pt-7 pb-6 sm:pt-14 sm:pb-12">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-vaal-orange-50 px-3 py-1 text-[13px] font-semibold text-vaal-orange-800">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Vaal Triangle business directory
          </p>
          <h1 className="mt-3 text-[28px] leading-[1.15] sm:text-5xl font-extrabold max-w-3xl">
            Find a trusted local business in the Vaal
          </h1>
          <p className="mt-2 text-[15px] sm:text-lg text-ink-muted max-w-2xl">
            {stats?.businesses ? `${stats.businesses.toLocaleString()} businesses` : 'Local businesses'} in Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville.
          </p>

          <form onSubmit={search} className="mt-5 max-w-2xl" role="search">
            <label htmlFor="home-search" className="sr-only">What do you need?</label>
            <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white p-1.5 shadow-lift focus-within:border-vaal-orange-500">
              <Search className="ml-2.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                id="home-search"
                type="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Plumber, tyres, dentist..."
                className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-ink placeholder-gray-400 focus:outline-none"
              />
              <button type="submit" className="btn-primary min-h-[46px] px-5">Search</button>
            </div>
            <div className="mt-3 -mx-4 px-4 flex gap-2 overflow-x-auto no-scrollbar" role="radiogroup" aria-label="Town">
              {[{ name: 'All towns', value: '' }, ...TOWNS.map((t) => ({ name: t.name, value: t.name }))].map((t) => (
                <button
                  key={t.name}
                  type="button"
                  role="radio"
                  aria-checked={town === t.value}
                  onClick={() => setTown(t.value)}
                  className={town === t.value ? 'chip-active' : 'chip'}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* Popular services */}
      <section className="container-page py-7">
        <div className="flex items-end justify-between">
          <h2 className="section-title">Popular services</h2>
          <Link to="/services" className="link-more">All services <ChevronRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {POPULAR_SERVICES.map((s) => {
            const Icon = serviceIcon(s.slug);
            return (
              <Link
                key={s.slug}
                to={`/businesses/services/${s.slug}`}
                className="card flex flex-col items-center justify-center gap-2 px-2 py-4 text-center active:scale-[.97] transition-transform hover:shadow-lift"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-vaal-orange-50">
                  <Icon className="h-5 w-5 text-vaal-orange-600" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-semibold leading-tight text-ink">{s.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <FeaturedStrip title="Featured in the Vaal" />
      <SponsorBanner className="py-2" />

      {/* Towns */}
      <section className="container-page py-7">
        <h2 className="section-title">Browse by town</h2>
        <ul className="mt-3 card divide-y divide-black/5 overflow-hidden">
          {TOWNS.map((t) => (
            <li key={t.slug}>
              <Link to={t.path} className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-gray-50 active:bg-gray-100">
                <span>
                  <span className="block text-[15px] font-semibold">{t.name}</span>
                  {stats?.byTown?.[t.name] > 0 && (
                    <span className="block text-[13px] text-ink-muted">{stats.byTown[t.name]} businesses listed</span>
                  )}
                </span>
                <ChevronRight className="h-5 w-5 text-gray-300" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Recently added */}
      {newest.length > 0 && (
        <section className="container-page py-7">
          <div className="flex items-end justify-between">
            <h2 className="section-title">Recently added</h2>
            <Link to="/businesses" className="link-more">Full directory <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {newest.map((b) => <BusinessCard key={b.business_id} biz={b} />)}
          </div>
        </section>
      )}

      {/* For owners */}
      <section className="container-page py-7">
        <div className="rounded-3xl bg-ink p-6 sm:p-10 text-white">
          <h2 className="text-2xl font-bold text-white">Own a business in the Vaal?</h2>
          <p className="mt-2 text-[15px] text-white/75 max-w-xl">Your basic listing is free. Claim it to get the verified badge, or get featured at the top of your service and town pages.</p>
          <ul className="mt-4 space-y-2 text-[15px] text-white/85">
            <li className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-vaal-orange-400" aria-hidden="true" />Verified badge once you claim it</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-5 w-5 text-vaal-orange-400" aria-hidden="true" />Customers call or WhatsApp you in one tap</li>
          </ul>
          <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <Link to="/add-business" className="btn-primary">List your business free</Link>
            <Link to="/advertise" className="btn border border-white/25 text-white hover:bg-white/10">Get featured</Link>
          </div>
        </div>
      </section>

      {/* Business news, only when there is some */}
      {news.length > 0 && (
        <section className="container-page py-7">
          <div className="flex items-end justify-between">
            <h2 className="section-title">Local business news</h2>
            <Link to="/news" className="link-more">More <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {news.map((n) => (
              <Link key={n.news_id} to={`/news/${n.slug || n.news_id}`} className="card block p-4 hover:shadow-lift">
                <p className="text-xs font-medium text-ink-muted">{n.area || 'Vaal Triangle'}{n.publish_date ? `, ${String(n.publish_date).slice(0, 10)}` : ''}</p>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug line-clamp-2">{n.headline}</h3>
                {n.summary && <p className="mt-1.5 text-[13px] text-ink-muted line-clamp-2">{n.summary}</p>}
                <span className="link-more mt-2">Read <ArrowRight className="h-4 w-4" /></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
