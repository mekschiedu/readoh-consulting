// A tiny JSON-file store for bookings, enquiries and the calendar. One process, synchronous writes, so the
// overlap check and the insert happen together (the spec's "unique constraint on overlapping active bookings").
// Swap for Postgres (Supabase, UK/EU region) in production; the shapes match the spec's booking_request table.
const fs = require('fs');
const path = require('path');

const DATA = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA, { recursive: true });

function file(name) { return path.join(DATA, name + '.json'); }

function load(name, fallback = []) {
  try { return JSON.parse(fs.readFileSync(file(name), 'utf8')); } catch (e) { return fallback; }
}

function save(name, value) {
  const f = file(name);
  fs.writeFileSync(f + '.tmp', JSON.stringify(value, null, 2));
  fs.renameSync(f + '.tmp', f);
}

module.exports = { DATA, load, save };
