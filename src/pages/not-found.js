// 404 page.
module.exports = {
  path: '/404',
  nav: null,
  bottomBar: false,
  noindex: true,
  title: 'Page not found | Readoh Consulting',
  description: 'This page could not be found.',
  body: c => `
    <section class="page-head glow" aria-labelledby="page-title">
      <div class="container narrow-left">
        <p class="eyebrow">404</p>
        <h1 id="page-title">Page not found</h1>
        <p class="lead">The page you were looking for isn't here. It may have moved, or the address may be mistyped.</p>
        <p class="button-row"><a class="btn btn-secondary" href="/">Go to the home page</a>${c.bookButton('Book a call', '404')}</p>
      </div>
    </section>`,
};
