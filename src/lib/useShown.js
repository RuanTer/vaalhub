import { useEffect, useRef } from 'react';
import { trackFeaturedShown } from './track';

/** Counts a featured card as "shown" once at least half of it is on screen. */
export function useShown(biz, active) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!active || !el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { trackFeaturedShown(biz); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [biz, active]);
  return ref;
}
