import { useEffect, useState } from 'react';
import { staticFetch } from '../../lib/staticApi';
import { mediaUrl, websiteUrl } from '../../lib/business';

/** One line above the footer, on every page. Takes turns when there is more than one sponsor. */
export default function SponsorBanner() {
  const [sponsors, setSponsors] = useState([]);
  const [i, setI] = useState(0);

  useEffect(() => {
    staticFetch('/api/sponsors').then((r) => r.json()).then((d) => setSponsors(d.data || [])).catch(() => {});
  }, []);
  useEffect(() => {
    if (sponsors.length < 2) return undefined;
    const t = setInterval(() => setI((p) => (p + 1) % sponsors.length), 6000);
    return () => clearInterval(t);
  }, [sponsors.length]);

  if (!sponsors.length) return null;
  const sp = sponsors[i];
  const href = websiteUrl(sp.website_url);
  const logo = mediaUrl(sp.logo_url);
  const Wrapper = href ? 'a' : 'div';

  const inner = (
    <>
      <span className="shrink-0 text-[13px] text-ink-muted">Supported by</span>
      {logo && <img src={logo} alt="" loading="lazy" className="h-10 w-16 shrink-0 object-contain" />}
      <span className="min-w-0 text-left leading-tight">
        <span className="block truncate text-[14px] font-semibold text-ink">{sp.name}</span>
        {sp.tagline && <span className="block truncate text-[12px] text-ink-muted">{sp.tagline}</span>}
      </span>
    </>
  );
  const row = 'container-page flex min-h-[64px] items-center justify-center gap-3 py-3';
  return (
    <aside aria-label="Sponsor" className="border-t border-black/5 bg-white">
      {href ? <a href={href} target="_blank" rel="noopener sponsored" className={row}>{inner}</a> : <div className={row}>{inner}</div>}
    </aside>
  );
}
