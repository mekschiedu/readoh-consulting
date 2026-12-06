// Accessibility statement (Section 13: WCAG 2.2 AA).
const { legalPage } = require('../content/legal');

module.exports = legalPage({
  path: '/accessibility',
  title: 'Accessibility statement | Readoh Consulting Services',
  description: 'How accessible this website is, and how to tell me about a problem.',
  heading: 'Accessibility statement',
  body: c => `
        <p class="lead">I want everyone to be able to use this website, including people who use a keyboard, a screen reader, magnification or voice control.</p>

        <h2>What I aim for</h2>
        <p>The site is built to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. That means you should be able to:</p>
        <ul>
          <li>use every page, menu, form and the booking calendar with a keyboard alone</li>
          <li>zoom text up to 200% and use the site at 320 pixels wide without scrolling sideways</li>
          <li>use a screen reader: pages have landmarks, a logical heading order and labelled form fields</li>
          <li>see where you are: focus outlines are always visible and never hidden by the sticky header</li>
          <li>book a call with no time limit while you fill in the form</li>
          <li>turn off motion: the site respects your device's reduced-motion setting</li>
        </ul>

        <h2>How I test it</h2>
        <p>I check every page with the axe automated tool and keyboard-only use, at phone, tablet and laptop sizes. Checks with WAVE and the NVDA and VoiceOver screen readers ${c.ph('to be completed before launch')}.</p>

        <h2>Known issues</h2>
        <p>Some facts on the site are still being confirmed and appear in square brackets. They are plain text and don't affect how the site works.</p>

        <h2>Tell me about a problem</h2>
        <p>If something doesn't work for you, or you need information in a different format, email ${c.emailLink()} and I'll reply within five working days.</p>
        <p>If you're not happy with my response, you can contact the Equality Advisory and Support Service (EASS).</p>

        <p class="muted">This statement was prepared on 6 December 2026.</p>`,
});
