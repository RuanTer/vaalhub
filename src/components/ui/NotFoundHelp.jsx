import { useState } from 'react';
import { Link } from 'react-router-dom';
import { POPULAR_SERVICES } from '../../config/constants';
import { submitForm } from '../../lib/forms';

/** Shown when a search finds nothing or very little: other ways to look, and a way to tell us what is missing. */
export default function NotFoundHelp({ search = '', town = '', none = false, onAllTowns }) {
  const [what, setWhat] = useState(search);
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState('idle');

  const send = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await submitForm('contact', {
        name: 'Website visitor', email, phone: '', subject: 'Looking for a business',
        message: `Looking for: ${what.trim()}${town ? ` in ${town}` : ''}`, hp_field: trap,
      });
      if (res.success === false) throw new Error();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };
  const input = 'mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-base focus:border-vaal-orange-500 focus:outline-none';

  return (
    <section className={`card p-5 ${none ? '' : 'mt-4'}`}>
      <h2 className="text-lg font-bold">{none ? 'No businesses match that yet' : 'Not what you were looking for?'}</h2>
      {town && onAllTowns && <button type="button" onClick={onAllTowns} className="btn-secondary mt-3 w-full sm:w-auto">Look in all towns</button>}
      <p className="mt-3 text-sm text-ink-muted">Try one of these:</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {POPULAR_SERVICES.slice(0, 6).map((s) => <Link key={s.slug} to={`/businesses/services/${s.slug}`} className="chip">{s.label}</Link>)}
        <Link to="/services" className="chip">All services</Link>
      </div>
      <div className="mt-5 border-t border-black/5 pt-4">
        {status === 'sent' ? <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800" role="status">Thank you. We use this to decide which businesses to add next.</p> : (
          <form onSubmit={send}>
            <h3 className="text-[15px] font-semibold">Tell us what is missing</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">What do you need?
                <input required maxLength={120} value={what} onChange={(e) => setWhat(e.target.value)} className={input} />
              </label>
              <label className="text-sm font-medium">Your email (optional)
                <input type="email" maxLength={150} value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
              </label>
            </div>
            <input type="text" name="hp_field" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {status === 'error' && <p className="mt-2 text-sm text-red-700" role="alert">That did not send. Please check your connection and try again.</p>}
            <button type="submit" disabled={status === 'sending'} className="btn-primary mt-3 w-full sm:w-auto">{status === 'sending' ? 'Sending...' : 'Send'}</button>
          </form>
        )}
      </div>
    </section>
  );
}
