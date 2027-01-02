import { useState } from 'react';
import { PencilLine } from 'lucide-react';
import { TOWNS, VALIDATION } from '../../config/constants';
import { sendChange } from '../../lib/dashboard';
import { staticFetch } from '../../lib/staticApi';

// key = what the form script calls it, from = where it is in the public listing. Limits match the script.
const FIELDS = [
  { key: 'name', from: 'business_name', label: 'Business name', max: 150, required: true },
  { key: 'phone', label: 'Phone', max: 60, type: 'tel' },
  { key: 'whatsapp', label: 'WhatsApp', max: 20, type: 'tel', pattern: VALIDATION.PHONE_PATTERN, title: VALIDATION.PHONE_TITLE },
  { key: 'email', label: 'Email shown on your listing', max: 150, type: 'email' },
  { key: 'website', label: 'Website', max: 200 },
  { key: 'town', from: 'location', label: 'Town', options: TOWNS.map((t) => t.name) },
  { key: 'address', label: 'Address', max: 200 },
  { key: 'hours', from: 'operating_hours', label: 'Opening hours', max: 300, hint: 'For example: Mon to Fri 08:00 to 17:00, Sat 08:00 to 13:00' },
  { key: 'description', label: 'Description', max: 2000, rows: 6 },
  { key: 'facebook', label: 'Facebook', max: 200 },
  { key: 'instagram', label: 'Instagram', max: 200 },
];
const fromListing = (b) => Object.fromEntries(FIELDS.map((f) => [f.key, String(b?.[f.from || f.key] || '')]));

/** "Request a change" on the dashboard. Sends the request to VaalHub's private inbox; the listing itself does not change. */
export default function ChangeRequest({ businessId, session }) {
  const [status, setStatus] = useState('closed'); // closed, opening, open, sending, sent
  const [now, setNow] = useState(null);
  const [form, setForm] = useState({});
  const [note, setNote] = useState('');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');

  const open = async () => {
    setStatus('opening');
    setError('');
    let listing = null;
    try {
      const r = await staticFetch(`/api/businesses/${businessId}`);
      if (r.ok) listing = await r.json();
    } catch { /* the form still works without it */ }
    const values = fromListing(listing);
    setNow(values); setForm(values); setNote(''); setFiles([]);
    setStatus('open');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const changes = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]).filter(([k, v]) => v !== now[k].trim()));
    if (!Object.keys(changes).length && !note.trim() && !files.length) {
      setError('Nothing is different yet. Change something first, or tell us in the last box.');
      return;
    }
    setStatus('sending');
    setError('');
    try {
      const r = await sendChange(session, businessId, changes, note.trim(), files);
      if (!r.success) throw new Error(r.message);
      setStatus('sent');
    } catch (err) {
      setError(err.message || 'Your request could not be sent. Please try again in a minute.');
      setStatus('open');
    }
  };

  if (status === 'closed' || status === 'opening') {
    return (
      <button type="button" onClick={open} disabled={status === 'opening'} className="btn-primary mt-3 w-full sm:w-auto">
        <PencilLine className="h-4 w-4" aria-hidden="true" />{status === 'opening' ? 'Opening…' : 'Request a change'}
      </button>
    );
  }
  if (status === 'sent') {
    return (
      <div className="mt-3 rounded-xl bg-green-50 px-4 py-3 text-[15px] text-green-900" role="status">
        Thank you, we have your request. We check every change before it goes on your listing.
        <button type="button" onClick={open} className="ml-1 font-medium underline underline-offset-2">Send another</button>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="card mt-3 space-y-4 p-4 sm:p-6">
      <div>
        <h3 className="text-lg font-bold">Request a change</h3>
        <p className="mt-1 text-[15px] text-ink-muted">Change what is wrong and send it to us. Your listing stays as it is until we have checked it.</p>
      </div>
      {FIELDS.map((f) => {
        const props = { value: form[f.key], onChange: (e) => setForm((v) => ({ ...v, [f.key]: e.target.value })), className: 'input mt-1' };
        return (
          <label key={f.key} className="block text-sm font-medium text-gray-700">{f.label}
            {f.options ? (
              <select {...props}>
                {!f.options.includes(now[f.key]) && <option value={now[f.key]}>{now[f.key] || 'Choose a town'}</option>}
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : f.rows ? <textarea {...props} rows={f.rows} maxLength={f.max} />
              : <input {...props} type={f.type || 'text'} maxLength={f.max} required={f.required} pattern={f.pattern} title={f.title} />}
            {f.hint && <span className="mt-1 block text-[13px] font-normal text-ink-muted">{f.hint}</span>}
          </label>
        );
      })}
      <label className="block text-sm font-medium text-gray-700">New logo or photos (optional, max 3 MB each)
        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple
          onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))} className="mt-1 block w-full text-sm text-gray-600" />
      </label>
      <label className="block text-sm font-medium text-gray-700">Anything else? (optional)
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={1000} className="input mt-1" />
      </label>
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={() => setStatus('closed')} disabled={status === 'sending'} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" disabled={status === 'sending'} className="btn-primary flex-[2]">{status === 'sending' ? 'Sending…' : 'Send request'}</button>
      </div>
    </form>
  );
}
