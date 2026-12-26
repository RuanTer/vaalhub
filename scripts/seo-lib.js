/**
 * Shared helpers for the pages that are pre-built for search engines.
 * Each page gets its own title, description, canonical address, structured data
 * and a plain-HTML version of its content that Google can read before any script runs.
 */
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { loadData } from './load-data.js';
import { alsoServes } from '../src/lib/area.js';
import { serviceMatch } from '../src/lib/serviceMatch.js';

export const SITE_URL = process.env.SITE_URL || 'https://vaalhub.co.za';
export const DEFAULT_IMAGE = `${SITE_URL}/vaalhub-logo.png`;

export const TOWNS = [
  { slug: 'vereeniging', name: 'Vereeniging', region: 'Gauteng' },
  { slug: 'vanderbijlpark', name: 'Vanderbijlpark', region: 'Gauteng' },
  { slug: 'meyerton', name: 'Meyerton', region: 'Gauteng' },
  { slug: 'sasolburg', name: 'Sasolburg', region: 'Free State' },
];

export const slugify = (s = '') => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'business';
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const clip = (t = '', n = 158) => { const s = String(t).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}...` : s; };
export const bizPath = (b) => `/businesses/${b.business_id}/${slugify(b.business_name)}/`;
/** GitHub Pages serves folders at "/path/", so that is the address Google should index. */
export const pageUrl = (path) => SITE_URL + (path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`);
export const firstPhone = (p) => (p ? String(p).split(/[/,;]/)[0].trim() : '');

let cached;
export function businesses() {
  if (!cached) cached = loadData('businesses');
  return cached;
}

/** Same matching rule as the site's service pages (src/lib/staticApi.js). */
export function serviceMatches(service, town) {
  return businesses().filter((b) => serviceMatch(b, service) && (!town || b.location === town.name));
}

/** Businesses from elsewhere that travel to this town for this service. */
export function serviceVisitors(service, town) {
  return businesses().filter((b) => serviceMatch(b, service) && alsoServes(b, town.name));
}

export function rank(list) {
  return [...list].sort((a, b) =>
    (b.featured_homepage || 0) - (a.featured_homepage || 0)
    || (b.is_verified || 0) - (a.is_verified || 0)
    || (b.google_photo_url || b.logo_url ? 1 : 0) - (a.google_photo_url || a.logo_url ? 1 : 0)
    || String(a.business_name).localeCompare(String(b.business_name)));
}

/** Plain HTML list of businesses, readable without JavaScript. */
export function bizListHtml(list, max = 60) {
  if (!list.length) return '';
  return `<ol>${list.slice(0, max).map((b) => {
    const phone = firstPhone(b.phone);
    return `<li><a href="${bizPath(b)}">${esc(b.business_name)}</a>${b.location ? `, ${esc(b.location)}` : ''}${phone ? `. Phone ${esc(phone)}` : ''}</li>`;
  }).join('')}</ol>`;
}

export function itemListLd(name, url, list) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url,
    numberOfItems: list.length,
    itemListElement: list.slice(0, 50).map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: pageUrl(bizPath(b)), name: b.business_name })),
  };
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: pageUrl(path) })),
  };
}

/** Writes <outDir>/<path>/index.html. */
export function writePage(outDir, path, { title, description, body, jsonLd = [], noindex = false, image = DEFAULT_IMAGE }) {
  const url = pageUrl(path);
  const html = `<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(clip(description))}">
  <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(clip(description))}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:site_name" content="VaalHub">
  <meta property="og:locale" content="en_ZA">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(clip(description))}">
${jsonLd.map((d) => `  <script type="application/ld+json">${JSON.stringify(d)}</script>`).join('\n')}
</head>
<body>
<main>
${body}
</main>
</body>
</html>`;
  const dir = join(outDir, ...path.split('/').filter(Boolean));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html, 'utf8');
}
