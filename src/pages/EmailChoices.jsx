import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { LIMITS } from '../config/constants';
import { submitForm } from '../lib/forms';

const CHOICES = [
  ['YES', 'Keep my listing and email me tips', 'You are opted in. We will email you tips for your listing.'],
  ['NO', 'Keep my listing, but do not email me again', 'You are opted out. Your listing stays on VaalHub.'],
  ['REMOVE', 'Remove my listing', 'We will take your listing off VaalHub.'],
];
const inputClass = 'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-vaal-orange-500 focus:border-transparent mt-1';

/**
 * Business owners opt in, opt out or ask to be removed, whenever they like.
 * Every email to an owner links here with the business and a check code (k), so they only confirm.
 * The CMS reads the answer (Owner emails > Check replies).
 */
export default function EmailChoices() {
  const [params] = useSearchParams();
  const id = (params.get('id') || '').replace(/\D/g, '');
  const code = (params.get('k') || '').replace(/[^0-9a-f]/g, '').slice(0, 16);
  const known = Boolean(id && code);
  const [choice, setChoice] = useState((params.get('choice') || '').toUpperCase());
  const [name, setName] = useState(params.get('name') || '');
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const picked = CHOICES.find(([k]) => k === choice);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!picked) { setError('Choose one of the three options first.'); return; }
    setStatus('loading');
    setError('');
    try {
      const res = await submitForm('listing_update', {
        business_id: id, business_name: name, owner_name: 'Email choice', owner_email: email, owner_phone: '',
        changes: `EMAIL CHOICE: ${choice}${code ? ` ${code}` : ''}`, hp_field: trap,
      });
      if (res.success === false) throw new Error(res.message);
      setStatus('success');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4">
      <Helmet>{buildPageMeta({ title: 'Your email choices', path: '/email-choices' })}</Helmet>
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900">Your email choices</h1>
        {status === 'success' ? (
          <div className="mt-6" role="status">
            <div className="p-4 rounded-lg bg-green-50 text-green-800">Thank you. {picked[2]}</div>
            <p className="mt-4 text-sm text-gray-600">Changed your mind? You can choose again at any time.</p>
            <button type="button" onClick={() => setStatus('idle')} className="mt-2 min-h-[44px] text-vaal-orange-600 font-medium">Change my choice</button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-2 space-y-4">
            <p className="text-gray-600">{name && known ? <>For <strong className="text-gray-900">{name}</strong>. </> : null}You can change this at any time.</p>
            <input type="text" name="hp_field" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <fieldset className="space-y-3">
              <legend className="sr-only">Your choice</legend>
              {CHOICES.map(([k, text]) => (
                <label key={k} className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer font-medium text-gray-900 ${choice === k ? 'border-vaal-orange-500 bg-orange-50' : 'border-gray-200'}`}>
                  <input type="radio" name="choice" value={k} checked={choice === k} onChange={() => { setChoice(k); setError(''); }} className="w-5 h-5 accent-vaal-orange-500 shrink-0" />
                  {text}
                </label>
              ))}
            </fieldset>
            {!known && (
              <>
                <label className="block text-sm font-medium text-gray-700">Business name *
                  <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={LIMITS.BUSINESS_NAME_MAX_LENGTH} className={inputClass} />
                </label>
                <label className="block text-sm font-medium text-gray-700">The email address we wrote to *
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={LIMITS.EMAIL_MAX_LENGTH} className={inputClass} />
                </label>
              </>
            )}
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <button type="submit" disabled={status === 'loading'} className="w-full px-6 py-3 bg-vaal-orange-500 hover:bg-vaal-orange-600 disabled:opacity-60 text-white font-semibold rounded-lg">
              {status === 'loading' ? 'Saving…' : 'Confirm my choice'}
            </button>
            <p className="text-sm text-gray-600">Want to change your details instead? <Link to={`/update-listing${id ? `?id=${id}&name=${encodeURIComponent(name)}` : ''}`} className="text-vaal-orange-600 font-medium">Update your listing</Link></p>
          </form>
        )}
      </div>
    </div>
  );
}
