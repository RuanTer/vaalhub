import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  X, Phone, MessageCircle, Globe, Navigation, MapPin, Clock, Star, ArrowRight,
} from 'lucide-react';
import {
  businessImage, businessPath, fullSentences, firstPhone, mapsLink, openingHours, tagList, telLink, websiteUrl,
} from '../../lib/business';
import { areaShort } from '../../lib/area';
import ListingTools from './ListingTools';
import Recommend from './Recommend';
import { whatTheyDo } from '../../lib/whatTheyDo';
import { BadgesExplained, NameWithTick } from './Badges';
import { trackBusinessAction, whatsappLink } from '../../lib/track';

function Action({ href, icon, label, onClick, external }) {
  if (!href) return null;
  const Icon = icon;
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-gray-50 py-3 text-[13px] font-semibold text-ink hover:bg-vaal-orange-50 active:bg-vaal-orange-100 transition-colors"
    >
      <Icon className="h-5 w-5 text-vaal-orange-600" aria-hidden="true" />
      {label}
    </a>
  );
}

/** The expanded ("magnified") business card. Bottom sheet on phones, centred card on bigger screens. */
export default function BusinessSheet({ biz, onClose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  useEffect(() => { if (biz?.business_name) trackBusinessAction('business_quick_view', biz); }, [biz]);

  if (!biz) return null;
  const img = businessImage(biz);
  const tel = telLink(biz.phone);
  const wa = whatsappLink(biz.whatsapp || biz.phone, `Hi ${biz.business_name}, I found you on Vaal Hub.`);
  const site = websiteUrl(biz.website);
  const hours = openingHours(biz);
  const tags = tagList(biz, 8);
  const verified = biz.is_verified === 1;
  const description = fullSentences(biz.description);
  const track = (a) => () => trackBusinessAction(a, biz);

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={biz.business_name}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/50 animate-fade-in" />

      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative w-full sm:max-w-lg max-h-[92vh] sm:max-h-[88vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-sheet flex flex-col outline-none animate-sheet-up sm:animate-zoom-in"
      >
        {/* Handle (phone) and close */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1"><span className="h-1.5 w-10 rounded-full bg-gray-300" /></div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-card text-ink hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="overflow-y-auto overscroll-contain flex-1">
          {/* Picture */}
          <div className="relative mx-4 mt-2 sm:mt-4 h-44 sm:h-52 rounded-2xl overflow-hidden bg-vaal-orange-50 flex items-center justify-center">
            <span className="text-6xl font-bold text-vaal-orange-200 select-none" aria-hidden="true">
              {(biz.business_name || '?').charAt(0).toUpperCase()}
            </span>
            {img && (
              <>
                <img src={img} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover scale-125 blur-2xl opacity-40" onError={(e) => e.currentTarget.remove()} />
                <img src={img} alt={biz.business_name} className="absolute inset-0 h-full w-full object-contain p-3" onError={(e) => e.currentTarget.remove()} />
              </>
            )}
          </div>

          <div className="px-5 pt-4 pb-5">
            {biz.featured_homepage === 1 && (
              <span className="mb-1 inline-block text-[11px] font-bold uppercase tracking-wide text-vaal-orange-700">Featured</span>
            )}
            <h2 className="text-[22px] font-bold leading-tight"><NameWithTick biz={biz} big /></h2>
            <p className="mt-1 text-sm text-ink-muted">{[whatTheyDo(biz), areaShort(biz)].filter(Boolean).join(' · ')}</p>
            <BadgesExplained biz={biz} className="mt-2" />
            {biz.google_rating > 0 && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                {Number(biz.google_rating).toFixed(1)}
                {biz.google_review_count > 0 && <span className="font-normal text-ink-muted">{biz.google_review_count} Google reviews</span>}
              </p>
            )}

            {/* Quick actions */}
            <div className="mt-4 flex gap-2 [&>*]:flex-1">
              <Action href={tel} icon={Phone} label="Call" onClick={track('business_phone_click')} />
              <Action href={wa} icon={MessageCircle} label="WhatsApp" onClick={track('business_whatsapp_click')} external />
              <Action href={site} icon={Globe} label="Website" onClick={track('business_website_click')} external />
              <Action href={mapsLink(biz)} icon={Navigation} label="Directions" onClick={track('business_directions_click')} external />
            </div>

            <ListingTools biz={biz} className="mt-2" />

            {description && (
              <div className="mt-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">About</h3>
                <p className="mt-1.5 text-[15px] text-ink-soft leading-relaxed line-clamp-6 whitespace-pre-line">{description}</p>
              </div>
            )}

            <dl className="mt-5 space-y-3">
              {biz.address && (
                <div className="flex gap-3">
                  <dt className="sr-only">Address</dt>
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <dd className="text-[15px] text-ink-soft">{biz.address}</dd>
                </div>
              )}
              {hours && (
                <div className="flex gap-3">
                  <dt className="sr-only">Opening hours</dt>
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <dd className="text-[15px] text-ink-soft">{hours.today ? `Today: ${hours.today.replace(/^\w+:\s*/, '')}` : hours.lines[0]}</dd>
                </div>
              )}
              {biz.phone && (
                <div className="flex gap-3">
                  <dt className="sr-only">Phone</dt>
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <dd className="text-[15px] text-ink-soft">{firstPhone(biz.phone)}</dd>
                </div>
              )}
            </dl>

            <Recommend key={biz.business_id} biz={biz} className="mt-5" />

            {tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span key={t} className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-ink-soft">{t}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Always visible at the bottom */}
        <div className="border-t border-black/5 bg-white px-4 pt-3 pb-3 pb-safe rounded-b-none sm:rounded-b-3xl">
          <Link to={businessPath(biz)} className="btn-primary w-full text-base" state={{ fromSheet: true }}>
            View full business page
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          {!verified && (
            <p className="mt-2 text-center text-xs text-ink-muted">
              Is this your business?{' '}
              <Link
                to={`/claim-business?id=${biz.business_id}&name=${encodeURIComponent(biz.business_name)}`}
                className="font-semibold text-vaal-orange-700 underline underline-offset-2"
              >
                Claim it free
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
