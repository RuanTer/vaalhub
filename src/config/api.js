/**
 * API Configuration
 * Centralizes all external API endpoints
 */

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxAx8SoH9siD70oNbQj2k7gT6LwsdcS_uQNuTbEHp9n8ysSTNRBcdis5dayFwectkzQYw/exec';

export const API_ENDPOINTS = {
  // All visitor forms go to the same private Google Sheet handler
  FORMS: import.meta.env.VITE_FORMS_API_URL || import.meta.env.VITE_ADVERTISING_API_URL || APPS_SCRIPT_URL,
  NEWSLETTER: import.meta.env.VITE_NEWSLETTER_API_URL || 'https://script.google.com/macros/s/AKfycbxAx8SoH9siD70oNbQj2k7gT6LwsdcS_uQNuTbEHp9n8ysSTNRBcdis5dayFwectkzQYw/exec',
  ADVERTISING: import.meta.env.VITE_ADVERTISING_API_URL || 'https://script.google.com/macros/s/AKfycbxAx8SoH9siD70oNbQj2k7gT6LwsdcS_uQNuTbEHp9n8ysSTNRBcdis5dayFwectkzQYw/exec',
};


export const ANALYTICS = {
  GA_ID: import.meta.env.VITE_GA_MEASUREMENT_ID,
};

export const RECAPTCHA = {
  SITE_KEY: import.meta.env.VITE_RECAPTCHA_SITE_KEY,
};
