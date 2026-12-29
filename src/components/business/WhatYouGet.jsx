import { Check, MessageCircle, Phone } from 'lucide-react';
import { NameWithTick } from './Badges';

const POINTS = [
  'Customers contact you directly',
  'One listing for every town you serve',
  'Free. No listing fees, no commission',
];

/** For owners who arrive from an advert: what VaalHub is and what they get, readable in a few seconds. */
export default function WhatYouGet({ name }) {
  return (
    <div>
      <div className="rounded-2xl bg-vaal-orange-50 p-3">
        <p className="mb-2 text-[13px] font-semibold text-vaal-orange-800">What customers will see</p>
        <div className="card flex items-center gap-3 p-3" aria-hidden="true">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-vaal-orange-50 text-xl font-bold text-vaal-orange-400">{(name || 'Your').trim().charAt(0).toUpperCase()}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-semibold"><NameWithTick biz={{ is_verified: 1, business_name: name || 'Your business' }} /></span>
            <span className="block text-[13px] text-ink-muted">Service · Town</span>
          </span>
          {[Phone, MessageCircle].map((Icon, i) => <span key={i} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-vaal-orange-50 text-vaal-orange-700"><Icon className="h-5 w-5" /></span>)}
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {POINTS.map((text) => (
          <li key={text} className="flex items-center gap-2.5 text-[15px] font-medium">
            <Check className="h-5 w-5 shrink-0 text-green-600" strokeWidth={3} aria-hidden="true" />{text}
          </li>
        ))}
      </ul>
    </div>
  );
}
