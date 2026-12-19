import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ChevronRight } from 'lucide-react';
import { buildPageMeta } from '../hooks/useSEO';
import { TOWNS, POPULAR_SERVICES } from '../config/constants';
import { staticFetch } from '../lib/staticApi';

export default function TownsIndex() {
  const [byTown, setByTown] = useState({});
  useEffect(() => {
    staticFetch('/api/stats').then((r) => r.json()).then((d) => setByTown(d.byTown || {})).catch(() => {});
  }, []);

  return (
    <div>
      <Helmet>{buildPageMeta({ title: 'Businesses by town', description: 'Find local businesses in Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville.', path: '/towns' })}</Helmet>
      <section className="bg-white border-b border-black/5">
        <div className="container-page py-5 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Businesses by town</h1>
          <p className="mt-1 text-[15px] text-ink-muted">Choose your town to see what is nearby.</p>
        </div>
      </section>
      <div className="container-page py-6 grid gap-3 md:grid-cols-2">
        {TOWNS.map((t) => (
          <section key={t.slug} className="card overflow-hidden">
            <Link to={t.path} className="flex items-center justify-between gap-3 p-4 hover:bg-gray-50">
              <span>
                <span className="block text-lg font-bold">{t.name}</span>
                <span className="block text-[13px] text-ink-muted">{byTown[t.name] ? `${byTown[t.name]} businesses listed` : t.shortDesc}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-gray-300" aria-hidden="true" />
            </Link>
            <div className="border-t border-black/5 px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar">
              {POPULAR_SERVICES.slice(0, 8).map((s) => (
                <Link key={s.slug} to={`/businesses/services/${s.slug}/${t.slug}`} className="chip py-1.5 text-[13px]">{s.label}</Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
