import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Copy, MessageCircle } from 'lucide-react';
import { buildPageMeta } from '../hooks/useSEO';
import { SITE_URL } from '../lib/business';
import { trackBusinessAction } from '../lib/track';
import FindListing from '../components/business/FindListing';

const STEPS = [
  ['Find your business', 'Your listing gives you your own invite link.'],
  ['Send it to other owners', 'They list or claim their business free.'],
  ['Get a free month', 'When three of them have joined, your business is Featured for a month, free.'],
];

export default function Refer() {
  const [biz, setBiz] = useState(null);
  const [copied, setCopied] = useState(false);
  const link = biz ? `${SITE_URL}/add-business/?ref=${biz.business_id}` : '';
  const text = `My business is on VaalHub, the business directory for the Vaal. You can list yours free here: ${link}`;

  const copy = async () => {
    trackBusinessAction('invite_copy', biz);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* the link is on screen to copy by hand */ }
  };

  return (
    <div className="container-page max-w-xl py-6">
      <Helmet>{buildPageMeta({ title: 'Invite a business, get Featured free', path: '/refer', description: 'Invite other Vaal businesses to VaalHub. When three join, your business is Featured free for a month.' })}</Helmet>
      <h1 className="text-[26px] font-extrabold">Invite a business</h1>
      <p className="mt-1 text-[15px] text-ink-muted">Invite three, and get Featured free for a month.</p>
      <ol className="card mt-5 divide-y divide-black/5">
        {STEPS.map(([title, desc], i) => (
          <li key={title} className="flex gap-3 p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-vaal-orange-50 text-sm font-bold text-vaal-orange-700">{i + 1}</span>
            <span><span className="block text-[15px] font-semibold">{title}</span><span className="block text-[13px] text-ink-muted">{desc}</span></span>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        {!biz ? (
          <FindListing onPick={setBiz} empty={(
            <div className="card p-4">
              <p className="text-[15px]">We do not have that business yet. Add it first, it is free.</p>
              <Link to="/add-business" className="btn-primary mt-3">List your business</Link>
            </div>
          )} />
        ) : (
          <div className="card p-4">
            <p className="text-[13px] text-ink-muted">Invite link for</p>
            <p className="text-[17px] font-bold">{biz.business_name}</p>
            <p className="mt-2 select-all break-all rounded-xl bg-gray-100 px-3 py-2.5 text-[14px]">{link}</p>
            <div className="mt-3 flex gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" onClick={() => trackBusinessAction('invite_whatsapp', biz)} className="btn-primary flex-1"><MessageCircle className="h-4 w-4" aria-hidden="true" />WhatsApp</a>
              <button type="button" onClick={copy} className="btn-secondary flex-1"><Copy className="h-4 w-4" aria-hidden="true" /><span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span></button>
            </div>
            <button type="button" onClick={() => setBiz(null)} className="mt-3 text-sm font-semibold text-vaal-orange-700 underline underline-offset-2">Choose another business</button>
          </div>
        )}
      </div>
      <p className="mt-5 text-[13px] text-ink-muted">Your own listing must be one you added or claimed yourself. We count each new business once, after we have checked and approved it. Please only invite people you know.</p>
    </div>
  );
}
