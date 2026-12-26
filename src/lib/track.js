import { phoneDigits } from './phone';
import { cameFrom, invitedBy } from './source';

/**
 * Free click tracking through Google Analytics (already on the site).
 * In GA4: Reports > Engagement > Events, then filter by business_name
 * to show an owner how many calls, WhatsApp taps and website visits came from Vaal Hub.
 */
export function trackBusinessAction(action, business, extra = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', action, {
        business_id: business?.business_id,
        business_name: business?.business_name,
        business_category: business?.category,
        business_town: business?.location,
        ...extra,
      });
    }
  } catch {
    /* tracking must never break the page */
  }
}

/** Someone listed or claimed a business. In GA4 these can be marked as key events, to compare adverts. */
export function trackJoin(event, extra = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', event, { came_from: cameFrom(), invited: invitedBy() ? 'yes' : 'no', ...extra });
    }
  } catch {
    /* tracking must never break the page */
  }
}

/** What people search for. "search" shows in GA4 under the search_term report; no results are flagged so gaps can be filled. */
export function trackSearch(term, results, town = '') {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function' && term) {
      window.gtag('event', results ? 'search' : 'search_no_results', { search_term: String(term).slice(0, 100), results, town });
    }
  } catch {
    /* tracking must never break the page */
  }
}

/** Turn a South African number into a wa.me link, or null if it is not a mobile number. */
export function whatsappLink(phone, text = '') {
  if (!phone) return null;
  const local = phoneDigits(phone);
  if (!/^0(?:[67]\d|8[1-5])/.test(local)) return null; // SA cellphones: 06x, 07x, 081 to 085 (not 080, 086, 087)
  const digits = `27${local.slice(1)}`;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/**
 * "Times shown" for paid listings: counts a featured business once per page visit,
 * when at least half of its card is on screen. Shows in GA4 as featured_impression.
 */
const shownOn = { path: '', ids: new Set() };
export function trackFeaturedShown(business) {
  if (typeof window === 'undefined' || !business?.business_id) return;
  const path = window.location.pathname + window.location.search;
  if (shownOn.path !== path) { shownOn.path = path; shownOn.ids = new Set(); }
  if (shownOn.ids.has(business.business_id)) return;
  shownOn.ids.add(business.business_id);
  trackBusinessAction('featured_impression', business, { page_path: window.location.pathname });
}
