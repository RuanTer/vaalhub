#!/usr/bin/env node
/**
 * Pages that moved. GitHub Pages cannot send real redirects, so each old address gets a
 * tiny page that forwards at once (meta refresh + canonical, which Google treats as a redirect).
 *
 * Sharpeville was folded into Vanderbijlpark in Dec 2026: /towns/sharpeville and every
 * /businesses/services/<service>/sharpeville now forward to the Vanderbijlpark page.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { resolve, dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { SERVICE_PAGES } from '../src/config/services.js';
import { pageUrl, esc } from './seo-lib.js';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');

const moves = [['/towns/sharpeville', '/towns/vanderbijlpark', 'Vanderbijlpark']];
for (const s of SERVICE_PAGES) {
  // Forward to a page that exists, so an old address never lands on a missing page.
  const has = (...p) => existsSync(join(OUT, 'businesses', 'services', ...p, 'index.html'));
  const to = has(s.slug, 'vanderbijlpark') ? `/businesses/services/${s.slug}/vanderbijlpark`
    : has(s.slug) ? `/businesses/services/${s.slug}` : '/services';
  const label = to.endsWith('/vanderbijlpark') ? `${s.label} in Vanderbijlpark` : to === '/services' ? 'all services' : s.label;
  moves.push([`/businesses/services/${s.slug}/sharpeville`, to, label]);
}

for (const [from, to, label] of moves) {
  const dir = join(OUT, from);
  rmSync(dir, { recursive: true, force: true }); // drop the old pre-built page
  mkdirSync(dir, { recursive: true });
  const url = pageUrl(to);
  writeFileSync(join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="en-ZA">
<head>
<!--redirect-->
<meta charset="utf-8">
<title>Moved to ${esc(label)} | VaalHub</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${esc(url)}">
<meta http-equiv="refresh" content="0; url=${esc(url)}">
<script>location.replace(${JSON.stringify(url)} + location.search)</script>
</head>
<body><p>This page has moved to <a href="${esc(url)}">${esc(label)}</a>.</p></body>
</html>
`, 'utf8');
}
console.log(`Redirect pages: ${moves.length} written.`);
