#!/usr/bin/env node
/**
 * After the build: turn every pre-built page in dist/ into a full app page.
 *
 * Each pre-built page has its own <head> (title, description, canonical, structured data)
 * and a plain-HTML <body>. This script copies the app shell (dist/index.html), swaps in
 * that page's head tags, and puts the plain-HTML content inside #root. Result:
 *   - Google reads the right title and the page's real content straight away (HTTP 200)
 *   - Visitors get the full app, which replaces the plain content as soon as it loads
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'fs';
import { resolve, join, dirname, relative } from 'path';
import { fileURLToPath } from 'url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const shellPath = join(dist, 'index.html');
if (!existsSync(shellPath)) {
  console.error('inject-prerenders: dist/index.html not found. Run the build first.');
  process.exit(1);
}
const shell = readFileSync(shellPath, 'utf8');

// The shell's own page-specific tags are removed so each page keeps exactly one of each.
const PAGE_TAG = /\s*<(?:title>[\s\S]*?<\/title>|meta\s+(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>|link\s+rel="canonical"[^>]*>)/gi;
const baseShell = shell.replace(PAGE_TAG, '');
const ROOT = /<!--prerender-body-->[\s\S]*?<!--\/prerender-body-->/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!['assets', 'data', 'images', 'ads', 'uploads'].includes(name)) walk(p, out);
    } else if (name === 'index.html' && p !== shellPath) out.push(p);
  }
  return out;
}

let done = 0;
let skipped = 0;
for (const file of walk(dist)) {
  const html = readFileSync(file, 'utf8');
  if (html.includes('<!--prerender-body-->') || html.includes('id="root"') || html.includes('<!--redirect-->')) { skipped++; continue; }
  const head = (html.match(/<head>([\s\S]*?)<\/head>/i) || [])[1];
  if (!head) { skipped++; continue; }
  let body = (html.match(/<body>([\s\S]*?)<\/body>/i) || [])[1] || '';
  body = body.replace(/<\/?noscript>/gi, '').trim();

  const pageHead = head
    .replace(/<meta\s+charset[^>]*>/gi, '')
    .replace(/<meta\s+name="viewport"[^>]*>/gi, '')
    .replace(/<meta\s+name="keywords"[^>]*>/gi, '')
    .trim();

  const out = baseShell
    .replace(/<head>/i, `<head>\n    ${pageHead}\n`)
    .replace(ROOT, `<!--prerender-body-->${body}<!--/prerender-body-->`);
  writeFileSync(file, out, 'utf8');
  done++;
}
console.log(`inject-prerenders: ${done} pages ready${skipped ? `, ${skipped} skipped` : ''} (${relative(process.cwd(), dist)})`);
