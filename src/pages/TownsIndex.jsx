import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { TOWNS, POPULAR_SERVICES } from '../config/constants';

export default function TownsIndex() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <Helmet>{buildPageMeta({ title: 'Businesses by town', description: 'Find local businesses in Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville.', path: '/towns' })}</Helmet>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Businesses by town</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TOWNS.map((t) => (
            <section key={t.slug} className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900">
                <Link to={t.path} className="hover:text-vaal-orange-600">{t.name}</Link>
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {POPULAR_SERVICES.slice(0, 8).map((s) => (
                  <Link key={s.slug} to={`/businesses/services/${s.slug}/${t.slug}`}
                        className="text-sm px-3 py-1 rounded-full bg-gray-100 hover:bg-orange-100 text-gray-700">
                    {s.label}
                  </Link>
                ))}
              </div>
              <Link to={`/businesses?location=${encodeURIComponent(t.name)}`} className="inline-block mt-4 text-sm font-medium text-vaal-orange-600">
                All {t.name} businesses →
              </Link>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
