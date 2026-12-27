import { useEffect, useRef, useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import { submitForm } from '../../lib/forms';
import { trackBusinessAction } from '../../lib/track';

const KEY = 'vh_recommended';
const mine = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const field = 'mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-base focus:border-vaal-orange-500 focus:outline-none';

/** "I recommend this business": a customer sends it, you check it in the CMS, and only the number is ever shown. */
export default function Recommend({ biz, className = '', startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  const [status, setStatus] = useState(() => (mine().includes(biz.business_id) ? 'before' : 'idle')); // idle | before | sending | sent | error
  const [f, setF] = useState({ name: '', contact: '', what: '', customer: false, trap: '' });
  const box = useRef(null);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  useEffect(() => { if (startOpen) box.current?.scrollIntoView({ block: 'center' }); }, [startOpen]);

  const contact = f.contact.trim();
  const isEmail = /^\S+@\S+\.\S+$/.test(contact);
  const okContact = isEmail || contact.replace(/\D/g, '').length >= 10;

  const send = async (e) => {
    e.preventDefault();
    if (!okContact) { setStatus('contact'); return; }
    setStatus('sending');
    try {
      const res = await submitForm('contact', {
        name: f.name.trim(), email: isEmail ? contact : '', phone: isEmail ? '' : contact,
        subject: `Recommendation: ${biz.business_name} (ID ${biz.business_id})`,
        message: f.what.trim(), hp_field: f.trap,
      });
      if (res.success === false) throw new Error();
      try { localStorage.setItem(KEY, JSON.stringify([...mine(), biz.business_id])); } catch { /* private browsing */ }
      trackBusinessAction('business_recommend', biz);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent' || status === 'before') {
    return (
      <p ref={box} role="status" className={`rounded-2xl bg-green-50 p-4 text-sm text-green-800 ${className}`}>
        {status === 'sent' ? 'Thank you. We check every recommendation before we count it.' : 'You have recommended this business. Thank you.'}
      </p>
    );
  }
  return (
    <div ref={box} className={className}>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="btn-secondary w-full">
          <ThumbsUp className="h-5 w-5" aria-hidden="true" />Used them? Recommend this business
        </button>
      ) : (
        <form onSubmit={send} className="rounded-2xl border border-black/10 bg-white p-4">
          <h3 className="text-[15px] font-semibold">Recommend {biz.business_name}</h3>
          <label className="mt-3 block text-sm font-medium">Your name
            <input required maxLength={80} autoComplete="name" value={f.name} onChange={set('name')} className={field} />
          </label>
          <label className="mt-3 block text-sm font-medium">Your cellphone or email
            <input required maxLength={120} value={f.contact} onChange={set('contact')} className={field} aria-describedby="rec-why" />
          </label>
          <p id="rec-why" className="mt-1 text-[13px] text-ink-muted">Only so we can check it is real. We never show it or your name.</p>
          <label className="mt-3 block text-sm font-medium">What did they do for you?
            <input required maxLength={300} placeholder="e.g. Fixed a burst pipe" value={f.what} onChange={set('what')} className={field} />
          </label>
          <label className="mt-3 flex items-start gap-2.5 text-sm">
            <input type="checkbox" required checked={f.customer} onChange={set('customer')} className="mt-0.5 h-5 w-5 shrink-0 accent-vaal-orange-600" />
            <span>I was a customer. I do not own this business or work there.</span>
          </label>
          <input type="text" name="hp_field" value={f.trap} onChange={set('trap')} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {status === 'contact' && <p className="mt-2 text-sm text-red-700" role="alert">Please enter a full cellphone number or email address.</p>}
          {status === 'error' && <p className="mt-2 text-sm text-red-700" role="alert">That did not send. Please check your connection and try again.</p>}
          <button type="submit" disabled={status === 'sending'} className="btn-primary mt-3 w-full disabled:opacity-50">{status === 'sending' ? 'Sending...' : 'Send recommendation'}</button>
        </form>
      )}
    </div>
  );
}
