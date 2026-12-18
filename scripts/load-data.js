/**
 * Reads the public data files written by export_static_data.py.
 * Build scripts use this instead of the old Railway API.
 */
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(__dirname, '..', 'public', 'data');

export function loadData(name) {
  const path = resolve(DATA_DIR, `${name}.json`);
  if (!existsSync(path)) {
    console.warn(`  ${name}.json not found in public/data. Run export_static_data.py first.`);
    return [];
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}
