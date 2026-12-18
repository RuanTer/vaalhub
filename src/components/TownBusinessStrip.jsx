import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { POPULAR_SERVICES } from '../config/constants';
import { staticFetch } from '../lib/staticApi';

/** Business-first block shown at the top of every town page. */
export default function TownBusinessStrip({ townName, townSlug }) {
  const [count, setCount] = useState(null);

  useEffect(() => {
    staticFetch(`/api/businesses?location=${encodeURIComponent(townName)}&limit=1`)
      .then((r) => r.json()).then((d) => setCount(d.total ?? null)).catch(() => {});
  }, [townName]);

  return (
    <div className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Find a business in {townName}</h2>
            {count ? <p className="text-sm text-gray-500 mt-1">{count.toLocaleString()} listed businesses</p> : null}
          </div>
          <Link to={`/businesses?location=${encodeURIComponent(townName)}`}
                className="self-start md:self-auto px-5 py-2.5 bg-vaal-orange-500 hover:bg-vaal-orange-600 text-white font-semibold rounded-lg">
            All {townName} businesses →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {POPULAR_SERVICES.map((s) => (
            <Link key={s.slug} to={`/businesses/services/${s.slug}/${townSlug}`}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-gray-100 hover:border-vaal-orange-300 text-sm text-gray-800">
              <span aria-hidden="true">{s.icon}</span>{s.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
