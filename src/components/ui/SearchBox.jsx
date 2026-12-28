import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Wrench, Tag, Store, ArrowRight } from 'lucide-react';
import { loadBusinesses } from '../../lib/staticApi';
import { suggest } from '../../lib/search';
import { LISTED_SERVICES } from '../../config/services';
import { TOWNS } from '../../config/constants';
import { whatTheyDo } from '../../lib/whatTheyDo';
import { useOpenBusiness } from '../business/openBusiness';

/**
 * Search field with suggestions underneath while typing:
 * services (their own page), tags, and businesses by name (opens the card).
 * Arrow keys move through the list; Enter picks, or searches everything.
 */
export default function SearchBox({
  value, onChange, onSubmit, location = '', placeholder = 'Search', id, big = false, button = false, autoFocus = false,
}) {
  const navigate = useNavigate();
  const openBusiness = useOpenBusiness();
  const listId = useId();
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);
  const [found, setFound] = useState({ q: '', services: [], tags: [], businesses: [] });
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) return undefined;
    let alive = true;
    const t = setTimeout(() => {
      loadBusinesses().then((all) => {
        if (alive) setFound({ q, ...suggest(all, q, LISTED_SERVICES, { location }) });
      });
    }, 120);
    return () => { alive = false; clearTimeout(t); };
  }, [value, location]);

  // Close when tapping anywhere else
  useEffect(() => {
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setFocused(false); };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const townSlug = TOWNS.find((t) => t.name === location)?.slug;
  const fresh = found.q === value.trim() && value.trim().length >= 2;
  const options = fresh ? [
    ...found.services.map((s) => ({ kind: 'service', key: `s-${s.slug}`, label: s.label, hint: location ? `in ${location}` : 'service page', item: s })),
    ...found.tags.map((t) => ({ kind: 'tag', key: `t-${t.tag}`, label: t.tag, hint: `${t.count} ${t.count === 1 ? 'business' : 'businesses'}`, item: t })),
    ...found.businesses.map((b) => ({ kind: 'business', key: `b-${b.business_id}`, label: b.business_name, hint: [whatTheyDo(b), b.location].filter(Boolean).join(' · '), item: b })),
  ] : [];
  const open = focused && fresh;

  const close = () => { setFocused(false); setActive(-1); inputRef.current?.blur(); };

  const pick = (o) => {
    close();
    if (o.kind === 'service') navigate(`/businesses/services/${o.item.slug}${townSlug ? `/${townSlug}` : ''}`);
    else if (o.kind === 'tag') navigate(`/businesses?tag=${encodeURIComponent(o.item.tag)}${location ? `&location=${encodeURIComponent(location)}` : ''}`);
    else openBusiness(o.item);
  };

  const submit = (e) => {
    e?.preventDefault();
    if (open && active >= 0 && options[active]) { pick(options[active]); return; }
    close();
    onSubmit(value.trim());
  };

  const onKeyDown = (e) => {
    if (!open || !options.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % (options.length + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i <= 0 ? options.length : i - 1)); }
    else if (e.key === 'Escape') { setFocused(false); setActive(-1); }
  };

  const Icon = { service: Wrench, tag: Tag, business: Store };

  return (
    <div ref={wrapRef} className="relative">
      <form role="search" onSubmit={submit}>
        <label htmlFor={id} className="sr-only">{placeholder}</label>
        <div className={`flex items-center gap-2 rounded-2xl border border-black/10 bg-white focus-within:border-vaal-orange-500 focus-within:ring-2 focus-within:ring-vaal-orange-500/20 ${big ? 'p-1.5 shadow-lift' : 'px-3'}`}>
          <Search className={`h-5 w-5 shrink-0 text-ink-muted ${big ? 'ml-2.5' : ''}`} aria-hidden="true" />
          <input
            ref={inputRef}
            id={id}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus={autoFocus}
            role="combobox"
            aria-expanded={open && options.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && active >= 0 && active < options.length ? `${listId}-${active}` : undefined}
            value={value}
            onChange={(e) => { onChange(e.target.value); setFocused(true); setActive(-1); }}
            onFocus={() => setFocused(true)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className={`min-w-0 flex-1 bg-transparent text-base placeholder-gray-400 focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 [&::-webkit-search-cancel-button]:hidden ${big ? 'py-2.5' : 'py-3'}`}
          />
          {value && (
            <button type="button" onClick={() => { onChange(''); onSubmit(''); inputRef.current?.focus(); }} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-gray-100" aria-label="Clear search">
              <X className="h-4 w-4" />
            </button>
          )}
          {button && <button type="submit" className="btn-primary min-h-[46px] px-5">Search</button>}
        </div>
      </form>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sheet">
          <ul id={listId} role="listbox" aria-label="Suggestions" className="max-h-[60vh] overflow-y-auto py-1.5">
            {options.map((o, i) => {
              const I = Icon[o.kind];
              return (
                <li key={o.key} id={`${listId}-${i}`} role="option" aria-selected={active === i}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(o)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left ${active === i ? 'bg-vaal-orange-50' : ''}`}
                  >
                    <I className={`h-4 w-4 shrink-0 ${o.kind === 'business' ? 'text-ink-muted' : 'text-vaal-orange-600'}`} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[15px] ${o.kind === 'business' ? 'font-medium' : 'font-semibold'}`}>{o.label}</span>
                      {o.hint && <span className="block truncate text-[12px] text-ink-muted">{o.hint}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
            <li id={`${listId}-${options.length}`} role="option" aria-selected={active === options.length}>
              <button
                type="button"
                onMouseEnter={() => setActive(options.length)}
                onClick={() => { close(); onSubmit(value.trim()); }}
                className={`flex w-full items-center gap-3 border-t border-black/5 px-4 py-3 text-left text-[15px] font-semibold text-vaal-orange-700 ${active === options.length ? 'bg-vaal-orange-50' : ''}`}
              >
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{options.length ? 'See all results' : 'Search'} for &ldquo;{value.trim()}&rdquo;</span>
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
