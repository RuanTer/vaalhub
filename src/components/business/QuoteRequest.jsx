import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareText, ChevronDown } from 'lucide-react';
import { LIMITS, VALIDATION } from '../../config/constants';
import { submitForm } from '../../lib/forms';
import { phoneDigits } from '../../lib/phone';
import { cameFrom } from '../../lib/source';

/** A quote request goes to at most this many businesses, so the customer isn't flooded with calls. */
const MAX_QUOTE_BUSINESSES = 3;

const TOWNS = ['Vereeniging', 'Vanderbijlpark', 'Meyerton', 'Sasolburg'];
const WHEN = ['As soon as possible', 'This week', 'This month', 'Just comparing prices'];

const inputClass = 'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-vaal-orange-500 focus:border-transparent mt-1 bg-white';

/** Featured (paying) businesses only. Free listings still get calls and WhatsApp messages from their own buttons. */
function quoteBusinesses(businesses) {
  return (businesses || []).filter((b) => b.featured_homepage === 1).slice(0, MAX_QUOTE_BUSINESSES);
}

/**
 * "Get quotes" on service pages. Shown only where at least one Featured business offers the service.
 * The request goes to the private Google Sheet (type quote_request); the form script then emails it
 * to the businesses that are on the Paying businesses tab. Nothing a customer sends is shown on the site.
 */
export default function QuoteRequest({ serviceName, serviceSlug, town, businesses }) {
  const targets = quoteBusinesses(businesses);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', town: town || '', when: '', details: '', consent: false, hp_field: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  if (targets.length === 0) return null;

  const names = targets.map((b) => b.business_name);
  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!phoneDigits(form.phone)) {
      setError('Please check the number. It should have 10 digits and start with 0, for example 082 111 2222.');
      return;
    }
    if (!form.consent) {
      setError('Please tick the box so we may pass your request on.');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      const res = await submitForm('quote_request', {
        customer_name: form.name,
        customer_phone: form.phone,
        town: form.town,
        when: form.when,
        details: form.details,
        service: serviceName,
        service_slug: serviceSlug,
        business_ids: targets.map((b) => b.business_id).join(','),
        business_names: names.join(' | '),
        consent: 'yes: share with the businesses named on the form',
        page: typeof window !== 'undefined' ? window.location.pathname : '',
        came_from: cameFrom(),
        hp_field: form.hp_field,
      });
      if (res.success === false) throw new Error(res.message);
      // For Google Analytics and, later, Google Ads. No name or number goes with it.
      try {
        window.gtag?.('event', 'quote_request_sent', { service: serviceSlug, town: form.town, businesses: targets.length });
      } catch { /* tracking must never break the page */ }
      setStatus('success');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again, or call one of the businesses below.');
      setStatus('error');
    }
  };

  const who = targets.length === 1 ? names[0] : `${targets.length} Featured businesses`;

  if (status === 'success') {
    return (
      <div className="card mb-4 p-4">
        <p className="text-[15px] font-semibold">Your request is on its way</p>
        <p className="mt-1 text-[15px] text-ink-soft">We sent it to {names.join(', ')}. They contact you directly, usually by phone or WhatsApp. You can also call them below.</p>
      </div>
    );
  }

  return (
    <div className="card mb-4 overflow-hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vaal-orange-50">
          <MessageSquareText className="h-5 w-5 text-vaal-orange-600" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">Get quotes, free</span>
          <span className="block text-[13px] text-ink-muted">Tell us what you need once, and {who} {targets.length === 1 ? 'gets' : 'get'} back to you.</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <form onSubmit={onSubmit} className="space-y-4 border-t border-black/5 p-4">
          <input type="text" name="hp_field" value={form.hp_field} onChange={onChange} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label className="block text-sm font-medium text-gray-700">What do you need? *
            <textarea required name="details" rows={3} value={form.details} onChange={onChange} maxLength={LIMITS.MESSAGE_MAX_LENGTH}
              placeholder="e.g. Geyser is leaking and needs to be checked" className={inputClass} />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-sm font-medium text-gray-700">Town *
              <select required name="town" value={form.town} onChange={onChange} className={inputClass}>
                <option value="">Select your town</option>
                {TOWNS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-700">When?
              <select name="when" value={form.when} onChange={onChange} className={inputClass}>
                <option value="">Choose one</option>
                {WHEN.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-sm font-medium text-gray-700">Your name *
              <input required name="name" value={form.name} onChange={onChange} maxLength={LIMITS.NAME_MAX_LENGTH} autoComplete="name" className={inputClass} />
            </label>
            <label className="block text-sm font-medium text-gray-700">Phone or WhatsApp *
              <input required type="tel" name="phone" value={form.phone} onChange={onChange} pattern={VALIDATION.PHONE_PATTERN} title={VALIDATION.PHONE_TITLE}
                autoComplete="tel" placeholder="082 111 2222" className={inputClass} />
            </label>
          </div>
          <label className="flex items-start gap-3 text-sm text-gray-700">
            <input type="checkbox" name="consent" checked={form.consent} onChange={onChange} required className="mt-0.5 h-5 w-5 shrink-0 accent-vaal-orange-500" />
            <span>
              I agree that VaalHub sends my name, number and request to {names.join(', ')}, only so they can contact me about this job.{' '}
              <Link to="/privacy" className="font-medium text-vaal-orange-700 underline underline-offset-2">Privacy</Link>
            </span>
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
            {status === 'loading' ? 'Sending…' : 'Send my request'}
          </button>
          <p className="text-xs text-ink-muted">Free, and no obligation. We never add you to a mailing list from this form.</p>
        </form>
      )}
    </div>
  );
}
