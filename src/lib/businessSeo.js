/**
 * Title, description and structured data for a business page.
 * Shared by the live page (useSEO.js) and the version built for Google
 * (scripts/generate-business-prerenders.js), so both always say the same thing.
 */
import { SERVICE_PAGES } from '../config/services.js';

const SITE_URL = 'https://vaalhub.co.za';
const SERVICE_TAGS = Object.fromEntries(SERVICE_PAGES.map((s) => [s.searchTag, s]));
const TOWN_REGION = { Sasolburg: 'Free State' };
const TYPES = {
  Restaurant: 'FoodEstablishment', Retail: 'Store', Healthcare: 'MedicalBusiness', Entertainment: 'EntertainmentBusiness',
  Automotive: 'AutomotiveBusiness', Education: 'EducationalOrganization', Construction: 'HomeAndConstructionBusiness',
  'Professional Services': 'ProfessionalService', 'Beauty & Wellness': 'HealthAndBeautyBusiness',
  Accommodation: 'LodgingBusiness',
};

const slugify = (s = '') => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'business';
const abs = (u) => (!u || u.startsWith('/api/') ? null : u.startsWith('http') ? u : `${SITE_URL}${u}`);
const clip = (t, n = 158) => { const s = String(t).replace(/\s+/g, ' ').trim(); return s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}...` : s; };
const firstPhone = (p) => (p ? String(p).split(/[/,;]/)[0].trim() : '');

export function businessSeo(biz) {
  const name = biz.business_name || biz.name || 'Business';
  const url = `${SITE_URL}/businesses/${biz.business_id}/${slugify(name)}/`;
  const town = biz.location && biz.location !== 'Vaal Triangle' ? biz.location : '';
  const place = town || 'the Vaal Triangle';
  const tags = String(biz.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
  const lead = SERVICE_TAGS[tags[0]?.toLowerCase()]?.label || biz.category || 'Local business';
  const phone = firstPhone(biz.phone);
  const image = abs(biz.logo_url) || abs(biz.google_photo_url) || `${SITE_URL}/vaalhub-logo.png`;

  // "Waterfall Plumbers, Plumber in Vereeniging" matches what people type into Google.
  const title = `${name}, ${lead} in ${town || 'the Vaal'} | VaalHub`;
  const own = String(biz.description || '').replace(/\s+/g, ' ').trim();
  const description = clip(own
    ? `${name}, ${lead.toLowerCase()} in ${place}. ${own.charAt(0).toUpperCase()}${own.slice(1).replace(/\.?$/, '.')}${phone ? ` Call ${phone}.` : ''}`
    : `${name} is a ${lead.toLowerCase()} in ${place}.${phone ? ` Call ${phone}.` : ''} Contact details, directions and services on VaalHub.`);

  const sameAs = [biz.website, biz.facebook, biz.instagram].map(abs).filter(Boolean);
  // No aggregateRating on purpose: Google only allows ratings collected on this site.
  const schema = {
    '@context': 'https://schema.org',
    '@type': TYPES[biz.category] || 'LocalBusiness',
    '@id': `${url}#business`,
    name,
    description: own || description,
    url,
    image,
    ...(phone && { telephone: phone }),
    ...(biz.email && { email: biz.email }),
    ...(sameAs.length && { sameAs }),
    address: {
      '@type': 'PostalAddress',
      ...(biz.address && { streetAddress: biz.address }),
      addressLocality: town || 'Vaal Triangle',
      addressRegion: TOWN_REGION[town] || 'Gauteng',
      addressCountry: 'ZA',
    },
    areaServed: { '@type': 'City', name: town || 'Vaal Triangle' },
    ...(tags.length && { knowsAbout: tags.slice(0, 10) }),
    ...(biz.google_place_id && { hasMap: `https://www.google.com/maps/place/?q=place_id:${biz.google_place_id}` }),
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      town
        ? { '@type': 'ListItem', position: 2, name: `${town} businesses`, item: `${SITE_URL}/towns/${slugify(town)}/` }
        : { '@type': 'ListItem', position: 2, name: 'Directory', item: `${SITE_URL}/businesses/` },
      { '@type': 'ListItem', position: 3, name, item: url },
    ],
  };

  return { name, url, title, description, image, schema, breadcrumb, town, place, tags, phone, lead };
}
