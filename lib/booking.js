// Request-and-approve booking (spec Sections 9 and 10).
//
// Availability = working windows, minus busy calendar events, minus pending and confirmed bookings, with a
// 15-minute buffer either side, 24 hours' minimum notice and a 6-week horizon. A submitted request holds its slot
// as "pending" for 24 hours while Ben approves, declines or suggests other times from his phone.
const crypto = require('crypto');
const { load, save } = require('./store');
const { sendEmail, sendSms } = require('./notify');
const { icsFor } = require('./ics');
const T = require('./time');

const RULES = {
  // [confirm windows] with Ben: Mon-Fri 09:00-17:30 UK is the spec's example.
  windows: { 1: ['09:00', '17:30'], 2: ['09:00', '17:30'], 3: ['09:00', '17:30'], 4: ['09:00', '17:30'], 5: ['09:00', '17:30'] },
  step: 30 * T.MIN,
  buffer: 15 * T.MIN,
  notice: 24 * T.HOUR,
  horizon: 42 * T.DAY,
  pendingFor: 24 * T.HOUR,
  remindAfter: 12 * T.HOUR,
  suggestionHold: 48 * T.HOUR,
  ratePerHour: 5,
};

const CALL_TYPES = {
  intro_30: { minutes: 30, label: '30-minute intro call', short: '30-min intro call' },
  discussion_45: { minutes: 45, label: '45-minute delivery discussion', short: '45-min delivery discussion' },
};

const CONSENT_VERSION = '1.0 (6 December 2026)';
const CONSENT_TEXT = 'I agree to Readoh Consulting Services using these details to respond to my booking request, as described in the privacy notice.';
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const MEETING_URL = process.env.MEETING_URL || null; // a Teams link from Microsoft Graph once connected

const newToken = () => crypto.randomBytes(24).toString('base64url');
const hash = t => crypto.createHash('sha256').update(String(t)).digest('hex');
const sameHash = (token, h) => !!token && !!h && crypto.timingSafeEqual(Buffer.from(hash(token)), Buffer.from(h));
const firstName = name => String(name).trim().split(/\s+/)[0];

// ---------- Data ----------
const bookings = () => load('bookings');
const saveBookings = b => save('bookings', b);
// Ben's calendar. Until Microsoft Graph free/busy is connected, busy.json stands in for it and approved calls are
// added to calendar.json, which counts as busy too.
const calendarEvents = () => [...load('busy'), ...load('calendar')].map(e => ({ ...e, start: new Date(e.start), end: new Date(e.end) }));

const overlaps = (s1, e1, s2, e2) => s1 < e2 && e1 > s2;

// Everything that blocks a slot: calendar events, pending and approved bookings, and held suggestions.
function blocked(now = new Date(), exceptId = null) {
  const out = calendarEvents().map(e => ({ start: e.start, end: e.end }));
  for (const b of bookings()) {
    if (b.id === exceptId) continue;
    if (b.status === 'pending') out.push({ start: new Date(b.start_utc), end: new Date(b.end_utc) });
    if (b.status === 'rescheduled' && new Date(b.suggestions_held_until) > now) {
      for (const s of b.suggested_slots) out.push({ start: new Date(s), end: new Date(+new Date(s) + CALL_TYPES[b.call_type].minutes * T.MIN) });
    }
    // Approved calls are in calendar.json already.
  }
  return out;
}

function isFree(start, minutes, busy, now = new Date()) {
  const end = new Date(+start + minutes * T.MIN);
  if (+start < +now + RULES.notice || +start > +now + RULES.horizon) return false;
  const p = T.londonParts(start);
  const win = RULES.windows[p.weekday];
  if (!win) return false;
  const [oh, om] = win[0].split(':').map(Number);
  const [ch, cm] = win[1].split(':').map(Number);
  const open = T.londonToUtc(p.year, p.month, p.day, oh, om);
  const close = T.londonToUtc(p.year, p.month, p.day, ch, cm);
  if (start < open || end > close) return false;
  return !busy.some(b => overlaps(+start - RULES.buffer, +end + RULES.buffer, +b.start, +b.end));
}

// Free start times between two instants, in UTC.
function freeSlots(callType, from, to, { now = new Date(), exceptId = null } = {}) {
  const minutes = CALL_TYPES[callType].minutes;
  const busy = blocked(now, exceptId);
  const out = [];
  const first = T.londonParts(from);
  for (let day = T.londonToUtc(first.year, first.month, first.day); day < to; day = new Date(+day + T.DAY + 2 * T.HOUR)) {
    const p = T.londonParts(day);
    const win = RULES.windows[p.weekday];
    day = T.londonToUtc(p.year, p.month, p.day); // back to London midnight (the +2 h step survives clock changes)
    if (!win) continue;
    const [oh, om] = win[0].split(':').map(Number);
    for (let s = T.londonToUtc(p.year, p.month, p.day, oh, om); ; s = new Date(+s + RULES.step)) {
      if (T.dateKey(s) !== T.dateKey(day)) break;
      const [ch, cm] = win[1].split(':').map(Number);
      if (+s + minutes * T.MIN > +T.londonToUtc(p.year, p.month, p.day, ch, cm)) break;
      if (s >= from && s < to && isFree(s, minutes, busy, now)) out.push(s);
    }
  }
  return out;
}

// Slots for one London calendar month, grouped by date: { '2027-01-12': ['2027-01-12T11:00:00.000Z', ...] }.
function availability(callType, month, now = new Date()) {
  if (!CALL_TYPES[callType]) throw httpError(400, 'Unknown call type');
  const [y, m] = String(month).split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) throw httpError(400, 'Month must look like 2027-01');
  const from = T.londonToUtc(y, m, 1);
  const to = m === 12 ? T.londonToUtc(y + 1, 1, 1) : T.londonToUtc(y, m + 1, 1);
  const days = {};
  for (const s of freeSlots(callType, from, to, { now })) (days[T.dateKey(s)] ||= []).push(s.toISOString());
  const nowP = T.londonParts(now);
  const last = T.londonParts(new Date(+now + RULES.horizon));
  return {
    month: `${y}-${String(m).padStart(2, '0')}`,
    timezone: T.TZ,
    minMonth: `${nowP.year}-${String(nowP.month).padStart(2, '0')}`,
    maxMonth: `${last.year}-${String(last.month).padStart(2, '0')}`,
    days,
  };
}

// ---------- Helpers ----------
function httpError(status, message, extra = {}) { return Object.assign(new Error(message), { status, ...extra }); }

const whenText = d => `${T.longDate(d)}, ${T.time(d)} UK time`;
const signature = 'Ben Chiedu · Readoh Consulting Services, a Readoh company';

function validateDetails(input) {
  const errors = {};
  const clean = k => String(input[k] ?? '').trim();
  const name = clean('name'), email = clean('email'), organisation = clean('organisation'), topic = clean('topic');
  if (!name) errors.name = 'Enter your name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter an email address in the correct format, like name@example.com';
  if (!organisation) errors.organisation = 'Enter your organisation';
  if (!topic) errors.topic = "Tell me briefly what you'd like to discuss";
  if (topic.length > 1000) errors.topic = 'What you would like to discuss must be 1,000 characters or fewer';
  if (input.consent !== true && input.consent !== 'on') errors.consent = 'Tick the box to agree to the privacy notice';
  return { errors, values: { name: name.slice(0, 120), email: email.slice(0, 200), phone: clean('phone').slice(0, 40), organisation: organisation.slice(0, 160), role: clean('role').slice(0, 120), topic } };
}

// ---------- Visitor: request a slot ----------
function createRequest(input, now = new Date()) {
  const callType = CALL_TYPES[input.callType] ? input.callType : null;
  const { errors, values } = validateDetails(input);
  if (!callType) errors.callType = 'Choose a call type';
  const start = new Date(input.startUtc);
  if (!input.startUtc || isNaN(start)) errors.startUtc = 'Choose a date and time';
  if (Object.keys(errors).length) throw httpError(400, 'Invalid request', { errors });

  const minutes = CALL_TYPES[callType].minutes;
  if (!isFree(start, minutes, blocked(now), now)) {
    throw httpError(409, 'Sorry, that time has just been requested by someone else. Please pick another.', { code: 'slot_taken' });
  }
  const approvalToken = newToken();
  const visitorToken = newToken();
  const booking = {
    id: crypto.randomUUID(),
    call_type: callType,
    start_utc: start.toISOString(),
    end_utc: new Date(+start + minutes * T.MIN).toISOString(),
    status: 'pending',
    ...values,
    consent_at: now.toISOString(),
    consent_text_version: CONSENT_VERSION,
    consent_text: CONSENT_TEXT,
    created_at: now.toISOString(),
    expires_at: new Date(+now + RULES.pendingFor).toISOString(),
    reminded_at: null,
    decision_at: null, decision_note: null, calendar_event_id: null, meeting_url: null,
    suggested_slots: [], suggestions_held_until: null,
    approval_token_hash: hash(approvalToken),
    visitor_token_hash: hash(visitorToken),
  };
  const all = bookings();
  all.push(booking);
  saveBookings(all);

  const type = CALL_TYPES[callType];
  sendEmail({
    to: values.email,
    subject: "I've received your call request",
    text: `Hi ${firstName(values.name)}, thanks for requesting a ${type.label} on ${T.longDate(start)} at ${T.time(start)} UK time. I'll review it and confirm by email within one working day.\n\n${signature}`,
  });
  sendSms(`New booking request: ${values.name}${values.role || values.organisation ? ` (${[values.role, values.organisation].filter(Boolean).join(', ')})` : ''} wants a ${type.short} on ${T.shortDate(start)}, ${T.time(start)}. Tap to approve or decline: ${BASE_URL}/approve?b=${booking.id}&t=${approvalToken}`);

  return { id: booking.id, firstName: firstName(values.name), when: whenText(start), visitorToken };
}

// ---------- Ben: approve, decline, suggest ----------
function findBooking(id) {
  const all = bookings();
  const b = all.find(x => x.id === id);
  if (!b) throw httpError(404, 'This booking request could not be found.');
  return { all, b };
}

function checkApproval(b, token) {
  if (!sameHash(token, b.approval_token_hash)) throw httpError(403, 'This link is not valid. Use the latest link from the text message.');
}

function clashFor(b) {
  const s = new Date(b.start_utc), e = new Date(b.end_utc);
  const hit = calendarEvents().find(ev => ev.id !== b.calendar_event_id && overlaps(+s, +e, +ev.start, +ev.end));
  return hit ? { clash: true, title: hit.title || 'Busy', start: T.time(hit.start), end: T.time(hit.end) } : { clash: false };
}

function approvalView(id, token, now = new Date()) {
  const { b } = findBooking(id);
  checkApproval(b, token);
  const start = new Date(b.start_utc);
  const type = CALL_TYPES[b.call_type];
  const free = b.status === 'pending'
    ? freeSlots(b.call_type, new Date(+now + RULES.notice), new Date(+now + 14 * T.DAY), { now, exceptId: b.id }).slice(0, 40)
    : [];
  return {
    id: b.id, status: b.status,
    expiresInMs: Math.max(0, +new Date(b.expires_at) - +now),
    visitor: { name: b.name, role: b.role, organisation: b.organisation, email: b.email, phone: b.phone, topic: b.topic },
    slot: { callType: type.label, when: `${T.longDate(start)}, ${T.time(start)}-${T.time(new Date(b.end_utc))}`, zone: T.zone(start), minutes: type.minutes },
    clash: clashFor(b),
    freeSlots: free.map(s => ({ start: s.toISOString(), label: `${T.shortDate(s)}, ${T.time(s)}` })),
    decisionNote: b.decision_note,
  };
}

function addCalendarEvent(b) {
  const events = load('calendar');
  const id = crypto.randomUUID();
  events.push({ id, booking_id: b.id, title: `${CALL_TYPES[b.call_type].label}: ${b.name} (${b.organisation})`, start: b.start_utc, end: b.end_utc });
  save('calendar', events);
  return id;
}

function removeCalendarEvent(eventId) {
  save('calendar', load('calendar').filter(e => e.id !== eventId));
}

function confirmBooking(b, now) {
  const start = new Date(b.start_utc);
  const type = CALL_TYPES[b.call_type];
  b.status = 'approved';
  b.decision_at = now.toISOString();
  b.calendar_event_id = addCalendarEvent(b);
  b.meeting_url = MEETING_URL;
  const visitorToken = newToken();
  b.visitor_token_hash = hash(visitorToken);
  const manage = `${BASE_URL}/book/respond?b=${b.id}&t=${visitorToken}`;
  const ics = icsFor({
    uid: b.id, start, end: new Date(b.end_utc),
    summary: `${type.label} with Ben Chiedu`,
    description: `${type.label} with Ben Chiedu, Readoh Consulting Services.${b.meeting_url ? `\nJoin on Microsoft Teams: ${b.meeting_url}` : ''}\nChange or cancel: ${manage}`,
    url: b.meeting_url, organizerEmail: 'ben@readoh.co.uk', attendeeEmail: b.email, attendeeName: b.name,
  });
  sendEmail({
    to: b.email,
    subject: `Confirmed: ${type.label} with Ben Chiedu, ${T.longDate(start)} ${T.time(start)} UK time`,
    text: `Hi ${firstName(b.name)}, I'm looking forward to speaking with you. Your call with me is confirmed for ${T.longDate(start)} at ${T.time(start)} UK time. The Microsoft Teams link and a calendar file (.ics) are attached. If you need to change the time, reply to this email or use this link: ${manage}\n\nTeams link: ${b.meeting_url || '[created when Microsoft Graph is connected]'}\n\nBen`,
    attachments: [{ filename: 'call-with-ben-chiedu.ics', content: ics }],
  });
}

function alternativesEmail(b, slots, note) {
  const start = new Date(b.start_utc);
  const visitorToken = newToken();
  b.visitor_token_hash = hash(visitorToken);
  const links = slots.map((s, i) => `${T.shortDate(new Date(s))}, ${T.time(new Date(s))} UK time: ${BASE_URL}/book/respond?b=${b.id}&t=${visitorToken}&slot=${i}`);
  sendEmail({
    to: b.email,
    subject: `About your call request for ${T.longDate(start)}`,
    text: `Hi ${firstName(b.name)}, thank you for getting in touch. Unfortunately I can't make ${T.longDate(start)} at ${T.time(start)}.${note ? `\n\n${note}\n` : ''} Here are some times that do work for me:\n\n${links.join('\n')}\n\nPick one and it's confirmed straight away, or reply and I'll find another time that suits you. Ben`,
  });
}

function decide(id, token, { action, note, slots }, now = new Date()) {
  const { all, b } = findBooking(id);
  checkApproval(b, token);
  const name = b.name;

  if (action === 'cancel') {
    if (b.status !== 'approved') throw httpError(409, 'Only a confirmed call can be cancelled.');
    cancel(b, 'Ben', now);
    saveBookings(all);
    return { status: b.status, message: `Cancelled. ${name} has been told by email and the event is off your calendar.` };
  }
  if (b.status !== 'pending') throw httpError(409, `This request is already ${b.status}.`);
  if (new Date(b.expires_at) <= now) throw httpError(409, 'This request has expired.');
  b.decision_note = note ? String(note).slice(0, 500) : null;

  if (action === 'approve') {
    confirmBooking(b, now);
    saveBookings(all);
    return { status: b.status, message: `Approved. Added to your calendar and confirmation sent to ${name}.` };
  }
  if (action === 'decline') {
    b.status = 'declined';
    b.decision_at = now.toISOString();
    const alternatives = freeSlots(b.call_type, now, new Date(+now + 14 * T.DAY), { now, exceptId: b.id }).slice(0, 3).map(d => d.toISOString());
    b.suggested_slots = alternatives;
    alternativesEmail(b, alternatives, b.decision_note);
    saveBookings(all);
    return { status: b.status, message: `Declined. ${name} has been sent a polite email with other times.` };
  }
  if (action === 'suggest') {
    const picked = (Array.isArray(slots) ? slots : []).slice(0, 3).map(s => new Date(s)).filter(d => !isNaN(d));
    if (!picked.length) throw httpError(400, 'Pick at least one time to suggest.');
    const busy = blocked(now, b.id);
    if (picked.some(s => !isFree(s, CALL_TYPES[b.call_type].minutes, busy, now))) throw httpError(409, 'One of those times is no longer free. Pick again.');
    b.status = 'rescheduled';
    b.decision_at = now.toISOString();
    b.suggested_slots = picked.map(d => d.toISOString());
    b.suggestions_held_until = new Date(+now + RULES.suggestionHold).toISOString();
    alternativesEmail(b, b.suggested_slots, b.decision_note);
    saveBookings(all);
    return { status: b.status, message: `Sent. ${name} can pick one of your ${picked.length === 1 ? 'time' : picked.length + ' times'}; they're held for 48 hours.` };
  }
  throw httpError(400, 'Unknown action');
}

// ---------- Visitor: pick a suggested time, or cancel ----------
function visitorView(id, token, now = new Date()) {
  const { b } = findBooking(id);
  if (!sameHash(token, b.visitor_token_hash)) throw httpError(403, 'This link is not valid or has been replaced by a newer one.');
  const start = new Date(b.start_utc);
  return {
    status: b.status,
    firstName: firstName(b.name),
    callType: CALL_TYPES[b.call_type].label,
    when: whenText(start),
    upcoming: start > now,
    suggestions: (b.status === 'declined' || b.status === 'rescheduled')
      ? b.suggested_slots.map((s, i) => ({ index: i, label: whenText(new Date(s)) })) : [],
  };
}

function visitorAction(id, token, { action, slot }, now = new Date()) {
  const { all, b } = findBooking(id);
  if (!sameHash(token, b.visitor_token_hash)) throw httpError(403, 'This link is not valid or has been replaced by a newer one.');
  if (action === 'pick') {
    if (b.status !== 'declined' && b.status !== 'rescheduled') throw httpError(409, `This request is already ${b.status}.`);
    const chosen = b.suggested_slots[Number(slot)];
    if (!chosen) throw httpError(400, 'That time is not one of the suggestions.');
    const start = new Date(chosen);
    const minutes = CALL_TYPES[b.call_type].minutes;
    if (!isFree(start, minutes, blocked(now, b.id), now)) {
      throw httpError(409, 'Sorry, that time is no longer free. Please choose another time.', { code: 'slot_taken' });
    }
    b.start_utc = start.toISOString();
    b.end_utc = new Date(+start + minutes * T.MIN).toISOString();
    b.suggested_slots = [];
    b.suggestions_held_until = null;
    confirmBooking(b, now);
    saveBookings(all);
    sendSms(`Confirmed: ${b.name} picked ${T.shortDate(start)}, ${T.time(start)} for a ${CALL_TYPES[b.call_type].short}. It's in your calendar.`);
    return { status: b.status, message: `Thanks, ${firstName(b.name)}. Your call is confirmed for ${whenText(start)}. I've emailed you the details and a calendar invite.` };
  }
  if (action === 'cancel') {
    if (b.status !== 'approved' && b.status !== 'pending') throw httpError(409, `This call is already ${b.status}.`);
    cancel(b, 'visitor', now);
    saveBookings(all);
    return { status: b.status, message: 'Your call is cancelled. Thank you for letting me know.' };
  }
  throw httpError(400, 'Unknown action');
}

function cancel(b, by, now) {
  const start = new Date(b.start_utc);
  const type = CALL_TYPES[b.call_type];
  const wasApproved = b.status === 'approved';
  b.status = 'cancelled';
  b.decision_at = now.toISOString();
  if (b.calendar_event_id) removeCalendarEvent(b.calendar_event_id);
  sendEmail({
    to: b.email,
    subject: `Cancelled: ${type.label} with Ben Chiedu, ${T.longDate(start)} ${T.time(start)} UK time`,
    text: by === 'visitor'
      ? `Hi ${firstName(b.name)}, your ${type.label} on ${T.longDate(start)} at ${T.time(start)} UK time is cancelled. If you'd like to talk another time, choose a slot at www.readoh.co.uk/book. Ben`
      : `Hi ${firstName(b.name)}, I'm sorry, I have to cancel our ${type.label} on ${T.longDate(start)} at ${T.time(start)} UK time. Please choose another slot at www.readoh.co.uk/book, or reply to this email and I'll find a time that suits you. Ben`,
    attachments: wasApproved ? [{ filename: 'cancelled-call.ics', content: icsFor({ uid: b.id, start, end: new Date(b.end_utc), summary: `${type.label} with Ben Chiedu (cancelled)`, description: 'This call has been cancelled.', organizerEmail: 'ben@readoh.co.uk', attendeeEmail: b.email, attendeeName: b.name, method: 'CANCEL', sequence: 1, status: 'CANCELLED' }) }] : [],
  });
  if (by === 'visitor') sendSms(`Cancelled: ${b.name} cancelled the ${type.short} on ${T.shortDate(start)}, ${T.time(start)}.`);
}

// ---------- Scheduled: expiries and reminders ----------
function sweep(now = new Date()) {
  const all = bookings();
  let changed = false;
  for (const b of all) {
    if (b.status === 'pending' && new Date(b.expires_at) <= now) {
      b.status = 'expired';
      changed = true;
      sendEmail({
        to: b.email,
        subject: 'Your call request has expired',
        text: `Hi ${firstName(b.name)}, I'm sorry I wasn't able to confirm your request for ${T.longDate(new Date(b.start_utc))} in time. Please choose another slot at www.readoh.co.uk/book, or email me at ben@readoh.co.uk. Ben`,
      });
      sendSms(`Expired: the request from ${b.name} for ${T.shortDate(new Date(b.start_utc))} has expired and the slot is free again.`);
    } else if (b.status === 'pending' && !b.reminded_at && +now - +new Date(b.created_at) >= RULES.remindAfter) {
      b.reminded_at = now.toISOString();
      changed = true;
      sendSms(`Reminder: ${b.name}'s request for ${T.shortDate(new Date(b.start_utc))}, ${T.time(new Date(b.start_utc))} is still pending and expires in about 12 hours. Use the link in the first text to respond.`);
    } else if (b.status === 'rescheduled' && new Date(b.suggestions_held_until) <= now) {
      b.status = 'expired';
      changed = true;
      sendEmail({
        to: b.email,
        subject: 'Your call request has expired',
        text: `Hi ${firstName(b.name)}, I'm sorry I wasn't able to confirm your request for ${T.longDate(new Date(b.start_utc))} in time. Please choose another slot at www.readoh.co.uk/book, or email me at ben@readoh.co.uk. Ben`,
      });
    }
  }
  if (changed) saveBookings(all);
}

module.exports = { RULES, CALL_TYPES, availability, freeSlots, createRequest, approvalView, decide, visitorView, visitorAction, sweep, validateDetails, httpError };
