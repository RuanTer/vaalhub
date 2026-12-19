import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BusinessSheet from './BusinessSheet';
import { businessCache } from './openBusiness';
import { staticFetch } from '../../lib/staticApi';

/** Shows the expanded card on any page when the address has ?biz=<id>. */
export default function BusinessSheetHost() {
  const location = useLocation();
  const navigate = useNavigate();
  const id = new URLSearchParams(location.search).get('biz');
  const [loaded, setLoaded] = useState(null);

  useEffect(() => {
    if (!id || businessCache.has(id)) return;
    let alive = true;
    staticFetch(`/api/businesses/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((b) => { if (alive && b) { businessCache.set(id, b); setLoaded(b); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [id]);

  const close = useCallback(() => {
    if (location.state?.sheet) {
      navigate(-1);
    } else {
      const params = new URLSearchParams(location.search);
      params.delete('biz');
      const qs = params.toString();
      navigate(`${location.pathname}${qs ? `?${qs}` : ''}`, { replace: true, preventScrollReset: true });
    }
  }, [location, navigate]);

  if (!id) return null;
  const biz = businessCache.get(id) || (loaded && String(loaded.business_id) === id ? loaded : null);
  if (!biz) return null;
  return <BusinessSheet biz={biz} onClose={close} />;
}
