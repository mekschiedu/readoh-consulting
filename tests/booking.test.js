// Booking rules and lifecycle (spec Section 10). Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'readoh-test-'));
process.env.DATA_DIR = DATA;
process.env.BASE_URL = 'https://www.readoh.co.uk';
const B = require('../lib/booking');
const OUTBOX = path.join(DATA, 'outbox');

// Monday 4 January 2027, 10:00 UK time (GMT).
const NOW = new Date('2027-01-04T10:00:00Z');
const details = { name: 'Sarah Thompson', email: 'sarah@example.com', organisation: 'Northbridge Bank', role: 'Programme Lead', topic: 'Delivery support for a payments programme', consent: true };

function reset() {
  for (const f of fs.readdirSync(DATA)) fs.rmSync(path.join(DATA, f), { recursive: true, force: true });
  fs.mkdirSync(OUTBOX, { recursive: true });
}
const smsLog = () => fs.existsSync(path.join(OUTBOX, 'sms.log')) ? fs.readFileSync(path.join(OUTBOX, 'sms.log'), 'utf8') : '';
const lastApprovalLink = () => { const m = [...smsLog().matchAll(/approve\?b=([\w-]+)&t=([\w-]+)/g)].pop(); return { id: m[1], token: m[2] }; };
const emails = () => fs.readdirSync(OUTBOX).filter(f => f.includes('-email-') && f.endsWith('.txt')).sort().map(f => fs.readFileSync(path.join(OUTBOX, f), 'utf8'));
const lastEmail = () => emails().pop();
const visitorLink = text => { const m = text.match(/respond\?b=([\w-]+)&t=([\w-]+)/); return { id: m[1], token: m[2] }; };
const book = (startUtc, extra = {}) => B.createRequest({ ...details, callType: 'intro_30', startUtc, ...extra }, NOW);

test('slots fall inside Mon-Fri 09:00-17:30 UK time, after 24 hours notice and within 6 weeks', () => {
  reset();
  const jan = B.availability('intro_30', '2027-01', NOW);
  const keys = Object.keys(jan.days);
  assert.ok(!keys.includes('2027-01-04'), 'today is inside the 24-hour notice');
  assert.equal(jan.days['2027-01-05'][0], '2027-01-05T10:00:00.000Z', 'first slot is exactly 24 hours ahead');
  assert.ok(!keys.includes('2027-01-09') && !keys.includes('2027-01-10'), 'no weekends');
  const wed = jan.days['2027-01-06'];
  assert.equal(wed[0], '2027-01-06T09:00:00.000Z');
  assert.equal(wed.at(-1), '2027-01-06T17:00:00.000Z', 'last 30-minute slot ends at 17:30');
  const longer = B.availability('discussion_45', '2027-01', NOW).days['2027-01-06'];
  assert.equal(longer.at(-1), '2027-01-06T16:30:00.000Z', 'last 45-minute slot ends by 17:30');
  assert.equal(jan.maxMonth, '2027-02');
  assert.deepEqual(Object.keys(B.availability('intro_30', '2027-03', NOW).days), [], 'nothing beyond 6 weeks');
});

test('British Summer Time is handled: 09:00 UK time in June is 08:00 UTC', () => {
  reset();
  const june = B.availability('intro_30', '2027-06', new Date('2027-05-31T12:00:00Z'));
  assert.equal(june.days['2027-06-02'][0], '2027-06-02T08:00:00.000Z');
});

test('a request holds its slot as pending, with a 15-minute buffer either side, and alerts Ben', () => {
  reset();
  const r = book('2027-01-06T10:00:00Z');
  assert.match(r.when, /^Wednesday 6 January, 10:00 UK time$/);
  assert.throws(() => book('2027-01-06T10:00:00Z'), e => e.status === 409 && e.code === 'slot_taken');
  const wed = B.availability('intro_30', '2027-01', NOW).days['2027-01-06'];
  assert.ok(!wed.includes('2027-01-06T09:30:00.000Z') && !wed.includes('2027-01-06T10:30:00.000Z'), 'buffer blocks neighbours');
  assert.ok(wed.includes('2027-01-06T09:00:00.000Z') && wed.includes('2027-01-06T11:00:00.000Z'));
  assert.match(smsLog(), /New booking request: Sarah Thompson \(Programme Lead, Northbridge Bank\) wants a 30-min intro call on Wed 6 Jan, 10:00\. Tap to approve or decline: https:\/\/www\.readoh\.co\.uk\/approve\?b=/);
  assert.match(lastEmail(), /Subject: I've received your call request/);
  assert.match(lastEmail(), /thanks for requesting a 30-minute intro call on Wednesday 6 January at 10:00 UK time/);
});

test('validation uses the spec wording', () => {
  reset();
  assert.throws(() => B.createRequest({ callType: 'intro_30', startUtc: '', email: 'nope' }, NOW), e => {
    assert.equal(e.errors.name, 'Enter your name');
    assert.equal(e.errors.email, 'Enter an email address in the correct format, like name@example.com');
    assert.equal(e.errors.topic, "Tell me briefly what you'd like to discuss");
    assert.equal(e.errors.consent, 'Tick the box to agree to the privacy notice');
    assert.equal(e.errors.startUtc, 'Choose a date and time');
    return e.status === 400;
  });
  assert.throws(() => book('2027-01-04T15:00:00Z'), e => e.status === 409, 'inside the notice period');
  assert.throws(() => book('2027-01-09T10:00:00Z'), e => e.status === 409, 'a Saturday');
});

test('approve: needs the token, creates the calendar event, emails the confirmation with an .ics', () => {
  reset();
  book('2027-01-06T10:00:00Z');
  const { id, token } = lastApprovalLink();
  assert.throws(() => B.approvalView(id, 'wrong'), e => e.status === 403);
  const view = B.approvalView(id, token, NOW);
  assert.equal(view.status, 'pending');
  assert.equal(view.clash.clash, false);
  assert.equal(view.slot.when, 'Wednesday 6 January, 10:00-10:30');
  const out = B.decide(id, token, { action: 'approve' }, NOW);
  assert.equal(out.message, 'Approved. Added to your calendar and confirmation sent to Sarah Thompson.');
  const cal = JSON.parse(fs.readFileSync(path.join(DATA, 'calendar.json'), 'utf8'));
  assert.equal(cal.length, 1);
  assert.match(lastEmail(), /Subject: Confirmed: 30-minute intro call with Ben Chiedu, Wednesday 6 January 10:00 UK time/);
  assert.ok(fs.readdirSync(OUTBOX).some(f => f.endsWith('.ics')));
  assert.throws(() => B.decide(id, token, { action: 'approve' }, NOW), e => e.status === 409);
  assert.throws(() => book('2027-01-06T10:00:00Z'), e => e.status === 409, 'approved slot stays booked');
});

test('a busy calendar event shows as a clash and blocks the slot for others', () => {
  reset();
  book('2027-01-06T10:00:00Z');
  fs.writeFileSync(path.join(DATA, 'busy.json'), JSON.stringify([{ title: 'Sprint review', start: '2027-01-06T10:00:00Z', end: '2027-01-06T11:00:00Z' }]));
  const { id, token } = lastApprovalLink();
  const view = B.approvalView(id, token, NOW);
  assert.deepEqual(view.clash, { clash: true, title: 'Sprint review', start: '10:00', end: '11:00' });
  assert.ok(!B.availability('intro_30', '2027-01', NOW).days['2027-01-06'].includes('2027-01-06T10:30:00.000Z'));
});

test('decline: emails up to three alternatives; the visitor picks one and it is confirmed straight away', () => {
  reset();
  book('2027-01-06T10:00:00Z');
  const { id, token } = lastApprovalLink();
  const out = B.decide(id, token, { action: 'decline', note: 'I am in workshops that morning.' }, NOW);
  assert.equal(out.message, 'Declined. Sarah Thompson has been sent a polite email with other times.');
  const mail = lastEmail();
  assert.match(mail, /Subject: About your call request for Wednesday 6 January/);
  assert.match(mail, /I am in workshops that morning\./);
  assert.equal((mail.match(/respond\?b=/g) || []).length, 3);
  const v = visitorLink(mail);
  const view = B.visitorView(v.id, v.token, NOW);
  assert.equal(view.suggestions.length, 3);
  const picked = B.visitorAction(v.id, v.token, { action: 'pick', slot: 1 }, NOW);
  assert.equal(picked.status, 'approved');
  assert.match(lastEmail(), /Subject: Confirmed:/);
  assert.match(smsLog(), /Confirmed: Sarah Thompson picked/);
});

test('suggest: holds the chosen times for 48 hours, then the request expires', () => {
  reset();
  book('2027-01-06T10:00:00Z');
  const { id, token } = lastApprovalLink();
  B.decide(id, token, { action: 'suggest', slots: ['2027-01-07T14:00:00Z', '2027-01-08T09:00:00Z'] }, NOW);
  assert.throws(() => book('2027-01-07T14:00:00Z'), e => e.status === 409, 'suggested time is held');
  assert.ok(B.availability('intro_30', '2027-01', NOW).days['2027-01-06'].includes('2027-01-06T10:00:00.000Z'), 'original slot released');
  B.sweep(new Date(+NOW + 49 * 3600e3));
  assert.match(lastEmail(), /Subject: Your call request has expired/);
  assert.ok(B.availability('intro_30', '2027-01', new Date(+NOW + 49 * 3600e3)).days['2027-01-07'].includes('2027-01-07T14:00:00.000Z'), 'hold released');
});

test('pending requests remind Ben after 12 hours and expire after 24, releasing the slot', () => {
  reset();
  book('2027-01-06T10:00:00Z');
  B.sweep(new Date(+NOW + 12 * 3600e3 + 1000));
  assert.match(smsLog(), /Reminder: Sarah Thompson's request for Wed 6 Jan, 10:00 is still pending/);
  B.sweep(new Date(+NOW + 24 * 3600e3 + 1000));
  assert.match(lastEmail(), /Hi Sarah, I'm sorry I wasn't able to confirm your request for Wednesday 6 January in time\./);
  const { id, token } = lastApprovalLink();
  assert.throws(() => B.decide(id, token, { action: 'approve' }, new Date(+NOW + 25 * 3600e3)), e => e.status === 409);
});

test('the visitor can cancel a confirmed call, which removes it from the calendar', () => {
  reset();
  book('2027-01-06T10:00:00Z');
  const { id, token } = lastApprovalLink();
  B.decide(id, token, { action: 'approve' }, NOW);
  const v = visitorLink(lastEmail());
  const out = B.visitorAction(v.id, v.token, { action: 'cancel' }, NOW);
  assert.equal(out.status, 'cancelled');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(DATA, 'calendar.json'), 'utf8')), []);
  assert.match(lastEmail(), /Subject: Cancelled:/);
  assert.ok(B.availability('intro_30', '2027-01', NOW).days['2027-01-06'].includes('2027-01-06T10:00:00.000Z'));
});
