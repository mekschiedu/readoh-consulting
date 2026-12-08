// Builds the static site: wraps each page in src/pages/ with the shared layout and writes it to public/.
// No dependencies. Usage: node build.js   (or npm run build)
const fs = require('fs');
const path = require('path');
const { icon } = require('./lib/icons');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'public');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));

// Static preview (GitHub Pages): BASE_PATH=/readoh-consulting STATIC_PREVIEW=1 node build.js
// Root-relative links get the base path, and the booking and contact forms run without the API.
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
const STATIC = process.env.STATIC_PREVIEW === '1';
const withBase = html => BASE ? html.replace(/(href|src)="\/(?!\/)/g, `$1="${BASE}/`) : html;

// Stylesheets and scripts get ?v=<content hash>, so a browser always fetches a changed file instead of an old copy.
const crypto = require('crypto');
const assetVersion = rel => {
  try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, 'public', rel))).digest('hex').slice(0, 10); }
  catch (e) { return null; }
};
const withVersions = html => html.replace(/(href|src)="(\/assets\/(?:css|js)\/[^"?]+)"/g, (m, attr, rel) => {
  const v = assetVersion(rel);
  return v ? `${attr}="${rel}?v=${v}"` : m;
});

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- Helpers shared by every page ----------
// A fact the spec leaves open shows as its [square-bracket placeholder] until site.config.json fills it in.
const ph = text => `<span class="ph">[${text}]</span>`;
// Main points: the figures in a line of copy (percentages, years, team sizes, time frames) stand out as highlights.
const FIGURES = /(\d+% to \d+%|\d+%|\d+\+ (?:years|engineers)|around twenty people|zero critical incidents|within (?:two|8) (?:days|weeks|months))/g;
const hl = text => String(text).replace(FIGURES, '<strong class="hl">$1</strong>');
// Supporting detail sits in an expander, closed by default, so each section leads with its main point.
const expander = (title, body, cls = '') =>
  `<details class="accordion${cls ? ' ' + cls : ''}"><summary>${title}${icon('chevron-down')}</summary><div class="accordion-body">${body}</div></details>`;
const academyHref = config.academyUrl || config.academyUrlForStaging || '#';
const linkedinHref = config.linkedinUrl || '#';

const c = {
  config, esc, ph, icon, hl, expander,
  year: new Date().getFullYear(),
  emailLink: (label = config.email) => `<a href="mailto:${config.email}">${label}</a>`,
  phoneLink: () => config.phone
    ? `<a href="tel:${config.phone.replace(/[^+\d]/g, '').replace('(0)', '')}">${esc(config.phone)}</a>`
    : `<span class="ph">+44 (0)7XXX XXX XXX</span>`,
  webLink: () => `<a href="${config.siteUrl}">www.readoh.co.uk</a>`,
  linkedinLink: (label = 'LinkedIn') => config.linkedinUrl
    ? `<a href="${linkedinHref}" target="_blank" rel="noopener" data-event="linkedin_click">${label}${icon('external-link', 'icon icon-ext')}<span class="visually-hidden"> (opens in new tab)</span></a>`
    : `${label} ${ph('LinkedIn URL')}`,
  availableFrom: () => config.availableFrom ? `Available from ${esc(config.availableFrom)}` : ph('Available from: date'),
  academyLink: (label = 'Readoh Academy') =>
    `<a href="${academyHref}" target="_blank" rel="noopener" data-event="career_academy_click" data-sister-site>${label}${icon('external-link', 'icon icon-ext')}<span class="visually-hidden"> (opens in new tab)</span></a>`,
  bookButton: (label = 'Book a 30-minute intro call', where = 'page', cls = 'btn btn-primary') =>
    `<a class="${cls}" href="/book" data-event="book_call_click" data-location="${where}">${label}</a>`,
  ir35Badge: () => `<span class="badge-ir35">${icon('check-circle')}Available for contracts inside or outside IR35</span>`,
};

// ---------- Layout ----------
const NAV = [
  ['home', '/', 'Home'],
  ['services', '/services', 'Services'],
  ['how', '/how-it-works', 'How it works'],
  ['about', '/about', 'About Ben'],
  ['career', null, 'Career'],
  ['contact', '/contact', 'Contact'],
];

function logo(where) {
  return `<a class="brand" href="/">
        <img class="brand-icon" src="/assets/img/readoh-icon-96.png" alt="" width="36" height="36">
        <span class="brand-text" aria-hidden="true"><span class="brand-word">Read<span class="oh">oh</span></span><span class="brand-desc">Consulting Services</span></span>
        <span class="visually-hidden">Readoh Consulting Services home</span>
      </a>`;
}

function navItems(current, inDrawer) {
  return NAV.map(([key, href, label]) => {
    if (key === 'career') {
      const card = inDrawer ? '' : `
            <div class="career-card" role="tooltip" id="career-tip">
              <span class="academy-word">Read<span class="oh">oh</span> <span class="academy">Academy</span></span>
              <span class="career-copy">Readoh Academy, a Readoh sister brand. Career-skills learning for delivery and technology professionals.</span>
              <span class="career-visit">Visit Readoh Academy ${icon('external-link', 'icon icon-ext')}</span>
            </div>`;
      return `<li class="nav-career">
            <a href="${academyHref}" target="_blank" rel="noopener" data-event="career_academy_click" data-sister-site aria-label="Career: Readoh Academy, a Readoh sister brand (opens in new tab)"${inDrawer ? '' : ' aria-describedby="career-tip"'}>Career${icon('external-link', 'icon icon-ext')}</a>${card}
          </li>`;
    }
    const cur = key === current ? ' aria-current="page"' : '';
    return `<li><a href="${href}"${cur}>${label}</a></li>`;
  }).join('\n          ');
}

function layout(page, body) {
  const url = config.siteUrl + (page.path === '/' ? '/' : page.path);
  const jsonld = page.jsonld ? `\n  <script type="application/ld+json">\n${JSON.stringify(page.jsonld, null, 2)}\n  </script>` : '';
  const analytics = config.plausibleDomain
    ? `\n  <script defer data-domain="${config.plausibleDomain}" src="https://plausible.io/js/script.js"></script>` : '';
  const scripts = (page.scripts || []).map(s => `\n  <script src="${s}" defer></script>`).join('');
  return `<!DOCTYPE html>
<html lang="en-GB" class="dark"${STATIC ? ` data-static-preview data-base="${BASE}"` : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  ${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
  <meta name="theme-color" content="#0f172a">
  <meta property="og:site_name" content="Readoh Consulting Services">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${config.siteUrl}/assets/img/readoh-consulting-share.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="en_GB">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(page.title)}">
  <meta name="twitter:description" content="${esc(page.description)}">
  <meta name="twitter:image" content="${config.siteUrl}/assets/img/readoh-consulting-share.png">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/poppins-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>
  <script src="/assets/js/theme.js"></script>
  <link rel="stylesheet" href="/assets/css/site.css">${page.semantic ? `
  <link rel="stylesheet" href="/assets/vendor/semantic-ui/semantic-graphics.min.css">
  <link rel="stylesheet" href="/assets/css/semantic-theme.css">` : ''}${jsonld}${analytics}
  <script src="/assets/js/site.js" defer></script>${scripts}
</head>
<body class="${page.bottomBar ? 'has-bottom-bar' : 'no-bottom-bar'}">
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="site-header" id="top">
    <div class="container header-inner">
      ${logo('header')}
      <nav class="site-nav" aria-label="Main">
        <ul>
          ${navItems(page.nav, false)}
        </ul>
      </nav>
      <div class="header-actions">
        <button type="button" class="theme-toggle" data-theme-toggle aria-label="Switch to light theme" title="Switch to light theme">
          <svg class="icon-moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
          <svg class="icon-sun" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.5" stroke="none"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" fill="none"/></svg>
        </button>
        <a class="btn btn-primary btn-header" href="/book" data-event="book_call_click" data-location="header"${page.nav === 'book' ? ' aria-current="page"' : ''}>Let's talk</a>
        <button type="button" class="menu-button" aria-expanded="false" aria-controls="nav-drawer">${icon('menu')}<span class="visually-hidden">Menu</span></button>
      </div>
    </div>
  </header>

  <div class="drawer-backdrop" hidden></div>
  <div class="drawer" id="nav-drawer" role="dialog" aria-modal="true" aria-label="Menu" hidden>
    <div class="drawer-head">
      ${logo('drawer')}
      <button type="button" class="drawer-close">${icon('x')}<span class="visually-hidden">Close menu</span></button>
    </div>
    <nav aria-label="Main">
      <ul>
          ${navItems(page.nav, true)}
      </ul>
    </nav>
    <a class="btn btn-primary btn-block" href="/book" data-event="book_call_click" data-location="drawer">Let's talk</a>
  </div>

  <main id="main" tabindex="-1">${STATIC && page.previewNote ? `
    <div class="container"><p class="preview-note" role="note">${icon('alert-circle')}<span>${page.previewNote}</span></p></div>` : ''}
${body}
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-col footer-brand">
        ${logo('footer')}
        <p>Delivery leadership, release assurance and agile coaching for technology, public sector and financial services programmes.</p>
        <p class="endorse">Readoh Consulting Services, a Readoh company.</p>
      </div>
      <nav class="footer-col" aria-labelledby="f-explore">
        <h2 class="footer-h" id="f-explore">Explore</h2>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/services">Services</a></li>
          <li><a href="/how-it-works">How it works</a></li>
          <li><a href="/about">About Ben</a></li>
          <li><a href="/contact">Contact</a></li>
          <li><a href="/book" data-event="book_call_click" data-location="footer">Book a call</a></li>
        </ul>
      </nav>
      <div class="footer-col">
        <h2 class="footer-h">Get in touch</h2>
        <ul class="contact-list">
          <li>${icon('mail')}${c.emailLink()}</li>
          <li>${icon('phone')}${c.phoneLink()}</li>
          <li>${icon('globe')}${c.webLink()}</li>
          <li>${icon('link')}${c.linkedinLink()}</li>
          <li>${icon('map-pin')}<span>Based in Salford, working across the UK</span></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2 class="footer-h">The Readoh family</h2>
        <p>${c.academyLink()} <span class="muted">(a Readoh sister brand: career-skills learning)</span></p>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span data-year>${c.year}</span> Readoh. All rights reserved.</p>
      <ul>
        <li><a href="/privacy">Privacy</a></li>
        <li><a href="/cookies">Cookies</a></li>
        <li><a href="/accessibility">Accessibility</a></li>
      </ul>
      <p class="cookie-note">This site uses only essential cookies. No tracking. <a href="/cookies">Cookie policy</a>.</p>
    </div>
  </footer>
${page.bottomBar ? `
  <div class="bottom-bar" role="region" aria-label="Book a call">
    <a class="btn btn-primary btn-block" href="/book" data-event="book_call_click" data-location="bottom-bar">Book a call</a>
  </div>` : ''}
</body>
</html>
`;
}

// ---------- Build ----------
function outFile(p) {
  if (p === '/') return path.join(OUT, 'index.html');
  if (p === '/404') return path.join(OUT, '404.html');
  return path.join(OUT, p.slice(1), 'index.html');
}

const pagesDir = path.join(ROOT, 'src', 'pages');
const pages = fs.readdirSync(pagesDir).filter(f => f.endsWith('.js')).map(f => require(path.join(pagesDir, f)));
const sitemap = [];
for (const page of pages) {
  const html = withBase(withVersions(layout(page, page.body(c))));
  const file = outFile(page.path);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  if (!page.noindex) sitemap.push(page.path);
  console.log('wrote', path.relative(ROOT, file));
}

fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.sort().map(p => `  <url><loc>${config.siteUrl}${p === '/' ? '/' : p}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *
Disallow: /approve
Disallow: /api/
Sitemap: ${config.siteUrl}/sitemap.xml
`);
fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({
  name: 'Readoh Consulting Services', short_name: 'Readoh', start_url: BASE + '/', display: 'standalone',
  background_color: '#0f172a', theme_color: '#0f172a',
  icons: [
    { src: BASE + '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: BASE + '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
  ],
}, null, 2) + '\n');
console.log('wrote sitemap.xml, robots.txt, site.webmanifest');
