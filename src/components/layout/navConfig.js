import { SERVICE_MAP } from '../../config/services';
import { TOWNS } from '../../config/constants';
import { businessCache } from '../business/openBusiness';

const STATIC = {
  businesses: 'Directory', services: 'Services', towns: 'Towns', 'add-business': 'Your business',
  saved: 'Saved', refer: 'Invite a business', 'claim-business': 'Claim a listing', 'update-listing': 'Update a listing', 'email-choices': 'Email choices', advertise: 'Get featured', dashboard: 'Business dashboard',
  news: 'News', contact: 'Contact', subscribe: 'Subscribe', privacy: 'Privacy', terms: 'Terms',
};
const TOWN_NAMES = Object.fromEntries(TOWNS.map((t) => [t.slug, t.name]));

/**
 * Breadcrumbs for an address: [{ label, to }]. The last item is the current page.
 * /businesses/services/plumber/vereeniging -> Services > Plumber > Vereeniging
 */
export function crumbsFor(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  const crumbs = [{ label: 'Home', to: '/' }];
  if (parts[0] === 'businesses' && parts[1] === 'services') {
    crumbs.push({ label: 'Services', to: '/services' });
    if (parts[2]) crumbs.push({ label: SERVICE_MAP[parts[2]]?.label || parts[2], to: `/businesses/services/${parts[2]}` });
    if (parts[3]) crumbs.push({ label: TOWN_NAMES[parts[3]] || parts[3], to: pathname });
    return crumbs;
  }
  if (parts[0] === 'businesses' && parts[1]) {
    crumbs.push({ label: 'Directory', to: '/businesses' });
    crumbs.push({ label: businessCache.get(parts[1])?.business_name || 'Business', to: pathname });
    return crumbs;
  }
  if (parts[0] === 'towns' && parts[1]) {
    crumbs.push({ label: 'Towns', to: '/towns' });
    crumbs.push({ label: TOWN_NAMES[parts[1]] || parts[1], to: pathname });
    return crumbs;
  }
  if (parts[0] === 'news' && parts[1]) {
    crumbs.push({ label: 'News', to: '/news' });
    crumbs.push({ label: 'Article', to: pathname });
    return crumbs;
  }
  if (parts[0]) crumbs.push({ label: STATIC[parts[0]] || parts[0], to: pathname });
  return crumbs;
}
