// Readoh Consulting Services: static site plus the booking and enquiry API. No dependencies.
// Run with `npm start` (builds first). Environment: PORT, BASE_URL, BEN_SMS_TO, MEETING_URL, DATA_DIR.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const booking = require('./lib/booking');
const { load, save } = require('./lib/store');
const { sendEmail } = require('./lib/notify');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(__dirname, 'public');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.woff2': 'font/woff2',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' https://plausible.io; connect-src 'self' https://plausible.io; img-src 'self' data:; style-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

function send(res, status, body, type, extra = {}) {
  res.writeHead(status, { 'Content-Type': type, ...SECURITY_HEADERS, ...extra });
  res.end(body);
}
const json = (res, status, data) => send(res, status, JSON.stringify(data), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });

// ---------- Rate limit: 5 requests per IP per hour on each form ----------
const hits = new Map();
function rateLimited(req, bucket) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const key = bucket + ':' + ip;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter(t => now - t < 3600e3);
  if (recent.length >= booking.RULES.ratePerHour) return true;
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 32 * 1024) { reject(booking.httpError(413, 'Request too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(booking.httpError(400, 'Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

// ---------- Contact form ----------
const ENQUIRY_TYPES = ['Interim role', 'Health check', 'Advisory & coaching', 'Recruiter enquiry', 'Other'];
function createEnquiry(input) {
  const errors = {};
  const v = k => String(input[k] ?? '').trim();
  const name = v('name'), email = v('email'), organisation = v('organisation'), message = v('message'), enquiryType = v('enquiryType');
  if (!name) errors.name = 'Enter your name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter an email address in the correct format, like name@example.com';
  if (!organisation) errors.organisation = 'Enter your organisation';
  if (!ENQUIRY_TYPES.includes(enquiryType)) errors.enquiryType = 'Choose an enquiry type';
  if (!message) errors.message = "Tell me briefly what you'd like to discuss";
  if (message.length > 2000) errors.message = 'Your message must be 2,000 characters or fewer';
  if (input.consent !== true && input.consent !== 'on') errors.consent = 'Tick the box to agree to the privacy notice';
  if (Object.keys(errors).length) throw booking.httpError(400, 'Invalid enquiry', { errors });
  const ir35 = ['Inside', 'Outside', 'Not sure'].includes(v('ir35')) ? v('ir35') : null;
  const enquiry = {
    id: crypto.randomUUID(), created_at: new Date().toISOString(), name, email, phone: v('phone').slice(0, 40), organisation,
    enquiry_type: enquiryType, ir35, message,
    consent_at: new Date().toISOString(), consent_text_version: '1.0 (6 December 2026)',
  };
  const all = load('enquiries');
  all.push(enquiry);
  save('enquiries', all);
  sendEmail({
    to: 'ben@readoh.co.uk',
    subject: `New enquiry: ${enquiryType} from ${name}, ${organisation}`,
    text: `Name: ${name}\nEmail: ${email}\nPhone: ${enquiry.phone || 'not given'}\nOrganisation: ${organisation}\nEnquiry type: ${enquiryType}\nIR35 status: ${ir35 || 'not given'}\n\n${message}`,
  });
  return { firstName: name.split(/\s+/)[0] };
}

// ---------- API ----------
async function api(req, res, url) {
  const q = Object.fromEntries(url.searchParams);
  const route = `${req.method} ${url.pathname}`;
  // Honeypot: a filled hidden field means a bot. Pretend success, store nothing.
  const honeypot = body => body && String(body.website || '').trim() !== '';

  switch (route) {
    case 'GET /api/availability':
      return json(res, 200, booking.availability(q.callType || 'intro_30', q.month));
    case 'POST /api/bookings': {
      const body = await readJson(req);
      if (honeypot(body)) return json(res, 201, { firstName: 'there', when: '' });
      if (rateLimited(req, 'booking')) throw booking.httpError(429, 'Too many requests. Please try again later or email ben@readoh.co.uk.');
      const { visitorToken, ...out } = booking.createRequest(body);
      return json(res, 201, out);
    }
    case 'GET /api/approval':
      return json(res, 200, booking.approvalView(q.b, q.t));
    case 'POST /api/approval': {
      const body = await readJson(req);
      return json(res, 200, booking.decide(body.b, body.t, body));
    }
    case 'GET /api/respond':
      return json(res, 200, booking.visitorView(q.b, q.t));
    case 'POST /api/respond': {
      const body = await readJson(req);
      return json(res, 200, booking.visitorAction(body.b, body.t, body));
    }
    case 'POST /api/contact': {
      const body = await readJson(req);
      if (honeypot(body)) return json(res, 201, { firstName: 'there' });
      if (rateLimited(req, 'contact')) throw booking.httpError(429, 'Too many requests. Please try again later or email ben@readoh.co.uk.');
      return json(res, 201, createEnquiry(body));
    }
    default:
      throw booking.httpError(404, 'Not found');
  }
}

// ---------- Static files with clean URLs (/services -> public/services/index.html) ----------
function serveStatic(req, res, url) {
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch (e) { rel = '/'; }
  if (rel.length > 1 && rel.endsWith('/')) {
    res.writeHead(301, { Location: rel.slice(0, -1) + url.search });
    return res.end();
  }
  const base = path.normalize(path.join(PUBLIC, rel));
  if (!base.startsWith(PUBLIC)) return notFound(res);
  const candidates = [base, path.join(base, 'index.html')];
  for (const f of candidates) {
    if (fs.existsSync(f) && fs.statSync(f).isFile()) {
      const ext = path.extname(f).toLowerCase();
      const cache = ext === '.html' ? 'no-cache' : (rel.startsWith('/assets/') ? 'public, max-age=86400' : 'public, max-age=3600');
      res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': cache, ...SECURITY_HEADERS });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(f).pipe(res);
    }
  }
  return notFound(res);
}

function notFound(res) {
  send(res, 404, fs.readFileSync(path.join(PUBLIC, '404.html')), TYPES['.html']);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', 'text/plain');
    return serveStatic(req, res, url);
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    return json(res, status, { error: status === 500 ? 'Something went wrong.' : err.message, ...(err.errors ? { errors: err.errors } : {}), ...(err.code ? { code: err.code } : {}) });
  }
});

// Expire pending requests after 24 hours and remind Ben after 12, checked every minute.
setInterval(() => { try { booking.sweep(); } catch (e) { console.error(e); } }, 60 * 1000).unref();
booking.sweep();

server.listen(PORT, () => console.log(`Readoh Consulting Services running at http://localhost:${PORT}`));
