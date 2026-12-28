import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Phone, MessageCircle, Globe, Navigation, MapPin, Clock, Mail, Star, FileText, Tag, ZoomIn, X, Search,
} from 'lucide-react';
import { buildBusinessMeta } from '../hooks/useSEO';
import { staticFetch } from '../lib/staticApi';
import { trackBusinessAction, whatsappLink } from '../lib/track';
import {
  SITE_URL, slugify, businessPath, businessImage, mediaUrl, cleanText, fullSentences, telLink, firstPhone, mapsLink, websiteUrl, openingHours, tagList,
} from '../lib/business';
import { businessCache } from '../components/business/openBusiness';
import { areaLong } from '../lib/area';
import ListingTools from '../components/business/ListingTools';
import Recommend from '../components/business/Recommend';
import { BadgesExplained, NameWithTick } from '../components/business/Badges';
import BusinessCard from '../components/business/BusinessCard';
import { LISTED_SERVICES, inSentence } from '../config/services';
import { servicesOf } from '../lib/serviceMatch';
import { whatTheyDo } from '../lib/whatTheyDo';

function BigAction({ href, icon, label, onClick, external, primary }) {
  if (!href) return null;
  const Icon = icon;
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl py-3.5 text-[13px] font-semibold transition-colors ${
        primary ? 'bg-vaal-orange-600 text-white hover:bg-vaal-orange-700' : 'bg-white border border-black/5 shadow-card text-ink hover:bg-gray-50'
      }`}
    >
      <Icon className={`h-5 w-5 ${primary ? 'text-white' : 'text-vaal-orange-600'}`} aria-hidden="true" />
      {label}
    </a>
  );
}

function Row({ icon, label, children }) {
  const Icon = icon;
  return (
    <li className="flex gap-3.5 py-3">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
        <div className="mt-0.5 text-[15px] text-ink break-words">{children}</div>
      </div>
    </li>
  );
}

/** The owner sends happy customers straight to the recommendation form. */
function AskCustomers({ biz }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${SITE_URL}${businessPath(biz)}/?recommend=1`;
    const text = `Happy with our work? Please recommend ${biz.business_name} on VaalHub:`;
    if (navigator.share) {
      try { await navigator.share({ text, url }); } catch { /* they closed the share menu */ }
      return;
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener');
    }
  };
  return <button type="button" onClick={share} className="btn border border-white/25 text-white hover:bg-white/10">{copied ? 'Link copied' : 'Ask customers to recommend you'}</button>;
}

export default function BusinessDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [state, setState] = useState({ id: null, business: businessCache.get(String(id)) || null, error: null });
  const [related, setRelated] = useState([]);
  const [promoZoomed, setPromoZoomed] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(null);

  useEffect(() => {
    let alive = true;
    staticFetch(`/api/businesses/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(r.status === 404 ? 'This business is no longer listed.' : 'This page could not load.');
        return r.json();
      })
      .then((data) => { if (alive) { setState({ id, business: data, error: null }); trackBusinessAction('business_view', data); } })
      .catch((e) => { if (alive) setState({ id, business: null, error: e.message }); });
    return () => { alive = false; };
  }, [id]);

  const business = state.business && String(state.business.business_id) === String(id) ? state.business : null;

  useEffect(() => {
    if (!business) return undefined;
    let alive = true;
    const main = servicesOf(business, LISTED_SERVICES)[0];
    const p = new URLSearchParams({ ...(main ? { service: main.slug } : { category: business.category || '' }), location: business.location || '', limit: '40' });
    staticFetch(`/api/businesses?${p}`).then((r) => r.json())
      .then((d) => { if (alive) setRelated((d.data || []).filter((b) => b.business_id !== business.business_id && b.location === business.location).slice(0, 6)); })
      .catch(() => {});
    return () => { alive = false; };
  }, [business]);

  if (!business && !state.error) {
    return (
      <div className="container-page py-6 space-y-3" aria-busy="true">
        <div className="h-40 rounded-3xl bg-gray-200 animate-pulse" />
        <div className="h-6 w-2/3 rounded bg-gray-200 animate-pulse" />
        <div className="grid grid-cols-4 gap-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-16 rounded-2xl bg-gray-200 animate-pulse" />)}</div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-2xl font-bold">Business not found</h1>
        <p className="mt-2 text-ink-muted">{state.error}</p>
        <Link to="/businesses" className="btn-primary mt-5"><Search className="h-4 w-4" />Search the directory</Link>
      </div>
    );
  }

  const name = cleanText(business.business_name || business.name);
  const img = businessImage(business);
  const promoSrc = mediaUrl(business.promo_image);
  const photos = (Array.isArray(business.photos) ? business.photos : []).map(mediaUrl).filter(Boolean);
  const tel = telLink(business.phone);
  const wa = whatsappLink(business.whatsapp || business.phone, `Hi ${name}, I found you on Vaal Hub.`);
  const site = websiteUrl(business.website);
  const hours = openingHours(business);
  const tags = tagList(business, 12);
  const verified = business.is_verified === 1;
  const track = (a) => () => trackBusinessAction(a, business);
  const townSlug = slugify(business.location || '');
  const services = servicesOf(business, LISTED_SERVICES).slice(0, 4);

  return (
    <>
      <Helmet>{buildBusinessMeta(business)}</Helmet>

      <div className="container-page max-w-3xl py-4 sm:py-8">
        {/* Header */}
        <section className="card overflow-hidden">
          <div className="relative h-44 sm:h-60 bg-vaal-orange-50 flex items-center justify-center">
            <span className="text-7xl font-bold text-vaal-orange-200 select-none" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
            {img && (
              <>
                <img src={img} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover scale-125 blur-2xl opacity-40" onError={(e) => e.currentTarget.remove()} />
                <img src={img} alt={`${name} logo`} className="absolute inset-0 h-full w-full object-contain p-4" onError={(e) => e.currentTarget.remove()} />
              </>
            )}
          </div>
          <div className="p-5 sm:p-7">
            {business.featured_homepage === 1 && <p className="text-[11px] font-bold uppercase tracking-wide text-vaal-orange-700">Featured</p>}
            <h1 className="text-[26px] sm:text-3xl font-extrabold leading-tight"><NameWithTick biz={business} name={name} big /></h1>
            <p className="mt-1 text-[15px] text-ink-muted">
              {whatTheyDo(business)}
              {business.location && (
                <> in <Link to={`/towns/${townSlug}`} className="font-semibold text-ink-soft underline-offset-2 hover:underline">{business.location}</Link></>
              )}
            </p>
            {areaLong(business) && <p className="mt-1 text-[15px] font-medium text-ink-soft">{areaLong(business)}</p>}
            <BadgesExplained biz={business} className="mt-2.5" />
            {business.google_rating > 0 && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-semibold">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                {Number(business.google_rating).toFixed(1)}
                {business.google_review_count > 0 && <span className="font-normal text-ink-muted">from {business.google_review_count} Google reviews</span>}
              </p>
            )}
          </div>
        </section>

        {/* One-tap contact */}
        <div className="mt-3 flex gap-2 [&>*]:flex-1">
          <BigAction href={tel} icon={Phone} label="Call" primary onClick={track('business_phone_click')} />
          <BigAction href={wa} icon={MessageCircle} label="WhatsApp" external onClick={track('business_whatsapp_click')} />
          <BigAction href={site} icon={Globe} label="Website" external onClick={track('business_website_click')} />
          <BigAction href={mapsLink(business)} icon={Navigation} label="Directions" external onClick={track('business_directions_click')} />
        </div>

        <ListingTools key={business.business_id} biz={business} className="mt-2" />

        {business.description && (
          <section className="mt-4 card p-5">
            <h2 className="text-lg font-bold">About {name}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-soft whitespace-pre-line">{fullSentences(business.description)}</p>
          </section>
        )}

        {promoSrc && (
          <section className="mt-4 card overflow-hidden">
            <h2 className="px-5 pt-4 text-lg font-bold">Specials and information</h2>
            <button type="button" onClick={() => setPromoZoomed(true)} className="relative mt-3 block w-full bg-gray-50">
              <img src={promoSrc} alt={`${name} specials or price list`} className="mx-auto max-h-[460px] w-full object-contain" />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white">
                <ZoomIn className="h-4 w-4" aria-hidden="true" />Tap to enlarge
              </span>
            </button>
          </section>
        )}
        {promoZoomed && promoSrc && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3" onClick={() => setPromoZoomed(false)} role="dialog" aria-modal="true">
            <button type="button" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white" aria-label="Close">
              <X className="h-6 w-6" />
            </button>
            <img src={promoSrc} alt={`${name} specials`} className="max-h-[90vh] max-w-full rounded-xl object-contain" />
          </div>
        )}

        {photos.length > 0 && (
          <section className="mt-4 card p-5">
            <h2 className="text-lg font-bold">Photos</h2>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {photos.map((src, i) => (
                <button key={src} type="button" onClick={() => setPhotoOpen(src)} className="aspect-square overflow-hidden rounded-xl bg-gray-100" aria-label={`Enlarge photo ${i + 1}`}>
                  <img src={src} alt={`${name}, photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </section>
        )}
        {photoOpen && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3" onClick={() => setPhotoOpen(null)} role="dialog" aria-modal="true">
            <button type="button" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white" aria-label="Close">
              <X className="h-6 w-6" />
            </button>
            <img src={photoOpen} alt={name} className="max-h-[90vh] max-w-full rounded-xl object-contain" />
          </div>
        )}

        <section className="mt-4 card px-5 py-2">
          <h2 className="sr-only">Contact details</h2>
          <ul className="divide-y divide-black/5">
            {business.phone && (
              <Row icon={Phone} label="Phone">
                {tel ? <a href={tel} onClick={track('business_phone_click')} className="font-semibold text-vaal-orange-700">{firstPhone(business.phone)}</a> : business.phone}
              </Row>
            )}
            {business.email && (
              <Row icon={Mail} label="Email">
                <a href={`mailto:${business.email}`} onClick={track('business_email_click')} className="font-semibold text-vaal-orange-700">{business.email}</a>
              </Row>
            )}
            {site && (
              <Row icon={Globe} label="Website">
                <a href={site} target="_blank" rel="noopener noreferrer" onClick={track('business_website_click')} className="font-semibold text-vaal-orange-700">
                  {site.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                </a>
              </Row>
            )}
            {business.address && (
              <Row icon={MapPin} label="Address">
                <a href={mapsLink(business)} target="_blank" rel="noopener noreferrer" onClick={track('business_directions_click')} className="hover:underline">{business.address}</a>
              </Row>
            )}
            {hours && (
              <Row icon={Clock} label="Opening hours">
                <ul className="space-y-0.5">{hours.lines.map((l) => <li key={l} className={l === hours.today ? 'font-semibold' : ''}>{l}</li>)}</ul>
              </Row>
            )}
            {business.pdf_url && (
              <Row icon={FileText} label="Brochure or menu">
                <a href={mediaUrl(business.pdf_url) || business.pdf_url} target="_blank" rel="noopener noreferrer" onClick={track('business_pdf_click')} className="font-semibold text-vaal-orange-700">Open the PDF</a>
              </Row>
            )}
            {(business.facebook || business.instagram) && (
              <Row icon={Globe} label="Social">
                <span className="flex gap-4">
                  {business.facebook && <a href={websiteUrl(business.facebook)} target="_blank" rel="noopener noreferrer" className="font-semibold text-vaal-orange-700">Facebook</a>}
                  {business.instagram && <a href={websiteUrl(business.instagram)} target="_blank" rel="noopener noreferrer" className="font-semibold text-vaal-orange-700">Instagram</a>}
                </span>
              </Row>
            )}
          </ul>
        </section>

        {tags.length > 0 && (
          <section className="mt-4">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-ink-muted"><Tag className="h-4 w-4" aria-hidden="true" />Services offered</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <Link key={t} to={`/businesses?tag=${encodeURIComponent(t)}`} className="rounded-full border border-black/5 bg-white px-3 py-1.5 text-[13px] font-medium text-ink-soft hover:border-vaal-orange-300">{t}</Link>
              ))}
            </div>
          </section>
        )}

        <Recommend key={`r${business.business_id}`} biz={business} className="mt-4" startOpen={params.get('recommend') === '1'} />

        {/* Owner box */}
        <section className="mt-6 rounded-3xl bg-ink p-5 text-white">
          <h2 className="text-lg font-bold text-white">Is this your business?</h2>
          <p className="mt-1 text-[15px] text-white/75">{verified ? 'Keep your details up to date, or get featured at the top of your pages.' : 'Claim it for free to get the verified tick and keep your details current.'}</p>
          <div className="mt-4 flex flex-col sm:flex-row gap-2">
            {!verified && <Link to={`/claim-business?id=${business.business_id}&name=${encodeURIComponent(name)}`} className="btn-primary">Claim this listing</Link>}
            <Link to={`/update-listing?id=${business.business_id}&name=${encodeURIComponent(name)}`} className="btn border border-white/25 text-white hover:bg-white/10">Update details</Link>
            <Link to="/advertise" className="btn border border-white/25 text-white hover:bg-white/10">Get featured</Link>
            {verified && <AskCustomers biz={business} />}
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-8">
            <h2 className="section-title">{services[0] ? `More ${inSentence(services[0].label)} businesses` : 'More businesses'} in {business.location || 'the Vaal'}</h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {related.map((b) => <BusinessCard key={b.business_id} biz={b} />)}
            </div>
          </section>
        )}


        {services.length > 0 && business.location && (
          <nav className="mt-6 flex flex-wrap gap-2" aria-label="Related searches">
            {services.map((s) => (
              <Link key={s.slug} to={`/businesses/services/${s.slug}/${townSlug}`} className="chip">{s.label} in {business.location}</Link>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}
