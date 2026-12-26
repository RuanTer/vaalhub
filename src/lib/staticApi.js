/**
 * Static data layer for Vaal Hub.
 *
 * The site used to call a paid server (Railway). Now the public data lives in
 * /data/*.json, written by export_static_data.py from the private database on
 * Ruan's computer. This file answers the same "/api/..." requests the pages
 * already make, so the pages barely needed to change.
 *
 * Usage: staticFetch('/api/businesses?location=Vereeniging&limit=20')
 * Returns a normal Response, so `await res.json()` works as before.
 */

import { serviceMatch } from './serviceMatch';
import { searchBusinesses } from './search';
import { SERVICE_MAP } from '../config/services';
import { completeness } from './business';
import { basedIn, covers } from './area';
import { whatsappLink } from './track';

const cache = {};

// Scraped listings sometimes contain emoji; the site shows plain text only.
const EMOJI = /(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]|\u{FE0F}|\u{200D}|\u{20E3})/gu;
function cleanRow(row) {
  if (!row || typeof row !== 'object') return row;
  const out = { ...row };
  for (const k of ['business_name', 'description', 'tags', 'headline', 'summary', 'name', 'tagline']) {
    if (typeof out[k] === 'string') out[k] = out[k].replace(EMOJI, '').replace(/[ \t]{2,}/g, ' ').trim();
  }
  return out;
}

function load(name) {
  if (!cache[name]) {
    cache[name] = fetch(`${import.meta.env.BASE_URL}data/${name}.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => (Array.isArray(rows) ? rows.map(cleanRow) : rows))
      .catch(() => []);
  }
  return cache[name];
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const lc = (v) => String(v || '').toLowerCase();

function paginate(items, params, fallbackLimit = 20) {
  const limit = parseInt(params.get('limit') || fallbackLimit, 10);
  const offset = parseInt(params.get('offset') || 0, 10);
  return { data: items.slice(offset, offset + limit), total: items.length, limit, offset };
}

function filterBusinesses(all, p) {
  const location = p.get('location');
  const category = p.get('category');
  const tag = lc(p.get('tag')).trim();
  const search = String(p.get('search') || '').trim();
  const service = SERVICE_MAP[p.get('service')];
  const verified = ['1', 'true', 'yes'].includes(lc(p.get('verified')));
  const whatsapp = p.get('whatsapp') === '1';
  const hasTag = (b) => lc(b.tags).split(',').some((t) => t.trim() === tag);

  const keep = (b) =>
    (!category || b.category === category) &&
    (!tag || hasTag(b)) &&
    (!service || serviceMatch(b, service)) &&
    (!verified || b.is_verified === 1) &&
    (!whatsapp || Boolean(whatsappLink(b.whatsapp || b.phone)));

  if (search) {
    // Ranked search: see lib/search.js. A town typed in the words narrows the results too.
    const r = searchBusinesses(all, search, { location: location || '' });
    const found = r.items.filter(keep);
    const where = r.widened ? '' : location || r.town;
    return { items: found, meta: { town: r.town, corrected: r.corrected, loose: r.loose, widened: r.widened, local: where ? found.filter((b) => basedIn(b, where)).length : found.length } };
  }
  const items = all.filter((b) => (!location || covers(b, location)) && keep(b)).sort((a, b) =>
    (location ? basedIn(b, location) - basedIn(a, location) : 0) || (b.featured_homepage || 0) - (a.featured_homepage || 0) || completeness(b) - completeness(a) || lc(a.business_name).localeCompare(lc(b.business_name)));
  return { items, meta: { local: location ? items.filter((b) => basedIn(b, location)).length : items.length } };
}

/** The published listings (cached), for search suggestions. */
export const loadBusinesses = () => load('businesses');

function businessTags(all) {
  const byCat = {};
  const flat = {};
  all.forEach((b) => {
    if (!b.tags) return;
    const cat = b.category || 'Other';
    b.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).forEach((t) => {
      flat[t] = (flat[t] || 0) + 1;
      byCat[cat] = byCat[cat] || {};
      byCat[cat][t] = (byCat[cat][t] || 0) + 1;
    });
  });
  const sortTags = (obj) => Object.entries(obj).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count);
  const by_category = Object.fromEntries(Object.entries(byCat).map(([c, t]) => [c, sortTags(t)]));
  return { by_category, popular: sortTags(flat).slice(0, 30) };
}

export async function staticFetch(url) {
  const u = new URL(url, 'https://vaalhub.local');
  const path = u.pathname.replace(/\/+$/, '');
  const p = u.searchParams;

  // ── Businesses ───────────────────────────────────────────────
  if (path === '/api/businesses') {
    const { items, meta } = filterBusinesses(await load('businesses'), p);
    return json({ ...paginate(items, p), search: meta });
  }
  if (path === '/api/business-tags') {
    return json(businessTags(await load('businesses')));
  }
  if (path === '/api/businesses/by-name') {
    // For owners looking for their own listing: every word they type must be in the name.
    const plain = (v) => lc(v).normalize('NFD').replace(/[^a-z0-9 ]/g, '');
    const words = plain(p.get('name')).split(/\s+/).filter((w) => w && !['the', 'and', 'pty', 'ltd', 'cc'].includes(w));
    const first = words.join('');
    const items = words.length ? (await load('businesses'))
      .map((b) => ({ b, n: plain(b.business_name) }))
      .filter(({ n }) => words.every((w) => n.includes(w)) || (first.length > 4 && n.replace(/ /g, '').includes(first)))
      .sort((a, z) => z.n.startsWith(words[0]) - a.n.startsWith(words[0]) || a.n.length - z.n.length)
      .map(({ b }) => b) : [];
    return json(paginate(items, p, 5));
  }
  if (path === '/api/businesses/by-phone') {
    // Stops one business from applying several times with the same number
    const last9 = (v) => String(v || '').replace(/\D/g, '').slice(-9);
    const want = last9(p.get('phone'));
    const items = want.length === 9 ? (await load('businesses'))
      .filter((b) => [b.whatsapp, ...String(b.phone || '').split(/[/,;]/)].some((x) => last9(x) === want)) : [];
    return json(paginate(items, p, 3));
  }
  if (path === '/api/businesses/featured') {
    const category = p.get('category');
    const limit = Math.min(parseInt(p.get('limit') || 30, 10), 50);
    const location = p.get('location');
    // Featured businesses listed for the whole Vaal show on every town's page too.
    const items = (await load('businesses')).filter((b) => b.featured_homepage === 1
      && (!category || b.category === category) && (!location || covers(b, location) || b.location === 'Vaal Triangle'));
    return json({ data: items.slice(0, limit), total: Math.min(items.length, limit) });
  }
  if (path === '/api/businesses/new') {
    const limit = parseInt(p.get('limit') || 8, 10);
    const items = [...(await load('businesses'))]
      .filter((b) => b.logo_url || b.description)
      .sort((a, b) => lc(b.created_date).localeCompare(lc(a.created_date)));
    return json({ data: items.slice(0, limit), total: items.length });
  }
  let m = path.match(/^\/api\/businesses\/(\d+)$/);
  if (m) {
    const biz = (await load('businesses')).find((b) => b.business_id === Number(m[1]));
    return biz ? json(biz) : json({ error: 'Business not found' }, 404);
  }
  if (path === '/api/stats') {
    const all = await load('businesses');
    const byTown = {};
    all.forEach((b) => { if (b.location) byTown[b.location] = (byTown[b.location] || 0) + 1; });
    return json({ businesses: all.length, verified: all.filter((b) => b.is_verified === 1).length, byTown });
  }

  // ── News ─────────────────────────────────────────────────────
  if (path === '/api/news' || path === '/api/featured/news') {
    const area = p.get('area');
    const category = p.get('category');
    const search = lc(p.get('search')).trim();
    const items = (await load('news')).filter((n) =>
      (!area || n.area === area) &&
      (!category || n.category === category) &&
      (!search || lc(n.headline).includes(search) || lc(n.summary).includes(search)));
    return json(paginate(items, p));
  }
  m = path.match(/^\/api\/news\/(.+)$/);
  if (m) {
    const key = decodeURIComponent(m[1]);
    const item = (await load('news')).find((n) => n.slug === key || String(n.news_id) === key);
    return item ? json(item) : json({ error: 'Article not found' }, 404);
  }

  // ── Sponsors ─────────────────────────────────────────────────
  if (path === '/api/sponsors') {
    const data = await load('sponsors');
    return json({ success: true, data, count: data.length });
  }

  // ── Retired features (events, hero slides) ───────────────────
  if (path.startsWith('/api/events') || path.startsWith('/api/featured/events') || path === '/api/hero-slides') {
    return json({ data: [], total: 0 });
  }

  return json({ error: 'Not found' }, 404);
}

export default staticFetch;
