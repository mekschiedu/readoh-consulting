// Shared builders for /privacy, /cookies and /accessibility (Section 13).
module.exports = {
  legalPage({ path, title, description, heading, body }) {
    return {
      path, nav: null, bottomBar: false, title, description,
      body: c => `
    <section class="page-head glow" aria-labelledby="page-title">
      <div class="container narrow-left">
        <p class="eyebrow">Readoh Consulting Services</p>
        <h1 id="page-title">${heading}</h1>
      </div>
    </section>
    <section class="section section-tight">
      <div class="container prose">
${body(c)}
      </div>
    </section>`,
    };
  },
};
