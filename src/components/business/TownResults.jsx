import BusinessCard from './BusinessCard';
import { basedIn } from '../../lib/area';

/** How many businesses at the start of the list pass the test. */
const lead = (list, test) => { const i = list.findIndex((b) => !test(b)); return i < 0 ? list.length : i; };

/**
 * A list people can choose from: Featured, then Verified businesses, then the rest.
 * For one town the rest is split into those based there and those that travel to it.
 */
export default function TownResults({ items, town }) {
  const grid = (list) => (
    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
      {list.map((b) => <BusinessCard key={b.business_id} biz={b} />)}
    </div>
  );
  const here = (b) => Boolean(basedIn(b, town));
  const featured = lead(items, (b) => b.featured_homepage === 1);
  const verified = lead(items.slice(featured), (b) => b.is_verified === 1);
  const top = featured + verified;
  const rest = items.slice(top);
  const local = town ? lead(rest, here) : rest.length;
  // A search for one business by name has its own order: no headings then
  if (items.length < 4 || (town && rest.slice(local).some(here))) return grid(items);

  const parts = [
    { list: items.slice(0, featured) },
    { list: items.slice(featured, top), title: 'Verified businesses', text: 'The owner runs the listing and VaalHub checked it.' },
    { list: rest.slice(0, local), title: town ? `${top ? 'More based' : 'Based'} in ${town}` : top ? 'More businesses' : '' },
    { list: rest.slice(local), title: town ? `Also serving ${town} or the wider Vaal` : '' },
  ].filter((p) => p.list.length);
  return parts.map((p, i) => (
    <section key={p.title || i} className={i ? 'mt-6' : ''}>
      {p.title && <h2 className={`text-[17px] font-bold ${p.text ? '' : 'mb-2'}`}>{p.title}</h2>}
      {p.text && <p className="mb-2 text-[13px] text-ink-muted">{p.text}</p>}
      {grid(p.list)}
    </section>
  ));
}
