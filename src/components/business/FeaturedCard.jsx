import { ArrowUpRight, MessageCircle, Phone } from 'lucide-react';
import { trackBusinessAction, whatsappLink } from '../../lib/track';
import { useShown } from '../../lib/useShown';
import { fullSentences, telLink, websiteUrl } from '../../lib/business';
import { areaShort } from '../../lib/area';
import { useOpenBusiness } from './openBusiness';
import { NameWithTick, Recommended } from './Badges';
import { whatTheyDo } from '../../lib/whatTheyDo';
import { Rating, Thumb } from './BusinessCard';

/** A single featured business, across the full width, with its contact buttons. */
export default function FeaturedCard({ biz }) {
  const open = useOpenBusiness();
  const ref = useShown(biz, true);
  const tel = telLink(biz.phone);
  const wa = whatsappLink(biz.whatsapp || biz.phone, `Hi ${biz.business_name}, I found you on Vaal Hub.`);
  const site = websiteUrl(biz.website);
  const btn = 'flex min-h-[48px] flex-1 items-center justify-center gap-2 text-[15px] font-semibold text-vaal-orange-700 hover:bg-vaal-orange-50';
  return (
    <div ref={ref} className="card overflow-hidden lg:max-w-2xl">
      <button type="button" onClick={() => open(biz)} aria-label={`Open ${biz.business_name}`} className="flex w-full items-center gap-4 p-4 text-left">
        <Thumb biz={biz} className="h-28 w-28 shrink-0 rounded-xl border border-black/5 sm:h-32 sm:w-40" />
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-bold leading-snug text-ink"><NameWithTick biz={biz} /></span>
          <span className="block text-[13px] text-ink-muted">{[whatTheyDo(biz), areaShort(biz)].filter(Boolean).join(' · ')}</span>
          <span className="mt-0.5 flex flex-wrap gap-x-3"><Rating biz={biz} /><Recommended biz={biz} /></span>
          {biz.description && <span className="mt-1 line-clamp-2 text-[13px] text-ink-soft">{fullSentences(biz.description)}</span>}
        </span>
      </button>
      {(tel || wa || site) && (
        <div className="flex divide-x divide-black/5 border-t border-black/5">
          {tel && <a href={tel} onClick={() => trackBusinessAction('business_phone_click', biz, { from: 'featured' })} className={btn}><Phone className="h-[18px] w-[18px]" aria-hidden="true" />Call</a>}
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => trackBusinessAction('business_whatsapp_click', biz, { from: 'featured' })} className={btn}><MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />WhatsApp</a>}
          {site && <a href={site} target="_blank" rel="noopener noreferrer" onClick={() => trackBusinessAction('business_website_click', biz, { from: 'featured' })} className={btn}><ArrowUpRight className="h-[18px] w-[18px]" aria-hidden="true" />Website</a>}
        </div>
      )}
    </div>
  );
}
