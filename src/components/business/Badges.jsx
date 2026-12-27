import { BadgeCheck, ThumbsUp } from 'lucide-react';

/** From this many approved recommendations a business carries the Recommended label. */
export const RECOMMENDED_FROM = 5;
const pill = 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold';

/** The labels that help someone choose: Verified (owner joined, we checked) and Recommended (by local customers). */
export default function Badges({ biz, className = '' }) {
  const n = biz.recommendations || 0;
  if (biz.is_verified !== 1 && !n) return null;
  return (
    <span className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {biz.is_verified === 1 && <span className={`${pill} bg-green-100 text-green-800`}><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Verified</span>}
      {n >= RECOMMENDED_FROM && <span className={`${pill} bg-amber-100 text-amber-900`}><ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />Recommended ({n})</span>}
      {n > 0 && n < RECOMMENDED_FROM && <span className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-muted"><ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />{n} {n === 1 ? 'person recommends' : 'people recommend'} it</span>}
    </span>
  );
}

/** The same labels with a plain explanation, for the pop-up card and the full page. */
export function BadgesExplained({ biz, className = '' }) {
  const n = biz.recommendations || 0;
  if (biz.is_verified !== 1 && !n) return null;
  return (
    <div className={className}>
      <Badges biz={biz} />
      <p className="mt-1.5 text-[13px] text-ink-muted">
        {[biz.is_verified === 1 && 'The owner runs this listing and VaalHub checked it.',
          n >= RECOMMENDED_FROM && `${n} local customers recommend it.`].filter(Boolean).join(' ')}
      </p>
    </div>
  );
}
