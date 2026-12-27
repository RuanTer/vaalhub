/**
 * A fair order for every list, so nobody is last just because of the first letter of their name:
 *   1. Featured businesses   2. businesses whose owner joined   3. everyone else   4. listings without a phone number
 * Inside each group the order is shuffled. Every visit gets its own shuffle, and it stays the same for the whole
 * visit, so "Show more" and the back button never jumble the list.
 */
function visitSeed() {
  const fresh = String(Math.random()).slice(2, 12);
  try {
    const saved = window.sessionStorage.getItem('vh_order');
    if (saved) return saved;
    window.sessionStorage.setItem('vh_order', fresh);
  } catch { /* private browsing: a new order on the next page load */ }
  return fresh;
}
let seed = null;

function place(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

function group(biz) {
  if (biz.featured_homepage === 1) return 0;
  if (biz.is_verified === 1) return 1;
  return biz.phone || biz.whatsapp ? 2 : 3;
}

/** For one town: Featured, joined and based there, joined and travels there, then based there, then the rest. */
export function townPlace(biz, isHere) {
  if (biz.featured_homepage === 1) return 4;
  if (biz.is_verified === 1) return isHere ? 3 : 2;
  return isHere ? 1 : 0;
}

/** `before(biz)`: anything that must come before the fair order, highest first (best match, based in this town). */
export function fairOrder(list, { before = () => 0, withSeed } = {}) {
  if (!withSeed && !seed) seed = visitSeed();
  const s = withSeed || seed;
  return list
    .map((b) => ({ b, first: before(b), g: group(b), p: place(`${s}:${b.business_id}`) }))
    .sort((x, y) => y.first - x.first || x.g - y.g || x.p - y.p)
    .map((x) => x.b);
}
