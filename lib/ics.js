// A minimal iCalendar (.ics) file for a confirmed call.
const pad = n => String(n).padStart(2, '0');
const stamp = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const escapeText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

// Lines longer than 75 octets are folded, as RFC 5545 requires.
const fold = line => line.length <= 74 ? line : line.match(/.{1,73}/g).join('\r\n ');

function icsFor({ uid, start, end, summary, description, url, organizerEmail, attendeeEmail, attendeeName, method = 'REQUEST', sequence = 0, status = 'CONFIRMED' }) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Readoh Consulting Services//Booking//EN',
    'CALSCALE:GREGORIAN',
    `METHOD:${method}`,
    'BEGIN:VEVENT',
    `UID:${uid}@readoh.co.uk`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SEQUENCE:${sequence}`,
    `STATUS:${status}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    url ? `URL:${url}` : null,
    url ? `LOCATION:${escapeText(url)}` : null,
    `ORGANIZER;CN=Ben Chiedu:mailto:${organizerEmail}`,
    `ATTENDEE;CN=${escapeText(attendeeName)};ROLE=REQ-PARTICIPANT;RSVP=TRUE:mailto:${attendeeEmail}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean).map(fold).join('\r\n') + '\r\n';
}

module.exports = { icsFor };
