import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Heart, Search } from 'lucide-react';
import { buildPageMeta } from '../hooks/useSEO';
import { loadBusinesses } from '../lib/staticApi';
import { useSaved } from '../lib/saved';
import BusinessCard from '../components/business/BusinessCard';

export default function Saved() {
  const ids = useSaved();
  const [all, setAll] = useState(null);
  useEffect(() => { loadBusinesses().then(setAll); }, []);
  const items = all ? ids.map((id) => all.find((b) => b.business_id === id)).filter(Boolean) : [];

  return (
    <div className="container-page py-6">
      <Helmet>{buildPageMeta({ title: 'Saved businesses', path: '/saved' })}<meta name="robots" content="noindex" /></Helmet>
      <h1 className="text-[26px] font-extrabold">Saved businesses</h1>
      <p className="mt-1 text-[15px] text-ink-muted">Kept on this device only.</p>
      {all && items.length === 0 ? (
        <div className="card mt-5 p-8 text-center">
          <Heart className="mx-auto h-8 w-8 text-vaal-orange-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">Nothing saved yet</h2>
          <p className="mt-1 text-sm text-ink-muted">Open a business and tap Save to find it here again.</p>
          <Link to="/businesses" className="btn-primary mt-4"><Search className="h-4 w-4" />Find a business</Link>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((b) => <BusinessCard key={b.business_id} biz={b} />)}
        </div>
      )}
    </div>
  );
}
