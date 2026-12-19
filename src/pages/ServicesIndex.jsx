import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, ChevronRight } from 'lucide-react';
import { buildPageMeta } from '../hooks/useSEO';
import { SERVICE_PAGES } from '../config/services';
import { serviceIcon } from '../config/serviceIcons';

export default function ServicesIndex() {
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return SERVICE_PAGES.filter((s) => !needle || s.label.toLowerCase().includes(needle) || s.searchTag.includes(needle))
      .reduce((acc, s) => { (acc[s.category] = acc[s.category] || []).push(s); return acc; }, {});
  }, [q]);

  return (
    <div>
      <Helmet>{buildPageMeta({ title: 'Services in the Vaal Triangle', description: 'Every service listed on Vaal Hub, from plumbers and electricians to dentists and caterers, in Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville.', path: '/services' })}</Helmet>

      <section className="bg-white border-b border-black/5">
        <div className="container-page py-5 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Services in the Vaal Triangle</h1>
          <p className="mt-1 text-[15px] text-ink-muted">Pick a service to see local businesses that offer it.</p>
          <label htmlFor="svc-filter" className="sr-only">Find a service</label>
          <div className="mt-4 flex max-w-xl items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 focus-within:border-vaal-orange-500">
            <Search className="h-5 w-5 text-ink-muted" aria-hidden="true" />
            <input id="svc-filter" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a service, e.g. roofing" className="min-w-0 flex-1 bg-transparent py-3 text-base focus:outline-none" />
          </div>
        </div>
      </section>

      <div className="container-page py-6 space-y-7">
        {Object.entries(groups).map(([cat, items]) => (
          <section key={cat}>
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">{cat}</h2>
            <ul className="mt-2 card divide-y divide-black/5 overflow-hidden sm:grid sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
              {items.map((s) => {
                const Icon = serviceIcon(s.slug);
                return (
                  <li key={s.slug} className="sm:border-b sm:border-black/5">
                    <Link to={`/businesses/services/${s.slug}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 active:bg-gray-100">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-vaal-orange-50"><Icon className="h-[18px] w-[18px] text-vaal-orange-600" aria-hidden="true" /></span>
                      <span className="flex-1 text-[15px] font-semibold">{s.label}</span>
                      <ChevronRight className="h-5 w-5 text-gray-300" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {Object.keys(groups).length === 0 && (
          <div className="card p-6 text-center">
            <p className="font-semibold">No service called that yet.</p>
            <Link to={`/businesses?search=${encodeURIComponent(q.trim())}`} className="btn-primary mt-3">Search the directory for "{q.trim()}"</Link>
          </div>
        )}
      </div>
    </div>
  );
}
