import { BadgeCheck, ThumbsUp } from 'lucide-react';

/** From this many approved recommendations a business carries the Recommended label. */
export const RECOMMENDED_FROM = 5;

/** A business name with a small green tick right after it when the owner joined and we checked it. */
export function NameWithTick({ biz, name = biz.business_name, big = false }) {
  if (biz.is_verified !== 1) return <span>{name}</span>;
  const words = String(name || '').trim().split(' ');
  const last = words.pop();
  return (
    <span>
      {words.join(' ')}{words.length > 0 && ' '}
      {/* The tick stays on the same line as the last word */}
      <span className={words.length ? 'whitespace-nowrap' : ''}>
        {last}
        <BadgeCheck className={`ml-1 inline-block align-[-0.15em] fill-green-600 text-white ${big ? 'h-6 w-6' : 'h-[18px] w-[18px]'}`} role="img" aria-label="Verified" />
      </span>
    </span>
  );
}

/** How many local customers recommend it: small text, next to the Google rating. */
export function Recommended({ biz }) {
  const n = biz.recommendations || 0;
  if (!n) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-[13px] ${n >= RECOMMENDED_FROM ? 'font-semibold text-amber-800' : 'text-ink-muted'}`}>
      <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
      {n >= RECOMMENDED_FROM ? `Recommended (${n})` : `${n} ${n === 1 ? 'person recommends' : 'people recommend'} it`}
    </span>
  );
}

/** The same in plain words, for the pop-up card and the full page. */
export function BadgesExplained({ biz, className = '' }) {
  if (biz.is_verified !== 1 && !biz.recommendations) return null;
  return (
    <div className={`space-y-0.5 ${className}`}>
      {biz.is_verified === 1 && <p className="text-[13px] text-ink-muted"><span className="font-semibold text-green-800">Verified.</span> The owner runs this listing and VaalHub checked it.</p>}
      <Recommended biz={biz} />
    </div>
  );
}
