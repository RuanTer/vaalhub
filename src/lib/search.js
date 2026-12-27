/**
 * Vaal Hub business search. Runs in the browser on the published listings.
 *
 * What it handles:
 *  - whole words, not bits of words ("spar" no longer finds "spares" first)
 *  - plurals and Afrikaans or everyday words ("loodgieters", "lawyer", "car repairs")
 *  - small typos ("electrition", "vanderbijlprak")
 *  - a town in the query ("plumber vereeniging" searches Vereeniging, plus businesses that serve the whole Vaal)
 *  - half-typed words while typing ("plumb" finds plumbers)
 * Results are ranked: tag and name matches first, then category, address and description.
 * Featured, verified and well-reviewed businesses get a small lift among equally good matches.
 */
import { basedIn, covers } from './area.js';
import { fairOrder, townPlace } from './order.js';
import { SYNONYM_GROUPS, STOP_WORDS, TOWN_ALIASES } from '../config/searchSynonyms';

// ── text helpers ───────────────────────────────────────────────────────────────
export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
}

/** Very small English stemmer: plurals only, so "plumbers" = "plumber" and "batteries" = "battery". */
export function stem(w) {
  if (w.length < 4 || /\d/.test(w)) return w;
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (/(ses|xes|ches|shes|zes)$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s') && !/(ss|us|is|os)$/.test(w)) return w.slice(0, -1);
  return w;
}

const words = (text) => normalize(text).split(' ').filter(Boolean);
const stems = (text) => words(text).map(stem);
const phraseKey = (text) => stems(text).join(' ');

/** Damerau-Levenshtein distance with an early stop once it passes `max`. */
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array(b.length + 1);
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j];
    prev = cur;
  }
  return prev[b.length];
}
const typoAllowance = (len) => (len >= 8 ? 2 : len >= 4 ? 1 : 0);

// ── synonym groups ─────────────────────────────────────────────────────────────
const GROUPS = SYNONYM_GROUPS.map((g, id) => ({ id, category: g.category, terms: [...new Set(g.terms.map(phraseKey))] }));
const GROUP_OF = new Map(); // phrase key -> group ids
GROUPS.forEach((g) => g.terms.forEach((t) => GROUP_OF.set(t, [...(GROUP_OF.get(t) || []), g.id])));
const LONGEST_GROUP_TERM = Math.max(...[...GROUP_OF.keys()].map((k) => k.split(' ').length));

const TOWNS = Object.entries(TOWN_ALIASES).map(([alias, town]) => ({ key: phraseKey(alias), town }));

// ── index ──────────────────────────────────────────────────────────────────────
// Field weights: how much a match in each place counts.
const W = { tag: 10, name: 9, category: 5, location: 4, address: 3, description: 2 };

let INDEX = null;

function buildIndex(all) {
  const vocab = new Map(); // stemmed word -> { df, shown }
  const docs = all.map((b) => {
    const fieldWords = new Map(); // stemmed word -> best weight
    const add = (text, weight) => {
      for (const raw of words(text)) {
        const w = stem(raw);
        if ((fieldWords.get(w) || 0) < weight) fieldWords.set(w, weight);
        const v = vocab.get(w);
        if (v) v.seen.add(b.business_id); else vocab.set(w, { seen: new Set([b.business_id]), shown: raw });
      }
    };
    const tagList = String(b.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
    add(b.business_name, W.name);
    tagList.forEach((t) => add(t, W.tag));
    add(b.category, W.category);
    add(b.location, W.location);
    add(b.address, W.address);
    add(b.description, W.description);
    return {
      biz: b,
      fieldWords,
      tagPhrases: new Set(tagList.map(phraseKey)),
      nameKey: ` ${phraseKey(b.business_name)} `,
      descKey: ` ${phraseKey(b.description)} `,
    };
  });
  for (const v of vocab.values()) { v.df = v.seen.size; delete v.seen; }
  const byLength = new Map();
  for (const w of vocab.keys()) {
    if (!byLength.has(w.length)) byLength.set(w.length, []);
    byLength.get(w.length).push(w);
  }
  return { all, docs, vocab, byLength };
}

export function getIndex(all) {
  if (!INDEX || INDEX.all !== all) INDEX = buildIndex(all);
  return INDEX;
}

// ── query understanding ────────────────────────────────────────────────────────
function closestVocab(index, w) {
  const max = typoAllowance(w.length);
  if (!max) return [];
  const out = [];
  for (let len = w.length - max; len <= w.length + max; len++) {
    for (const cand of index.byLength.get(len) || []) {
      if (cand[0] !== w[0] && cand[1] !== w[1]) continue; // typos rarely change the start of a word
      const d = distance(w, cand, max);
      const df = index.vocab.get(cand).df;
      // A one-off word is usually a name, not what someone meant ("engen" is not "engel").
      if (d <= max && (df >= 2 || GROUP_OF.has(cand) || w.length >= 7)) out.push({ word: cand, d, df });
    }
  }
  return out.sort((a, b) => a.d - b.d || b.df - a.df).slice(0, 6);
}

function closestGroupTerm(w) {
  const max = typoAllowance(w.length);
  if (!max) return null;
  let best = null;
  for (const key of GROUP_OF.keys()) {
    if (key.includes(' ')) continue;
    const d = distance(w, key, max);
    if (d <= max && (!best || d < best.d)) best = { key, d };
  }
  return best;
}

function prefixWords(index, w) {
  if (w.length < 3) return [];
  const out = [];
  for (const [cand, v] of index.vocab) if (cand.length > w.length && cand.startsWith(w)) out.push({ word: cand, df: v.df });
  return out.sort((a, b) => b.df - a.df).slice(0, 25).map((x) => x.word);
}

function groupTerms(ids) {
  const terms = new Set();
  let category = '';
  ids.forEach((id) => { GROUPS[id].terms.forEach((t) => terms.add(t)); category = category || GROUPS[id].category; });
  return { terms: [...terms], category };
}

/**
 * Turns the typed text into "concepts": each must be found in a business.
 * Returns { concepts, town, corrected } where corrected is the query as understood, if a typo was fixed.
 */
export function parseQuery(index, query) {
  let toks = words(query);
  const shownToks = [...toks];
  let town = '';
  const fixes = new Map();

  // Town: exact alias (1 or 2 words), or a close spelling of a long town name.
  for (let i = 0; i < toks.length && !town; i++) {
    for (const n of [2, 1]) {
      const key = toks.slice(i, i + n).map(stem).join(' ');
      const hit = TOWNS.find((t) => t.key === key)
        || (n === 1 && key.length >= 7 ? TOWNS.find((t) => !t.key.includes(' ') && distance(key, t.key, 2) <= 2) : null);
      if (hit && i + n <= toks.length) { town = hit.town; toks.splice(i, n); shownToks.splice(i, n); break; }
    }
  }

  const concepts = [];
  const isFiller = (t, i) => STOP_WORDS.has(t)
    // "service"/"services" adds nothing after another word ("plumbing services"), unless it is part of a phrase
    || (/^services?$/.test(t) && i > 0 && toks.length > 1);
  for (let i = 0; i < toks.length;) {
    // Longest phrase that is a known group term ("car repairs", "panel beater").
    let matched = null;
    for (let n = Math.min(LONGEST_GROUP_TERM, toks.length - i); n >= 2; n--) {
      const key = toks.slice(i, i + n).map(stem).join(' ');
      if (GROUP_OF.has(key)) { matched = { key, n }; break; }
    }
    if (matched) {
      const g = groupTerms(GROUP_OF.get(matched.key));
      concepts.push({ text: toks.slice(i, i + matched.n).join(' '), exact: [matched.key], related: g.terms, category: g.category, fuzzy: [], prefix: [] });
      i += matched.n;
      continue;
    }

    const raw = toks[i];
    if (isFiller(raw, i)) { i += 1; continue; }
    const w = stem(raw);
    const c = { text: raw, exact: [w], related: [], category: '', fuzzy: [], prefix: [] };
    if (GROUP_OF.has(w) || GROUP_OF.has(raw)) {
      const g = groupTerms(GROUP_OF.get(w) || GROUP_OF.get(raw));
      c.related = g.terms; c.category = g.category;
    }
    const known = index.vocab.has(w) || GROUP_OF.has(w);
    if (!known) {
      const gt = closestGroupTerm(w);
      const near = closestVocab(index, w);
      if (gt && (!near.length || gt.d <= near[0].d)) {
        const g = groupTerms(GROUP_OF.get(gt.key));
        c.related = g.terms; c.category = g.category; c.fuzzy = [gt.key];
        fixes.set(raw, gt.key);
      } else if (near.length) {
        c.fuzzy = near.filter((x) => x.d === near[0].d).map((x) => x.word);
        fixes.set(raw, index.vocab.get(near[0].word).shown);
        const g = GROUP_OF.get(near[0].word);
        if (g) { const gg = groupTerms(g); c.related = gg.terms; c.category = gg.category; }
      }
      c.prefix = prefixWords(index, w);
    }
    concepts.push(c);
    i += 1;
  }

  const corrected = fixes.size
    ? [...shownToks.map((t) => fixes.get(t) || t), town].filter(Boolean).join(' ')
    : '';
  return { concepts, town, corrected };
}

// ── scoring ────────────────────────────────────────────────────────────────────
function termScore(doc, term) {
  if (term.includes(' ')) {
    if (doc.tagPhrases.has(term)) return W.tag;
    if (doc.nameKey.includes(` ${term} `)) return W.name;
    if (doc.descKey.includes(` ${term} `)) return W.description + 1;
    return 0;
  }
  return doc.fieldWords.get(term) || 0;
}

function inNameWord(doc, w) {
  if (w.length < 4 || w.includes(' ')) return 0;
  for (const nw of doc.nameKey.trim().split(' ')) if (nw.length >= w.length + 3 && (nw.startsWith(w) || nw.endsWith(w))) return W.name * 0.7;
  return 0;
}

/**
 * How well a business fits one thing the visitor asked for:
 * 3 it is what they do (tag, name or category), 2 it is mentioned, 1 only in passing, 0 no match.
 * Broad steps on purpose: "Bob's Plumbing" is not a better plumber than one with another kind of name.
 */
function conceptFit(doc, c) {
  let best = 0;
  for (const t of c.exact) best = Math.max(best, termScore(doc, t), inNameWord(doc, t));
  if (best < W.tag) for (const t of c.related) best = Math.max(best, termScore(doc, t) * 0.92);
  if (!best) for (const t of c.fuzzy) best = Math.max(best, termScore(doc, t) * 0.75);
  if (!best) for (const t of c.prefix) best = Math.max(best, termScore(doc, t) * 0.7);
  if (!best) return 0;
  const fit = best >= 4.5 ? 3 : best >= 2.5 ? 2 : 1;
  if (!c.category) return fit;
  if (doc.biz.is_verified === 1 && best >= W.name) return 3;    // the owner chose this tag, whatever the category
  return doc.biz.category === c.category ? Math.min(3, fit + (fit < 3 ? 1 : 0)) : Math.max(1, fit - 1);
}

/**
 * Search the listings.
 * Returns { items, town, corrected, loose } — loose means not every word matched,
 * so the page can say "closest matches".
 */
export function searchBusinesses(all, query, { location = '' } = {}) {
  const index = getIndex(all);
  const { concepts, town, corrected } = parseQuery(index, query);
  const where = location || town;
  // Businesses that travel to the town show too, after those based there. A listing without a known town
  // also shows when the town was typed in the search.
  const inTown = (b) => !where || covers(b, where) || (!location && concepts.length && b.location === 'Vaal Triangle');
  if (!concepts.length) {
    const items = fairOrder(index.docs.filter((d) => inTown(d.biz)).map((d) => d.biz),
      { before: (b) => (where ? townPlace(b, basedIn(b, where)) : 0) });
    return { items, town, corrected, loose: false, widened: false };
  }

  // Someone typing a business name must find that business first. A word used as a tag is a service, not a name.
  const q = phraseKey(concepts.map((c) => c.text).join(' '));
  const isName = q && concepts.every((c) => !c.category) && !index.docs.some((d) => d.tagPhrases.has(q));
  const score = (d, strict) => {
    let total = 0;
    for (const c of concepts) {
      const s = conceptFit(d, c);
      if (!s && strict) return 0;
      total += s;
    }
    if (!total) return 0;
    if (q && d.nameKey === ` ${q} `) total += 20;
    else if (isName && d.nameKey.startsWith(` ${q}`)) total += 10;
    else if (isName && d.nameKey.includes(` ${q} `)) total += 5;
    return total;
  };

  const run = (pool) => {
    let scored = new Map(pool.map((d) => [d.biz, score(d, true)]).filter(([, s]) => s > 0));
    let loose = false;
    if (!scored.size && concepts.length > 1) {
      scored = new Map(pool.map((d) => [d.biz, score(d, false)]).filter(([, s]) => s > 0));
      loose = scored.size > 0;
    }
    // The business they typed the name of, then joined businesses that fully match, then based in this town,
    // then the best matches, then a fair shuffle
    const full = concepts.length * 3;
    const items = fairOrder([...scored.keys()], {
      before: (b) => {
        const s = scored.get(b);
        const here = where ? basedIn(b, where) : false;
        if (s >= full + 5) return 100000 + s;
        const top = s >= full ? townPlace(b, here) : 0;
        return (top > 1 ? top * 10000 : 0) + (here ? 1000 : 0) + s;
      },
    });
    return { items, loose };
  };
  let { items, loose } = run(index.docs.filter((d) => inTown(d.biz)));
  let widened = false;
  // Nothing in that town: show the rest of the Vaal rather than an empty page (only when the town came from the words typed).
  if (!items.length && town && !location) {
    ({ items, loose } = run(index.docs));
    widened = items.length > 0;
  }
  return { items, town, corrected, loose, widened };
}

/**
 * Suggestions while typing: services and tags that fit, and businesses by name.
 * `services` is the list of service pages ({ slug, label, searchTag }).
 */
export function suggest(all, query, services = [], { location = '' } = {}) {
  const q = normalize(query);
  if (q.length < 2) return { services: [], tags: [], businesses: [], town: '' };
  const index = getIndex(all);
  const { concepts, town } = parseQuery(index, query);
  const keys = new Set(concepts.flatMap((c) => [...c.exact, ...c.related, ...c.fuzzy]));
  const last = stem(words(query).pop() || '');

  const svc = services.filter((s) => {
    const k = phraseKey(s.searchTag);
    const lk = phraseKey(s.label);
    return keys.has(k) || [...keys].some((x) => x && (k.startsWith(x) || lk.split(' ').some((p) => p.startsWith(x))))
      || (last.length >= 2 && (k.startsWith(last) || lk.startsWith(last)));
  }).slice(0, 4);

  const svcTags = new Set(svc.map((s) => phraseKey(s.searchTag)));
  const tagCounts = new Map();
  for (const d of index.docs) {
    for (const t of d.tagPhrases) {
      if (svcTags.has(t)) continue;
      const hit = keys.has(t) || t.split(' ').some((p) => (last.length >= 3 && p.startsWith(last)) || keys.has(p));
      if (hit) tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
    }
  }
  const shownTag = (t) => {
    for (const d of index.docs) for (const raw of String(d.biz.tags || '').split(',')) if (phraseKey(raw) === t) return raw.trim().toLowerCase();
    return t;
  };
  const tags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t, n]) => ({ tag: shownTag(t), count: n }));

  const { items } = searchBusinesses(all, query, { location });
  const nameFirst = items.filter((b) => {
    const nk = ` ${phraseKey(b.business_name)} `;
    return concepts.some((c) => c.exact.some((e) => nk.includes(` ${e}`)) || c.prefix.some((p) => nk.includes(` ${p}`)));
  });
  const businesses = [...new Set([...nameFirst, ...items])].slice(0, 5);
  return { services: svc, tags, businesses, town };
}
