import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Eye, LayoutGrid, LogOut, MapPin, MessageCircle, Phone, Globe, Mail } from 'lucide-react';
import ChangeRequest from '../components/business/ChangeRequest';
import { buildPageMeta } from '../hooks/useSEO';
import { askForLink, openLink, loadDashboard, signOut, dashSession } from '../lib/dashboard';
import { whatsappLink } from '../lib/track';
import { phoneDigits, firstPhone } from '../lib/phone';

const PREVIEW = Boolean(import.meta.env.VITE_PREVIEW);

const TILES = [
  { key: 'shown', label: 'Times shown', hint: 'Your card was on screen in a Featured spot', icon: LayoutGrid },
  { key: 'views', label: 'Page views', hint: 'Your card or page was opened', icon: Eye },
  { key: 'calls', label: 'Call taps', hint: 'Someone tapped Call', icon: Phone },
  { key: 'whatsapp', label: 'WhatsApp taps', hint: 'Someone tapped WhatsApp', icon: MessageCircle },
  { key: 'website', label: 'Website visits', hint: 'Someone tapped your website', icon: Globe },
  { key: 'directions', label: 'Directions', hint: 'Someone asked for directions', icon: MapPin },
];

const dateText = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
};

function Change({ now, before }) {
  if (!before) return null;
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return <span className="text-[12px] text-ink-muted">same as before</span>;
  return <span className={`text-[12px] font-medium ${pct > 0 ? 'text-green-700' : 'text-ink-muted'}`}>{pct > 0 ? '+' : ''}{pct}% on the 30 days before</span>;
}

function SignIn({ note }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try { await askForLink(email.trim()); } catch { /* same answer either way */ }
    setStatus('sent');
  };
  return (
    <div className="card mx-auto max-w-md p-6">
      <h1 className="text-2xl font-extrabold">Your business dashboard</h1>
      <p className="mt-1 text-[15px] text-ink-muted">For Featured businesses. See how often customers find you, and the quote requests sent to you.</p>
      {note && <p className="mt-4 rounded-xl bg-vaal-orange-50 px-4 py-3 text-sm">{note}</p>}
      {status === 'sent' ? (
        <div className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-[15px] text-green-900">
          If {email} belongs to a Featured business, a sign-in link is on its way. It works for 30 minutes.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <label className="block text-sm font-medium text-gray-700">The email address on your Featured listing
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
              placeholder="you@yourbusiness.co.za"
              className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-base focus:border-transparent focus:ring-2 focus:ring-vaal-orange-500" />
          </label>
          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">{status === 'loading' ? 'Sending…' : 'Email me a sign-in link'}</button>
        </form>
      )}
      <p className="mt-5 text-[13px] text-ink-muted">Not Featured yet? <Link to="/advertise" className="font-medium text-vaal-orange-700 underline underline-offset-2">See what Featured includes</Link></p>
    </div>
  );
}

function BusinessPanel({ biz, session }) {
  const now = biz.stats?.current || {};
  const before = biz.stats?.previous || {};
  return (
    <section className="mt-6">
      <h2 className="text-xl font-bold">{biz.business_name}</h2>
      <ChangeRequest businessId={biz.business_id} session={session} />
      <p className="mt-5 text-[13px] text-ink-muted">Last 30 days</p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TILES.map((t) => {
          const Icon = t.icon;
          return (
            <div key={t.key} className="card p-4">
              <div className="flex items-center gap-2 text-[13px] text-ink-muted"><Icon className="h-4 w-4 text-vaal-orange-600" aria-hidden="true" />{t.label}</div>
              <p className="mt-1 text-[28px] font-extrabold leading-tight">{(now[t.key] || 0).toLocaleString('en-ZA')}</p>
              <Change now={now[t.key] || 0} before={before[t.key] || 0} />
            </div>
          );
        })}
      </div>

      <h3 className="mt-8 text-lg font-bold">Quote requests</h3>
      {(biz.leads || []).length === 0 ? (
        <p className="mt-2 text-[15px] text-ink-muted">No quote requests in the last 90 days yet. They also arrive by email the moment someone sends one.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {biz.leads.map((l, i) => {
            const wa = whatsappLink(l.phone, `Hi ${l.name}, this is ${biz.business_name}. You asked for a quote on VaalHub.`);
            const tel = phoneDigits(l.phone);
            return (
              <li key={`${l.received}-${i}`} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[15px] font-semibold">{l.service}{l.town ? ` in ${l.town}` : ''}</p>
                  <span className="shrink-0 text-[12px] text-ink-muted">{dateText(l.received)}</span>
                </div>
                <p className="mt-1 text-[15px] text-ink-soft">{l.details}</p>
                <p className="mt-2 text-[13px] text-ink-muted">{l.name}{l.when ? ` · ${l.when}` : ''}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {tel && <a href={`tel:${tel}`} className="btn-secondary min-h-[40px] px-4 text-sm"><Phone className="h-4 w-4" />Call {firstPhone(l.phone)}</a>}
                  {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-secondary min-h-[40px] px-4 text-sm"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** /dashboard: sign in by emailed link, then the owner's own numbers and quote requests. */
export default function Dashboard() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(() => (PREVIEW ? 'preview' : dashSession.get()));
  const [data, setData] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(Boolean(session) || Boolean(params.get('t')));

  // Arriving from the emailed link: swap the one-time link for a 30-day session, then drop it from the address
  useEffect(() => {
    const t = params.get('t');
    if (!t) return;
    let alive = true;
    openLink(t).then((r) => {
      if (!alive) return;
      if (r.success && r.session) { dashSession.set(r.session); setSession(r.session); } else { setNote(r.message || 'That link has expired. Ask for a new one below.'); setLoading(false); }
      navigate('/dashboard', { replace: true });
    }).catch(() => { if (alive) { setNote('The dashboard could not be reached. Please try again in a minute.'); setLoading(false); } });
    return () => { alive = false; };
  }, [params, navigate]);

  // Load the numbers whenever there is a session (loading is already on then)
  useEffect(() => {
    if (!session) return undefined;
    let alive = true;
    loadDashboard(session).then((r) => {
      if (!alive) return;
      if (r.success) { setData(r); } else {
        dashSession.clear(); setSession(''); setData(null);
        setNote(r.message || 'Please sign in again.');
      }
      setLoading(false);
    }).catch(() => {
      if (alive) { setNote('The dashboard could not be reached. Please try again in a minute.'); setLoading(false); }
    });
    return () => { alive = false; };
  }, [session]);

  const onSignOut = async () => {
    const s = session;
    dashSession.clear(); setSession(''); setData(null); setNote('You are signed out.');
    try { await signOut(s); } catch { /* the key is already gone from this device */ }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <Helmet>
        {buildPageMeta({ title: 'Business dashboard', path: '/dashboard' })}
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="container-page py-8">
        {loading && !data ? (
          <div className="card mx-auto max-w-md p-6" aria-busy="true"><p className="text-[15px] text-ink-muted">Loading your dashboard…</p></div>
        ) : !data ? (
          <SignIn note={note} />
        ) : (
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-2xl font-extrabold">Your dashboard</h1>
              <button type="button" onClick={onSignOut} className="btn-secondary min-h-[40px] px-4 text-sm"><LogOut className="h-4 w-4" />Sign out</button>
            </div>
            {PREVIEW && <p className="mt-2 text-[13px] text-ink-muted">Preview with made-up numbers.</p>}
            {data.businesses.map((b) => <BusinessPanel key={b.business_id} biz={b} session={session} />)}
            <p className="mt-8 text-[13px] text-ink-muted">
              Numbers update once a day{data.updated ? `, last on ${dateText(data.updated)}` : ''}. A tap on Call means someone pressed the button, not that the call went through. Visitors who block tracking aren't counted, so real numbers are a little higher.
            </p>
            <p className="mt-3 text-[13px] text-ink-muted"><Mail className="mr-1 inline h-4 w-4" aria-hidden="true" />Questions? Email info@vaalhub.co.za</p>
          </div>
        )}
      </div>
    </div>
  );
}
