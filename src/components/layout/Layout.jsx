import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import Header from './Header';
import PromoBar from './PromoBar';
import Footer from './Footer';
import SponsorBanner from '../ui/SponsorBanner';
import BackBar from './BackBar';
import BottomNav from './BottomNav';
import BusinessSheetHost from '../business/BusinessSheetHost';

const positions = new Map();

/**
 * New page: start at the top. Going back: return to where the visitor was,
 * so "Back" from a business lands on the same spot in the list.
 */
function ScrollManager() {
  const location = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  useLayoutEffect(() => {
    const key = location.pathname + location.search.replace(/[?&]biz=\d+/, '');
    const saved = positions.get(key);
    let raf;
    if (type === 'POP' && saved != null) {
      const started = performance.now();
      const tryRestore = () => {
        window.scrollTo(0, saved);
        if (Math.abs(window.scrollY - saved) > 2 && performance.now() - started < 1500) raf = requestAnimationFrame(tryRestore);
      };
      tryRestore();
    } else if (type === 'PUSH' && !new URLSearchParams(location.search).has('biz')) {
      window.scrollTo(0, 0);
    }
    const save = () => positions.set(key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', save); };
  }, [location.pathname, location.search, type]);

  return null;
}

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollManager />
      <PromoBar />
      <Header />
      <BackBar />
      <main className="flex-grow pb-8">{children}</main>
      <SponsorBanner />
      <Footer />
      <BottomNav />
      <BusinessSheetHost />
    </div>
  );
}
