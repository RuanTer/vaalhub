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
  let digits = String(phone).split(/[/,;]/)[0].replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '27' + digits.slice(1);
  if (!/^27(?:[67]\d|8[1-5])\d{7}$/.test(digits)) return null; // SA cellphones: 06x, 07x, 081 to 085 (not 080, 086, 087)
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
