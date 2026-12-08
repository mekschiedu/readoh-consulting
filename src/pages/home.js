// Home: the positioning page. Section order is fixed by the spec (Section 6).
const { areas, models } = require('../content/services');
const { painPoints, testimonials } = require('../content/clients');
const { personLd, orgLd, servicesLd } = require('../content/structured-data');

module.exports = {
  path: '/',
  nav: 'home',
  bottomBar: true,
  semantic: true,
  title: 'Ben Chiedu | Senior Delivery Manager | Readoh Consulting',
  description: 'Interim delivery management, release assurance and agile coaching for technology, public sector and financial services. Inside or outside IR35.',
  jsonld: { '@context': 'https://schema.org', '@graph': [personLd, orgLd, ...servicesLd] },
  body: c => `
    <section class="hero glow" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">Ben Chiedu &middot; Senior Delivery Manager, NHS Business Services Authority (NHSBSA)</p>
          <h1 id="hero-title" class="display">Delivery leadership that turns business priorities into predictable outcomes.</h1>
          <p class="lead">Interim delivery management, release and delivery assurance, and agile coaching for technology, public sector and financial services programmes.</p>
          <div class="button-row">
            ${c.bookButton('Book a 30-minute intro call', 'home-hero')}
            <a class="btn btn-secondary" href="/services">View services</a>
          </div>
          <p class="availability">${c.ir35Badge()}<span>${c.availableFrom()}</span><span>Day rate on request</span></p>
        </div>
        <div class="hero-media">
          ${c.config.headshot ? headshot(c, 460) : heroMotif()}
        </div>
      </div>
    </section>

    <section class="section section-tight" aria-labelledby="glance-title">
      <div class="container">
        <h2 id="glance-title" class="visually-hidden">At a glance</h2>
        <ul class="stats">
          <li class="stat"><i class="calendar alternate outline icon" aria-hidden="true"></i><span class="stat-num">12+</span><span class="stat-label">years in product, project and agile delivery</span></li>
          <li class="stat"><i class="sync icon" aria-hidden="true"></i><span class="stat-num">3</span><span class="stat-label">agile frameworks applied in practice: Scrum, Kanban and SAFe</span></li>
          <li class="stat"><i class="university icon" aria-hidden="true"></i><span class="stat-num">2</span><span class="stat-label">regulated sectors: UK financial services and NHS public services</span></li>
        </ul>
      </div>
    </section>

    <section class="section" aria-labelledby="intro-title">
      <div class="container narrow">
        <h2 id="intro-title">Practical, data-informed delivery</h2>
        <p class="lead">I'm Ben Chiedu, a Senior Delivery Manager based in Salford.</p>
        <p class="key-point">I focus on predictability and the value delivered rather than on activity: clear plans, honest forecasts, early escalation and teams that keep improving after I leave.</p>
        <p>I work as a sole contractor, so the person you speak to is the person who does the work.</p>
        ${c.expander('My background', `<p>For <strong class="hl">more than 12 years</strong> I've led product, project and agile delivery across technology, the public sector and financial services, from NHS digital services used by hundreds of thousands of people every day to a major UK bank's data platform.</p>`)}
      </div>
    </section>

    <section class="section" aria-labelledby="when-title">
      <div class="container narrow">
        <h2 id="when-title">Signs it may be time to bring me in</h2>
        <ul class="pain-list">
          ${painPoints.map(p => `<li>${c.icon('arrow-right')}<span>${p}</span></li>`).join('\n          ')}
        </ul>
        <p class="more-link"><a href="/book" data-event="book_call_click" data-location="home-when">Recognise one of these? Book an intro call${c.icon('arrow-right')}</a></p>
      </div>
    </section>

    <section class="section" aria-labelledby="services-title">
      <div class="container">
        <h2 id="services-title">Eight services across four areas</h2>
        <p class="lead section-lead">Each can be delivered as an interim role, a fixed-scope engagement or ongoing advisory support.</p>
        <ul class="area-grid">
          ${areas.map(a => `<li class="card area-card">
            <h3>${a.name}</h3>
            <ul class="link-list">
              ${a.services.map(s => `<li><a href="/services#${s.id}">${c.icon(s.icon)}<span>${s.title}</span></a></li>`).join('\n              ')}
            </ul>
          </li>`).join('\n          ')}
        </ul>
        <p class="more-link"><a href="/services">Explore all services${c.icon('arrow-right')}</a></p>
      </div>
    </section>

    <section class="section" aria-labelledby="proof-title">
      <div class="container">
        <h2 id="proof-title">Results I've delivered</h2>
        <ul class="proof-grid">
          <li class="card proof-card"><span class="sui-badge"><i class="users icon" aria-hidden="true"></i></span><span class="proof-num">90%</span><p>adoption within 8 weeks of go-live for a national service used by hundreds of thousands of citizens daily.</p><div class="ui tiny progress" aria-hidden="true"><div class="bar w-90"></div></div><p class="bar-caption" aria-hidden="true">90% adopted</p></li>
          <li class="card proof-card"><span class="sui-badge"><i class="rocket icon" aria-hidden="true"></i></span><span class="proof-num">12</span><p>major releases on schedule over 18 months across two concurrent product teams and an external supplier.</p></li>
          <li class="card proof-card"><span class="sui-badge"><i class="bullseye icon" aria-hidden="true"></i></span><span class="proof-num" aria-hidden="true">75% &rarr; 95%</span><p>Sprint goal achievement from 75% to 95%, with lead time cut by 30%, after taking three teams to agile in two months.</p><div class="before-after" aria-hidden="true"><span>Before</span><div class="ui tiny progress is-before"><div class="bar w-75"></div></div><span>75%</span><span>After</span><div class="ui tiny progress"><div class="bar w-95"></div></div><span>95%</span></div></li>
          <li class="card proof-card"><span class="sui-badge"><i class="cloud icon" aria-hidden="true"></i></span><span class="proof-num">30%</span><p>lower infrastructure costs and zero critical incidents on a major UK bank's move from on-premises Hadoop to Google Cloud.</p><div class="before-after" aria-hidden="true"><span>Before</span><div class="ui tiny progress is-before"><div class="bar w-100"></div></div><span>100%</span><span>After</span><div class="ui tiny progress"><div class="bar w-70"></div></div><span>70%</span></div></li>
        </ul>
      </div>
    </section>

    <section class="section" aria-labelledby="say-title">
      <div class="container">
        <p class="eyebrow">Feedback</p>
        <h2 id="say-title">In the words of the people I've worked with</h2>
        ${testimonialGrid(c)}
      </div>
    </section>

    <section class="section" aria-labelledby="ways-title">
      <div class="container">
        <h2 id="ways-title">How I can work with you</h2>
        <ol class="model-grid">
          ${models.map(([n, t, d]) => `<li class="card model-card"><span class="step-num">${n}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n          ')}
        </ol>
        <p class="more-link"><a href="/how-it-works">See how I work${c.icon('arrow-right')}</a></p>
      </div>
    </section>

    <section class="section cta-band glow" aria-labelledby="cta-title">
      <div class="container narrow center">
        <h2 id="cta-title">Need a steady hand on a programme?</h2>
        <p class="lead">Tell me what you're delivering and where it's stuck. A 30-minute intro call is a no-obligation conversation about what would help.</p>
        <p class="button-row center">${c.bookButton('Book a 30-minute intro call', 'home-cta')}<span class="or">or email ${c.emailLink()}</span></p>
      </div>
    </section>`,
};

function headshot(c, size) {
  if (c.config.headshot) {
    return `<img class="headshot" src="${c.config.headshot}" alt="Ben Chiedu" width="${size}" height="${size}" fetchpriority="high">`;
  }
  return `<div class="headshot headshot-placeholder" role="img" aria-label="Ben Chiedu (headshot to be supplied)">${c.icon('user')}<span>[Headshot: to be supplied]</span></div>`;
}
module.exports.headshot = headshot;

// A quote with its attribution. Until Ben supplies a real quote, the card shows the placeholders instead.
function testimonial(c, t) {
  return `<figure class="card testimonial${t.quote ? '' : ' is-placeholder'}">
            ${c.icon('message-circle')}
            <blockquote><p>${t.quote ? c.esc(t.quote) : c.ph('Client quote to be supplied')}</p></blockquote>
            <figcaption>${t.by ? c.esc(t.by) : c.ph('Name or role, organisation')}</figcaption>
          </figure>`;
}
function testimonialGrid(c) {
  return `<div class="testimonial-grid">
          ${testimonials.map(t => testimonial(c, t)).join('\n          ')}
        </div>`;
}
module.exports.testimonial = testimonial;

// Until the headshot is supplied, the hero shows the large R-arrow motif instead (spec 6.1 allows either).
function heroMotif() {
  return `<div class="hero-motif" aria-hidden="true">
            <span class="motif-square"></span>
            <img src="/assets/img/readoh-icon-512.png" alt="" width="240" height="240" fetchpriority="high">
          </div>`;
}
