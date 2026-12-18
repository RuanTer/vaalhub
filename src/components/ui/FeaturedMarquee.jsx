/**
 * FeaturedMarquee
 * ───────────────
 * Infinite right-to-left panning showcase of featured businesses.
 * Cards match the BusinessCard design used in the Business Directory.
 * Pauses on hover.
 *
 * Props:
 *   category  – optional string; if set, only shows featured businesses in that category
 *   title     – section heading (default: "Featured Businesses")
 *   speed     – animation duration in seconds (default: 45)
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { staticFetch } from '../../lib/staticApi';

const SITE_URL = 'https://vaalhub.co.za';

function resolveMediaUrl(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/api/')) return null;
  return `${SITE_URL}${url}`;
}

function StarRow({ rating, count }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(s => (
          <svg key={s} className={`w-3.5 h-3.5 ${s <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <span className="text-xs font-semibold text-gray-700">{rating.toFixed(1)}</span>
      {count > 0 && <span className="text-xs text-gray-400">({count.toLocaleString()})</span>}
    </div>
  );
}

/* ── Single card — matches BusinessCard styling exactly ─────────────────────── */
function MarqueeCard({ biz }) {
  const logoSrc = resolveMediaUrl(biz.logo_url) || resolveMediaUrl(biz.google_photo_url);

  return (
    <Link
      to={`/businesses/${biz.business_id}`}
      className="group flex-shrink-0 w-56 bg-white rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden border-2 border-vaal-orange-400 ring-1 ring-vaal-orange-100 flex flex-col"
      style={{ textDecoration: 'none' }}
    >
      {/* Logo / image area — identical to BusinessCard */}
      <div className="relative h-40 bg-gray-100 overflow-hidden flex-shrink-0">
        {logoSrc ? (
          <>
            <img
              src={logoSrc}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover scale-125 blur-lg opacity-40"
              onError={e => { e.target.style.display = 'none'; }}
            />
            <img
              src={logoSrc}
              alt={biz.business_name}
              className="relative z-10 w-full h-full object-contain mix-blend-multiply"
              onError={e => {
                e.target.style.display = 'none';
                e.target.previousSibling.style.display = 'none';
              }}
            />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-vaal-orange-50 to-vaal-orange-100 flex items-center justify-center">
            <svg className="w-14 h-14 text-vaal-orange-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
        )}

        {/* Featured badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-vaal-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
          <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          Featured
        </div>
      </div>

      {/* Details — identical structure to BusinessCard */}
      <div className="p-4 flex flex-col flex-1">
        {/* Pills */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {biz.category && (
            <span className="text-xs px-2 py-0.5 bg-vaal-orange-50 text-vaal-orange-700 rounded-full font-medium">
              {biz.category}
            </span>
          )}
          {biz.location && (
            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
              {biz.location}
            </span>
          )}
        </div>

        {/* Name */}
        <h3 className="text-sm font-bold text-gray-900 line-clamp-2 mb-1 group-hover:text-vaal-orange-600 transition-colors leading-snug">
          {biz.business_name}
        </h3>

        {/* Rating */}
        {biz.google_rating > 0 && (
          <div className="mb-2">
            <StarRow rating={biz.google_rating} count={biz.google_review_count} />
          </div>
        )}

        {/* Description */}
        {biz.description && (
          <p className="text-xs text-gray-500 line-clamp-2 flex-1">{biz.description}</p>
        )}

        {/* Phone */}
        {biz.phone && (
          <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-500">
            <svg className="w-3.5 h-3.5 text-vaal-orange-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span className="truncate">{biz.phone}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

/* ── Section wrapper ─────────────────────────────────────────────────────────── */
export default function FeaturedMarquee({
  category = '',
  title    = 'Featured Businesses',
  speed    = 45,
}) {
  const [businesses, setBusinesses] = useState([]);
  const [paused,     setPaused]     = useState(false);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    const params = new URLSearchParams({ limit: '30' });
    if (category) params.append('category', category);

    staticFetch(`/api/businesses/featured?${params}`)
      .then(r => r.json())
      .then(data => { setBusinesses(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [category]);

  if (loading || businesses.length === 0) return null;

  // Duplicate for seamless loop
  const cards = [...businesses, ...businesses];

  return (
    <section className="relative bg-white overflow-hidden py-10 border-b border-gray-100">

      {/* Header */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-4 h-4 text-vaal-orange-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-vaal-orange-500 text-xs font-semibold uppercase tracking-wider">Showcase</span>
          </div>
          <h2 className="text-gray-900 text-xl font-bold">{title}</h2>
        </div>
        <Link
          to="/businesses"
          className="text-gray-400 hover:text-vaal-orange-500 text-xs font-medium transition-colors flex items-center gap-1"
        >
          View all
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      {/* Fade edges — white */}
      <div className="absolute left-0 top-0 bottom-0 w-20 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to right, #ffffff, transparent)' }} />
      <div className="absolute right-0 top-0 bottom-0 w-20 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to left, #ffffff, transparent)' }} />

      {/* Marquee track */}
      <div
        className="relative overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="flex gap-4 px-4"
          style={{
            animation: `marquee-scroll ${speed}s linear infinite`,
            animationPlayState: paused ? 'paused' : 'running',
            width: 'max-content',
          }}
        >
          {cards.map((biz, i) => (
            <MarqueeCard key={`${biz.business_id}-${i}`} biz={biz} />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marquee-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
