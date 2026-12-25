import { useState } from 'react';
import { Heart, Share2, Flag } from 'lucide-react';
import { SITE_URL, businessPath } from '../../lib/business';
import { trackBusinessAction } from '../../lib/track';
import { toggleSaved, useSaved } from '../../lib/saved';
import { submitForm } from '../../lib/forms';

const PROBLEMS = ['The number does not work', 'The business has closed', 'The address is wrong', 'Something else'];

/** Save, Share and Report, on the pop-up card and the full page. */
export default function ListingTools({ biz, className = '' }) {
  const saved = useSaved().includes(biz.business_id);
  const [note, setNote] = useState('');
  const [reporting, setReporting] = useState(false);
  const [problem, setProblem] = useState('');
  const [details, setDetails] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const url = `${SITE_URL}${businessPath(biz)}/`;

  const share = async () => {
    trackBusinessAction('business_share', biz);
    const text = `${biz.business_name} on Vaal Hub`;
    if (navigator.share) {
      try { await navigator.share({ title: biz.business_name, text, url }); } catch { /* they closed the share menu */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote('Link copied');
      setTimeout(() => setNote(''), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}`, '_blank', 'noopener');
    }
  };

  const save = () => toggleSaved(biz.business_id);

  const report = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await submitForm('contact', {
        name: 'Website visitor', email: '', phone: '',
        subject: `Listing problem: ${biz.business_name} (ID ${biz.business_id})`,
        message: [problem, details.trim()].filter(Boolean).join('. '),
        hp_field: trap,
      });
      if (res.success === false) throw new Error();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const btn = 'inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-[13px] font-semibold text-ink-soft hover:bg-gray-100';
  return (
    <div className={className}>
      <div className="flex gap-1">
        <button type="button" onClick={save} aria-pressed={saved} className={btn}>
          <Heart className={`h-[18px] w-[18px] ${saved ? 'fill-vaal-orange-600 text-vaal-orange-600' : ''}`} aria-hidden="true" />{saved ? 'Saved' : 'Save'}
        </button>
        <button type="button" onClick={share} className={btn}>
          <Share2 className="h-[18px] w-[18px]" aria-hidden="true" /><span aria-live="polite">{note || 'Share'}</span>
        </button>
        <button type="button" onClick={() => setReporting((r) => !r)} aria-expanded={reporting} className={btn}>
          <Flag className="h-[18px] w-[18px]" aria-hidden="true" />Report
        </button>
      </div>

      {reporting && (status === 'sent' ? (
        <p className="mt-2 rounded-xl bg-green-50 p-4 text-sm text-green-800" role="status">Thank you. We will check this listing.</p>
      ) : (
        <form onSubmit={report} className="mt-2 rounded-2xl border border-black/10 bg-white p-4">
          <fieldset>
            <legend className="text-[15px] font-semibold">What is wrong?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {PROBLEMS.map((p) => (
                <button key={p} type="button" onClick={() => setProblem(p)} aria-pressed={problem === p} className={problem === p ? 'chip-active' : 'chip'}>{p}</button>
              ))}
            </div>
          </fieldset>
          <label className="mt-3 block text-sm font-medium">Anything else we should know? {problem === 'Something else' ? '' : '(optional)'}
            <textarea rows={2} maxLength={500} required={problem === 'Something else'} value={details} onChange={(e) => setDetails(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-base focus:border-vaal-orange-500 focus:outline-none" />
          </label>
          <input type="text" name="hp_field" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {status === 'error' && <p className="mt-2 text-sm text-red-700" role="alert">That did not send. Please check your connection and try again.</p>}
          <button type="submit" disabled={!problem || status === 'sending'} className="btn-primary mt-3 w-full disabled:opacity-50">{status === 'sending' ? 'Sending...' : 'Send'}</button>
        </form>
      ))}
    </div>
  );
}
