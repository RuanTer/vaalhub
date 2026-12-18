/**
 * Writes public/sitemap.xml from the exported data:
 * core pages, towns, service pages (per town), every published business
 * and published news articles. No server needed.
 */
import { writeFileSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadData } from './load-data.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITE = process.env.SITE_URL || 'https://vaalhub.co.za';
const OUT = resolve(__dirname, '..', 'public', 'sitemap.xml');

const slugify = (s = '') => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const today = new Date().toISOString().slice(0, 10);

const towns = ['vereeniging', 'vanderbijlpark', 'meyerton', 'sasolburg', 'sharpeville'];

// Service slugs are defined in ServiceLanding.jsx; read them from the source
const serviceSrc = readFileSync(resolve(__dirname, '..', 'src', 'pages', 'ServiceLanding.jsx'), 'utf8');
const services = [...serviceSrc.matchAll(/\{\s*slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);

const urls = [];
const add = (path, priority = '0.6', changefreq = 'weekly', lastmod = today) =>
  urls.push(`  <url><loc>${esc(SITE + path)}</loc><lastmod>${lastmod}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`);

add('/', '1.0', 'daily');
add('/businesses', '0.9', 'daily');
add('/services', '0.8');
add('/advertise', '0.7', 'monthly');
add('/add-business', '0.7', 'monthly');
add('/claim-business', '0.5', 'monthly');
add('/news', '0.5', 'weekly');
add('/contact', '0.4', 'monthly');
towns.forEach((t) => add(`/towns/${t}`, '0.8'));
services.forEach((s) => {
  add(`/businesses/services/${s}`, '0.7');
  towns.forEach((t) => add(`/businesses/services/${s}/${t}`, '0.6'));
});
loadData('businesses').forEach((b) =>
  add(`/businesses/${b.business_id}/${slugify(b.business_name)}`, b.featured_homepage ? '0.8' : '0.6', 'monthly'));
loadData('news').forEach((n) => {
  const lm = String(n.publish_date || n.created_date || today).slice(0, 10);
  add(`/news/${n.slug || n.news_id}`, '0.4', 'monthly', /^\d{4}-\d{2}-\d{2}$/.test(lm) ? lm : today);
});

writeFileSync(OUT, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`sitemap.xml written with ${urls.length} URLs`);
