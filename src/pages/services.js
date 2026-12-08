// Services: eight services in four areas, each with deliverables, engagement shapes, experience and a CV proof strip.
const { areas, models, SHAPES } = require('../content/services');
const { orgLd, servicesLd } = require('../content/structured-data');

// The CV doesn't name the role for these two results, so they carry [confirm role] until Ben confirms (Section 7).
const NEEDS_ROLE = /^(90% adoption|12 major releases)/;

function serviceCard(c, s) {
  const proof = s.proof.map(p => NEEDS_ROLE.test(p) ? `${p} ${c.ph('confirm role')}` : p);
  return `<article class="card service-card" id="${s.id}" aria-labelledby="${s.id}-title">
            <div class="service-head">
              <span class="service-icon">${c.icon(s.icon)}</span>
              <h3 id="${s.id}-title">${s.title}</h3>
            </div>
            <p class="lead">${s.description}</p>
            <p class="service-outcome">${c.icon('arrow-right')}<span><strong>The result:</strong> ${s.outcome}</span></p>
            <div class="key-points">
              <h4>What you get</h4>
              <ul class="tick-list">
                ${s.deliverables.map(d => `<li>${c.icon('check')}<span>${d}</span></li>`).join('\n                ')}
              </ul>
            </div>
            <div class="service-more">
              ${c.expander("A role I've done", `<p class="role-done">${c.hl(s.roleDone)}</p>`)}
              ${c.expander('How I can do it', `<dl class="shapes">
                  ${s.shapes.map((t, i) => `<div><dt><span class="pill">${SHAPES[i]}</span></dt><dd>${t}</dd></div>`).join('\n                  ')}
                </dl>`)}
              ${c.expander("Where I've done this", `<ul class="experience-list">
                  ${s.experience.map(([k, v]) => `<li><strong>${k}:</strong> ${c.hl(v)}</li>`).join('\n                  ')}
                </ul>`)}
            </div>
            <p class="proof-strip"><span class="proof-label">CV proof</span> ${proof.map(c.hl).join(' &middot; ')}</p>
          </article>`;
}

module.exports = {
  path: '/services',
  nav: 'services',
  bottomBar: true,
  title: 'Delivery, Scrum & Agile Coaching Services | Readoh Consulting',
  description: 'Eight delivery services in four areas, from Delivery Lead to Agile Coach, as an interim role, fixed-scope engagement or ongoing advisory support.',
  jsonld: { '@context': 'https://schema.org', '@graph': [orgLd, ...servicesLd] },
  body: c => `
    <section class="page-head glow" aria-labelledby="page-title">
      <div class="container narrow-left">
        <p class="eyebrow">Services</p>
        <h1 id="page-title">Delivery roles I've done for real, offered on your terms</h1>
        <p class="lead">Eight services across four areas. Each can be delivered as an interim role, a fixed-scope engagement or ongoing advisory support.</p>
        <p>Every service on this page is a role I've held, not a menu of things I've read about. I bring 12+ years in product, project and agile delivery across technology, the public sector and financial services, and I'm available for contracts inside or outside IR35.</p>
      </div>
    </section>

    <nav class="area-tabs" aria-label="Service areas">
      <div class="container">
        <ul>
          ${areas.map(a => `<li><a href="#${a.id}">${a.name}</a></li>`).join('\n          ')}
        </ul>
      </div>
    </nav>

    <section class="section section-tight" aria-labelledby="shapes-title">
      <div class="container">
        <div class="card shapes-legend">
          <h2 id="shapes-title" class="h3">Engagement shapes, explained once</h2>
          <dl>
            <div><dt><span class="pill">Interim role</span></dt><dd>I join your organisation for a period and do the job day to day.</dd></div>
            <div><dt><span class="pill">Fixed-scope engagement</span></dt><dd>an agreed piece of work with a clear outcome, timeline and end.</dd></div>
            <div><dt><span class="pill">Ongoing advisory</span></dt><dd>regular part-time support, coaching and review alongside your own people.</dd></div>
          </dl>
        </div>
      </div>
    </section>

    ${areas.map((a, i) => `<section class="section area-section" id="${a.id}" aria-labelledby="${a.id}-h">
      <div class="container">
        <p class="eyebrow">Service area 0${i + 1} of 04</p>
        <h2 id="${a.id}-h">${a.name}</h2>
        <p class="lead section-lead">${a.intro}</p>
        <div class="service-grid">
          ${a.services.map(s => serviceCard(c, s)).join('\n          ')}
        </div>
      </div>
    </section>`).join('\n\n    ')}

    <section class="section cta-band glow" aria-labelledby="work-title">
      <div class="container">
        <h2 id="work-title">How I can work with you</h2>
        <ol class="model-grid">
          ${models.map(([n, t, d]) => `<li class="card model-card"><span class="step-num">${n}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n          ')}
        </ol>
        <p class="lead">Whichever shape fits, I'm available for contracts inside or outside IR35, ${c.availableFrom()}. Day rate on request.</p>
        <p class="button-row">${c.bookButton('Book a 30-minute intro call', 'services-cta')}<a class="btn btn-secondary" href="/how-it-works">See how I work${c.icon('arrow-right')}</a></p>
      </div>
    </section>`,
};
