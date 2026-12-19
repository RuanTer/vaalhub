import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Opening a business card adds ?biz=<id> to the current address.
 * That makes the phone's back button close the expanded card, and the link can be shared.
 * The record is kept here so the expanded card appears instantly.
 */
export const businessCache = new Map();

export function useOpenBusiness() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(
    (biz) => {
      if (!biz?.business_id) return;
      businessCache.set(String(biz.business_id), biz);
      const params = new URLSearchParams(location.search);
      params.set('biz', String(biz.business_id));
      navigate(`${location.pathname}?${params}`, { state: { sheet: true }, preventScrollReset: true });
    },
    [navigate, location.pathname, location.search],
  );
}
