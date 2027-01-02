import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { buildPageMeta } from '../hooks/useSEO';
import { executeRecaptcha } from '../utils/recaptcha';

import { submitForm } from '../lib/forms';
import { useListingMatches, usePhoneMatches } from '../lib/listingMatches';
import { CUSTOMERS_VISIT } from '../lib/area';
import { phoneDigits } from '../lib/phone';
import { sourceNote } from '../lib/source';
import { trackJoin } from '../lib/track';
import OwnerStart from '../components/business/OwnerStart';
import InvitedBy from '../components/business/InvitedBy';
import ServiceArea from '../components/business/ServiceArea';

const CATEGORIES = [
  'Restaurant', 'Retail', 'Service', 'Healthcare', 'Beauty & Wellness', 'Entertainment',
  'Automotive', 'Construction', 'Professional Services', 'Education', 'Accommodation',
  'Industrial', 'Community', 'Other',
];

const LOCATIONS = [
  'Vereeniging', 'Vanderbijlpark', 'Meyerton', 'Sasolburg',
];

const CATEGORY_TAGS = {
  Construction: ['Fencing', 'Plumbing', 'Electrician', 'Painting', 'Roofing', 'Tiling', 'Paving', 'Welding', 'Carpentry', 'Waterproofing', 'Flooring', 'Solar', 'Gates', 'Garage Doors', 'Landscaping', 'Swimming Pool', 'Borehole', 'Handyman'],
  Service: ['Cleaning', 'Pest Control', 'Security', 'Locksmith', 'Courier', 'Moving', 'Storage', 'Laundry', 'Printing', 'Signage', 'IT Support', 'Computer Repair', 'Air Conditioning', 'Gardening', 'Tree Felling', 'Photography'],
  Automotive: ['Mechanic', 'Panel Beater', 'Tyres', 'Towing', 'Car Wash', 'Brakes', 'Spray Painting', 'Fitment Centre', 'Auto Electrician', 'Car Rental'],
  Restaurant: ['Pizza', 'Burgers', 'Sushi', 'Steakhouse', 'Coffee Shop', 'Bakery', 'Takeaway', 'Fast Food', 'Pub', 'Grill', 'Catering', 'Halal'],
  Healthcare: ['Dentist', 'Doctor', 'Physiotherapy', 'Optometrist', 'Pharmacy', 'Vet'],
  'Beauty & Wellness': ['Hair Salon', 'Beauty Salon', 'Barber', 'Nail Salon', 'Spa', 'Gym', 'Fitness'],
  Accommodation: ['Guest House', 'B&B', 'Lodge', 'Self Catering', 'Camping'],
  Industrial: ['Engineering', 'Manufacturing', 'Steel', 'Machining', 'Fasteners', 'Industrial Supplies'],
  Community: ['Church', 'NGO', 'Sports Club', 'Retirement Village'],
  'Professional Services': ['Attorney', 'Accountant', 'Tax', 'Financial Advisor', 'Insurance', 'Estate Agent', 'Architect', 'Engineer', 'Bookkeeper', 'Web Design'],
  Retail: ['Clothing', 'Furniture', 'Hardware', 'Electronics', 'Grocery', 'Pet Shop', 'Florist', 'Jewellery', 'Sports', 'Liquor'],
  Education: ['Creche', 'Daycare', 'Tutor', 'Driving School', 'Training Centre', 'Music Lessons', 'Dance'],
  Entertainment: ['Cinema', 'Bowling', 'Casino', 'Nightclub', 'Live Music', 'Venue', 'Party Hire', 'Kids Entertainment'],
};

/** Every service the form knows, with its group, so an owner can start from "plumber" instead of guessing "Construction". */
const SERVICE_INDEX = Object.entries(CATEGORY_TAGS)
  .flatMap(([category, tags]) => tags.map((tag) => ({ tag, category })));

function findServices(text) {
  const q = text.trim().toLowerCase();
  if (q.length < 2) return [];
  return SERVICE_INDEX
    .filter((s) => s.tag.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
    .sort((a, b) => Number(!a.tag.toLowerCase().startsWith(q)) - Number(!b.tag.toLowerCase().startsWith(q)))
    .slice(0, 6);
}

const inputClass =
  'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-vaal-orange-500 focus:border-vaal-orange-500 bg-white text-gray-900 placeholder-gray-400';

const NO_AREA = { travels: '', reach: '', towns: [] };

/** Town and service area in one line, the way the Inbox in the CMS reads it. */
function townWithArea(town, area) {
  if (area.travels !== 'yes') return town;
  if (area.reach === 'all') return `${town} (serves: whole Vaal Triangle)`;
  const towns = area.towns.filter((t) => t !== town);
  return area.reach === 'some' && towns.length ? `${town} (serves: ${towns.join(', ')})` : town;
}

export default function AddBusiness() {
  // First the owner looks for the business; the form opens (?new=1, so the back button works) when we do not have it.
  const [params, setParams] = useSearchParams();
  const adding = params.get('new') === '1';
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    businessName: '', category: '', location: '', website: '', description: '',
    facebook: '', instagram: '',
  });
  const { items: matches } = useListingMatches(form.businessName, 3);
  const samePhone = usePhoneMatches(form.phone);
  const [area, setArea] = useState(NO_AREA);
  const asksArea = form.category && !CUSTOMERS_VISIT.includes(form.category);
  const [selectedTags, setSelectedTags] = useState([]);
  const [serviceText, setServiceText] = useState('');
  const serviceHits = findServices(serviceText).filter((s) => !selectedTags.includes(s.tag));
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  // File states
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'category') setSelectedTags([]);
  };

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const availableTags = CATEGORY_TAGS[form.category] || [];
  // Services picked from another group stay visible, so they can be taken off again
  const shownTags = [...selectedTags.filter((t) => !availableTags.includes(t)), ...availableTags];

  // Picking a service fills in its group too; a second service from another group keeps the first group.
  const pickService = ({ tag, category }) => {
    setForm((prev) => ({ ...prev, category: prev.category || category }));
    setSelectedTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    setServiceText('');
  };

  // ── File handlers ──────────────────────────────────────────────

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Logo must be under 2 MB.');
      return;
    }
    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
    setErrorMsg('');
  };

  const removeLogo = () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogo(null);
    setLogoPreview(null);
  };

  const handlePdfChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('PDF must be under 3 MB.');
      return;
    }
    setPdf(file);
    setErrorMsg('');
  };

  const handlePhotosChange = (e) => {
    const files = Array.from(e.target.files);
    const total = photos.length + files.length;
    if (total > 5) {
      setErrorMsg(`Maximum 5 photos allowed. You already have ${photos.length}.`);
      return;
    }
    for (const f of files) {
      if (f.size > 3 * 1024 * 1024) {
        setErrorMsg(`"${f.name}" is too large. Each photo must be under 3 MB.`);
        return;
      }
    }
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPhotos(prev => [...prev, ...files]);
    setPhotoPreviews(prev => [...prev, ...newPreviews]);
    setErrorMsg('');
  };

  const removePhoto = (index) => {
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // ── Submit ─────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phoneDigits(form.phone)) {
      setErrorMsg('Please check the phone number. It should have 10 digits and start with 0, for example 082 111 2222.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (asksArea && area.reach === 'some' && !area.towns.some((t) => t !== form.location)) {
      setErrorMsg('Please pick the other towns you work in, or choose only your own town.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setStatus('loading');
    setErrorMsg('');

    const token = await executeRecaptcha('submit_business');

    const normalizeUrl = (url) => {
      if (!url || !url.trim()) return '';
      const trimmed = url.trim();
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      return 'https://' + trimmed;
    };

    try {
      const data = await submitForm('business_submission', {
        submitter_name: form.name,
        submitter_email: form.email,
        submitter_phone: form.phone,
        business_phone: form.phone,
        business_name: form.businessName,
        category: form.category,
        location: (asksArea ? townWithArea(form.location, area) : form.location) + sourceNote(),
        description: form.description,
        website: normalizeUrl(form.website),
        facebook: normalizeUrl(form.facebook),
        instagram: normalizeUrl(form.instagram),
        tags: selectedTags.join(','),
        recaptchaToken: token || '',
      }, [logo && new File([logo], `logo - ${logo.name}`, { type: logo.type }), pdf, ...photos]);

      if (data.success !== false) {
        trackJoin('business_applied', { category: form.category, town: form.location });
        setStatus('success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setStatus('error');
        setErrorMsg(data.message || 'Something went wrong. Please try again.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Unable to connect to the server. Please check your connection and try again.');
    }
  };

  const startForm = (name) => {
    setForm((f) => ({ ...f, businessName: name }));
    setParams({ new: '1' });
    window.scrollTo(0, 0);
  };

  const resetForm = () => {
    setParams({});
    setForm({ name: '', email: '', phone: '', businessName: '', category: '', location: '', website: '', description: '', facebook: '', instagram: '' });
    setSelectedTags([]);
    setArea(NO_AREA);
    setStatus('idle');
    setErrorMsg('');
    removeLogo();
    setPdf(null);
    photoPreviews.forEach(p => URL.revokeObjectURL(p));
    setPhotos([]);
    setPhotoPreviews([]);
  };

  /* ── SUCCESS STATE ──────────────────────────────────────────── */
  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Helmet>{buildPageMeta({ title: 'Business Submitted', path: '/add-business' })}</Helmet>
        <div className="bg-gradient-to-r from-vaal-orange-500 to-vaal-orange-600 text-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl sm:text-3xl font-bold">Add Your Business</h1>
          </div>
        </div>
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-green-100">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Business received</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Thanks for listing your business on VaalHub.
            Our team will review it and publish it within <strong>1-2 business days</strong>.
          </p>
          <p className="mb-6 rounded-xl bg-vaal-orange-50 px-4 py-3 text-sm text-gray-900">
            Know other business owners? <Link to="/refer" className="font-semibold text-vaal-orange-700 underline underline-offset-2">Invite three</Link> and get Featured free for a month.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/businesses"
              className="px-6 py-2.5 bg-vaal-orange-500 hover:bg-vaal-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">
              Browse Businesses
            </Link>
            <button onClick={resetForm}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold rounded-lg transition-colors text-sm">
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── MAIN FORM ──────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        {buildPageMeta({
          title: 'Add Your Business \u2013 VaalHub',
          description: 'List your Vaal Triangle business on VaalHub for free. Reach locals looking for services, restaurants, shops and more.',
          path: '/add-business',
        })}
      </Helmet>

      <section className="bg-white border-b border-black/5">
        <div className="container-page py-6 sm:py-10">
          <h1 className="text-[28px] sm:text-4xl font-extrabold">{adding ? 'List your business free' : 'Get found in the Vaal, free'}</h1>
          <p className="mt-1 text-[15px] sm:text-lg text-ink-muted max-w-xl">{adding ? 'Tell us the basics. It takes about two minutes.' : 'People use VaalHub to find a local business, then call or WhatsApp you.'}</p>
          {!adding && <div className="mt-5 max-w-xl"><InvitedBy className="mb-4" /><OwnerStart onAdd={startForm} /></div>}
        </div>
      </section>

      {adding && <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        <InvitedBy className="mb-4" />
        {/* Error banner */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" />
            </svg>
            <p className="text-sm text-red-700">{errorMsg}</p>
          </div>
        )}

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-md p-5 sm:p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Your business details</h2>
          <p className="text-gray-500 text-sm mb-7">
            We'll do the rest. Only fields marked{' '}
            <span className="text-red-500 font-medium">*</span> are needed.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Section: Contact */}
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Your contact info</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Your full name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="name" name="name" type="text" required
                    value={form.name} onChange={handleChange}
                    placeholder="Jane Smith"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Email address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email" name="email" type="email" required
                      value={form.email} onChange={handleChange}
                      placeholder="jane@yourbusiness.co.za"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Business phone or WhatsApp <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="phone" name="phone" type="tel" required
                      value={form.phone} onChange={handleChange}
                      placeholder="082 111 2222"
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-gray-500">Shown on your listing, so customers can reach you.</p>
                    {samePhone.length > 0 && (
                      <div className="mt-2 rounded-xl bg-vaal-orange-50 p-3 text-sm text-gray-900">
                        <p><span className="font-semibold">{samePhone[0].business_name}</span> is already listed with this number. You only need one listing, even if you work in every town.</p>
                        <Link to={`/update-listing?id=${samePhone[0].business_id}&name=${encodeURIComponent(samePhone[0].business_name)}`} className="mt-1.5 inline-block font-semibold text-vaal-orange-700 underline underline-offset-2">Update that listing instead</Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-gray-100" />

            {/* Section: Business */}
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Business info</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Business name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="businessName" name="businessName" type="text" required
                    value={form.businessName} onChange={handleChange}
                    placeholder="e.g. Vaal Plumbing Services"
                    className={inputClass}
                  />
                  {matches.length > 0 && (
                    <div className="mt-2 rounded-xl bg-vaal-orange-50 p-3">
                      <p className="text-sm font-semibold text-gray-900">Is one of these yours? It may already be listed.</p>
                      <ul className="mt-1.5 divide-y divide-black/5">
                        {matches.map((m) => (
                          <li key={m.business_id}>
                            <Link to={`/claim-business?id=${m.business_id}&name=${encodeURIComponent(m.business_name)}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                              <span className="min-w-0"><span className="font-medium text-gray-900">{m.business_name}</span> <span className="text-gray-500">{m.location}</span></span>
                              <span className="shrink-0 font-semibold text-vaal-orange-700">Yes, claim it</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="service-search" className="block text-sm font-medium text-gray-700 mb-1.5">
                    What do you do?
                  </label>
                  <input
                    id="service-search" type="text" autoComplete="off"
                    value={serviceText} onChange={(e) => setServiceText(e.target.value)}
                    placeholder="e.g. plumber, hair salon, mechanic"
                    className={inputClass}
                  />
                  {serviceHits.length > 0 && (
                    <ul className="mt-2 border border-gray-200 rounded-lg divide-y divide-gray-100 overflow-hidden">
                      {serviceHits.map((s) => (
                        <li key={`${s.category}-${s.tag}`}>
                          <button type="button" onClick={() => pickService(s)}
                            className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-[15px] hover:bg-vaal-orange-50">
                            <span className="font-medium text-gray-900">{s.tag}</span>
                            <span className="text-xs text-gray-400">{s.category}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {serviceText.trim().length >= 2 && serviceHits.length === 0 && (
                    <p className="mt-1.5 text-xs text-gray-500">Not in our list? Pick the closest category below and describe what you do.</p>
                  )}
                  <p className="mt-1.5 text-xs text-gray-400">Pick one or more. We use them to show you on the right service pages.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="category" name="category" required
                      value={form.category} onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select a category</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Where are you based? <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="location" name="location" required
                      value={form.location} onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select your town</option>
                      {LOCATIONS.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {asksArea && <ServiceArea base={form.location} value={area} onChange={setArea} />}

                {shownTags.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      What services do you offer? <span className="text-gray-400 font-normal">(select all that apply)</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {shownTags.map(tag => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            selectedTags.includes(tag)
                              ? 'bg-vaal-orange-500 text-white border-vaal-orange-500'
                              : 'bg-white text-gray-600 border-gray-200 hover:border-vaal-orange-300 hover:bg-vaal-orange-50'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs text-gray-400">These help customers find you when searching for specific services.</p>
                  </div>
                )}

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Brief description <span className="font-normal text-gray-400">(optional)</span>
                  </label>
                  <textarea
                    id="description" name="description" rows={3}
                    value={form.description} onChange={handleChange}
                    placeholder="What you do, in a sentence or two"
                    className={`${inputClass} resize-none`}
                  />
                  <p className="mt-1 text-xs text-gray-400">You can leave this out and add it later.</p>
                </div>
              </div>
            </div>

            <hr className="border-gray-100" />

            <details className="group rounded-xl border border-gray-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
                <span><span className="block text-[15px] font-semibold text-gray-900">Add your logo, photos and links</span><span className="block text-[13px] text-gray-500">Optional, but listings with a picture stand out</span></span>
                <ChevronDown className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="space-y-6 border-t border-gray-100 p-4">
                <div className="space-y-4">
                <div>
                  <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Website or social media link
                  </label>
                  <input
                    id="website" name="website" type="text"
                    value={form.website} onChange={handleChange}
                    placeholder="www.yourbusiness.co.za"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="facebook" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Facebook page URL
                    </label>
                    <input
                      id="facebook" name="facebook" type="text"
                      value={form.facebook} onChange={handleChange}
                      placeholder="facebook.com/yourbusiness"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="instagram" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Instagram URL
                    </label>
                    <input
                      id="instagram" name="instagram" type="text"
                      value={form.instagram} onChange={handleChange}
                      placeholder="instagram.com/yourbusiness"
                      className={inputClass}
                    />
                  </div>
                </div>

                </div>
            {/* Section: Media & Documents */}
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Media & documents</h3>
              <p className="text-sm text-gray-500 mb-4">
                Upload your logo, photos of your business, or a PDF brochure / menu. All files are optional.
              </p>

              <div className="space-y-5">

                {/* Logo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company logo</label>
                  <div className="flex items-center gap-4">
                    {logoPreview ? (
                      <div className="relative">
                        <img src={logoPreview} alt="Logo preview" className="w-20 h-20 rounded-xl object-cover border border-gray-200" />
                        <button type="button" onClick={removeLogo}
                          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600">
                          &times;
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        Choose logo
                        <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
                      </label>
                      <p className="text-xs text-gray-400 mt-1">Square, at least 200x200px. Max 2 MB.</p>
                    </div>
                  </div>
                </div>

                {/* PDF */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PDF document</label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      {pdf ? 'Change PDF' : 'Choose PDF'}
                      <input type="file" accept=".pdf" onChange={handlePdfChange} className="hidden" />
                    </label>
                    {pdf && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 truncate max-w-[200px]">{pdf.name}</span>
                        <button type="button" onClick={() => setPdf(null)}
                          className="text-red-500 hover:text-red-600 text-xs font-medium">Remove</button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Menu, pricelist, or brochure. Max 3 MB.</p>
                </div>

                {/* Photos */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business photos <span className="text-gray-400 font-normal">({photos.length}/5)</span>
                  </label>
                  {photoPreviews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-3">
                      {photoPreviews.map((src, i) => (
                        <div key={i} className="relative group">
                          <img src={src} alt={`Photo ${i + 1}`} className="w-full aspect-square rounded-lg object-cover border border-gray-200" />
                          <button type="button" onClick={() => removePhoto(i)}
                            className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600">
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {photos.length < 5 && (
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                      Add photos
                      <input type="file" accept="image/*" multiple onChange={handlePhotosChange} className="hidden" />
                    </label>
                  )}
                  <p className="text-xs text-gray-400 mt-1">Photos of your business, products, or team. Each max 3 MB.</p>
                </div>

              </div>
            </div>

              </div>
            </details>

            {/* Submit */}
            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full bg-vaal-orange-500 hover:bg-vaal-orange-600 disabled:bg-vaal-orange-300 text-white font-semibold py-3.5 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-base shadow-sm"
            >
              {status === 'loading' ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Submit Business for Review
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400 -mt-2">
              Our team reviews every submission. Your business will be live within 1-2 business days.
            </p>
          </form>
        </div>
      </div>}
    </div>
  );
}
