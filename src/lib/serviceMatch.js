/**
 * Does a business offer this service? Used by the service pages on the site and by
 * the pages built for Google, so both always show the same businesses.
 * Tags were reviewed by hand (December 2026), so a business matches only when one of
 * its tags is exactly the service's tag, e.g. "plumber" or "creche", or another word for it (`also`).
 */
const lc = (v) => String(v || '').toLowerCase();

export function serviceMatch(biz, service) {
  const tags = [lc(service.searchTag), ...(service.also || [])];
  return lc(biz.tags).split(',').some((t) => tags.includes(t.trim()));
}

/** The services a business offers, in the order of its own tags. */
export function servicesOf(biz, services) {
  const tags = lc(biz.tags).split(',').map((t) => t.trim()).filter(Boolean);
  const place = (s) => { const i = tags.findIndex((t) => t === lc(s.searchTag) || (s.also || []).includes(t)); return i < 0 ? 99 : i; };
  return services.map((s) => [place(s), s]).filter(([i]) => i < 99).sort((a, b) => a[0] - b[0]).map(([, s]) => s);
}
