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
  const to = existsSync(join(OUT, 'businesses', 'services', s.slug, 'vanderbijlpark'))
    ? `/businesses/services/${s.slug}/vanderbijlpark` : `/businesses/services/${s.slug}`;
  moves.push([`/businesses/services/${s.slug}/sharpeville`, to, `${s.label} in Vanderbijlpark`]);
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
