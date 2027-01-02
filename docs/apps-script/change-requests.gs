/**
 * "REQUEST A CHANGE" ON THE BUSINESS DASHBOARD (added Jan 2027), for the "VaalHub Form Handler (live)" project.
 * Goes in its own script file (ChangeRequests.gs) next to Dashboard.gs, plus ONE line in handleDashboard (Dashboard.gs),
 * right after the dash_data line:
 *
 *   if (d.type === 'dash_change') return dashChange_(d);
 *
 * Then: Deploy > Manage deployments > Edit > New version (the same deployment, so the web address stays the same).
 *
 * What it does: adds one row to the "Listing Updates" tab, which the CMS Inbox reads. It never changes a listing.
 *   - Only for a signed-in business, and only for its own listing.
 *   - The name and email on the row come from the "Paying businesses" tab, not from the form.
 *   - The "Sent from" column is only ever filled in here, so the Inbox can tell these from the public form.
 */

var CHANGE_TAB = 'Listing Updates';
var CHANGE_HEADERS = ['Timestamp', 'Status', 'Business ID', 'Business name', 'Requested by', 'Email', 'Phone', 'Changes requested', 'Files'];
var CHANGE_SENT_FROM = 'Dashboard (signed in)';
var CHANGE_MAX_PER_6_HOURS = 10;
// [field, label in the Inbox, longest allowed]
var CHANGE_FIELDS = [['name', 'Name', 150], ['phone', 'Phone', 60], ['whatsapp', 'WhatsApp', 20], ['email', 'Email', 150],
  ['website', 'Website', 200], ['town', 'Town', 40], ['address', 'Address', 200], ['hours', 'Hours', 300],
  ['description', 'Description', 2000], ['facebook', 'Facebook', 200], ['instagram', 'Instagram', 200]];

/** One "Label: value" block. Further lines start with four spaces, so text can never pass for another field. */
function changeBlock_(label, value) {
  return label + ': ' + String(value).replace(/\r\n?/g, '\n').split('\n').join('\n    ');
}

function dashChange_(d) {
  var s = dashRead_('ds_', d.session);
  if (!s) return dashJson_({ success: false, message: 'Please sign in again, then send your request.' });
  var id = String(d.business_id || '').trim();
  var biz = payingBusinesses_()[id];
  if (s.ids.indexOf(id) === -1 || !biz) return dashJson_({ success: false, message: 'You can only ask for changes to your own Featured listing.' });

  var blocks = [];
  for (var i = 0; i < CHANGE_FIELDS.length; i++) {
    var f = CHANGE_FIELDS[i], value = d['change_' + f[0]];
    if (value === undefined) continue;
    value = String(value).trim();
    if (value.length > f[2]) return dashJson_({ success: false, message: f[1] + ' is too long. Please keep it under ' + f[2] + ' characters.' });
    blocks.push(changeBlock_(f[1], value || '(remove)'));
  }
  var note = String(d.note || '').trim().slice(0, 1000);
  if (note) blocks.push(changeBlock_('Note', note));

  var hasFiles = Object.keys(d).some(function (k) { return /^file_\d+$/.test(k) && d[k]; });
  if (!blocks.length && !hasFiles) return dashJson_({ success: false, message: 'There is nothing to change in this request.' });

  var cache = CacheService.getScriptCache(), countKey = 'dch_' + id;
  var count = Number(cache.get(countKey) || 0);
  if (count >= CHANGE_MAX_PER_6_HOURS) return dashJson_({ success: false, message: 'You have sent a lot of requests today. Please email info@vaalhub.co.za instead.' });
  cache.put(countKey, String(count + 1), 21600);

  var files = [];
  if (hasFiles) {
    var upload = { business_name: biz.name };
    Object.keys(d).forEach(function (k) { if (/^file_\d+(_name|_type)?$/.test(k)) upload[k] = d[k]; });
    files = saveFiles(upload);      // the same private Drive folder as the other forms (Code.gs)
  }

  var text = blocks.join('\n');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = quoteSheet_(CHANGE_TAB, CHANGE_HEADERS);
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
    if (headers.indexOf('Sent from') === -1) {
      sheet.getRange(1, headers.length + 1).setValue('Sent from');
      headers.push('Sent from');
    }
    var row = {
      'Timestamp': new Date().toISOString(), 'Status': 'New', 'Business ID': id, 'Business name': biz.name,
      'Requested by': biz.name, 'Email': biz.email, 'Changes requested': text, 'Files': files.join('\n'), 'Sent from': CHANGE_SENT_FROM,
    };
    sheet.appendRow(headers.map(function (h) { return clip_(row[h], 6000); }));
  } finally {
    lock.releaseLock();
  }

  // The same alert to VaalHub as the other forms. The sign-in key is never passed on.
  notify(CHANGE_TAB, { business_name: biz.name, email: biz.email, changes: text }, files);
  return dashJson_({ success: true });
}
