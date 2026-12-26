import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { LIMITS, VALIDATION } from '../config/constants';
import { submitForm } from '../lib/forms';
import { staticFetch } from '../lib/staticApi';
import { missingDetails } from '../lib/business';
import { useListingMatches } from '../lib/listingMatches';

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
  const { items: found } = useListingMatches(form.business_id ? '' : form.business_name);
  const matches = form.business_id ? [] : found;
  const [listing, setListing] = useState(null);

  const changesRef = useRef(null);
  const filesRef = useRef(null);

  // Load the chosen listing, to show the owner what is still missing from it
  useEffect(() => {
    if (!form.business_id) return undefined;
    let alive = true;
    staticFetch(`/api/businesses/${form.business_id}`).then((r) => (r.ok ? r.json() : null))
      .then((b) => { if (alive) setListing(b); }).catch(() => {});
    return () => { alive = false; };
  }, [form.business_id]);
  const missing = listing && String(listing.business_id) === form.business_id
    ? missingDetails(listing).filter((m) => !form.changes.includes(`${m}: `)) : [];

  const addLine = (what) => {
    if (what === 'Logo' || what === 'Photos') { filesRef.current?.click(); return; }
    setForm((f) => ({ ...f, changes: `${f.changes.trimEnd()}${f.changes.trim() ? '\n' : ''}${what}: ${what === 'Towns you serve' ? 'the whole Vaal Triangle' : ''}` }));
    const box = changesRef.current;
    box?.focus();
    requestAnimationFrame(() => box?.setSelectionRange(box.value.length, box.value.length));
  };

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

  if (!params.get('id')) return <Navigate to="/add-business" replace />;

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
            <Link to="/businesses" className="inline-block mt-4 text-vaal-orange-600 font-medium">Back to the directory</Link>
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
                            onClick={() => { setForm((f) => ({ ...f, business_id: String(m.business_id), business_name: m.business_name })); }}>
                      {m.business_name} <span className="text-gray-400">· {m.location}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {missing.length > 0 && (
              <div className="rounded-xl bg-vaal-orange-50 p-4">
                <p className="text-sm font-semibold text-gray-900">Your listing does not have these yet. Tap to add:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {missing.map((m) => <button key={m} type="button" onClick={() => addLine(m)} className="chip">{m}</button>)}
                </div>
              </div>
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
              <textarea ref={changesRef} required name="changes" rows={5} value={form.changes} onChange={onChange} maxLength={LIMITS.MESSAGE_MAX_LENGTH * 2}
                        placeholder="e.g. New phone number 082 000 0000. Open Saturdays 8 to 1."
                        className={inputClass} />
            </label>
            <label className="block text-sm font-medium text-gray-700">New logo or photos (optional, max 3 MB each)
              <input ref={filesRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple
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
