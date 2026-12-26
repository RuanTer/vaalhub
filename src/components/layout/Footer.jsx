import { Link } from 'react-router-dom';
import { useNewsletter } from '../../hooks/useNewsletter';
import { TOWNS, LIMITS, POPULAR_SERVICES } from '../../config/constants';

function Col({ title, children }) {
  return (
    <div>
      <h2 className="text-sm font-bold uppercase tracking-wider text-white/90">{title}</h2>
      <ul className="mt-3 space-y-2.5 text-[15px]">{children}</ul>
    </div>
  );
}
const item = 'text-white/70 hover:text-white';

export default function Footer() {
  const { email, setEmail, status, subscribe } = useNewsletter();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white">
      <div className="container-page py-10 pb-28 lg:pb-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <p className="text-xl font-extrabold"><span>Vaal</span><span className="text-vaal-orange-500">Hub</span></p>
            <p className="mt-2 text-[15px] text-white/70">
              The Vaal Triangle business directory. Find trusted local businesses in Vereeniging, Vanderbijlpark, Meyerton and Sasolburg.
            </p>
            <form onSubmit={subscribe} className="mt-4 flex gap-2">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email for local deals"
                required
                maxLength={LIMITS.EMAIL_MAX_LENGTH}
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-[15px] text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-vaal-orange-500"
              />
              <button type="submit" disabled={status === 'loading'} className="rounded-xl bg-vaal-orange-600 px-4 text-sm font-semibold hover:bg-vaal-orange-700 disabled:opacity-60">
                {status === 'loading' ? 'Saving' : 'Join'}
              </button>
            </form>
            {status === 'success' && <p className="mt-2 text-sm text-green-400">Thanks, you are subscribed.</p>}
            {status === 'error' && <p className="mt-2 text-sm text-red-400">That did not work. Please try again.</p>}
          </div>

          <Col title="Popular services">
            {POPULAR_SERVICES.slice(0, 8).map((s) => (
              <li key={s.slug}><Link to={`/businesses/services/${s.slug}`} className={item}>{s.label} in the Vaal</Link></li>
            ))}
            <li><Link to="/services" className="font-semibold text-vaal-orange-400 hover:text-vaal-orange-300">All services</Link></li>
          </Col>

          <Col title="Towns">
            {TOWNS.map((t) => (
              <li key={t.slug}><Link to={t.path} className={item}>{t.name} businesses</Link></li>
            ))}
          </Col>

          <Col title="Business owners">
            <li><Link to="/add-business" className={item}>List your business free</Link></li>
            <li><Link to="/claim-business" className={item}>Claim your listing</Link></li>
            <li><Link to="/update-listing" className={item}>Update your details</Link></li>
            <li><Link to="/email-choices" className={item}>Your email choices</Link></li>
            <li><Link to="/refer" className={item}>Invite a business</Link></li>
            <li><Link to="/advertise" className={item}>Get featured</Link></li>
            <li><Link to="/contact" className={item}>Contact us</Link></li>
          </Col>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} VaalHub. Vaal Triangle, South Africa.</p>
          <div className="flex gap-5">
            <a href="https://www.facebook.com/profile.php?id=61587360156408" target="_blank" rel="noopener noreferrer" className="hover:text-white">Facebook</a>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
