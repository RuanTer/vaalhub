import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { LIMITS, VALIDATION, PACKAGES } from '../config/constants';
import { submitForm } from '../lib/forms';

const inputClass = 'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-vaal-orange-500 focus:border-transparent';

export default function Advertise() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', businessName: '', package: 'Featured', message: '', hp_field: '' });
  const [status, setStatus] = useState('idle');

  const choose = (pkg) => {
    setForm((f) => ({ ...f, package: pkg }));
    document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' });
  };

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await submitForm('advertising', form);
      setStatus(res.success === false ? 'error' : 'success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <Helmet>
        {buildPageMeta({
          title: 'Get your business found in the Vaal',
          description: 'Free listings for every Vaal Triangle business, and Featured to be seen first by local customers.',
          path: '/advertise',
        })}
      </Helmet>

      <section className="bg-gradient-to-r from-vaal-orange-500 to-vaal-orange-600 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold">Get your business found in the Vaal</h1>
          <p className="mt-3 text-white/90 max-w-2xl mx-auto">
            Every business gets a free listing. Pay only if you want to be seen first, and see exactly how many people called or WhatsApped you from Vaal Hub.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PACKAGES.map((p) => (
            <div key={p.id}
                 className={`bg-white rounded-2xl shadow-sm p-6 flex flex-col border-2 ${p.highlight ? 'border-vaal-orange-500' : 'border-transparent'}`}>
              {p.highlight && <span className="self-start mb-2 text-xs font-semibold uppercase tracking-wide text-vaal-orange-600">Most popular</span>}
              <h2 className="text-lg font-bold text-gray-900">{p.name}</h2>
              <p className="mt-2">
                <span className="text-3xl font-bold text-gray-900">{p.price}</span>
                {p.period && <span className="text-sm text-gray-500"> {p.period}</span>}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-700 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-vaal-orange-600" aria-hidden="true" /><span>{f}</span></li>
                ))}
              </ul>
              {p.cta.to ? (
                <Link to={p.cta.to} className="mt-6 text-center px-4 py-2.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-lg">{p.cta.label}</Link>
              ) : (
                <button type="button" onClick={() => choose(p.cta.package)}
                        className={`mt-6 px-4 py-2.5 font-semibold rounded-lg ${p.highlight ? 'bg-vaal-orange-500 hover:bg-vaal-orange-600 text-white' : 'bg-gray-900 hover:bg-gray-800 text-white'}`}>
                  {p.cta.label}
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-gray-500 text-center">Monthly, cancel any time. Prices exclude VAT if applicable.</p>
        <p className="mt-3 text-center text-[15px] text-gray-700">Need more, like a banner or help with your Google profile? <button type="button" onClick={() => choose('Something else')} className="font-semibold text-vaal-orange-700 underline underline-offset-2">Talk to us</button></p>
      </section>

      <section id="enquiry" className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-gray-900">Tell us about your business</h2>
          <p className="mt-1 text-gray-600 text-sm">We'll WhatsApp or email you within one business day.</p>

          {status === 'success' ? (
            <div className="mt-6 p-4 rounded-lg bg-green-50 text-green-800">Thank you. We'll be in touch within one business day.</div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <input type="text" name="hp_field" value={form.hp_field} onChange={onChange} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-sm font-medium text-gray-700">Your name *
                  <input required name="name" value={form.name} onChange={onChange} maxLength={LIMITS.NAME_MAX_LENGTH} className={`${inputClass} mt-1`} />
                </label>
                <label className="block text-sm font-medium text-gray-700">Business name *
                  <input required name="businessName" value={form.businessName} onChange={onChange} maxLength={LIMITS.BUSINESS_NAME_MAX_LENGTH} className={`${inputClass} mt-1`} />
                </label>
                <label className="block text-sm font-medium text-gray-700">Email *
                  <input required type="email" name="email" value={form.email} onChange={onChange} maxLength={LIMITS.EMAIL_MAX_LENGTH} className={`${inputClass} mt-1`} />
                </label>
                <label className="block text-sm font-medium text-gray-700">Phone or WhatsApp *
                  <input required type="tel" name="phone" value={form.phone} onChange={onChange} pattern={VALIDATION.PHONE_PATTERN} title={VALIDATION.PHONE_TITLE} className={`${inputClass} mt-1`} />
                </label>
              </div>
              <label className="block text-sm font-medium text-gray-700">I am interested in
                <select name="package" value={form.package} onChange={onChange} className={`${inputClass} mt-1`}>
                  {['Featured', 'Something else'].map((p) => <option key={p}>{p}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700">Anything we should know?
                <textarea name="message" rows={3} value={form.message} onChange={onChange} maxLength={LIMITS.MESSAGE_MAX_LENGTH} className={`${inputClass} mt-1`} />
              </label>
              {status === 'error' && <p className="text-sm text-red-600">Something went wrong. Please try again, or email info@vaalhub.co.za.</p>}
              <button type="submit" disabled={status === 'loading'}
                      className="w-full px-6 py-3 bg-vaal-orange-500 hover:bg-vaal-orange-600 disabled:opacity-60 text-white font-semibold rounded-lg">
                {status === 'loading' ? 'Sending…' : 'Send'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
