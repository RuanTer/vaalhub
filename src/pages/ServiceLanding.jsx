import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import React from 'react';
import BusinessCard from '../components/business/BusinessCard';
import FeaturedStrip from '../components/business/FeaturedStrip';
import { serviceIcon } from '../config/serviceIcons';
import { ChevronRight, Plus } from 'lucide-react';
import SponsorBanner from '../components/ui/SponsorBanner';
import { staticFetch } from '../lib/staticApi';
import { SERVICE_PAGES } from '../config/services';

const SITE_URL = 'https://vaalhub.co.za';
const SITE_NAME = 'VaalHub';
const DEFAULT_IMAGE = `${SITE_URL}/vaalhub-logo.png`;
const TWITTER_HANDLE = '@VaalHub';

const e = React.createElement;

// ── Service & location data ──────────────────────────────────────────────────



const LOCATIONS = [
  { slug: 'vereeniging',    label: 'Vereeniging',    region: 'Gauteng'    },
  { slug: 'vanderbijlpark', label: 'Vanderbijlpark',  region: 'Gauteng'    },
  { slug: 'meyerton',       label: 'Meyerton',        region: 'Gauteng'    },
  { slug: 'sasolburg',      label: 'Sasolburg',       region: 'Free State' },
  { slug: 'sebokeng',       label: 'Sebokeng',        region: 'Gauteng'    },
  { slug: 'evaton',         label: 'Evaton',          region: 'Gauteng'    },
  { slug: 'heidelberg',     label: 'Heidelberg',      region: 'Gauteng'    },
  { slug: 'sharpeville',    label: 'Sharpeville',     region: 'Gauteng'    },
  { slug: 'walkerville',    label: 'Walkerville',     region: 'Gauteng'    },
  { slug: 'three-rivers',   label: 'Three Rivers',    region: 'Gauteng'    },
];

const SERVICE_MAP = Object.fromEntries(SERVICE_PAGES.map(s => [s.slug, s]));
const LOCATION_MAP = Object.fromEntries(LOCATIONS.map(l => [l.slug, l]));

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugToLabel(slug) {
  return slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function jsonLd(schema, keyPrefix = 'json-ld') {
  return e('script', {
    key: keyPrefix,
    type: 'application/ld+json',
    dangerouslySetInnerHTML: { __html: JSON.stringify(schema) },
  });
}

// ── Star rating ──────────────────────────────────────────────────────────────

// ── Main component ───────────────────────────────────────────────────────────

export default function ServiceLanding() {
  const { serviceSlug, locationSlug } = useParams();

  const serviceInfo = SERVICE_MAP[serviceSlug] || { slug: serviceSlug, label: slugToLabel(serviceSlug), category: 'Service', searchTag: serviceSlug };
  const locationInfo = locationSlug ? (LOCATION_MAP[locationSlug] || { slug: locationSlug, label: slugToLabel(locationSlug), region: 'Gauteng' }) : null;

  const serviceName = serviceInfo.label;
  const locationName = locationInfo ? locationInfo.label : 'Vaal Triangle';
  const region = locationInfo ? locationInfo.region : 'Gauteng';

  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBusinesses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ status: 'published', service: serviceInfo.slug, limit: '500' });
      if (locationInfo) params.append('location', locationInfo.label);
      const res = await staticFetch(`/api/businesses?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      const raw = Array.isArray(data) ? data : (data.data || data.businesses || []);
      const hasPic = (b) => (b.google_photo_url || b.logo_url ? 1 : 0);
      const sorted = [...raw].sort((a, b) =>
        (b.featured_homepage || 0) - (a.featured_homepage || 0)
        || (b.is_verified || 0) - (a.is_verified || 0)
        || hasPic(b) - hasPic(a)
        || (b.google_rating || 0) - (a.google_rating || 0));
      setBusinesses(sorted);
    } catch (err) {
      console.error(err);
      setError('Unable to load businesses. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [serviceInfo.slug, locationInfo?.label]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchBusinesses(); }, [fetchBusinesses]);

  // ── SEO data ─────────────────────────────────────────────────────────────

  const countText = !loading && businesses.length ? ` (${businesses.length} listed)` : '';
  const pageTitle = locationInfo
    ? `${serviceName} in ${locationName}${countText} | VaalHub`
    : `${serviceName} in the Vaal Triangle${countText} | VaalHub`;

  const pageDescription = locationInfo
    ? `Find trusted ${serviceName.toLowerCase()} in ${locationName}, Vaal Triangle. Compare reviews, contact details and get quotes. Browse verified local ${serviceName.toLowerCase()} businesses on VaalHub.`
    : `Find the best ${serviceName.toLowerCase()} across the Vaal Triangle. Compare reviews, get contact details and quotes from verified local businesses on VaalHub.`;

  const pageUrl = locationInfo
    ? `${SITE_URL}/businesses/services/${serviceSlug}/${locationSlug}/`
    : `${SITE_URL}/businesses/services/${serviceSlug}/`;

  const keywords = [
    serviceName, serviceInfo.searchTag, locationName,
    'Vaal Triangle', 'Vereeniging', 'Vanderbijlpark',
    `${serviceName.toLowerCase()} near me`, `${serviceName.toLowerCase()} ${locationName}`,
    'VaalHub',
  ].join(', ');

  // JSON-LD: Service schema
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${serviceName}${locationInfo ? ` in ${locationName}` : ' - Vaal Triangle'}`,
    description: pageDescription,
    url: pageUrl,
    areaServed: {
      '@type': 'Place',
      name: locationName,
      address: {
        '@type': 'PostalAddress',
        addressLocality: locationName,
        addressRegion: region,
        addressCountry: 'ZA',
      },
    },
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    serviceType: serviceName,
    inLanguage: 'en-ZA',
  };

  // JSON-LD: ItemList (if businesses loaded)
  const itemListSchema = businesses.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${serviceName} businesses${locationInfo ? ` in ${locationName}` : ' in the Vaal Triangle'}`,
    url: pageUrl,
    numberOfItems: businesses.length,
    itemListElement: businesses.slice(0, 50).map((biz, i) => {
      const bizSlug = (biz.business_name || biz.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      return {
        '@type': 'ListItem',
        position: i + 1,
        name: biz.business_name || biz.name,
        url: `${SITE_URL}/businesses/${biz.business_id}/${bizSlug}`,
      };
    }),
  } : null;

  // JSON-LD: FAQ
  const faqQuestions = locationInfo
    ? [
        { q: `Where can I find a ${serviceName.toLowerCase()} in ${locationName}?`, a: `VaalHub lists verified ${serviceName.toLowerCase()} businesses in ${locationName}. Browse our directory to compare reviews, contact details and services offered.` },
        { q: `How much does a ${serviceName.toLowerCase()} cost in ${locationName}?`, a: `Prices for ${serviceName.toLowerCase()} in ${locationName} vary by provider. Contact businesses directly through VaalHub to request quotes and compare rates.` },
        { q: `What ${serviceName.toLowerCase()} services are available near ${locationName}?`, a: `${locationName} and the wider Vaal Triangle have many ${serviceName.toLowerCase()} providers. Use VaalHub to find businesses near you with reviews and verified contact information.` },
        { q: `How do I choose the best ${serviceName.toLowerCase()} in ${locationName}?`, a: `Check Google reviews, verify contact details, and compare multiple ${serviceName.toLowerCase()} providers on VaalHub to find the best fit for your needs in ${locationName}.` },
      ]
    : [
        { q: `Where can I find a ${serviceName.toLowerCase()} in the Vaal Triangle?`, a: `VaalHub lists ${serviceName.toLowerCase()} businesses across Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville. Browse our directory to compare options.` },
        { q: `How do I choose the best ${serviceName.toLowerCase()} in the Vaal Triangle?`, a: `Compare reviews, check verified status, and contact multiple providers through VaalHub to find the right ${serviceName.toLowerCase()} for your needs.` },
        { q: `Are there verified ${serviceName.toLowerCase()} businesses on VaalHub?`, a: `Yes, VaalHub features verified businesses with confirmed contact details and Google reviews to help you make informed decisions.` },
      ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqQuestions.map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };

  // JSON-LD: BreadcrumbList
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Businesses', url: '/businesses' },
    { name: serviceInfo.category, url: `/businesses?category=${encodeURIComponent(serviceInfo.category)}` },
    { name: serviceName, url: `/businesses/services/${serviceSlug}` },
  ];
  if (locationInfo) {
    breadcrumbs.push({ name: locationName });
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      ...(c.url && i < breadcrumbs.length - 1 ? { item: `${SITE_URL}${c.url}` } : {}),
    })),
  };

  // ── Related services ─────────────────────────────────────────────────────

  const relatedServices = SERVICE_PAGES
    .filter(s => s.category === serviceInfo.category && s.slug !== serviceSlug)
    .slice(0, 8);


  // ── Helmet meta ──────────────────────────────────────────────────────────

  const helmetChildren = [
    e('title', { key: 'title' }, pageTitle),
    e('meta', { key: 'desc', name: 'description', content: pageDescription }),
    e('meta', { key: 'keywords', name: 'keywords', content: keywords }),
    e('meta', { key: 'robots', name: 'robots', content: !loading && businesses.length === 0 ? 'noindex, follow' : 'index, follow' }),
    e('link', { key: 'canonical', rel: 'canonical', href: pageUrl }),
    // Open Graph
    e('meta', { key: 'og:type', property: 'og:type', content: 'website' }),
    e('meta', { key: 'og:url', property: 'og:url', content: pageUrl }),
    e('meta', { key: 'og:title', property: 'og:title', content: pageTitle }),
    e('meta', { key: 'og:description', property: 'og:description', content: pageDescription }),
    e('meta', { key: 'og:image', property: 'og:image', content: DEFAULT_IMAGE }),
    e('meta', { key: 'og:image:alt', property: 'og:image:alt', content: `${serviceName} in ${locationName}` }),
    e('meta', { key: 'og:site_name', property: 'og:site_name', content: SITE_NAME }),
    e('meta', { key: 'og:locale', property: 'og:locale', content: 'en_ZA' }),
    // Twitter
    e('meta', { key: 'tw:card', name: 'twitter:card', content: 'summary_large_image' }),
    e('meta', { key: 'tw:site', name: 'twitter:site', content: TWITTER_HANDLE }),
    e('meta', { key: 'tw:title', name: 'twitter:title', content: pageTitle }),
    e('meta', { key: 'tw:desc', name: 'twitter:description', content: pageDescription }),
    e('meta', { key: 'tw:image', name: 'twitter:image', content: DEFAULT_IMAGE }),
    // JSON-LD
    jsonLd(serviceSchema, 'json-ld-service'),
    jsonLd(faqSchema, 'json-ld-faq'),
    jsonLd(breadcrumbSchema, 'json-ld-breadcrumb'),
    ...(itemListSchema ? [jsonLd(itemListSchema, 'json-ld-itemlist')] : []),
  ];

  // ── Render ─────────────────────────────────────────────────────────

  const heading = locationInfo ? `${serviceName} in ${locationName}` : `${serviceName} in the Vaal Triangle`;
  const intro = locationInfo
    ? `Local ${serviceName.toLowerCase()} businesses in ${locationName}. Tap a business to see contact details, reviews and directions.`
    : `${serviceName} businesses across Vereeniging, Vanderbijlpark, Meyerton, Sasolburg and Sharpeville. Pick a town to narrow it down.`;
  const Icon = serviceIcon(serviceSlug);
  const pill = (active) => (active ? 'chip-active' : 'chip');

  return (
    <div>
      <Helmet>{helmetChildren}</Helmet>

      <section className="bg-white border-b border-black/5">
        <div className="container-page py-5 sm:py-8">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-vaal-orange-50">
              <Icon className="h-6 w-6 text-vaal-orange-600" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold">{heading}</h1>
              <p className="mt-1 text-[15px] text-ink-muted max-w-2xl">{intro}</p>
            </div>
          </div>
          <div className="mt-4 -mx-4 px-4 flex gap-2 overflow-x-auto no-scrollbar" aria-label="Choose a town">
            <Link to={`/businesses/services/${serviceSlug}`} className={pill(!locationInfo)} aria-current={!locationInfo ? 'page' : undefined}>All towns</Link>
            {LOCATIONS.map((loc) => (
              <Link
                key={loc.slug}
                to={`/businesses/services/${serviceSlug}/${loc.slug}`}
                className={pill(locationSlug === loc.slug)}
                aria-current={locationSlug === loc.slug ? 'page' : undefined}
              >
                {loc.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FeaturedStrip title={`Featured ${serviceInfo.category.toLowerCase()} businesses`} category={serviceInfo.category} location={locationInfo ? locationInfo.label : ''} />

      <div className="container-page py-5">
        <p className="mb-3 text-sm text-ink-muted" aria-live="polite">
          {loading ? 'Loading...' : `${businesses.length} ${businesses.length === 1 ? 'business' : 'businesses'} ${locationInfo ? `in ${locationName}` : 'in the Vaal Triangle'}`}
        </p>

        {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}

        {!loading && !error && businesses.length === 0 && (
          <div className="card p-8 text-center">
            <h2 className="text-lg font-semibold">No {serviceName.toLowerCase()} listed {locationInfo ? `in ${locationName}` : ''} yet</h2>
            <p className="mt-1 text-sm text-ink-muted">Know one? Add it for free and help others find them.</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-2 justify-center">
              {locationInfo && <Link to={`/businesses/services/${serviceSlug}`} className="btn-secondary">See all towns</Link>}
              <Link to="/add-business" className="btn-primary"><Plus className="h-4 w-4" />Add a business</Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {businesses.map((biz) => <BusinessCard key={biz.business_id} biz={biz} />)}
        </div>

        <div className="mt-6 card flex items-center justify-between gap-3 p-4">
          <p className="text-[15px]">
            <span className="font-semibold">Are you a {serviceName.toLowerCase()} in {locationName}?</span>{' '}
            <span className="text-ink-muted">Listing is free.</span>
          </p>
          <Link to="/add-business" className="btn-primary shrink-0 min-h-[40px] px-4 text-sm">Add yours</Link>
        </div>

        <SponsorBanner className="!px-0 mt-3" />

        {relatedServices.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-bold">Related services</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {relatedServices.map((s) => (
                <Link key={s.slug} to={locationInfo ? `/businesses/services/${s.slug}/${locationSlug}` : `/businesses/services/${s.slug}`} className="chip">
                  {s.label}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-8">
          <h2 className="text-lg font-bold">Questions about {serviceName.toLowerCase()} in {locationName}</h2>
          <div className="mt-3 card divide-y divide-black/5">
            {faqQuestions.map((faq) => (
              <details key={faq.q} className="group p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold">
                  {faq.q}
                  <ChevronRight className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-[15px] text-ink-soft">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
