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
