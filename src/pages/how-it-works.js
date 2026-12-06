// How it works: the four-step approach, then the booking step (Section 9).
const STEPS = [
  ['01', 'Understand', 'Priorities, constraints, users and the current delivery picture.',
    "I start by listening: to sponsors, teams, suppliers and users. I look at the plan, the backlog, the RAID log and the data so I know what's really happening before I change anything."],
  ['02', 'Plan', 'A realistic, forecastable plan with risks and dependencies visible.',
    'I build the plan with the team, grounded in evidence, known dependencies and real capacity, so senior stakeholders can make decisions on scope, time and resourcing early.'],
  ['03', 'Deliver', 'Steady cadence, clear reporting and early escalation.',
    'I run a predictable rhythm of planning, review and reporting. If something is going off track, you hear it from me first, with options.'],
  ['04', 'Embed', 'Leave practices, metrics and capability with your team.',
    'I coach as I go, so the ways of working, dashboards and habits stay when my engagement ends.'],
];

module.exports = {
  path: '/how-it-works',
  nav: 'how',
  bottomBar: true,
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
          ${STEPS.map(([n, t, line, detail]) => `<li class="step">
            <span class="step-num">${n}</span>
            <h3>${t}</h3>
            <p class="step-line">${line}</p>
            <p class="step-detail">${detail}</p>
          </li>`).join('\n          ')}
        </ol>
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
