/**
 * Reads the public data files written by export_static_data.py.
 * Build scripts use this instead of the old Railway API.
 */
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(__dirname, '..', 'public', 'data');

// Strip emoji from scraped text so pages and search snippets stay clean.
const EMOJI = /(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]|\u{FE0F}|\u{200D}|\u{20E3})/gu;
function cleanRow(row) {
  if (!row || typeof row !== 'object') return row;
  const out = { ...row };
  for (const k of ['business_name', 'description', 'tags', 'headline', 'summary', 'name', 'tagline']) {
    if (typeof out[k] === 'string') out[k] = out[k].replace(EMOJI, '').replace(/[ \t]{2,}/g, ' ').trim();
  }
  return out;
}

export function loadData(name) {
  const path = resolve(DATA_DIR, `${name}.json`);
  if (!existsSync(path)) {
    console.warn(`  ${name}.json not found in public/data. Run export_static_data.py first.`);
    return [];
  }
  const rows = JSON.parse(readFileSync(path, 'utf8'));
  return Array.isArray(rows) ? rows.map(cleanRow) : rows;
}
