import { LISTED_SERVICES } from '../config/services';
import { servicesOf } from './serviceMatch';

/** What a business does, in a word or two: "Computer Repairs" instead of the broad category "Service". */
export function whatTheyDo(biz) {
  const first = servicesOf(biz, LISTED_SERVICES)[0];
  if (first) return first.slug === 'tyres' ? 'Tyres' : first.label.replace(/ Services$/, '');
  if (biz.category && biz.category !== 'Service') return biz.category;
  const tag = String(biz.tags || '').split(',')[0].trim();
  return tag ? tag.charAt(0).toUpperCase() + tag.slice(1) : biz.category || '';
}
