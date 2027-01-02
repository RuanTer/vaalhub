/**
 * VaalHub quote requests, for the "VaalHub Form Handler (live)" Apps Script project
 * on the localservices Google account. Draft for review: paste this file into that project
 * as a new script file, then add ONE line at the very top of the existing doPost(e):
 *
 *   if (e && e.parameter && e.parameter.type === 'quote_request') return handleQuoteRequest(e.parameter);
 *
 * Then deploy a new version of the same deployment, so the web address stays the same.
 *
 * Two tabs in the "Vaal Form Submissions" sheet (created the first time if missing):
 *   Quote Requests     one row per request, kept 12 months (see deleteOldQuoteRequests)
 *   Paying businesses  filled in by hand: business_id | business_name | email | active (yes/no)
 * A request is emailed only to businesses on "Paying businesses" with active = yes,
 * so a customer's details never go to a business that isn't paying, whatever the website sends.
 */

var QUOTE_TAB = 'Quote Requests';
var PAYING_TAB = 'Paying businesses';
var QUOTE_HEADERS = ['Received', 'Service', 'Town', 'When', 'Details', 'Customer name', 'Customer phone',
  'Business IDs', 'Business names', 'Emailed to', 'Consent', 'Page', 'Came from'];
var KEEP_MONTHS = 12;

function quoteSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Cut to length, and stop a value that starts like a formula (=, +, -, @) from running as one in the sheet
function clip_(v, n) { var s = String(v == null ? '' : v).slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; }

/** Businesses that may receive leads: id -> { name, email }. */
function payingBusinesses_() {
  var sh = quoteSheet_(PAYING_TAB, ['business_id', 'business_name', 'email', 'active']);
  var rows = sh.getDataRange().getValues().slice(1);
  var out = {};
  rows.forEach(function (r) {
    if (String(r[3]).trim().toLowerCase() === 'yes' && r[2]) out[String(r[0]).trim()] = { name: r[1], email: String(r[2]).trim() };
  });
  return out;
}

function handleQuoteRequest(p) {
  var json = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  if (p.hp_field) return json({ success: true }); // a bot filled the hidden box: pretend it worked, keep nothing
  if (!p.customer_name || !p.customer_phone || !p.details || String(p.consent).indexOf('yes') !== 0) {
    return json({ success: false, message: 'Please fill in your name, number and what you need, and tick the box.' });
  }

  var paying = payingBusinesses_();
  var ids = clip_(p.business_ids, 200).split(',').map(function (s) { return s.trim(); }).filter(String).slice(0, 3);
  var sendTo = ids.filter(function (id) { return paying[id]; });

  var service = clip_(p.service, 80), town = clip_(p.town, 40), when = clip_(p.when, 40);
  var details = clip_(p.details, 1000), name = clip_(p.customer_name, 100), phone = clip_(p.customer_phone, 20);

  sendTo.forEach(function (id) {
    var b = paying[id];
    MailApp.sendEmail({
      to: b.email,
      name: 'VaalHub',
      replyTo: 'info@vaalhub.co.za',
      subject: 'New quote request: ' + service + (town ? ' in ' + town : ''),
      body: 'Hi ' + b.name + '\n\n' +
        'Someone asked for a quote through your VaalHub listing.\n\n' +
        'What they need: ' + details + '\n' +
        'Town: ' + (town || 'not given') + '\n' +
        'When: ' + (when || 'not given') + '\n' +
        'Name: ' + name + '\n' +
        'Phone or WhatsApp: ' + phone + '\n\n' +
        'They agreed that we pass this on so you can contact them about this job. ' +
        'Please use their details only for this request, and don\'t add them to a mailing list.\n\n' +
        'The same request may also have gone to up to two other Featured businesses.\n\n' +
        'VaalHub\nvaalhub.co.za',
    });
  });

  quoteSheet_(QUOTE_TAB, QUOTE_HEADERS).appendRow([
    new Date(), service, town, when, details, name, (phone.charAt(0) === "'" ? phone : "'" + phone), ids.join(','), clip_(p.business_names, 300),
    sendTo.map(function (id) { return paying[id].name; }).join(', ') || 'nobody (no paying business matched)',
    clip_(p.consent, 80), clip_(p.page, 200), clip_(p.came_from, 200),
  ]);
  return json({ success: true });
}

/**
 * Deletes quote requests older than 12 months (the privacy page promises this).
 * Set it to run once a week: Triggers > Add trigger > deleteOldQuoteRequests > Time-driven > Week timer.
 */
function deleteOldQuoteRequests() {
  var sh = quoteSheet_(QUOTE_TAB, QUOTE_HEADERS);
  var cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - KEEP_MONTHS);
  var values = sh.getDataRange().getValues();
  for (var i = values.length - 1; i >= 1; i--) {
    if (values[i][0] instanceof Date && values[i][0] < cutoff) sh.deleteRow(i + 1);
  }
}
