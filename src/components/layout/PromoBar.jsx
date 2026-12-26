import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** Slim bar above the header on every page, pointing business owners to their starting page. Scrolls away with the page. */
export default function PromoBar() {
  const { pathname } = useLocation();
  if (/^\/(advertise|add-business|claim-business|update-listing)/.test(pathname)) return null;
  return (
    <Link
      to="/add-business"
      className="group block bg-ink text-white hover:bg-gray-800 focus-visible:ring-inset"
    >
      <span className="container-page flex h-9 items-center justify-center gap-1.5 text-[13px] sm:text-sm">
        <span className="text-white/75">Own a business in the Vaal?</span>
        <span className="font-semibold text-white">List or update it free</span>
        <ArrowRight className="h-3.5 w-3.5 text-vaal-orange-400 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
