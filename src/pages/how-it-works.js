// How it works: the four-step approach, then the booking step (Section 9).
// Each step's "Data and metrics" line and the data section below were added at Ben's request (not in spec v1.0).
// They use only facts from the spec and CV: Ben to review the wording before launch.
const STEPS = [
  ['01', 'Understand', 'Priorities, constraints, users and the current delivery picture.',
    "I start by listening: to sponsors, teams, suppliers and users. I look at the plan, the backlog, the RAID log and the data so I know what's really happening before I change anything.",
    'I set a baseline (lead time, sprint goal achievement, release frequency and open risks) and agree with sponsors what good looks like.'],
  ['02', 'Plan', 'A realistic, forecastable plan with risks and dependencies visible.',
    'I build the plan with the team, grounded in evidence, known dependencies and real capacity, so senior stakeholders can make decisions on scope, time and resourcing early.',
    "Forecasts come from the team's real capacity and recent throughput. I agree a short set of measures with you, and how often you'll see them."],
  ['03', 'Deliver', 'Steady cadence, clear reporting and early escalation.',
    'I run a predictable rhythm of planning, review and reporting. If something is going off track, you hear it from me first, with options.',
    'A Plan-Do-Check-Act cadence with flow and predictability dashboards, so senior stakeholders see risks and decisions early. I use AI to speed up reporting, always with human review.'],
  ['04', 'Embed', 'Leave practices, metrics and capability with your team.',
    'I coach as I go, so the ways of working, dashboards and habits stay when my engagement ends.',
    'I compare the results with the baseline, then hand over the dashboards and the habit of using them.'],
];

module.exports = {
  path: '/how-it-works',
  nav: 'how',
  bottomBar: true,
  semantic: true,
  title: 'How I Work: Understand, Plan, Deliver, Embed | Readoh',
  description: 'My four-step approach to predictable delivery, and how to book a 30-minute intro call with me.',
  body: c => `
    <section class="page-head glow" aria-labelledby="page-title">
      <div class="container narrow-left">
        <p class="eyebrow">How it works</p>
        <h1 id="page-title">How I work</h1>
        <p class="lead">Every engagement follows the same four steps. They keep delivery honest, visible and owned by your team, and they start with a conversation.</p>
      </div>
    </section>

    <section class="section section-tight" aria-labelledby="steps-title">
      <div class="container">
        <h2 id="steps-title" class="visually-hidden">The four steps</h2>
        <ol class="steps">
          ${STEPS.map(([n, t, line, detail, data]) => `<li class="step">
            <span class="step-num">${n}</span>
            <h3>${t}</h3>
            <p class="step-line">${line}</p>
            ${c.expander('What this involves', `<p class="step-detail">${detail}</p>
            <p class="step-data"><strong>${c.icon('bar-chart')}Data and metrics:</strong> ${data}</p>`)}
          </li>`).join('\n          ')}
        </ol>
      </div>
    </section>

    <section class="section" aria-labelledby="data-title">
      <div class="container">
        <p class="eyebrow">Data, reporting and metrics</p>
        <h2 id="data-title">Evidence runs through every step</h2>
        <p class="lead section-lead">My background in data and process analysis is why I lean on evidence: honest forecasts, visible risks and metrics that teams can act on.</p>
        <ul class="data-grid">
          <li class="card"><span class="service-icon">${c.icon('gauge')}</span><h3>Measures that matter</h3><p>A short set of flow and predictability measures, such as lead time, sprint goal achievement and release frequency, rather than counts of activity.</p></li>
          <li class="card"><span class="service-icon">${c.icon('shield-check')}</span><h3>Reporting people can trust</h3><p>Clear standards and reliable data, so the people funding delivery can trust what they're told and decide early.</p></li>
          <li class="card"><span class="service-icon">${c.icon('refresh-cw')}</span><h3>Automated where it helps</h3><p>Automated planning and AI-assisted reporting, always with human review, so time goes on decisions rather than compiling updates.</p></li>
        </ul>
        <div class="card data-results">
          <h3>What the numbers looked like</h3>
          <p class="muted">Taking three product teams at a large UK bank to agile delivery in two months:</p>
          <ul class="stats">
            <li class="stat"><i class="bullseye icon" aria-hidden="true"></i><span class="stat-num">75% &rarr; 95%</span><span class="stat-label">sprint goal achievement</span><div class="before-after" aria-hidden="true"><span>Before</span><div class="ui tiny progress is-before"><div class="bar w-75"></div></div><span>75%</span><span>After</span><div class="ui tiny progress"><div class="bar w-95"></div></div><span>95%</span></div></li>
            <li class="stat"><i class="clock outline icon" aria-hidden="true"></i><span class="stat-num">30%</span><span class="stat-label">shorter lead time</span><div class="before-after" aria-hidden="true"><span>Before</span><div class="ui tiny progress is-before"><div class="bar w-100"></div></div><span>100%</span><span>After</span><div class="ui tiny progress"><div class="bar w-70"></div></div><span>70%</span></div></li>
            <li class="stat"><i class="tasks icon" aria-hidden="true"></i><span class="stat-num">25%</span><span class="stat-label">better multi-squad delivery timelines</span></li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section cta-band glow" aria-labelledby="talk-title">
      <div class="container narrow center">
        <span class="step-num">05</span>
        <h2 id="talk-title">Let's talk</h2>
        <p class="lead">Book a 30-minute intro call. Pick a time that suits you; I'll confirm it personally and send a calendar invite.</p>
        <p class="button-row center">${c.bookButton('Book a 30-minute intro call', 'how-it-works')}</p>
      </div>
    </section>`,
};
