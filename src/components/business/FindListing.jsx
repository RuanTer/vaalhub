import { useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { useListingMatches } from '../../lib/listingMatches';

/**
 * "Find your business" box for owners: type the name, tap your listing.
 * `after(name, none)`: shown under the results once something is typed (`none`: nothing matched).
 */
export default function FindListing({ onPick, onName, label = 'Your business name', empty, after }) {
  const [name, setName] = useState('');
  const { items, done } = useListingMatches(name, 6);
  return (
    <div>
      <label htmlFor="find-listing" className="text-[15px] font-semibold">{label}</label>
      <div className="mt-2 flex items-center gap-2 rounded-2xl border border-black/15 bg-white px-3 focus-within:border-vaal-orange-500 focus-within:ring-2 focus-within:ring-vaal-orange-500/20">
        <Search className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
        <input id="find-listing" type="text" autoComplete="off" value={name} onChange={(e) => { setName(e.target.value); onName?.(e.target.value); }}
          placeholder="Start typing" className="min-w-0 flex-1 bg-transparent py-3 text-base focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" />
      </div>
      {items.length > 0 && (
        <ul className="card mt-2 divide-y divide-black/5 overflow-hidden">
          {items.map((b) => (
            <li key={b.business_id}>
              <button type="button" onClick={() => onPick(b)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{b.business_name}</span>
                  <span className="block truncate text-[13px] text-ink-muted">{[b.category, b.location].filter(Boolean).join(' · ')}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-gray-300" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {name.trim().length >= 3 && done && items.length === 0 && empty && <div className="mt-3">{empty}</div>}
      {name.trim().length >= 2 && after?.(name.trim(), name.trim().length >= 3 && done && items.length === 0)}
    </div>
  );
}
