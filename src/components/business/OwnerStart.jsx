import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ChevronRight, Pencil } from 'lucide-react';
import FindListing from './FindListing';

const row = 'flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50';

function Choice({ to, icon, title, text }) {
  const Icon = icon;
  return (
    <Link to={to} className={row}>
      <Icon className="h-5 w-5 shrink-0 text-vaal-orange-600" aria-hidden="true" />
      <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{title}</span><span className="block text-[13px] text-ink-muted">{text}</span></span>
      <ChevronRight className="h-5 w-5 shrink-0 text-gray-300" aria-hidden="true" />
    </Link>
  );
}

/** Where every owner starts: type the business name, then claim it, update it, or add it if we do not have it. */
export default function OwnerStart({ onAdd }) {
  const [biz, setBiz] = useState(null);
  if (!biz) {
    return (
      <FindListing
        onPick={setBiz}
        after={(name, none) => (
          <div className="mt-3">
            {none && <p className="mb-2 text-[15px]">We do not have that business yet.</p>}
            <button type="button" onClick={() => onAdd(name)} className={none ? 'btn-primary w-full' : 'btn-secondary w-full'}>
              {none ? 'Add my business free' : 'Not in the list? Add my business free'}
            </button>
          </div>
        )}
      />
    );
  }
  const q = `?id=${biz.business_id}&name=${encodeURIComponent(biz.business_name)}`;
  const joined = biz.is_verified === 1;
  return (
    <div>
      <p className="text-[13px] text-ink-muted">Your business</p>
      <p className="text-[19px] font-bold">{biz.business_name}</p>
      <p className="text-[13px] text-ink-muted">{[biz.category, biz.location].filter(Boolean).join(' · ')}</p>
      <div className="card mt-3 divide-y divide-black/5 overflow-hidden">
        {!joined && <Choice to={`/claim-business${q}`} icon={BadgeCheck} title="Claim it, free" text="Get the verified badge and keep control of your page" />}
        <Choice to={`/update-listing${q}`} icon={Pencil} title="Update the details" text="Phone, hours, address, photos or description" />
      </div>
      <button type="button" onClick={() => setBiz(null)} className="mt-3 text-sm font-semibold text-vaal-orange-700 underline underline-offset-2">Not your business? Search again</button>
    </div>
  );
}
