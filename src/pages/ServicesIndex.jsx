import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { SERVICE_PAGES } from './ServiceLanding';

export default function ServicesIndex() {
  const groups = SERVICE_PAGES.reduce((acc, s) => {
    (acc[s.category] = acc[s.category] || []).push(s);
    return acc;
  }, {});
  return (
    <div className="bg-gray-50 min-h-screen">
      <Helmet>{buildPageMeta({ title: 'Services in the Vaal Triangle', description: 'Browse every service listed on Vaal Hub, from plumbers and electricians to dentists and caterers.', path: '/services' })}</Helmet>
      <div className="bg-gradient-to-r from-vaal-orange-500 to-vaal-orange-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-bold">Services in the Vaal Triangle</h1>
          <p className="mt-2 text-white/90">Pick a service to see local businesses that offer it.</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(groups).map(([cat, items]) => (
          <section key={cat} className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-bold text-gray-900 mb-3">{cat}</h2>
            <ul className="space-y-1.5">
              {items.map((s) => (
                <li key={s.slug}>
                  <Link to={`/businesses/services/${s.slug}`} className="text-gray-700 hover:text-vaal-orange-600">{s.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
