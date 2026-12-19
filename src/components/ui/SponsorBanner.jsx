import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { staticFetch } from '../../lib/staticApi';
import { mediaUrl, websiteUrl } from '../../lib/business';

/** A quiet sponsor card. Rotates when there is more than one sponsor. */
export default function SponsorBanner({ className = '' }) {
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

  return (
    <div className={`container-page ${className}`}>
      <Wrapper
        {...(href ? { href, target: '_blank', rel: 'noopener sponsored' } : {})}
        className="card flex items-center gap-3.5 p-3 pr-4"
      >
        {logo && <img src={logo} alt={sp.name} loading="lazy" className="h-12 w-12 shrink-0 rounded-xl border border-black/5 bg-white object-contain p-1" />}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Sponsor</p>
          <p className="truncate text-[15px] font-semibold">{sp.name}</p>
          {sp.tagline && <p className="truncate text-[13px] text-ink-muted">{sp.tagline}</p>}
        </div>
        {href && <ArrowUpRight className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />}
      </Wrapper>
    </div>
  );
}
