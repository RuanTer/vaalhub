/**
 * BUSINESS DASHBOARD (added Jan 2027), for the "VaalHub Form Handler (live)" project.
 * Goes in its own script file (Dashboard.gs) next to Code.gs, plus ONE line in doPost, right after the quote line:
 *
 *   if (d.type && String(d.type).indexOf('dash_') === 0) return handleDashboard(d);
 *
 * How it works:
 *   - A Featured business types its email on vaalhub.co.za/dashboard. If that email is on the
 *     "Paying businesses" tab with active = yes, it gets a one-time sign-in link (30 minutes).
 *   - The link gives that phone a 30-day sign-in. Nothing is stored on the website.
 *   - Numbers come from Google Analytics once a day (refreshDashboardStats) into the "Dashboard stats" tab.
 *   - Quote requests come from the "Quote Requests" tab: only rows sent to that business, last 90 days.
 *
 * Set up once:
 *   1. Services (+) > Google Analytics Data API > Add.
 *   2. Put the Google Analytics property number in GA_PROPERTY_ID below (Admin > Property details).
 *   3. Run refreshDashboardStats once and allow the permission Google asks for (read Analytics).
 *   4. Triggers > Add trigger > refreshDashboardStats > Time-driven > Day timer.
 *   5. Deploy > Manage deployments > Edit > New version.
 */

var GA_PROPERTY_ID = ''; // numbers only, e.g. '123456789'
var DASH_STATS_TAB = 'Dashboard stats';
var DASH_LINK_MINUTES = 30;
var DASH_SESSION_DAYS = 30;
var DASH_LEAD_DAYS = 90;
var DASH_SITE = 'https://vaalhub.co.za/dashboard/';

// Google Analytics event -> dashboard number
var DASH_EVENTS = {
  featured_impression: 'shown',
  business_view: 'views',
  business_quick_view: 'views',
  business_phone_click: 'calls',
  business_whatsapp_click: 'whatsapp',
  business_website_click: 'website',
  business_directions_click: 'directions',
};

function dashJson_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function dashHash_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s))); }
function dashNewToken_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }

function dashRead_(prefix, token) {
  if (!token || String(token).length < 20) return null;
  var key = prefix + dashHash_(token);
  var raw = PropertiesService.getScriptProperties().getProperty(key);
  if (!raw) return null;
  var v = JSON.parse(raw);
  if (!v.exp || v.exp < Date.now()) { PropertiesService.getScriptProperties().deleteProperty(key); return null; }
  v.key = key;
  return v;
}

/** Paying businesses whose email matches, as a list of ids. */
function dashIdsForEmail_(email) {
  var paying = payingBusinesses_();
  return Object.keys(paying).filter(function (id) { return paying[id].email.toLowerCase() === email; });
}

function handleDashboard(d) {
  try {
    if (d.type === 'dash_login') return dashLogin_(d);
    if (d.type === 'dash_session') return dashSession_(d);
    if (d.type === 'dash_data') return dashData_(d);
    if (d.type === 'dash_logout') {
      var s = dashRead_('ds_', d.session);
      if (s) PropertiesService.getScriptProperties().deleteProperty(s.key);
      return dashJson_({ success: true });
    }
    return dashJson_({ success: false, message: 'Unknown request' });
  } catch (err) {
    Logger.log(err && err.stack ? err.stack : err);
    return dashJson_({ success: false, message: 'The dashboard had a problem. Please try again in a minute.' });
  }
}

/** Always answers the same, so nobody can use it to test which emails are Featured. */
function dashLogin_(d) {
  var email = String(d.email || '').trim().toLowerCase().slice(0, 120);
  var reply = dashJson_({ success: true });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return reply;

  // At most 3 links an hour for one email address
  var cache = CacheService.getScriptCache();
  var countKey = 'dlc_' + dashHash_(email);
  var count = Number(cache.get(countKey) || 0);
  if (count >= 3) return reply;
  cache.put(countKey, String(count + 1), 3600);

  var ids = dashIdsForEmail_(email);
  if (!ids.length) return reply;

  var token = dashNewToken_();
  PropertiesService.getScriptProperties().setProperty('dl_' + dashHash_(token),
    JSON.stringify({ ids: ids, exp: Date.now() + DASH_LINK_MINUTES * 60000 }));
  MailApp.sendEmail({
    to: email,
    name: 'VaalHub',
    replyTo: 'info@vaalhub.co.za',
    subject: 'Your VaalHub dashboard sign-in link',
    body: 'Hi\n\nHere is your link to your VaalHub business dashboard:\n\n' + DASH_SITE + '?t=' + token + '\n\n' +
      'It works once, for ' + DASH_LINK_MINUTES + ' minutes. After that your phone stays signed in for ' + DASH_SESSION_DAYS + ' days.\n\n' +
      'If you didn\'t ask for this, you can ignore this email.\n\nVaalHub\nvaalhub.co.za',
  });
  return reply;
}

/** Swaps the one-time emailed link for a 30-day sign-in on that device. */
function dashSession_(d) {
  var link = dashRead_('dl_', d.token);
  if (!link) return dashJson_({ success: false, message: 'That link has expired or was already used. Ask for a new one below.' });
  var props = PropertiesService.getScriptProperties();
  props.deleteProperty(link.key);
  var session = dashNewToken_();
  props.setProperty('ds_' + dashHash_(session), JSON.stringify({ ids: link.ids, exp: Date.now() + DASH_SESSION_DAYS * 86400000 }));
  return dashJson_({ success: true, session: session });
}

function dashData_(d) {
  var s = dashRead_('ds_', d.session);
  if (!s) return dashJson_({ success: false, message: 'Please sign in again.' });
  // Only businesses that are still paying
  var paying = payingBusinesses_();
  var ids = s.ids.filter(function (id) { return paying[id]; });
  if (!ids.length) return dashJson_({ success: false, message: 'This business isn\'t Featured at the moment. Email info@vaalhub.co.za to renew.' });

  var stats = dashStatsFor_(ids);
  var leads = dashLeadsFor_(ids);
  return dashJson_({
    success: true,
    updated: stats.updated,
    businesses: ids.map(function (id) {
      return { business_id: id, business_name: paying[id].name, stats: stats.byId[id] || { current: {}, previous: {} }, leads: leads[id] || [] };
    }),
  });
}

function dashStatsFor_(ids) {
  var out = { byId: {}, updated: '' };
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DASH_STATS_TAB);
  if (!sh) return out;
  var rows = sh.getDataRange().getValues().slice(1);
  rows.forEach(function (r) {
    var id = String(r[0]);
    if (ids.indexOf(id) === -1) return;
    var b = out.byId[id] || (out.byId[id] = { current: {}, previous: {} });
    if (!b[r[1]]) return;
    b[r[1]][r[2]] = Number(r[3]) || 0;
    if (r[4]) out.updated = r[4] instanceof Date ? Utilities.formatDate(r[4], 'Africa/Johannesburg', 'yyyy-MM-dd') : String(r[4]);
  });
  return out;
}

function dashLeadsFor_(ids) {
  var out = {};
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(QUOTE_TAB);
  if (!sh) return out;
  var since = Date.now() - DASH_LEAD_DAYS * 86400000;
  var rows = sh.getDataRange().getValues().slice(1);
  // Newest first
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    if (!(r[0] instanceof Date) || r[0].getTime() < since) continue;
    var sentTo = String(r[7]).split(',').map(function (x) { return x.trim(); });
    ids.forEach(function (id) {
      if (sentTo.indexOf(id) === -1) return;
      (out[id] || (out[id] = [])).push({
        received: r[0].toISOString(), service: String(r[1]), town: String(r[2]), when: String(r[3]),
        details: String(r[4]), name: String(r[5]), phone: String(r[6]).replace(/^'/, ''),
      });
    });
  }
  return out;
}

/**
 * Once a day: last 30 days and the 30 days before, per business, from Google Analytics.
 * Also clears expired sign-in links and sign-ins.
 */
function refreshDashboardStats() {
  if (!/^\d+$/.test(GA_PROPERTY_ID)) throw new Error('Put the Google Analytics property number in GA_PROPERTY_ID first.');
  var report = AnalyticsData.Properties.runReport({
    dimensions: [{ name: 'customEvent:business_id' }, { name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dateRanges: [
      { startDate: '30daysAgo', endDate: 'yesterday', name: 'current' },
      { startDate: '60daysAgo', endDate: '31daysAgo', name: 'previous' },
    ],
    dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: Object.keys(DASH_EVENTS) } } },
    limit: 100000,
  }, 'properties/' + GA_PROPERTY_ID);

  var totals = {};
  (report.rows || []).forEach(function (row) {
    var id = row.dimensionValues[0].value;
    var metric = DASH_EVENTS[row.dimensionValues[1].value];
    var period = row.dimensionValues[2] ? row.dimensionValues[2].value : 'current';
    if (!id || id === '(not set)' || !metric) return;
    var k = id + '|' + period + '|' + metric;
    totals[k] = (totals[k] || 0) + Number(row.metricValues[0].value || 0);
  });

  var today = Utilities.formatDate(new Date(), 'Africa/Johannesburg', 'yyyy-MM-dd');
  var out = [['business_id', 'period', 'metric', 'count', 'updated']];
  Object.keys(totals).forEach(function (k) { var p = k.split('|'); out.push([p[0], p[1], p[2], totals[k], today]); });

  var sh = quoteSheet_(DASH_STATS_TAB, out[0]);
  sh.clearContents();
  sh.getRange(1, 1, out.length, 5).setValues(out);

  // Tidy up expired links and sign-ins
  var props = PropertiesService.getScriptProperties();
  var all = props.getProperties();
  Object.keys(all).forEach(function (key) {
    if (key.indexOf('dl_') !== 0 && key.indexOf('ds_') !== 0) return;
    try { if (JSON.parse(all[key]).exp < Date.now()) props.deleteProperty(key); } catch (e) { props.deleteProperty(key); }
  });
}
