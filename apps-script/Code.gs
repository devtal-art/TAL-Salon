/**
 * TAL Salon – booking form backend (Google Apps Script).
 *
 * Receives enquiries from the website's booking form (/book), then:
 *   1. adds one row to the tab of the chosen service in this Google Sheet,
 *   2. emails the salon about the new enquiry.
 *
 * Setup (full steps in the project README, "Booking form → Google Sheet"):
 *   1. Paste this file into Extensions → Apps Script of the Google Sheet.
 *   2. Project Settings → Script Properties → add NOTIFY_EMAIL = the address that gets the alerts.
 *   3. Run setupSheet once (select it, then ▶ Run) and allow the permissions.
 *   4. Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 *      Put the web app URL in the website's VITE_BOOKING_ENDPOINT variable.
 * After any later change: Deploy → Manage deployments → Edit → Version: New version → Deploy
 * (keeps the same web app URL; without this step the old code keeps running).
 */

// Change this whenever the code changes; opening the web app URL then shows which version is live.
const SCRIPT_VERSION = '2026-12-09 · first version';

// One tab per service. `id` matches the service id on the website (src/data/services.js) and
// `questions` maps each question id (src/data/bookingFlow.js) to its column header.
// Adding a question to the website? Add its id here too, then redeploy.
const SERVICES = [
  {
    id: 'bridal',
    tab: 'Bridal & Makeup',
    questions: {
      makeupType: 'Makeup type',
      eventDate: 'Event timing',
      package: 'Package',
      location: 'Service location'
    }
  },
  {
    id: 'hair',
    tab: 'Hair Services',
    questions: {
      hairService: 'Hair service',
      hairLength: 'Hair length',
      bookingTime: 'Preferred time'
    }
  },
  {
    id: 'nails',
    tab: 'Nail Services',
    questions: {
      nailService: 'Nail service',
      nailStyle: 'Nail style',
      visitTime: 'Preferred time'
    }
  },
  {
    id: 'skin',
    tab: 'Skin & Aesthetics',
    questions: {
      skinService: 'Skin service',
      skinConcern: 'Skin concern',
      visitTime: 'Preferred time'
    }
  }
];

// Filled in by the salon team, never by the form.
const STATUS_HEADER = 'Status';
const STATUS_OPTIONS = ['New', 'Contacted', 'Booked', 'Not interested'];

const LIMITS = { name: 100, phone: 25, email: 150, notes: 1000, answer: 200 };

// Same rules as the website's form (src/components/booking/ContactStep.jsx).
const PHONE_DIGITS = /^\+?\d{7,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Sheet columns for a service, in order. Each value is written under the column with its header name
// (not by position), so columns can be moved or added by hand in the Sheet.
// A header missing from the tab is added at the end of row 1 on the next enquiry.
function headersFor_(service) {
  const questionHeaders = [];
  Object.keys(service.questions).forEach(function (id) {
    const h = service.questions[id];
    if (questionHeaders.indexOf(h) === -1) questionHeaders.push(h);
  });
  return ['Timestamp', 'Name', 'Phone', 'Email'].concat(questionHeaders, ['Notes', STATUS_HEADER]);
}

// Opening the web app URL in a browser shows this: a quick way to confirm the deployment works.
function doGet() {
  return ContentService.createTextOutput('TAL Salon booking endpoint is running. Version: ' + SCRIPT_VERSION);
}

// Run once from the Apps Script editor (select it, then ▶ Run). Creates the four tabs with their headers
// and the Status dropdown, and checks the alert email. Safe to run again: existing rows are not touched.
function setupSheet() {
  SERVICES.forEach(function (service) {
    const sheet = getSheet_(service);
    rowForSheet_(sheet, service, {});
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    console.log('Tab "' + service.tab + '": ' + headers.join(' | '));
  });
  const email = notifyEmail_();
  console.log(email
    ? 'Enquiry alerts go to ' + email
    : 'No alert email set: add NOTIFY_EMAIL in Project Settings → Script Properties.');
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Spam trap: real clients never see this field, so a value means a bot. Reply "ok" but save nothing.
    if (clean_(data.company)) return json_({ ok: true });

    const enquiry = validate_(data);
    const record = {
      'Timestamp': new Date(),
      'Name': cell_(enquiry.name),
      'Phone': "'" + enquiry.phone, // stored as text so a leading 0 or + is kept exactly as typed
      'Email': cell_(enquiry.email),
      'Notes': cell_(enquiry.notes),
      'Status': 'New'
    };
    enquiry.answers.forEach(function (a) { record[a.header] = cell_(a.answer); });

    // The lock stops two enquiries arriving at the same moment from writing to the same row.
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    let sheet, rowNumber;
    try {
      sheet = getSheet_(enquiry.service);
      sheet.appendRow(rowForSheet_(sheet, enquiry.service, record));
      rowNumber = sheet.getLastRow();
    } finally {
      lock.releaseLock();
    }

    // The enquiry is already saved at this point, so a failed email must not fail the submission.
    try {
      sendAlertEmail_(enquiry, sheet, rowNumber);
    } catch (err) {
      console.error('Alert email failed: ' + err);
    }

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({
      ok: false,
      error: err.userMessage || 'Something went wrong while sending your enquiry. Please try again.'
    });
  }
}

function validate_(data) {
  const service = SERVICES.filter(function (s) { return s.id === clean_(data.serviceId); })[0];
  if (!service) throw userError_('Please choose a service.');

  const contact = data.contact || {};
  const name = clean_(contact.name);
  const phone = clean_(contact.phone);
  const email = clean_(contact.email);
  const notes = clean_(contact.notes);

  if (name.length < 2) throw userError_('Please enter your name.');
  if (!PHONE_DIGITS.test(phone.replace(/[\s\-().]/g, ''))) throw userError_('Please enter a valid phone number.');
  if (email && !EMAIL.test(email)) throw userError_('Please enter a valid email address (or leave it empty).');
  if (name.length > LIMITS.name || phone.length > LIMITS.phone || email.length > LIMITS.email) {
    throw userError_('Some of your details are too long. Please shorten them and try again.');
  }
  if (notes.length > LIMITS.notes) {
    throw userError_('Please keep your note under ' + LIMITS.notes + ' characters.');
  }

  // Only questions this service actually has are accepted, so nobody can add junk columns.
  const answers = [];
  const given = data.answers && typeof data.answers === 'object' ? data.answers : {};
  Object.keys(given).forEach(function (id) {
    if (!Object.prototype.hasOwnProperty.call(service.questions, id)) {
      throw userError_('This form is out of date. Please refresh the page and try again.');
    }
    const answer = clean_(given[id]);
    if (!answer || answer.length > LIMITS.answer) throw userError_('Please answer every question.');
    answers.push({ header: service.questions[id], answer: answer });
  });
  if (!answers.length) throw userError_('Please answer the questions before sending.');

  return { service: service, name: name, phone: phone, email: email, notes: notes, answers: answers };
}

function getSheet_(service) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(service.tab);
  if (!sheet) {
    sheet = ss.insertSheet(service.tab);
    // Remove the empty default tab ("Sheet1") the first time a service tab is created.
    const blank = ss.getSheetByName('Sheet1');
    if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
  }
  if (sheet.getLastRow() === 0) {
    const headers = headersFor_(service);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.getRange('A:A').setNumberFormat('dd mmm yyyy, hh:mm am/pm');
    addStatusDropdown_(sheet, headers.indexOf(STATUS_HEADER) + 1);
  }
  return sheet;
}

// Dropdown (New / Contacted / Booked / Not interested) on the Status column, below the header.
function addStatusDropdown_(sheet, column) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STATUS_OPTIONS, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, column, sheet.getMaxRows() - 1, 1).setDataValidation(rule);
}

// Header names are matched ignoring case and extra spaces.
function headerKey_(h) {
  return clean_(h).toLowerCase().replace(/\s+/g, ' ');
}

// Builds the row in the tab's own column order. Headers the tab does not have yet are added at the end of
// row 1; existing headers are never renamed or moved, and columns added by hand are left empty for new rows.
function rowForSheet_(sheet, service, record) {
  const width = Math.max(sheet.getLastColumn(), 1);
  const current = sheet.getRange(1, 1, 1, width).getValues()[0];
  const have = current.map(headerKey_);
  const missing = headersFor_(service).filter(function (h) { return have.indexOf(headerKey_(h)) === -1; });
  // Trailing blank header cells are reused before adding columns past the end.
  let last = have.length;
  while (last > 0 && have[last - 1] === '') last--;
  const headers = current.slice(0, last).concat(missing);
  if (missing.length) {
    sheet.getRange(1, last + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    if (missing.indexOf(STATUS_HEADER) > -1) addStatusDropdown_(sheet, headers.indexOf(STATUS_HEADER) + 1);
  }
  const byKey = {};
  Object.keys(record).forEach(function (h) { byKey[headerKey_(h)] = record[h]; });
  return headers.map(function (h) {
    const key = headerKey_(h);
    return key && Object.prototype.hasOwnProperty.call(byKey, key) ? byKey[key] : '';
  });
}

function notifyEmail_() {
  return clean_(PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL'));
}

function sendAlertEmail_(enquiry, sheet, rowNumber) {
  const to = notifyEmail_();
  if (!to) {
    console.warn('No NOTIFY_EMAIL script property set, so no alert email was sent.');
    return;
  }
  const rowUrl = sheet.getParent().getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + rowNumber;
  const details = [['Name', enquiry.name], ['Phone', enquiry.phone], ['Email', enquiry.email || '–']]
    .concat(enquiry.answers.map(function (a) { return [a.header, a.answer]; }))
    .concat(enquiry.notes ? [['Notes', enquiry.notes]] : []);
  const rowsHtml = details.map(function (d) {
    return '<tr><td style="padding:4px 16px 4px 0;color:#6B5147;vertical-align:top">' + escape_(d[0]) +
      '</td><td style="padding:4px 0;color:#211A19">' + escape_(d[1]).replace(/\n/g, '<br>') + '</td></tr>';
  }).join('');

  const message = {
    to: to,
    subject: 'New enquiry: ' + enquiry.service.tab + ' – ' + enquiry.name,
    htmlBody:
      '<p style="color:#211A19">A new enquiry came in from the TAL Salon website.</p>' +
      '<table style="border-collapse:collapse">' + rowsHtml + '</table>' +
      '<p><a href="' + rowUrl + '">Open in Google Sheet</a></p>'
  };
  // "Reply" in the email goes straight to the client when they gave an email address.
  if (enquiry.email) message.replyTo = enquiry.email;
  MailApp.sendEmail(message);
}

function clean_(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

// Text starting with = + - @ would be treated as a formula by Google Sheets; the leading ' keeps it as plain text.
function cell_(value) {
  const text = clean_(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function escape_(value) {
  return clean_(value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function userError_(message) {
  const err = new Error(message);
  err.userMessage = message;
  return err;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
