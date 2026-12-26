import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Search, ChevronDown, ChevronRight, Heart } from 'lucide-react';
import { TOWNS, POPULAR_SERVICES } from '../../config/constants';
import { useSaved } from '../../lib/saved';
import { serviceIcon } from '../../config/serviceIcons';

const OWNER_LINKS = [
  { name: 'List, claim or update your business', href: '/add-business' },
  { name: 'Get featured', href: '/advertise' },
  { name: 'Invite a business', href: '/refer' },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Vaal Hub home">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-vaal-orange-600 text-white text-sm font-extrabold">VH</span>
      <span className="text-xl font-extrabold tracking-tight">
        <span className="text-ink">Vaal</span><span className="text-vaal-orange-600">Hub</span>
      </span>
    </Link>
  );
}

function DesktopMenu({ label, to, children }) {
  return (
    <div className="relative group">
      <NavLink to={to} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[15px] font-semibold text-ink-soft hover:text-ink hover:bg-gray-50">
        {label}
        <ChevronDown className="h-4 w-4 text-gray-400" aria-hidden="true" />
      </NavLink>
      <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="card w-64 p-2">{children}</div>
      </div>
    </div>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const savedCount = useSaved().length;
  // The menu belongs to the page it was opened on, so it closes by itself after a link is tapped.
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpenOn(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white">
      <div className="container-page flex h-14 items-center justify-between gap-3">
        <Logo />

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          <NavLink to="/businesses" className="rounded-lg px-3 py-2 text-[15px] font-semibold text-ink-soft hover:text-ink hover:bg-gray-50">Find a business</NavLink>
          <DesktopMenu label="Services" to="/services">
            {POPULAR_SERVICES.map((s) => {
              const Icon = serviceIcon(s.slug);
              return (
                <Link key={s.slug} to={`/businesses/services/${s.slug}`} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-gray-50 hover:text-ink">
                  <Icon className="h-4 w-4 text-vaal-orange-600" aria-hidden="true" />{s.label}
                </Link>
              );
            })}
            <Link to="/services" className="mt-1 block rounded-lg px-3 py-2 text-sm font-semibold text-vaal-orange-700 hover:bg-vaal-orange-50">All services</Link>
          </DesktopMenu>
          <DesktopMenu label="Towns" to="/towns">
            {TOWNS.map((t) => (
              <Link key={t.slug} to={t.path} className="block rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-gray-50 hover:text-ink">{t.name}</Link>
            ))}
          </DesktopMenu>
          <DesktopMenu label="For business owners" to="/add-business">
            {OWNER_LINKS.map((l) => (
              <Link key={l.href} to={l.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-gray-50 hover:text-ink">{l.name}</Link>
            ))}
          </DesktopMenu>
        </nav>

        <div className="flex items-center gap-1">
          <Link to="/businesses" className="lg:hidden flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-gray-100" aria-label="Search businesses">
            <Search className="h-6 w-6" />
          </Link>
          {savedCount > 0 && (
            <Link to="/saved" className="relative flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-gray-100" aria-label={`Saved businesses (${savedCount})`}>
              <Heart className="h-6 w-6" />
              <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-vaal-orange-600 px-1 text-[11px] font-bold text-white" aria-hidden="true">{savedCount}</span>
            </Link>
          )}
          <Link to="/add-business" className="hidden lg:inline-flex btn-primary min-h-[40px] px-4 text-sm">List your business</Link>
          <button
            type="button"
            onClick={() => setOpenOn(pathname)}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-gray-100"
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Phone menu: covers the whole screen and scrolls by itself, so the page behind it stays where it was */}
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Menu" className="lg:hidden fixed inset-0 z-[70] flex flex-col bg-white animate-fade-in">
          <div className="shrink-0 touch-none border-b border-black/5">
            <div className="container-page flex h-14 items-center justify-between">
              <span onClick={close}><Logo /></span>
              <button type="button" autoFocus onClick={close} className="flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-gray-100" aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-none" onClick={(e) => { if (e.target.closest('a')) close(); }}>
          {/* Always a little taller than the screen, so a swipe scrolls this and never the page behind it */}
          <div className="container-page min-h-[calc(100%+1px)] py-4 pb-10 space-y-6">
            <section>
              <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-ink-muted">Popular services</h2>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {POPULAR_SERVICES.map((s) => {
                  const Icon = serviceIcon(s.slug);
                  return (
                    <Link key={s.slug} to={`/businesses/services/${s.slug}`} className="flex items-center gap-2.5 rounded-xl border border-black/5 px-3 py-3 text-[15px] font-medium text-ink">
                      <Icon className="h-5 w-5 text-vaal-orange-600" aria-hidden="true" />{s.label}
                    </Link>
                  );
                })}
              </div>
              <Link to="/services" className="link-more mt-3 px-1">All services <ChevronRight className="h-4 w-4" /></Link>
            </section>
            <section>
              <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-ink-muted">Towns</h2>
              <ul className="mt-2 divide-y divide-black/5 rounded-xl border border-black/5">
                {TOWNS.map((t) => (
                  <li key={t.slug}>
                    <Link to={t.path} className="flex items-center justify-between px-4 py-3.5 text-[15px] font-medium">
                      {t.name}<ChevronRight className="h-5 w-5 text-gray-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-ink-muted">For business owners</h2>
              <ul className="mt-2 divide-y divide-black/5 rounded-xl border border-black/5">
                {OWNER_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link to={l.href} className="flex items-center justify-between px-4 py-3.5 text-[15px] font-medium">
                      {l.name}<ChevronRight className="h-5 w-5 text-gray-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section className="flex flex-wrap gap-x-5 gap-y-2 px-1 text-sm font-medium text-ink-muted">
              <Link to="/saved">Saved businesses</Link>
              <Link to="/subscribe">Newsletter</Link>
              <Link to="/contact">Contact</Link>
            </section>
          </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
