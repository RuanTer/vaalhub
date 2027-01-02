/**
 * SENDING EMAIL FROM info@vaalhub.co.za (added Jan 2027), for the "VaalHub Form Handler (live)" project.
 * Goes in its own script file (SendMail.gs). Quote requests and dashboard sign-in links both send through vhSendMail_.
 *
 * Why: mail sent by the script from the Gmail account itself landed in Spam in the Jan 2 test.
 * Mail from the site's own address, through its own mailbox, is far more likely to reach the inbox.
 *
 * Set up once, in the Gmail of the account that owns this script:
 *   1. Gmail > Settings > See all settings > Accounts > "Send mail as" > Add another email address.
 *   2. Name VaalHub, address info@vaalhub.co.za, untick "Treat as an alias".
 *   3. Fill in the outgoing mail server of the info@vaalhub.co.za mailbox and its password, then confirm with
 *      the code Gmail emails to info@vaalhub.co.za.
 *   4. Run testVaalHubSender once and allow the new Gmail permission Google asks for.
 *   5. Deploy > Manage deployments > Edit > New version.
 * Until step 3 is done, everything keeps sending the old way, so nothing breaks in between.
 */

var VH_FROM = 'info@vaalhub.co.za';
var VH_FROM_NAME = 'VaalHub';
var VH_TEST_TO = 'ruanterblanche88@gmail.com'; // where testVaalHubSender sends its test

/** Sends one plain-text email. Returns 'vaalhub' when it went from info@vaalhub.co.za, 'gmail' otherwise. */
function vhSendMail_(o) {
  var aliases = [];
  try { aliases = GmailApp.getAliases().map(function (a) { return String(a).toLowerCase(); }); } catch (e) { aliases = []; }
  if (aliases.indexOf(VH_FROM) !== -1) {
    GmailApp.sendEmail(o.to, o.subject, o.body, { from: VH_FROM, name: VH_FROM_NAME });
    return 'vaalhub';
  }
  MailApp.sendEmail({ to: o.to, name: VH_FROM_NAME, replyTo: VH_FROM, subject: o.subject, body: o.body });
  return 'gmail';
}

/** Run this once by hand: sends one test email and logs which way it went. */
function testVaalHubSender() {
  var how = vhSendMail_({
    to: VH_TEST_TO,
    subject: 'VaalHub test: sender check',
    body: 'Hi\n\nThis is a test from the VaalHub form script, to check where its emails land.\n\nVaalHub\nvaalhub.co.za',
  });
  Logger.log(how === 'vaalhub' ? 'Sent from ' + VH_FROM : 'Sent the old way. Add ' + VH_FROM + ' under Send mail as first.');
}
