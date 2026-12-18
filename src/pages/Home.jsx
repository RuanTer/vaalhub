import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { TOWNS, POPULAR_SERVICES } from '../config/constants';
import FeaturedMarquee from '../components/ui/FeaturedMarquee';
import SponsorBanner from '../components/ui/SponsorBanner';
import NewsletterSignupBar from '../components/ui/NewsletterSignupBar';
import { staticFetch } from '../lib/staticApi';

const SITE_URL = 'https://vaalhub.co.za';

function slugify(text = '') {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'business';
}

function mediaUrl(url) {
  if (!url || url.startsWith('/api/')) return null;
  return url.startsWith('http') ? url : `${SITE_URL}${url}`;
}

function SmallBusinessCard({ biz }) {
  const img = mediaUrl(biz.logo_url) || mediaUrl(biz.google_photo_url);
  return (
    <Link
      to={`/businesses/${biz.business_id}/${slugify(biz.business_name)}`}
      className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col"
    >
      <div className="h-32 bg-gray-50 flex items-center justify-center overflow-hidden">
        {img ? (
          <img src={img} alt={biz.business_name} loading="lazy" className="max-h-full max-w-full object-contain p-3"
               onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ) : (
          <span className="text-4xl text-gray-300 font-bold">{(biz.business_name || '?').charAt(0)}</span>
        )}
      </div>
      <div className="p-4 flex-1">
        <h3 className="font-semibold text-gray-900 group-hover:text-vaal-orange-600 line-clamp-2">{biz.business_name}</h3>
        <p className="text-xs text-gray-500 mt-1">{biz.category}{biz.location ? ` · ${biz.location}` : ''}</p>
      </div>
    </Link>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [town, setTown] = useState('');
  const [stats, setStats] = useState(null);
  const [newest, setNewest] = useState([]);
  const [news, setNews] = useState([]);

  useEffect(() => {
    staticFetch('/api/stats').then((r) => r.json()).then(setStats).catch(() => {});
    staticFetch('/api/businesses/new?limit=8').then((r) => r.json()).then((d) => setNewest(d.data || [])).catch(() => {});
    staticFetch('/api/news?limit=3').then((r) => r.json()).then((d) => setNews(d.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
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

      {/* ── 1. Search first ───────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
            Find trusted local businesses in the <span className="text-vaal-orange-500">Vaal Triangle</span>
          </h1>
          <p className="mt-4 text-gray-300 text-base sm:text-lg">
            {stats?.businesses ? `${stats.businesses.toLocaleString()} businesses` : 'Local businesses'} across Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville.
          </p>
          <form onSubmit={handleSearch} className="mt-8 bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-xl">
            <label htmlFor="home-search" className="sr-only">What do you need?</label>
            <input
              id="home-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What do you need? e.g. plumber, tyres, dentist"
              className="flex-1 px-4 py-3 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-vaal-orange-500"
            />
            <label htmlFor="home-town" className="sr-only">Town</label>
            <select
              id="home-town"
              value={town}
              onChange={(e) => setTown(e.target.value)}
              className="sm:w-48 px-4 py-3 rounded-xl text-gray-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-vaal-orange-500"
            >
              <option value="">All towns</option>
              {TOWNS.map((t) => <option key={t.slug} value={t.name}>{t.name}</option>)}
            </select>
            <button type="submit" className="px-8 py-3 bg-vaal-orange-500 hover:bg-vaal-orange-600 text-white font-semibold rounded-xl transition-colors">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* ── 2. Popular services ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Popular services</h2>
          <Link to="/services" className="text-sm font-medium text-vaal-orange-600 hover:text-vaal-orange-700">All services →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {POPULAR_SERVICES.map((s) => (
            <Link
              key={s.slug}
              to={`/businesses/services/${s.slug}`}
              className="flex flex-col items-center justify-center gap-2 p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-vaal-orange-300 hover:shadow-md transition-all text-center"
            >
              <span className="text-2xl" aria-hidden="true">{s.icon}</span>
              <span className="text-sm font-medium text-gray-800">{s.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 3. Featured (paid) businesses ─────────────────────────── */}
      <FeaturedMarquee title="Featured Vaal businesses" />
      <SponsorBanner />

      {/* ── 4. Browse by town ─────────────────────────────────────── */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by town</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {TOWNS.map((t) => (
              <Link
                key={t.slug}
                to={t.path}
                className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-vaal-orange-300 hover:shadow-md transition-all"
              >
                <span className="block font-semibold text-gray-900">{t.name}</span>
                <span className="block text-xs text-gray-500 mt-1">Businesses in {t.name} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. New in the Vaal ────────────────────────────────────── */}
      {newest.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Recently added</h2>
            <Link to="/businesses" className="text-sm font-medium text-vaal-orange-600 hover:text-vaal-orange-700">Full directory →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {newest.map((b) => <SmallBusinessCard key={b.business_id} biz={b} />)}
          </div>
        </section>
      )}

      {/* ── 6. For business owners ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-2xl bg-gradient-to-r from-vaal-orange-500 to-vaal-orange-600 text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold">Own a business in the Vaal?</h2>
            <p className="mt-2 text-white/90 max-w-xl">
              Your basic listing is free. Claim it to get the verified badge, or get featured at the top of your service and town pages.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/add-business" className="px-6 py-3 bg-white text-vaal-orange-600 font-semibold rounded-xl hover:bg-orange-50 transition-colors">
              List your business free
            </Link>
            <Link to="/advertise" className="px-6 py-3 border-2 border-white/80 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">
              Get featured
            </Link>
          </div>
        </div>
      </section>

      {/* ── 7. Business news (only when there is some) ────────────── */}
      {news.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Local business news</h2>
            <Link to="/news" className="text-sm font-medium text-vaal-orange-600 hover:text-vaal-orange-700">More news →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {news.map((n) => (
              <Link key={n.news_id} to={`/news/${n.slug || n.news_id}`}
                    className="block p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <p className="text-xs text-gray-400">{n.area || 'Vaal Triangle'}{n.publish_date ? ` · ${String(n.publish_date).slice(0, 10)}` : ''}</p>
                <h3 className="mt-1 font-semibold text-gray-900 line-clamp-2">{n.headline}</h3>
                {n.summary && <p className="mt-2 text-sm text-gray-600 line-clamp-3">{n.summary}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <NewsletterSignupBar />
    </>
  );
}
