/**
 * Application Constants
 * Centralizes all magic numbers and configuration values
 */

export const TIMING = {
  CAROUSEL_INTERVAL: 7000,
  FEATURED_STORIES_INTERVAL: 3000,
  SUCCESS_MESSAGE_DURATION: 3000,
  MODAL_AUTO_CLOSE: 2000,
};

export const LIMITS = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  EMAIL_MAX_LENGTH: 150,
  PHONE_MIN_LENGTH: 10,
  PHONE_MAX_LENGTH: 20,
  BUSINESS_NAME_MIN_LENGTH: 2,
  BUSINESS_NAME_MAX_LENGTH: 150,
  MESSAGE_MAX_LENGTH: 1000,
};

export const VALIDATION = {
  PHONE_PATTERN: '[0-9\\s\\-\\+\\(\\)]{10,20}',
  PHONE_TITLE: 'Please enter a valid phone number (10-20 digits)',
};

export const SOCIAL_LINKS = {
  FACEBOOK: '#',
  TWITTER: '#',
  INSTAGRAM: '#',
};

export const TOWNS = [
  { 
    name: 'Vereeniging', 
    slug: 'vereeniging', 
    path: '/towns/vereeniging',
    shortDesc: 'Historic town on the banks of the Vaal River'
  },
  { 
    name: 'Vanderbijlpark', 
    slug: 'vanderbijlpark', 
    path: '/towns/vanderbijlpark',
    shortDesc: 'Industrial hub of the Vaal Triangle'
  },
  { 
    name: 'Meyerton', 
    slug: 'meyerton', 
    path: '/towns/meyerton',
    shortDesc: 'Gateway to the Vaal Triangle'
  },
  { 
    name: 'Sharpeville', 
    slug: 'sharpeville', 
    path: '/towns/sharpeville',
    shortDesc: 'Site of historic 1960 massacre'
  },
  { 
    name: 'Sasolburg', 
    slug: 'sasolburg', 
    path: '/towns/sasolburg',
    shortDesc: 'Home of Sasol petrochemical industry'
  },
];

// Shown in the menu and on the homepage. Slugs must exist in pages/ServiceLanding.jsx
export const POPULAR_SERVICES = [
  { slug: 'plumber', label: 'Plumbers', icon: '🔧' },
  { slug: 'electrician', label: 'Electricians', icon: '⚡' },
  { slug: 'solar', label: 'Solar installers', icon: '☀️' },
  { slug: 'mechanic', label: 'Mechanics', icon: '🚗' },
  { slug: 'garden-service', label: 'Garden services', icon: '🌿' },
  { slug: 'cleaning', label: 'Cleaning', icon: '🧽' },
  { slug: 'security', label: 'Security', icon: '🛡️' },
  { slug: 'building', label: 'Builders', icon: '🧱' },
  { slug: 'hair-salon', label: 'Hair salons', icon: '💇' },
  { slug: 'dentist', label: 'Dentists', icon: '🦷' },
  { slug: 'attorney', label: 'Attorneys', icon: '⚖️' },
  { slug: 'accountant', label: 'Accountants', icon: '📊' },
];

// Listing packages shown on /advertise. Change prices here in one place.
export const PACKAGES = [
  {
    id: 'free',
    name: 'Free listing',
    price: 'R0',
    period: '',
    features: ['Your business in the directory', 'Shown on your service and town pages', 'Verified badge once claimed', 'Send updates any time'],
    cta: { label: 'List your business', to: '/add-business' },
  },
  {
    id: 'featured',
    name: 'Featured',
    price: 'R199',
    period: 'per month',
    highlight: true,
    features: ['Everything in Free', 'Featured strip on the homepage', 'Top of your service and town pages', 'WhatsApp and call buttons', 'Monthly report of views, calls and WhatsApp taps'],
    cta: { label: 'Get featured', package: 'Featured' },
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 'R450',
    period: 'per month',
    features: ['Everything in Featured', 'Google Business Profile set up and kept current', 'Help getting more Google reviews', 'WhatsApp enquiry flow for your business'],
    cta: { label: 'Talk to us', package: 'Growth' },
  },
  {
    id: 'sponsor',
    name: 'Sponsor',
    price: 'Quote',
    period: '',
    features: ['Sponsor banner across the site', 'Sponsored article about your business', 'Mention in the Vaal Hub newsletter'],
    cta: { label: 'Ask for a quote', package: 'Sponsor' },
  },
];
