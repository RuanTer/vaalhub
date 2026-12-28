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
    name: 'Sasolburg', 
    slug: 'sasolburg', 
    path: '/towns/sasolburg',
    shortDesc: 'Home of Sasol petrochemical industry'
  },
];

// Shown on the homepage, town pages and in the menu, most needed first. The slugs must exist in config/services.js.
// Chosen from what visitors open (Google Analytics, December 2026) and what people need often. The footer shows the first 8.
export const POPULAR_SERVICES = [
  { slug: 'plumber', label: 'Plumbers' },
  { slug: 'electrician', label: 'Electricians' },
  { slug: 'computer-repairs', label: 'Computer repairs' },
  { slug: 'mechanic', label: 'Mechanics' },
  { slug: 'cleaning', label: 'Cleaning' },
  { slug: 'solar', label: 'Solar installers' },
  { slug: 'building', label: 'Builders' },
  { slug: 'security', label: 'Security' },
  { slug: 'garden-service', label: 'Garden services' },
  { slug: 'handyman', label: 'Handymen' },
  { slug: 'hair-salon', label: 'Hair salons' },
  { slug: 'restaurant', label: 'Restaurants' },
];

// Listing packages shown on /advertise. Change prices here in one place.
export const PACKAGES = [
  {
    id: 'free',
    name: 'Free listing',
    price: 'R0',
    period: '',
    features: ['Your business in the directory', 'WhatsApp and call buttons', 'Shown on your service and town pages', 'Verified tick once claimed', 'Send updates any time'],
    cta: { label: 'List your business', to: '/add-business' },
  },
  {
    id: 'featured',
    name: 'Featured',
    price: 'R99',
    period: 'per month',
    highlight: true,
    features: ['Everything in Free', 'Featured strip on the homepage', 'Top of the pages for the services you offer, and your town', 'Monthly report of views, calls and WhatsApp taps'],
    cta: { label: 'Get featured', package: 'Featured' },
  },
];
