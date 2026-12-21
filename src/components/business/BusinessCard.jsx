import { useEffect, useRef } from 'react';
import { BadgeCheck, ChevronRight, Star, MapPin } from 'lucide-react';
import { trackFeaturedShown } from '../../lib/track';
import { businessImage, cleanText } from '../../lib/business';
import { useOpenBusiness } from './openBusiness';

function Thumb({ biz, className = '' }) {
  const img = businessImage(biz);
  const initial = (biz.business_name || '?').trim().charAt(0).toUpperCase();
  return (
    <div className={`relative overflow-hidden bg-vaal-orange-50 flex items-center justify-center ${className}`}>
      <span className="text-2xl font-bold text-vaal-orange-300 select-none" aria-hidden="true">{initial}</span>
      {img && (
        <img
          src={img}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain bg-white p-1.5"
          onError={(e) => { e.currentTarget.remove(); }}
        />
      )}
    </div>
  );
}

function Rating({ biz }) {
  if (!(biz.google_rating > 0)) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-soft">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      {Number(biz.google_rating).toFixed(1)}
      {biz.google_review_count > 0 && <span className="font-normal text-ink-muted">({biz.google_review_count})</span>}
    </span>
  );
}

/**
 * A business in a list. Tapping it opens the expanded card.
 * variant "row" (default): image left, details right. Best for scrolling on a phone.
 * variant "tile": image on top, for horizontal strips.
 */
/** Counts a featured card as "shown" once at least half of it is on screen. */
function useShown(biz, active) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!active || !el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { trackFeaturedShown(biz); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [biz, active]);
  return ref;
}

export default function BusinessCard({ biz, variant = 'row', featured = false }) {
  const open = useOpenBusiness();
  const isFeatured = featured || biz.featured_homepage === 1;
  const shownRef = useShown(biz, isFeatured);
  const verified = biz.is_verified === 1;
  const meta = [biz.category, biz.location].filter(Boolean).join(' · ');

  if (variant === 'tile') {
    return (
      <button
        ref={shownRef}
        type="button"
        onClick={() => open(biz)}
        className="card group w-full min-w-0 text-left overflow-hidden flex flex-col transition-shadow hover:shadow-lift active:scale-[.98] transition-transform"
        aria-label={`Open ${biz.business_name}`}
      >
        <Thumb biz={biz} className="aspect-[4/3] w-full" />
        <div className="p-3.5 flex-1 flex flex-col gap-1">
          {isFeatured && <span className="text-[11px] font-bold uppercase tracking-wide text-vaal-orange-700">Featured</span>}
          <h3 className="text-[15px] font-semibold leading-snug line-clamp-2 flex items-start gap-1">
            <span>{biz.business_name}</span>
            {verified && <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-label="Verified" />}
          </h3>
          {meta && <p className="text-[13px] text-ink-muted line-clamp-1">{meta}</p>}
          <Rating biz={biz} />
        </div>
      </button>
    );
  }

  return (
    <button
      ref={shownRef}
      type="button"
      onClick={() => open(biz)}
      className={`card w-full min-w-0 text-left p-3 flex gap-3.5 items-center transition-shadow hover:shadow-lift active:scale-[.99] transition-transform ${
        isFeatured ? 'ring-2 ring-vaal-orange-400/70' : ''
      }`}
      aria-label={`Open ${biz.business_name}`}
    >
      <Thumb biz={biz} className="h-[72px] w-[72px] shrink-0 rounded-xl border border-black/5" />
      <div className="min-w-0 flex-1">
        {isFeatured && <span className="text-[11px] font-bold uppercase tracking-wide text-vaal-orange-700">Featured</span>}
        <h3 className="text-[15px] font-semibold leading-snug line-clamp-2 flex items-start gap-1">
          <span>{biz.business_name}</span>
          {verified && <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-label="Verified" />}
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
          {meta && (
            <span className="inline-flex items-center gap-1 text-[13px] text-ink-muted">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {meta}
            </span>
          )}
          <Rating biz={biz} />
        </div>
        {biz.description && <p className="mt-1 text-[13px] text-ink-muted line-clamp-1">{cleanText(biz.description)}</p>}
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-gray-300" aria-hidden="true" />
    </button>
  );
}
