// About Ben: story, availability, experience timeline, education, certifications, skills, brochure (Section 11).
// "Key work" entries under each role are the full experience entries from Section 8.
const { headshot, testimonial } = require('./home');
const { values, outcomes, testimonials } = require('../content/clients');
const { personLd } = require('../content/structured-data');

const KEY_WORK = {
  'application-modernisation': ['Application modernisation',
    'I lead delivery of technology modernisation across the organisation: new public-facing applications used daily, and live BAU services extended with new functionality based on user research. I lead around twenty people in cross-functional product teams, including onshore and offshore supplier staff, keeping delivery predictable, on time and on budget.'],
  'legacy-remediation': ['Legacy system remediation',
    'I lead the replacement of legacy systems whose technology stack has reached end of life, so live public services stay supported and secure. I also took a central government survey service from Discovery to go-live, replacing a legacy process with a modern platform and aligning several suppliers and stakeholder groups with competing priorities.',
    'confirm role'],
  'like-for-like': ['Like-for-like system builds',
    'I lead like-for-like rebuilds of legacy systems, recreating existing functionality on a modern, supported stack hosted on AWS. I build the plans and forecasts with the teams, grounded in evidence, known dependencies and real capacity, and use them to flag risks and resource gaps early.'],
  remediation: ['Remediation (security and accessibility)',
    'I lead services through accessibility and security assurance, guiding teams to WCAG 2.2 compliance and planning remediation of the findings from security testing so go-live stays on track. When a critical issue halted user testing, I drove root-cause analysis across specialist teams and had it resolved within two days, with a revised plan agreed.'],
  applications: ['Delivery manager for applications',
    'At NHSBSA I deliver public-facing applications on AWS, working with DevOps engineers on environments, CI/CD pipelines and releases. At Cloudflex I took a web application that helps people find and compare office space to rent, with map-based search, from requirements to release, managing internal and third-party teams and the project financials.'],
  pentest: ['Delivery manager for penetration testing',
    'I coordinate IT Health Checks (penetration testing) with clients and testers: agreeing scope, scheduling the test around the release plan, tracking findings and planning remediation, so security assurance supports go-live rather than delaying it. My MSc in Cyber Security and CEH certification help me talk to testers in their language.'],
  cloud: ['Cloud migration',
    "I worked inside a SAFe Agile Release Train on a programme moving a major UK bank's analytics and machine learning data from on-premises Hadoop to Google Cloud. I coached three distributed feature teams, agreed cross-team dependencies at quarterly PI Planning and kept impediments moving. The migration improved scalability, data security and performance, cut infrastructure costs by 30% and landed with zero critical incidents."],
};

const TIMELINE = [
  {
    dates: '7 Aug 2023 - present', datetime: '2023-08-07',
    role: 'Senior Delivery Manager',
    org: 'NHS Business Services Authority (NHSBSA) &middot; permanent, NHS Agenda for Change Band 7 &middot; public sector',
    bullets: [
      'I lead delivery of technology modernisation across the organisation, including programme delivery for DHSC and NHSBSA on VPAG, the Voluntary Scheme for Branded Medicines Pricing and Access.',
      'I lead around twenty people in cross-functional product teams, including onshore and offshore supplier staff, and own Statements of Work and supplier performance.',
      'I build plans and forecasts across the GDS lifecycle, from Pre-Discovery to Live, and designed a Plan-Do-Check-Act cadence that gives leadership early sight of risks and decisions.',
    ],
    keyWork: ['application-modernisation', 'legacy-remediation', 'like-for-like', 'remediation', 'applications', 'pentest'],
  },
  {
    dates: 'Jun 2022 - Apr 2023', datetime: '2022-06',
    role: 'Scrum Master and Agile Team Coach (Contract)',
    org: 'Large UK bank, SAFe Agile Release Train (via Tata Consultancy Services) &middot; financial services',
    bullets: [
      "I led three product teams' transition to agile delivery within two months, raising sprint goal achievement from 75% to 95% and cutting lead time by 30%.",
      'I coached three distributed feature teams (18+ engineers) on Scrum, Kanban, estimation and Definitions of Ready and Done, and agreed dependencies at quarterly PI Planning.',
      'I embedded Test-Driven and Behaviour-Driven Development practices across distributed teams.',
    ],
    keyWork: ['cloud'],
    keyWorkNote: 'cloud migration (on-premises Hadoop to Google Cloud, 30% infrastructure cost reduction, zero critical incidents)',
  },
  {
    dates: 'Mar 2019 - May 2022', datetime: '2019-03',
    role: 'Scrum Master (Contract)',
    org: 'Cloudflex &middot; technology',
    bullets: [
      'I took a web application that helps people find and compare office space to rent, with map-based search, from requirements to release.',
      'I ran sprint planning, reviews, daily scrums and retrospectives, and managed internal and third-party teams against plan, including estimates, budgets and forecasts.',
      'I set up and maintained RAID logs and reported progress and exceptions to senior leadership.',
    ],
    keyWork: ['applications'],
  },
  {
    dates: null,
    role: 'Data and Process Analyst',
    org: 'Insurance sector &middot; financial services',
    bullets: [
      'I analysed data and business processes, the foundation for the data-informed reporting and forecasting I use in delivery today.',
    ],
    note: 'Confirm dates and one achievement with Ben: this role is in the brochure but not the current CV',
    keyWork: [],
  },
];

const CERTS = [
  'PSPO I &middot; Professional Scrum Product Owner (Scrum.org)',
  'Scrum.org certificate (2023) <span class="ph">[confirm name]</span>',
  'PSM I &middot; Professional Scrum Master',
  'CSM &middot; Certified ScrumMaster',
  'SAFe 5 Agilist (renewal due)',
  'ICAgile ICP-ACC &middot; Agile Coaching',
  'ICAgile ICP-ATF &middot; Agile Team Facilitation',
  'AgilePM v3 Foundation (Dec 2025)',
  'PRINCE2 Foundation (2022)',
  'ITIL 4 Foundation (2022)',
  'CEH &middot; Certified Ethical Hacker',
  'SFC &middot; Scrum Fundamentals Certified',
];

const SKILLS = [
  'Delivery planning and forecasting', 'Risk, issue and dependency management', 'Stakeholder management',
  'Kanban and live-service delivery', 'Scrum facilitation', 'Data-informed reporting and metrics', 'Capacity management',
  'Release planning and change control', 'Scaled delivery (SAFe, PI Planning)', 'Supplier, contract and SoW management',
  'Commercial and budget awareness', 'Backlog prioritisation', 'Agile coaching', 'AI and automation in delivery',
];

// Until the updated brochure is supplied (open item 12) the button shows but links nowhere, rather than to a 404.
function brochureButton(c) {
  if (!c.config.brochureUrl) {
    return `<span class="btn btn-secondary is-disabled" aria-disabled="true">${c.icon('download')}Download my brochure (PDF)</span>`;
  }
  return `<a class="btn btn-secondary" href="${c.config.brochureUrl}" download data-event="brochure_download">${c.icon('download')}Download my brochure (PDF)</a>`;
}

module.exports = {
  path: '/about',
  nav: 'about',
  bottomBar: true,
  title: 'About Ben Chiedu, Senior Delivery Manager | Readoh Consulting',
  description: '12+ years in product, project and agile delivery across NHS, banking and technology. Certifications, experience and availability.',
  jsonld: { '@context': 'https://schema.org', ...personLd },
  body: c => `
    <section class="page-head glow" aria-labelledby="page-title">
      <div class="container about-grid">
        <div class="about-photo">${headshot(c, 320)}</div>
        <div class="about-story">
          <p class="eyebrow">About Ben</p>
          <h1 id="page-title">I'm Ben Chiedu. I help organisations deliver change predictably.</h1>
          <p class="lead">${c.hl("I'm a Senior Delivery Manager based in Salford, where I've lived and worked for the past seven years. I've spent 12+ years in product, project and agile delivery across technology, the public sector and financial services, and today I'm Senior Delivery Manager at NHS Business Services Authority (NHSBSA), leading delivery of modernisation work.")}</p>
          <p class="key-point">I set up Readoh Consulting Services so organisations can bring me in directly, as an interim delivery lead, for a fixed-scope health check or as an ongoing coach. I work on my own, so you always deal with me.</p>
          ${c.expander('My background and education', '<p>My background in data and process analysis is why I lean on evidence: honest forecasts, visible risks and metrics that teams can act on. Along the way I studied full time for a Global MBA in IT Management at SP Jain School of Global Management and an MSc in Cyber Security at Robert Gordon University, Aberdeen.</p>')}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="values-title">
      <div class="container">
        <p class="eyebrow">How I work with clients</p>
        <h2 id="values-title">What you can expect from me</h2>
        <ol class="values-grid">
          ${values.map(([n, t, d]) => `<li class="card value-card"><span class="step-num">${n}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n          ')}
        </ol>
        <div class="card outcomes">
          <h3>What changes when I'm involved</h3>
          <div class="outcome-cols">
            <div>
              <h4>For sponsors and senior leaders</h4>
              <ul class="tick-list">
                ${outcomes.leaders.map(o => `<li>${c.icon('check')}<span>${o}</span></li>`).join('\n                ')}
              </ul>
            </div>
            <div>
              <h4>For your teams and services</h4>
              <ul class="tick-list">
                ${outcomes.organisations.map(o => `<li>${c.icon('check')}<span>${o}</span></li>`).join('\n                ')}
              </ul>
            </div>
          </div>
        </div>
        <div class="pull-quote">${testimonial(c, testimonials[0])}</div>
      </div>
    </section>

    <section class="section section-tight" aria-labelledby="avail-title">
      <div class="container">
        <div class="card availability-panel">
          <h2 id="avail-title" class="h3">Availability</h2>
          <ul class="avail-list">
            <li>${c.ir35Badge()}</li>
            <li>Available from: ${c.config.availableFrom ? c.esc(c.config.availableFrom) : c.ph('Available from: date')}</li>
            <li>Day rate on request</li>
            <li>Based in Salford; remote, hybrid or on site across the UK ${c.config.travel ? '' : c.ph('confirm travel preference')}</li>
          </ul>
          <p class="button-row">${c.bookButton('Book a call', 'about-availability')}${brochureButton(c)}</p>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="exp-title">
      <div class="container">
        <h2 id="exp-title">Experience</h2>
        <ol class="timeline">
          ${TIMELINE.map((t, i) => `<li class="timeline-item">
            <p class="timeline-date">${t.dates ? `<time datetime="${t.datetime}">${t.dates}</time>` : c.ph('Dates to confirm')}</p>
            <div class="timeline-body">
              <h3>${t.role}</h3>
              <p class="timeline-org">${t.org}</p>
              <ul>
                ${t.bullets.map(b => `<li>${c.hl(b)}</li>`).join('\n                ')}
              </ul>
              ${t.note ? `<p>${c.ph(t.note)}</p>` : ''}
              ${t.keyWork.length ? `<div class="key-work">
                <p class="key-work-label">Key work: ${t.keyWorkNote || t.keyWork.map(k => KEY_WORK[k][0].toLowerCase()).join(' &middot; ')}</p>
                ${t.keyWork.map(k => c.expander(KEY_WORK[k][0],
                  `<p>${c.hl(KEY_WORK[k][1])}${KEY_WORK[k][2] ? ' ' + c.ph(KEY_WORK[k][2]) : ''}</p>`)).join('\n                ')}
              </div>` : ''}
            </div>
          </li>`).join('\n          ')}
        </ol>
      </div>
    </section>

    <section class="section" aria-labelledby="edu-title">
      <div class="container two-col">
        <div>
          <h2 id="edu-title">Education</h2>
          <ul class="plain-list">
            <li><strong>Global MBA in IT Management</strong> &middot; SP Jain School of Global Management ${c.ph('year')}</li>
            <li><strong>MSc Cyber Security</strong> &middot; Robert Gordon University, Aberdeen (full time) ${c.ph('year')}</li>
            <li><strong>BSc Mathematics and Computer Science</strong> &middot; Benson Idahosa University</li>
          </ul>
        </div>
        <div>
          <h2 id="cert-title">Certifications</h2>
          <ul class="chips" aria-labelledby="cert-title">
            ${CERTS.map(x => `<li class="chip">${x}</li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="skills-title">
      <div class="container">
        <h2 id="skills-title">Skills</h2>
        <ul class="chips">
          ${SKILLS.map(x => `<li class="chip">${x}</li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="section cta-band glow" aria-labelledby="brochure-title">
      <div class="container narrow center">
        <h2 id="brochure-title">Prefer something to share?</h2>
        <p class="lead">Download my two-page services brochure to pass on to your hiring panel.</p>
        <p class="button-row center">${brochureButton(c)}</p>
        ${c.config.brochureUrl ? '' : `<p>${c.ph('brochure file to be supplied, updated to "I" wording and contact placeholders')}</p>`}
      </div>
    </section>`,
};
