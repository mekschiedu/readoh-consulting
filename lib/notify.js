// Outbound email and SMS. Until real providers are connected (Resend or Postmark for email, Twilio for SMS),
// every message is written to data/outbox/ and logged, so the whole flow can be exercised end to end.
const fs = require('fs');
const path = require('path');
const { DATA } = require('./store');

const OUTBOX = path.join(DATA, 'outbox');
fs.mkdirSync(OUTBOX, { recursive: true });

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

function sendEmail({ to, subject, text, attachments = [] }) {
  const base = `${stamp()}-email-${slug(subject)}`;
  const from = 'Ben Chiedu, Readoh Consulting Services <ben@readoh.co.uk>';
  const body = `From: ${from}\nTo: ${to}\nSubject: ${subject}\nAttachments: ${attachments.map(a => a.filename).join(', ') || 'none'}\n\n${text}\n`;
  fs.writeFileSync(path.join(OUTBOX, base + '.txt'), body);
  for (const a of attachments) fs.writeFileSync(path.join(OUTBOX, `${base}-${a.filename}`), a.content);
  console.log(`[email] to ${to}: ${subject}`);
}

function sendSms(text) {
  const to = process.env.BEN_SMS_TO || '[business mobile]';
  fs.appendFileSync(path.join(OUTBOX, 'sms.log'), `${new Date().toISOString()}  to ${to}\n${text}\n\n`);
  console.log(`[sms] ${text}`);
}

module.exports = { sendEmail, sendSms, OUTBOX };
