/**
 * Free click tracking through Google Analytics (already on the site).
 * In GA4: Reports > Engagement > Events, then filter by business_name
 * to show an owner how many calls, WhatsApp taps and website visits came from Vaal Hub.
 */
export function trackBusinessAction(action, business) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', action, {
        business_id: business?.business_id,
        business_name: business?.business_name,
        business_category: business?.category,
        business_town: business?.location,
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
  if (!/^27[6-8]\d{8}$/.test(digits)) return null; // SA mobiles start 06, 07 or 08
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
