import { NavLink, useLocation } from 'react-router-dom';
import { Home, Search, LayoutGrid, MapPin, PlusCircle } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
  { to: '/businesses', label: 'Search', icon: Search, match: (p) => p === '/businesses' || /^\/businesses\/\d/.test(p) },
  { to: '/services', label: 'Services', icon: LayoutGrid, match: (p) => p.startsWith('/services') || p.startsWith('/businesses/services') },
  { to: '/towns', label: 'Towns', icon: MapPin, match: (p) => p.startsWith('/towns') },
  { to: '/add-business', label: 'List free', icon: PlusCircle, match: (p) => ['/add-business', '/claim-business', '/update-listing', '/advertise'].includes(p) },
];

/** Thumb-friendly tab bar for phones. Hidden on large screens, where the header has the menu. */
export default function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Main"
      className="lg:hidden fixed inset-x-0 bottom-0 z-50 border-t border-black/5 bg-white/95 backdrop-blur pb-safe"
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ to, label, icon, match }) => {
          const Icon = icon;
          const active = match(pathname);
          return (
            <li key={to}>
              <NavLink
                to={to}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                  active ? 'text-vaal-orange-600' : 'text-ink-muted'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
