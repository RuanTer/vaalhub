/**
 * Writes public/sitemap.xml: only pages worth indexing (empty service pages are left out).
 */
import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadData } from './load-data.js';
import { SERVICE_PAGES } from '../src/config/services.js';
import { TOWNS, pageUrl, bizPath, serviceMatches } from './seo-lib.js';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sitemap.xml');
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const urls = [];
const add = (path, lastmod = today) => urls.push(`  <url><loc>${esc(pageUrl(path))}</loc><lastmod>${lastmod}</lastmod></url>`);
const day = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v || '')) ? String(v).slice(0, 10) : today);

['/', '/businesses', '/services', '/towns', '/add-business', '/claim-business', '/advertise', '/news', '/contact'].forEach((p) => add(p));
TOWNS.forEach((t) => add(`/towns/${t.slug}`));
SERVICE_PAGES.forEach((s) => {
  if (serviceMatches(s).length) add(`/businesses/services/${s.slug}`);
  TOWNS.forEach((t) => { if (serviceMatches(s, t).length) add(`/businesses/services/${s.slug}/${t.slug}`); });
});
loadData('businesses').forEach((b) => add(bizPath(b), day(b.updated_date || b.created_date)));
loadData('news').forEach((n) => add(`/news/${n.slug || n.news_id}`, day(n.publish_date || n.created_date)));

writeFileSync(OUT, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`sitemap.xml written with ${urls.length} URLs`);
