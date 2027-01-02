/**
 * Talks to the dashboard part of the form script (the same Google Apps Script address as the forms).
 * Featured businesses sign in with a link we email them; no password and no Google account needed.
 * The session key lives only on the owner's own device (localStorage) and expires after 30 days.
 */
import { API_ENDPOINTS } from '../config/api';
import { addFiles } from './forms';

const KEY = 'vh_dash_session';

export const dashSession = {
  get() { try { return window.localStorage.getItem(KEY) || ''; } catch { return ''; } },
  set(v) { try { window.localStorage.setItem(KEY, v); } catch { /* private browsing: stays signed in for this visit only */ } },
  clear() { try { window.localStorage.removeItem(KEY); } catch { /* nothing saved */ } },
};

/** Made-up numbers for the private review preview, so the layout can be checked without the script. */
const SAMPLE = {
  success: true,
  updated: '2027-01-02',
  businesses: [{
    business_id: 990001,
    business_name: 'Sample Plumber One (preview only)',
    stats: {
      current: { shown: 412, views: 96, calls: 14, whatsapp: 9, website: 5, directions: 3 },
      previous: { shown: 350, views: 81, calls: 11, whatsapp: 10, website: 2, directions: 4 },
    },
    leads: [
      { received: '2027-01-01T09:12:00Z', service: 'Plumber', town: 'Vereeniging', when: 'As soon as possible', details: 'Geyser is leaking in the roof.', name: 'Sample customer', phone: '082 000 0000' },
    ],
  }],
};

async function call(type, fields = {}, files = []) {
  if (import.meta.env.VITE_PREVIEW) {
    if (type === 'dash_data') return SAMPLE;
    if (type === 'dash_session') return { success: true, session: 'preview' };
    return { success: true };
  }
  const params = new URLSearchParams({ type, ...fields });
  await addFiles(params, files);
  const res = await fetch(API_ENDPOINTS.FORMS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
    redirect: 'follow',
  });
  try {
    return JSON.parse(await res.text());
  } catch {
    return { success: false, message: 'The dashboard could not be reached. Please try again in a minute.' };
  }
}

export const askForLink = (email) => call('dash_login', { email });
export const openLink = (token) => call('dash_session', { token });
export const loadDashboard = (session) => call('dash_data', { session });
/** Saves a request for VaalHub to review. It never changes the listing. `changes` holds only the fields the owner changed. */
export const sendChange = (session, businessId, changes, note, files) => call('dash_change', {
  session, business_id: String(businessId), note,
  ...Object.fromEntries(Object.entries(changes).map(([k, v]) => [`change_${k}`, v])),
}, files);
export const signOut = (session) => call('dash_logout', { session });
