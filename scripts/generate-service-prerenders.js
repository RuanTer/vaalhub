#!/usr/bin/env node
/**
 * Service pages for search: /businesses/services/<service> and /<service>/<town>.
 * Each lists the matching businesses in plain HTML so Google can rank it for
 * searches like "plumber Vereeniging". Pages with no businesses are marked noindex
 * (and left out of the sitemap) so thin pages do not count against the site.
 */
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { SERVICE_PAGES, inSentence } from '../src/config/services.js';
import { TOWNS, pageUrl, esc, writePage, serviceMatches, serviceVisitors, rank, bizListHtml, itemListLd, breadcrumbLd } from './seo-lib.js';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');
let indexed = 0;
let hidden = 0;

for (const s of SERVICE_PAGES) {
  const all = rank(serviceMatches(s));
  const label = s.label;
  const lower = inSentence(label);

  writePage(OUT, `/businesses/services/${s.slug}`, {
    title: `${label} in the Vaal Triangle${all.length ? ` (${all.length} listed)` : ''} | VaalHub`,
    description: `Find ${lower} in Vereeniging, Vanderbijlpark, Meyerton and Sasolburg. ${all.length ? `${all.length} local businesses with phone numbers and directions.` : 'Local businesses with phone numbers and directions.'}`,
    noindex: all.length === 0,
    jsonLd: [
      breadcrumbLd([['Home', '/'], ['Services', '/services'], [label, `/businesses/services/${s.slug}`]]),
      ...(all.length ? [itemListLd(`${label} in the Vaal Triangle`, pageUrl(`/businesses/services/${s.slug}`), all)] : []),
    ],
    body: `<h1>${esc(label)} in the Vaal Triangle</h1>
<p>${all.length} ${esc(lower)} businesses listed on VaalHub across the Vaal Triangle.</p>
<h2>By town</h2>
<ul>${TOWNS.map((t) => `<li><a href="/businesses/services/${s.slug}/${t.slug}">${esc(label)} in ${t.name}</a></li>`).join('')}</ul>
<h2>Businesses</h2>
${bizListHtml(all) || '<p>No businesses listed yet.</p>'}
<p><a href="/add-business">List your business free</a></p>`,
  });
  all.length ? indexed++ : hidden++;

  for (const t of TOWNS) {
    const list = rank(serviceMatches(s, t));
    const visitors = rank(serviceVisitors(s, t));
    writePage(OUT, `/businesses/services/${s.slug}/${t.slug}`, {
      title: `${label} in ${t.name}${list.length ? ` (${list.length} listed)` : ''} | VaalHub`,
      description: list.length
        ? `${list.length} ${lower} in ${t.name}${list[0] ? `, including ${list.slice(0, 3).map((b) => b.business_name).join(', ')}` : ''}. Phone numbers, WhatsApp and directions on VaalHub.`
        : `Looking for ${lower} in ${t.name}? See ${lower} across the Vaal Triangle on VaalHub.`,
      noindex: list.length === 0,
      jsonLd: [
        breadcrumbLd([['Home', '/'], ['Services', '/services'], [label, `/businesses/services/${s.slug}`], [t.name, `/businesses/services/${s.slug}/${t.slug}`]]),
        ...(list.length ? [itemListLd(`${label} in ${t.name}`, pageUrl(`/businesses/services/${s.slug}/${t.slug}`), list)] : []),
      ],
      body: `<h1>${esc(label)} in ${t.name}</h1>
<p>${list.length} ${esc(lower)} businesses listed in ${t.name}, ${t.region}.</p>
${bizListHtml(list) || `<p>No ${esc(lower)} listed in ${t.name} yet. <a href="/businesses/services/${s.slug}">See all towns</a>.</p>`}
${visitors.length ? `<h2>Also serving ${t.name}</h2>\n${bizListHtml(visitors, 30)}` : ''}
<p>Other towns: ${TOWNS.filter((o) => o.slug !== t.slug).map((o) => `<a href="/businesses/services/${s.slug}/${o.slug}">${o.name}</a>`).join(', ')}</p>
<p><a href="/towns/${t.slug}">All ${t.name} businesses</a> | <a href="/add-business">List your business free</a></p>`,
    });
    list.length ? indexed++ : hidden++;
  }
}
console.log(`Service pages: ${indexed} indexable, ${hidden} empty (noindex).`);
