#!/usr/bin/env node
/** Town pages for search: title, description, Place data and the town's businesses in plain HTML. */
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { SERVICE_PAGES } from '../src/config/services.js';
import { TOWNS, pageUrl, esc, writePage, businesses, rank, bizListHtml, itemListLd, breadcrumbLd, serviceMatches } from './seo-lib.js';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');

for (const t of TOWNS) {
  const list = rank(businesses().filter((b) => b.location === t.name));
  const services = SERVICE_PAGES.filter((s) => serviceMatches(s, t).length > 0);
  const url = pageUrl(`/towns/${t.slug}`);
  writePage(OUT, `/towns/${t.slug}`, {
    title: `${t.name} Business Directory (${list.length} businesses) | VaalHub`,
    description: `Find local businesses in ${t.name}: ${services.slice(0, 5).map((s) => s.label.toLowerCase()).join(', ') || 'trades, shops and services'} and more. Phone numbers, WhatsApp and directions.`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'City', name: t.name, url, containedInPlace: { '@type': 'AdministrativeArea', name: t.region }, address: { '@type': 'PostalAddress', addressLocality: t.name, addressRegion: t.region, addressCountry: 'ZA' } },
      breadcrumbLd([['Home', '/'], ['Towns', '/towns'], [t.name, `/towns/${t.slug}`]]),
      itemListLd(`Businesses in ${t.name}`, url, list),
    ],
    body: `<h1>${t.name} businesses</h1>
<p>${list.length} local businesses listed in ${t.name}, ${t.region}.</p>
<h2>Services in ${t.name}</h2>
<ul>${services.map((s) => `<li><a href="/businesses/services/${s.slug}/${t.slug}">${esc(s.label)} in ${t.name}</a></li>`).join('')}</ul>
<h2>Businesses in ${t.name}</h2>
${bizListHtml(list, 80)}
<p><a href="/businesses?location=${encodeURIComponent(t.name)}">Search all ${t.name} businesses</a></p>`,
  });
}
console.log(`Town pages: ${TOWNS.length} written.`);
