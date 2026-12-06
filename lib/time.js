// UK time helpers. Everything is stored in UTC and shown in Europe/London, which handles GMT/BST automatically.
const TZ = 'Europe/London';

const partsFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short',
});

// Wall-clock parts of a UTC instant in London.
function londonParts(date) {
  const p = {};
  for (const { type, value } of partsFmt.formatToParts(date)) p[type] = value;
  return {
    year: +p.year, month: +p.month, day: +p.day, hour: +p.hour, minute: +p.minute, second: +p.second,
    weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday),
  };
}

// The UTC instant for a London wall-clock time.
function londonToUtc(year, month, day, hour = 0, minute = 0) {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const p = londonParts(new Date(guess));
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess;
  return new Date(guess - offset);
}

const dateKey = d => { const p = londonParts(d); return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`; };

const fmt = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...opts });
const longDate = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const time = fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const zoneName = fmt({ timeZoneName: 'short' });

// "GMT" or "BST" for that instant.
function zone(d) {
  const z = zoneName.formatToParts(d).find(p => p.type === 'timeZoneName').value;
  return z === 'GMT+1' ? 'BST' : z === 'GMT' ? 'GMT' : z;
}

module.exports = {
  TZ, londonParts, londonToUtc, dateKey, zone,
  longDate: d => longDate.format(d),           // Wednesday 14 January
  shortDate: d => shortDate.format(d),         // Wed 14 Jan
  time: d => time.format(d),                   // 10:00
  MIN: 60 * 1000, HOUR: 60 * 60 * 1000, DAY: 24 * 60 * 60 * 1000,
};
