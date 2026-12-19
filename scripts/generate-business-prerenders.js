#!/usr/bin/env node
/**
 * Pre-build: fetch all published businesses from the live API and write a
 * minimal HTML file for each one into public/businesses/{id}/{slug}/index.html
 *
 * WHY:
 *   VaalHub's React SPA renders meta tags in the browser via react-helmet-async.
 *   Social media link-preview crawlers (WhatsApp, Facebook, Telegram, Slack,
 *   LinkedIn…) do NOT execute JavaScript — they read the raw HTML served by the
 *   web host.  Without pre-rendered meta, every shared business link shows the
 *   generic VaalHub branding instead of the business logo + description.
 *
 *   This script generates a thin HTML shell for each business page.
 *   inject-prerenders.js then merges those meta tags into dist/index.html
 *   so the deployed page has:
 *     - Correct og:title, og:description, og:image (business logo)  *     - JSON-LD LocalBusiness schema for Google  *     - Full React SPA for human visitors  *
 * USAGE:
 *   node scripts/generate-business-prerenders.js
 *
 * ENV VARS:
 *   API_URL   Base URL of the VaalHub API  (default: https://vaalhub-api-production.up.railway.app)
 *   SITE_URL  Public URL of the website    (default: https://vaalhub.co.za)
 *
 * Run this script BEFORE `npm run build`, or add to a `prebuild` npm script.
 */

import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'fs';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadData } from './load-data.js';
import { SERVICE_PAGES } from '../src/config/services.js';
import { businessSeo } from '../src/lib/businessSeo.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const SITE_URL = process.env.SITE_URL || 'https://vaalhub.co.za';
const OUT_DIR  = resolve(__dirname, '..', 'public', 'businesses');
const DEFAULT_IMAGE = `${SITE_URL}/vaalhub-logo.png`;

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(name = '') {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'business';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}




// ── HTML generator ────────────────────────────────────────────────────────────

const TOWN_SLUGS = ['vereeniging', 'vanderbijlpark', 'meyerton', 'sasolburg', 'sharpeville'];
const SERVICE_TAGS = Object.fromEntries(SERVICE_PAGES.map((s) => [s.searchTag, s]));

function generateHtml(biz) {
  const { name: rawName, url: bizUrl, title, description, image, schema, breadcrumb, town, place, tags, phone } = businessSeo(biz);
  const name = escapeHtml(rawName);
  const townSlug = slugify(town);
  const serviceLinks = tags
    .map((t) => SERVICE_TAGS[t.toLowerCase()])
    .filter(Boolean)
    .slice(0, 4)
    .map((s) => `<li><a href="/businesses/services/${s.slug}/${TOWN_SLUGS.includes(townSlug) ? `${townSlug}/` : ''}">${escapeHtml(s.label)} in ${escapeHtml(town || 'the Vaal')}</a></li>`)
    .join('');
  const t = escapeHtml(title);
  const d = escapeHtml(description);

  return `<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <title>${t}</title>
  <meta name="description" content="${d}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${escapeHtml(bizUrl)}">
  <meta property="og:type" content="business.business">
  <meta property="og:url" content="${escapeHtml(bizUrl)}">
  <meta property="og:title" content="${t}">
  <meta property="og:description" content="${d}">
  <meta property="og:image" content="${escapeHtml(image)}">
  <meta property="og:site_name" content="VaalHub">
  <meta property="og:locale" content="en_ZA">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${t}">
  <meta name="twitter:description" content="${d}">
  <meta name="twitter:image" content="${escapeHtml(image)}">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumb)}</script>
</head>
<body>
  <main>
    <h1>${name}</h1>
    <p>${escapeHtml(biz.category || 'Business')} in ${escapeHtml(place)}</p>
    <p>${escapeHtml(biz.description || description)}</p>
    ${biz.address ? `<p>Address: ${escapeHtml(biz.address)}</p>` : ''}
    ${phone ? `<p>Phone: <a href="tel:${escapeHtml(phone.replace(/[^\d+]/g, ''))}">${escapeHtml(phone)}</a></p>` : ''}
    ${tags.length ? `<p>Services: ${escapeHtml(tags.join(', '))}</p>` : ''}
    ${serviceLinks ? `<ul>${serviceLinks}</ul>` : ''}
    <p>${town ? `<a href="/towns/${townSlug}/">More businesses in ${escapeHtml(town)}</a> | ` : ''}<a href="/businesses/">Vaal Triangle business directory</a></p>
  </main>
</body>
</html>`;
}

// ── Fetch all businesses ──────────────────────────────────────────────────────

async function fetchAllBusinesses() {
  // Reads public/data/businesses.json (written by export_static_data.py)
  return loadData('businesses');
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`Site: ${SITE_URL}`);
  console.log(`Out:  ${OUT_DIR}\n`);

  let businesses;
  try {
    businesses = await fetchAllBusinesses();
  } catch (err) {
    console.error(`\nFailed to fetch businesses: ${err.message}`);
    console.error('   Make sure the API is running and API_URL is correct.');
    console.error('   Skipping pre-render generation.\n');
    process.exit(0); // Soft exit — don't break the build
  }

  if (!businesses.length) {
    console.log('No published businesses found — nothing to generate.');
    process.exit(0);
  }

  mkdirSync(OUT_DIR, { recursive: true });

  // Remove pages of businesses that are no longer published (archived, merged, renamed)
  const keep = new Map(businesses.map((b) => [String(b.business_id), slugify(b.business_name || b.name || '')]));
  let removed = 0;
  for (const id of readdirSync(OUT_DIR)) {
    const idDir = join(OUT_DIR, id);
    if (!/^\d+$/.test(id)) continue;
    if (!keep.has(id)) { rmSync(idDir, { recursive: true, force: true }); removed++; continue; }
    for (const slug of existsSync(idDir) ? readdirSync(idDir) : []) {
      if (slug !== keep.get(id) && slug !== 'index.html') { rmSync(join(idDir, slug), { recursive: true, force: true }); removed++; }
    }
  }
  if (removed) console.log(`Removed ${removed} page(s) of businesses no longer published.`);

  let written = 0;

  for (const biz of businesses) {
    const slug = slugify(biz.business_name || biz.name || '');
    const dir  = join(OUT_DIR, String(biz.business_id), slug);
    mkdirSync(dir, { recursive: true });

    const html = generateHtml(biz);
    writeFileSync(join(dir, 'index.html'), html, 'utf8');
    written++;
  }

  console.log(`\nDone — ${written} business pre-renders written to public/businesses/\n`);
}

main().catch(err => {
  console.error('generate-business-prerenders error:', err);
  process.exit(1);
});
