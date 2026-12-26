import { useEffect, useState } from 'react';
import { staticFetch } from '../../lib/staticApi';
import { invitedBy } from '../../lib/source';

/** "You were invited by ..." on the forms, when someone used a business's invite link. */
export default function InvitedBy({ className = '' }) {
  const [name, setName] = useState('');
  useEffect(() => {
    const id = invitedBy();
    if (!id) return;
    staticFetch(`/api/businesses/${id}`).then((r) => (r.ok ? r.json() : null)).then((b) => setName(b?.business_name || '')).catch(() => {});
  }, []);
  if (!name) return null;
  return <p className={`rounded-xl bg-vaal-orange-50 px-4 py-3 text-sm text-gray-900 ${className}`}>You were invited by <span className="font-semibold">{name}</span>.</p>;
}
