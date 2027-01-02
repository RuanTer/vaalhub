#!/usr/bin/env node
/**
 * Main pages (directory, services, towns, owner pages) as real files, so Google gets
 * a proper page with its own title instead of a "404" that redirects.
 */
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { SERVICE_PAGES } from '../src/config/services.js';
import { TOWNS, esc, writePage, businesses, breadcrumbLd, serviceMatches } from './seo-lib.js';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const total = businesses().length;
const byTown = Object.fromEntries(TOWNS.map((t) => [t.name, businesses().filter((b) => b.location === t.name).length]));
const live = SERVICE_PAGES.filter((s) => serviceMatches(s).length > 0);

const townLinks = `<ul>${TOWNS.map((t) => `<li><a href="/towns/${t.slug}">${t.name} businesses</a> (${byTown[t.name]})</li>`).join('')}</ul>`;
const serviceLinks = `<ul>${live.map((s) => `<li><a href="/businesses/services/${s.slug}">${esc(s.label)} in the Vaal Triangle</a></li>`).join('')}</ul>`;

const pages = [
  ['/businesses', 'Vaal Triangle Business Directory: Search Local Businesses | VaalHub',
    `Search ${total} local businesses in Vereeniging, Vanderbijlpark, Meyerton and Sasolburg. Trades, health, cars, food, shops and professional services.`,
    `<h1>Vaal Triangle business directory</h1><p>${total} businesses listed.</p><h2>Towns</h2>${townLinks}<h2>Services</h2>${serviceLinks}`],
  ['/services', 'Services in the Vaal Triangle | VaalHub',
    'Every service listed on VaalHub, from plumbers and electricians to dentists and caterers, across the Vaal Triangle.',
    `<h1>Services in the Vaal Triangle</h1>${serviceLinks}`],
  ['/towns', 'Businesses by Town in the Vaal Triangle | VaalHub',
    'Find local businesses in Vereeniging, Vanderbijlpark, Meyerton and Sasolburg.',
    `<h1>Businesses by town</h1>${townLinks}`],
  ['/add-business', 'List, Claim or Update Your Vaal Business Free | VaalHub',
    'Add your Vaal Triangle business to VaalHub for free, or claim it if we already have it. Customers find you by service and town and can call or WhatsApp you in one tap.',
    '<h1>Get found in the Vaal, free</h1><p>People use VaalHub to find a local business, then call or WhatsApp you.</p><p><a href="/advertise">See featured listings</a></p>'],
  ['/claim-business', 'Claim Your Business Listing | VaalHub',
    'Already listed on VaalHub? Claim your listing for free to get the verified tick and keep your details current.',
    '<h1>Claim your business listing</h1><p>Get the verified tick for free.</p>'],
  ['/update-listing', 'Update Your Business Details | VaalHub',
    'Send changes to your VaalHub listing: phone number, address, photos, opening hours and services.',
    '<h1>Update your business details</h1>'],
  ['/email-choices', 'Your Email Choices | VaalHub',
    'Business owners: choose whether VaalHub may email you, or ask us to remove your listing.',
    '<h1>Your email choices</h1>'],
  ['/refer', 'Invite a Business, Get Featured Free | VaalHub',
    'Invite other Vaal businesses to VaalHub. When three join, your business is Featured free for a month.',
    '<h1>Invite a business</h1><p>Invite three, and get Featured free for a month.</p><p><a href="/add-business">List your business free</a></p>'],
  ['/advertise', 'Get Featured on VaalHub | Advertise to Vaal Triangle Customers',
    'Featured listings at the top of your service and town pages, a homepage spot and monthly reports of calls and WhatsApp taps.',
    '<h1>Get featured on VaalHub</h1><p>Be the first business people see in your service and town.</p><p><a href="/add-business">Or list your business free</a></p>'],
  ['/dashboard', 'Business Dashboard | VaalHub',
    'Featured VaalHub businesses: sign in to see how often customers find you and the quote requests sent to you.',
    '<h1>Your business dashboard</h1><p>For Featured businesses.</p>', true],
  ['/contact', 'Contact VaalHub', 'Contact the VaalHub team about your listing, advertising or anything else.', '<h1>Contact VaalHub</h1>'],
  ['/subscribe', 'Newsletter: New Vaal Businesses and Deals | VaalHub', 'One short email when new businesses and deals open near you in the Vaal Triangle.', '<h1>VaalHub newsletter</h1>'],
  ['/privacy', 'Privacy Policy | VaalHub', 'How VaalHub handles your information.', '<h1>Privacy policy</h1>'],
  ['/terms', 'Terms of Use | VaalHub', 'The terms for using VaalHub.', '<h1>Terms of use</h1>'],
];

for (const [path, title, description, body, noindex = false] of pages) {
  writePage(OUT, path, {
    title,
    description,
    noindex,
    body: `${body}\n<p><a href="/">VaalHub home</a></p>`,
    jsonLd: [breadcrumbLd([['Home', '/'], [title.split(' | ')[0], path]])],
  });
}
console.log(`Static pages: ${pages.length} written.`);
