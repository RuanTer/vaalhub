/**
 * Where a business is based, and where it works.
 *   location  the one town it is based in ("Vaal Triangle" when we do not know the town yet)
 *   serves    empty: its own town only; "all": the whole Vaal Triangle; or a list, e.g. "Meyerton,Sasolburg"
 * Used by the site and by the pages built for Google, so both always agree.
 */
export const TOWN_NAMES = ['Vereeniging', 'Vanderbijlpark', 'Meyerton', 'Sasolburg'];
export const WHOLE = 'Vaal Triangle';

/** Customers visit these, so the form does not ask them where they travel to. */
export const CUSTOMERS_VISIT = ['Restaurant', 'Retail', 'Accommodation'];
/** Usually travel to the customer. Only these count as "whole Vaal" while their base town is unknown. */
const USUALLY_TRAVEL = ['Construction', 'Service', 'Professional Services', 'Industrial'];

export function servesAll(biz) {
  return biz.serves === 'all' || (!biz.serves && biz.location === WHOLE && USUALLY_TRAVEL.includes(biz.category));
}
export function servesList(biz) {
  if (!biz.serves || biz.serves === 'all') return [];
  return String(biz.serves).split(',').map((t) => t.trim()).filter((t) => TOWN_NAMES.includes(t) && t !== biz.location);
}
export const basedIn = (biz, town) => biz.location === town;
/** Comes to this town from somewhere else. */
export const alsoServes = (biz, town) => !basedIn(biz, town) && (servesAll(biz) || servesList(biz).includes(town));
export const covers = (biz, town) => basedIn(biz, town) || alsoServes(biz, town);

const join = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '');

/** For cards: "Sasolburg, serves the whole Vaal". */
export function areaShort(biz) {
  if (servesAll(biz)) return biz.location === WHOLE ? 'Serves the whole Vaal' : `${biz.location}, serves the whole Vaal`;
  const also = servesList(biz);
  return also.length ? `${biz.location} + ${also.length} ${also.length === 1 ? 'town' : 'towns'}` : biz.location || '';
}
/** For the full page: "Based in Sasolburg. Serves the whole Vaal Triangle." Empty when there is nothing to add. */
export function areaLong(biz) {
  const base = biz.location && biz.location !== WHOLE ? `Based in ${biz.location}. ` : '';
  if (servesAll(biz)) return `${base}Serves the whole Vaal Triangle.`;
  const also = servesList(biz);
  return also.length ? `${base}Also serves ${join(also)}.` : '';
}
