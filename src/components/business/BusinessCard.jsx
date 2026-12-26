import { useEffect, useRef } from 'react';
import { BadgeCheck, MessageCircle, Phone, Star, MapPin } from 'lucide-react';
import { trackBusinessAction, trackFeaturedShown, whatsappLink } from '../../lib/track';
import { businessImage, fullSentences, telLink } from '../../lib/business';
import { areaShort } from '../../lib/area';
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
  const meta = [biz.category, areaShort(biz)].filter(Boolean).join(' · ');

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

  const tel = telLink(biz.phone);
  const wa = whatsappLink(biz.whatsapp || biz.phone, `Hi ${biz.business_name}, I found you on Vaal Hub.`);
  const quick = 'flex h-11 w-11 items-center justify-center rounded-full bg-vaal-orange-50 text-vaal-orange-700 hover:bg-vaal-orange-100';

  return (
    <div ref={shownRef} className={`card flex w-full min-w-0 items-stretch transition-shadow hover:shadow-lift ${isFeatured ? 'ring-2 ring-vaal-orange-400/70' : ''}`}>
    <button
      type="button"
      onClick={() => open(biz)}
      className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl p-3 text-left"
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
        {biz.description && <p className="mt-1 text-[13px] text-ink-muted line-clamp-1">{fullSentences(biz.description)}</p>}
      </div>
    </button>
      {(tel || wa) && (
        <div className="flex shrink-0 flex-col items-center justify-center gap-1.5 py-2 pr-3">
          {tel && <a href={tel} onClick={() => trackBusinessAction('business_phone_click', biz, { from: 'list' })} className={quick} aria-label={`Call ${biz.business_name}`}><Phone className="h-5 w-5" aria-hidden="true" /></a>}
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => trackBusinessAction('business_whatsapp_click', biz, { from: 'list' })} className={quick} aria-label={`WhatsApp ${biz.business_name}`}><MessageCircle className="h-5 w-5" aria-hidden="true" /></a>}
        </div>
      )}
    </div>
  );
}
