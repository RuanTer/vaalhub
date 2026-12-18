import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { LIMITS, VALIDATION } from '../config/constants';
import { submitForm } from '../lib/forms';
import { staticFetch } from '../lib/staticApi';

const inputClass = 'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-vaal-orange-500 focus:border-transparent mt-1';

/**
 * Replaces the old owner portal. Owners send the changes they want; Ruan checks
 * the request in the Google Sheet, updates the CMS and re-exports.
 */
export default function UpdateListing() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    business_id: params.get('id') || '',
    business_name: params.get('name') || '',
    owner_name: '', owner_email: '', owner_phone: '', changes: '', hp_field: '',
  });
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [matches, setMatches] = useState([]);

  // Help owners find their listing by name if they arrived without an id
  useEffect(() => {
    if (form.business_id || form.business_name.trim().length < 3) { setMatches([]); return; }
    const t = setTimeout(() => {
      staticFetch(`/api/businesses?search=${encodeURIComponent(form.business_name)}&limit=5`)
        .then((r) => r.json()).then((d) => setMatches(d.data || [])).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [form.business_name, form.business_id]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const res = await submitForm('listing_update', form, files);
      if (res.success === false) throw new Error(res.message);
      setStatus('success');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4">
      <Helmet>{buildPageMeta({ title: 'Update your business details', path: '/update-listing' })}</Helmet>
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900">Update your business details</h1>
        <p className="mt-1 text-sm text-gray-600">
          Tell us what to change: phone, hours, address, description, logo or photos. We check that the request comes from the business, then update your listing, usually within 2 business days.
        </p>

        {status === 'success' ? (
          <div className="mt-6">
            <div className="p-4 rounded-lg bg-green-50 text-green-800">Thank you. We've received your changes.</div>
            <Link to="/businesses" className="inline-block mt-4 text-vaal-orange-600 font-medium">← Back to the directory</Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <input type="text" name="hp_field" value={form.hp_field} onChange={onChange} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <label className="block text-sm font-medium text-gray-700">Business name *
              <input required name="business_name" value={form.business_name} onChange={(e) => { onChange(e); setForm((f) => ({ ...f, business_id: '' })); }}
                     maxLength={LIMITS.BUSINESS_NAME_MAX_LENGTH} className={inputClass} />
            </label>
            {matches.length > 0 && (
              <ul className="border border-gray-200 rounded-lg divide-y text-sm">
                {matches.map((m) => (
                  <li key={m.business_id}>
                    <button type="button" className="w-full text-left px-4 py-2 hover:bg-orange-50"
                            onClick={() => { setForm((f) => ({ ...f, business_id: String(m.business_id), business_name: m.business_name })); setMatches([]); }}>
                      {m.business_name} <span className="text-gray-400">· {m.location}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-gray-700">Your name *
                <input required name="owner_name" value={form.owner_name} onChange={onChange} maxLength={LIMITS.NAME_MAX_LENGTH} className={inputClass} />
              </label>
              <label className="block text-sm font-medium text-gray-700">Phone or WhatsApp *
                <input required type="tel" name="owner_phone" value={form.owner_phone} onChange={onChange} pattern={VALIDATION.PHONE_PATTERN} title={VALIDATION.PHONE_TITLE} className={inputClass} />
              </label>
            </div>
            <label className="block text-sm font-medium text-gray-700">Email *
              <input required type="email" name="owner_email" value={form.owner_email} onChange={onChange} maxLength={LIMITS.EMAIL_MAX_LENGTH} className={inputClass} />
            </label>
            <label className="block text-sm font-medium text-gray-700">What should we change? *
              <textarea required name="changes" rows={5} value={form.changes} onChange={onChange} maxLength={LIMITS.MESSAGE_MAX_LENGTH * 2}
                        placeholder="e.g. New phone number 082 000 0000. Open Saturdays 8 to 1."
                        className={inputClass} />
            </label>
            <label className="block text-sm font-medium text-gray-700">New logo or photos (optional, max 3 MB each)
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple
                     onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                     className="mt-1 block w-full text-sm text-gray-600" />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={status === 'loading'}
                    className="w-full px-6 py-3 bg-vaal-orange-500 hover:bg-vaal-orange-600 disabled:opacity-60 text-white font-semibold rounded-lg">
              {status === 'loading' ? 'Sending…' : 'Send changes'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
