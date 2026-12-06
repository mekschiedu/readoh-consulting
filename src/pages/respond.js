// The visitor's one-click links from emails: pick one of the suggested times, or cancel a booking.
module.exports = {
  path: '/book/respond',
  nav: 'book',
  bottomBar: false,
  noindex: true,
  title: 'Your call with Ben Chiedu | Readoh Consulting',
  description: 'Confirm a suggested time or cancel your call.',
  scripts: ['/assets/js/respond.js'],
  body: c => `
    <section class="page-head glow">
      <div class="container narrow-left">
        <p class="eyebrow">Book a call</p>
        <h1 id="respond-title" tabindex="-1">Your call with me</h1>
        <p class="lead" id="respond-text" role="status" aria-live="polite">One moment&hellip;</p>
        <div id="respond-actions" class="button-row" hidden></div>
        <p id="respond-fallback" hidden>You can also <a href="/book">choose another time</a> or email me at ${c.emailLink()}.</p>
      </div>
    </section>`,
};
