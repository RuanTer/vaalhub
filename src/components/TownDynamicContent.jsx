import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { staticFetch } from '../lib/staticApi';
import { POPULAR_SERVICES } from '../config/constants';

const SITE_URL = 'https://vaalhub.co.za';

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-ZA', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

/**
 * Shared component for town pages: adds SEO metadata + dynamic content sections.
 * Props:
 *   - townName: "Vereeniging"
 *   - townSlug: "vereeniging"
 *   - province: "Gauteng" | "Free State"
 *   - description: SEO meta description for the town
 */
export default function TownDynamicContent({ townName, townSlug, province = 'Gauteng', description }) {
  const [news, setNews] = useState([]);

  useEffect(() => {
    staticFetch(`/api/news?area=${encodeURIComponent(townName)}&limit=6`)
      .then((r) => r.json()).then((d) => setNews(d.data || [])).catch(() => {});
  }, [townName]);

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

      {news.length > 0 && (
        <section className="container-page py-8">
          <h2 className="section-title">Latest {townName} news</h2>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            {news.map((article) => (
              <Link key={article.news_id} to={`/news/${article.slug || article.news_id}`} className="card block p-4 hover:shadow-lift">
                <p className="text-xs font-medium text-ink-muted">{formatDate(article.publish_date)}</p>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug line-clamp-2">{article.headline}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
