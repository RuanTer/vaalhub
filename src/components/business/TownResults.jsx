import BusinessCard from './BusinessCard';

/** Results for one town: businesses based there first, then those that travel to it. */
export default function TownResults({ items, local, town }) {
  const grid = (list) => (
    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
      {list.map((b) => <BusinessCard key={b.business_id} biz={b} />)}
    </div>
  );
  if (!town || local >= items.length) return grid(items);
  return (
    <>
      {local > 0 && <h2 className="mb-2 text-[15px] font-bold">Based in {town}</h2>}
      {local > 0 && grid(items.slice(0, local))}
      <h2 className={`mb-2 text-[15px] font-bold ${local > 0 ? 'mt-6' : ''}`}>Also serving {town} or the wider Vaal</h2>
      {grid(items.slice(local))}
    </>
  );
}
