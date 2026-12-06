// Cookie policy (Section 13): only essential cookies, cookie-free analytics, so no consent banner.
const { legalPage } = require('../content/legal');

module.exports = legalPage({
  path: '/cookies',
  title: 'Cookie policy | Readoh Consulting Services',
  description: 'This site uses only essential cookies. No tracking.',
  heading: 'Cookie policy',
  body: c => `
        <p class="lead">This site uses only essential cookies. No tracking.</p>

        <h2>What this site stores</h2>
        <p>This site sets no cookies. Your browser may keep the pages in its cache to load them faster, which you control in your browser settings.</p>

        <h2>Analytics</h2>
        <p>${c.config.plausibleDomain
          ? 'I count page visits and a few actions, such as clicks on "Book a call", with Plausible Analytics, which sets no cookies and doesn\'t collect personal data or track you across sites.'
          : 'This site has no analytics. If I add them, I will use a cookie-free, privacy-friendly service that doesn\'t collect personal data or track you across sites, so no cookie banner is needed.'}</p>

        <h2>If this changes</h2>
        <p>If I ever add a non-essential cookie, I'll ask first with a banner that has equal "Accept" and "Reject" buttons and nothing ticked in advance, and add a "Cookie settings" link to the footer.</p>

        <p>Questions? Email me at ${c.emailLink()}. More detail is in the <a href="/privacy">privacy notice</a>.</p>`,
});
