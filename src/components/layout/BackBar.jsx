import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { crumbsFor } from './navConfig';

/**
 * Shown on every page except the home page.
 * "Back" returns to the previous page the visitor viewed on Vaal Hub.
 * If they arrived straight from Google, it goes one level up instead (e.g. business -> directory).
 */
export default function BackBar() {
  const location = useLocation();
  const navigate = useNavigate();
  if (location.pathname === '/') return null;

  const crumbs = crumbsFor(location.pathname);
  const parent = crumbs[crumbs.length - 2] || crumbs[0];
  const cameFromSite = location.key !== 'default';

  const goBack = () => {
    if (cameFromSite) navigate(-1);
    else navigate(parent.to);
  };

  return (
    <div className="sticky top-14 z-40 border-b border-black/5 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="container-page flex h-11 items-center gap-2">
        <button
          type="button"
          onClick={goBack}
          className="-ml-2 inline-flex h-10 items-center gap-0.5 rounded-xl pl-1 pr-3 text-[15px] font-semibold text-ink hover:bg-gray-100 active:bg-gray-200"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          {cameFromSite ? 'Back' : parent.label}
        </button>
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1 overflow-hidden">
          <ol className="flex items-center gap-1.5 text-[13px] text-ink-muted whitespace-nowrap overflow-x-auto no-scrollbar">
            {crumbs.slice(1).map((c, i) => (
              <li key={c.to + i} className="flex items-center gap-1.5 min-w-0">
                {i > 0 && <span aria-hidden="true" className="text-gray-300">/</span>}
                {i === crumbs.length - 2 ? (
                  <span aria-current="page" className="truncate font-medium text-ink-soft">{c.label}</span>
                ) : (
                  <Link to={c.to} className="hover:text-ink">{c.label}</Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
