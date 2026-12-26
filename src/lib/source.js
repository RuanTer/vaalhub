/**
 * Remembers how someone reached the site (which advert, post or invite), on their own device for 30 days,
 * so that when they list or claim a business we know what brought them. Sent only with those forms.
 */
const KEY = 'vaalhub_source';
const DAYS = 30;
const clean = (v, n = 40) => String(v || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, n);
const NAMES = { fb: 'Facebook', facebook: 'Facebook', ig: 'Instagram', instagram: 'Instagram', google: 'Google', bing: 'Bing', whatsapp: 'WhatsApp', flyer: 'Flyer', card: 'Card', email: 'Email', newsletter: 'Newsletter' };
const SITES = [[/(^|\.)(facebook|fb)\.com$/, 'Facebook'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)google\./, 'Google'], [/(^|\.)bing\.com$/, 'Bing'], [/(^|\.)(whatsapp\.com|wa\.me)$/, 'WhatsApp']];

/** "Facebook ad, business_en", "Google", "Flyer"... or '' when the visit says nothing about where it came from. */
export function describeVisit(search, referrer, ownHost) {
  const p = new URLSearchParams(search);
  const src = clean(p.get('utm_source')).toLowerCase();
  if (src) {
    const name = NAMES[src] || src.charAt(0).toUpperCase() + src.slice(1);
    const paid = /paid|cpc|ppc|^ads?$/i.test(p.get('utm_medium') || '');
    const campaign = clean(p.get('utm_campaign'));
    return `${name}${paid ? ' ad' : ''}${campaign ? `, ${campaign}` : ''}`;
  }
  if (p.has('gclid')) return 'Google ad';
  if (p.has('fbclid')) return 'Facebook';
  try {
    const host = new URL(referrer).hostname;
    if (host === ownHost) return '';
    return SITES.find(([re]) => re.test(host))?.[1] || clean(host.replace(/^www\./, ''));
  } catch {
    return '';
  }
}

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    return Date.now() - (v.at || 0) < DAYS * 864e5 ? v : {};
  } catch {
    return {};
  }
}
let current = {};

/** Runs once when the page opens. The latest known source wins; opening the site directly never wipes it. */
export function rememberSource() {
  current = read();
  const from = describeVisit(window.location.search, document.referrer, window.location.hostname);
  const ref = /^\d{1,7}$/.exec(new URLSearchParams(window.location.search).get('ref') || '')?.[0];
  if (!from && !ref) return;
  current = { from: from || (ref ? 'Invite link' : current.from), ref: ref || current.ref, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* private browsing: kept until the page closes */ }
}

export const invitedBy = () => current.ref || '';
export const cameFrom = () => current.from || 'Direct';
/** Added behind a form field that the CMS reads, e.g. " (from: Facebook ad, business_en) (invited by: 1081)". */
export const sourceNote = () => ` (from: ${cameFrom()})${current.ref ? ` (invited by: ${current.ref})` : ''}`;
