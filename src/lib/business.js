/** Small helpers shared by every page that shows a business. */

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

export function telLink(phone) {
  if (!phone) return null;
  const first = String(phone).split(/[/,;]/)[0].replace(/[^\d+]/g, '');
  return first.length >= 9 ? `tel:${first}` : null;
}

export function firstPhone(phone) {
  return phone ? String(phone).split(/[/,;]/)[0].trim() : '';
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
