/** Small helpers shared by every page that shows a business. */

import { CUSTOMERS_VISIT } from './area';
import { firstPhone, phoneDigits } from './phone';

export const SITE_URL = 'https://vaalhub.co.za';

export function slugify(text = '') {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'business';
}

export function businessPath(biz) {
  return `/businesses/${biz.business_id}/${slugify(biz.business_name || biz.name)}`;
}

/** Image paths in the data are site-relative; old /api/ paths no longer exist. */
export function mediaUrl(url) {
  if (!url || url.startsWith('/api/') || /^[a-z]:\\/i.test(url)) return null;
  if (import.meta.env.VITE_PREVIEW && url.startsWith('data:')) return url;
  if (import.meta.env.VITE_PREVIEW && url.startsWith('/')) return `.${url}`;
  return url.startsWith('http') ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function businessImage(biz) {
  return mediaUrl(biz.logo_url) || mediaUrl(biz.google_photo_url);
}

// Emoji and pictograph ranges. Text from scraped listings sometimes carries them.
const EMOJI = /(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]|\u{FE0F}|\u{200D}|\u{20E3})/gu;
export function cleanText(text) {
  if (!text) return '';
  return String(text).replace(EMOJI, '').replace(/[ \t]{2,}/g, ' ').trim();
}

export { firstPhone };

/** Dials the full number, with the 0. A number that is not complete gets no Call button rather than a wrong one. */
export function telLink(phone) {
  const d = phoneDigits(phone);
  return d ? `tel:${d}` : null;
}

export function mapsLink(biz) {
  if (biz.google_place_id) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(biz.business_name)}&query_place_id=${biz.google_place_id}`;
  }
  const q = [biz.business_name, biz.address || biz.location, 'South Africa'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function websiteUrl(url) {
  if (!url) return null;
  const u = String(url).trim();
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

export function tagList(biz, max = 6) {
  return String(biz.tags || '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, max);
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Returns { today: 'Monday: 08:00 – 17:00', lines: [...] } from Google hours text, or null. */
export function openingHours(biz) {
  const raw = biz.google_opening_hours || biz.operating_hours;
  if (!raw) return null;
  const lines = String(raw)
    .split(/\s*\|\s*|\n/)
    .flatMap((l) => l.split(/(?=(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday):)/))
    .map((l) => l.trim())
    .filter(Boolean);
  const todayName = DAYS[new Date().getDay()];
  const today = lines.find((l) => l.startsWith(todayName)) || null;
  return { lines, today };
}

/**
 * Many descriptions were collected already cut off ("...our team is"). Show whole sentences where
 * there is one, so listings read properly; otherwise leave the text as it is.
 */
export function fullSentences(text) {
  const t = cleanText(text);
  if (!/(\.{3}|…)$/.test(t)) return t;
  const ends = [...t.matchAll(/[.!?](?=\s)/g)].filter((m) => !/(\.\.|\b(?:\w|no|st|dr|mr|mrs|cnr|ltd|co|approx))\.$/i.test(t.slice(0, m.index + 1)));
  const end = ends.length ? ends[ends.length - 1].index + 1 : 0;
  return end >= 50 ? t.slice(0, end) : t;
}

/** How useful a listing is to a visitor. Fuller listings come first when nobody searched for anything. */
export function completeness(biz) {
  return (biz.phone ? 3 : 0) + (biz.logo_url || biz.google_photo_url ? 3 : 0) + (biz.description ? 2 : 0)
    + (biz.website ? 1 : 0) + (biz.email ? 1 : 0) + (biz.address ? 1 : 0) + (biz.is_verified ? 2 : 0);
}

/** What an owner can still add, most useful first. */
export function missingDetails(biz) {
  const cutOff = /(\.{3}|…)$/.test(cleanText(biz.description));
  return [
    !biz.phone && 'Phone number',
    !(biz.logo_url || biz.google_photo_url) && 'Logo',
    !biz.whatsapp && !/^0[678]/.test(phoneDigits(biz.phone)) && 'WhatsApp number',
    (!biz.description || cutOff) && 'Short description',
    biz.location === 'Vaal Triangle' && 'Town you are based in',
    !biz.serves && !CUSTOMERS_VISIT.includes(biz.category) && 'Towns you serve',
    !openingHours(biz) && 'Opening hours',
    !(biz.photos || []).length && 'Photos',
    !biz.website && !biz.facebook && 'Website or Facebook page',
    !biz.address && 'Address',
  ].filter(Boolean);
}

/** On a card the name is already the heading, so a description that opens with it starts at the next words. */
export function withoutName(text, name) {
  const t = String(text || '').trim();
  const n = String(name || '').trim();
  if (!n || !t.toLowerCase().startsWith(n.toLowerCase())) return t;
  const rest = t.slice(n.length).replace(/^[\s:,.-]+/, '');
  // Only when a new line or sentence follows: "Molly offers cleaning" must keep its name
  return /^\s*[\n:.-]/.test(t.slice(n.length)) && rest.length > 15 ? rest : t;
}
