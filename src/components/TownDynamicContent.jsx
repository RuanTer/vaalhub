import { Helmet } from 'react-helmet-async';
import { POPULAR_SERVICES } from '../config/constants';

const SITE_URL = 'https://vaalhub.co.za';

/**
 * Shared component for town pages: adds SEO metadata + dynamic content sections.
 * Props:
 *   - townName: "Vereeniging"
 *   - townSlug: "vereeniging"
 *   - province: "Gauteng" | "Free State"
 *   - description: SEO meta description for the town
 */
export default function TownDynamicContent({ townName, townSlug, province = 'Gauteng', description }) {
  const townUrl = `${SITE_URL}/towns/${townSlug}/`;
  const metaDesc = description || `Find local businesses in ${townName}: plumbers, electricians, mechanics, salons and more. The ${townName} business directory on Vaal Hub.`;
  const keywords = `${townName} businesses, ${townName} business directory, plumber ${townName}, electrician ${townName}, Vaal Triangle`;

  return (
    <>
      {/* SEO metadata */}
      <Helmet>
        <title>{townName} Business Directory | VaalHub</title>
        <meta name="description" content={metaDesc} />
        <meta name="keywords" content={keywords} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={townUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={townUrl} />
        <meta property="og:title" content={`${townName} Business Directory | VaalHub`} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:site_name" content="VaalHub" />
        <meta property="og:locale" content="en_ZA" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${townName} Business Directory | VaalHub`} />
        <meta name="twitter:description" content={metaDesc} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Place',
          name: townName,
          description: metaDesc,
          url: townUrl,
          address: {
            '@type': 'PostalAddress',
            addressLocality: townName,
            addressRegion: province,
            addressCountry: 'ZA',
          },
          containedInPlace: { '@type': 'Place', name: 'Vaal Triangle' },
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: townName },
          ],
        })}</script>
      </Helmet>

    </>
  );
}
