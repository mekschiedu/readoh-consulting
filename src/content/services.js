// The eight services in four areas, word for word from the website specification, Section 7.
// The order is fixed by the spec. Facts here come only from Ben's CV and the brochure.
// Each service's one-line `outcome` was added at Ben's request (not in spec v1.0): Ben to review the wording.

const SHAPES = ['Interim role', 'Fixed-scope engagement', 'Ongoing advisory'];
const CV_LEAD = '12+ years across technology, the public sector and financial services';

module.exports = {
  SHAPES,
  areas: [
    {
      id: 'delivery-leadership',
      name: 'Delivery leadership',
      intro: 'I take ownership of outcomes, plans, suppliers and senior stakeholders so the programme stays on course.',
      services: [
        {
          id: 'delivery-lead',
          icon: 'compass',
          title: 'Delivery Lead / Engagement Manager',
          description: 'End-to-end ownership of a delivery engagement, balancing outcomes, scope, budget and the client relationship.',
          outcome: 'A programme that stays on course, with suppliers and senior stakeholders aligned.',
          roleDone: 'I do this today as Senior Delivery Manager at NHS Business Services Authority (NHSBSA), where I own delivery and the commercial lifecycle for modernisation work: authoring Statements of Work, engaging vendors on scope and capacity, managing supplier performance and reporting to senior stakeholders.',
          deliverables: [
            'Delivery plan and forecast tied to business priorities',
            'Statement of Work, supplier and commercial oversight',
            'Senior stakeholder reporting and escalation management',
          ],
          shapes: [
            'I join as your delivery lead and own the plan, the suppliers and senior reporting from day one until the engagement lands.',
            'I take a defined piece of delivery, such as a discovery, a supplier transition or a go-live, with an agreed outcome, timeline and exit.',
            'I support your delivery or engagement leads part-time with planning, Statement of Work reviews and stakeholder reporting.',
          ],
          experience: [
            ['Application modernisation', 'led new public-facing NHS applications and live-service enhancements with a team of around twenty, including offshore supplier staff.'],
            ['Like-for-like system builds', 'led like-for-like rebuilds of NHS legacy systems whose technology stack had reached end of life.'],
            ['Delivery manager for applications', 'took a central government survey service from Discovery to go-live, aligning several suppliers and stakeholder groups.'],
            ['Cloud migration (experience)', "part of the SAFe programme that moved a major UK bank's analytics data from Hadoop to Google Cloud, cutting infrastructure costs by 30%."],
          ],
          proof: [CV_LEAD, 'Senior Delivery Manager, NHSBSA (Aug 2023-present)', 'public sector', '~20-person cross-functional teams incl. supplier staff', '90% adoption within 8 weeks of go-live'],
          confirmRole: true,
        },
        {
          id: 'agile-project-manager',
          icon: 'clipboard-list',
          title: 'Agile Project Manager',
          description: 'Agile delivery within a governance framework: controlling time, cost and scope while keeping iterative ways of working.',
          outcome: 'Iterative delivery that still meets your governance, budget and milestones.',
          roleDone: 'I ran this combination as contract Scrum Master at Cloudflex, taking a web application from requirements to release with structured project control across Analyse, Design, Build, Test and Release, and now at NHSBSA through a Plan-Do-Check-Act cadence that links agile ceremonies to governance reporting.',
          deliverables: [
            'Milestone plan, RAID log and budget tracking',
            'Steering group and governance reporting',
            'Change control that keeps delivery moving',
          ],
          shapes: [
            'I run your project day to day within your governance, controlling time, cost and scope while the team keeps working iteratively.',
            'I set up the project controls (milestone plan, RAID log, budget tracking and steering reporting) and hand them over working.',
            'I review your plans, RAID log and governance reporting on a regular cadence and help you keep change control moving.',
          ],
          experience: [
            ['Like-for-like system builds', 'planned and forecast like-for-like rebuilds across the GDS lifecycle, flagging risks and resource gaps early.'],
            ['Application modernisation', 'kept delivery of new and extended NHS applications predictable, on time and on budget.'],
            ['Cloud migration (experience)', 'supported a large-scale Hadoop-to-Google Cloud migration with zero critical incidents.'],
          ],
          proof: [CV_LEAD, 'Contract Scrum Master, Cloudflex (2019-2022)', 'technology', 'estimates, budgets and forecasts managed', '12 major releases on schedule over 18 months'],
          confirmRole: true,
        },
      ],
    },
    {
      id: 'team-delivery',
      name: 'Team delivery',
      intro: 'I help teams find a steady, sustainable rhythm and deliver something usable every cycle.',
      services: [
        {
          id: 'scrum-master',
          icon: 'users',
          title: 'Scrum Master',
          description: 'Facilitating Scrum so the team delivers a valuable, usable increment every sprint.',
          outcome: 'A team that delivers a usable increment every sprint, at a sustainable pace.',
          roleDone: 'I worked as a contract Scrum Master at Cloudflex from 2019 to 2022, and as Scrum Master and Agile Team Coach in a SAFe Agile Release Train for a large UK bank, where I led sprint events, prioritised backlogs with Product Owners and agreed dependencies at PI Planning.',
          deliverables: [
            'Focused sprint events and backlog refinement',
            'Impediment removal and attention to team health',
            'Flow and predictability metrics',
          ],
          shapes: [
            'I embed with your team as Scrum Master, running the events, removing impediments and tracking flow and predictability.',
            "I reset a team's Scrum practice over an agreed number of sprints, with measures such as sprint goal achievement.",
            'I mentor your Scrum Masters part-time, observing events and coaching on facilitation, metrics and team health.',
          ],
          experience: [
            ['Delivery manager for applications', 'led sprint delivery of a map-based office-space search web application from requirements to release.'],
            ['Cloud migration (experience)', "Scrum Master for teams on a major UK bank's Hadoop-to-Google Cloud data programme."],
          ],
          proof: [CV_LEAD, 'Scrum Master, SAFe ART, large UK bank (2022-2023)', 'financial services', 'sprint goal achievement raised from 75% to 95%'],
        },
        {
          id: 'iteration-manager',
          icon: 'refresh-cw',
          title: 'Iteration Manager',
          description: "Running a team's cadence and flow, keeping work visible and the pace sustainable.",
          outcome: 'Visible work, steadier flow and shorter lead times.',
          roleDone: 'I took three product teams at a large UK bank to agile delivery within two months, and at NHSBSA I run BAU support on Kanban so incidents affecting live public-facing services take priority over planned work.',
          deliverables: [
            'Iteration planning and capacity management',
            'Flow improvement with clear WIP limits',
            'Showcases and continuous improvement',
          ],
          shapes: [
            "I run your team's cadence, from iteration planning and capacity to showcases, keeping work visible and the pace sustainable.",
            'I introduce flow improvements, clear WIP limits and a visible board, measure the change in lead time, then hand over.',
            'I check in regularly on flow metrics and capacity and help your team act on what the data shows.',
          ],
          experience: [
            ['Remediation', 'kept live-service incident and remediation work visible and prioritised on a Kanban board alongside planned change.'],
          ],
          proof: [CV_LEAD, 'Three teams to agile in two months, large UK bank', 'financial services', 'lead time cut by 30%', 'multi-squad delivery timelines improved by 25%'],
        },
      ],
    },
    {
      id: 'release-and-assurance',
      name: 'Release and assurance',
      intro: "I make sure change lands safely and that the people funding delivery can trust what they're told.",
      services: [
        {
          id: 'release-manager',
          icon: 'rocket',
          title: 'Release Manager',
          description: 'Planning and coordinating releases across live services so that change lands safely and on time.',
          outcome: 'Change that lands safely and on time, without disrupting live services.',
          roleDone: 'As Senior Delivery Manager at NHSBSA I own release planning for live, public-facing digital services hosted on AWS, working with DevOps engineers on environments, CI/CD pipelines and releases, and coordinating security testing so go-live stays on track.',
          deliverables: [
            'Release calendar and readiness criteria',
            'Change control, environment and deployment coordination',
            'Expedited releases for live-service incidents',
          ],
          shapes: [
            'I own your release calendar and readiness, coordinating change, environments and deployments across live services.',
            'I design or tighten your release process: readiness criteria, change control and an expedited path for incidents.',
            'I act as an independent check on release readiness and help your team improve release practice over time.',
          ],
          experience: [
            ['Delivery manager for penetration testing', 'coordinated IT Health Checks with clients and testers, agreeing scope and planning remediation before go-live.'],
            ['Legacy system remediation', 'released replacements for end-of-life legacy systems without disrupting live public services.'],
            ['Delivery manager for applications', 'released new public-facing applications on AWS through CI/CD pipelines.'],
          ],
          proof: [CV_LEAD, 'Release planning for live NHS digital services (2023-present)', 'public sector', '12 major releases on schedule over 18 months across two teams and a supplier'],
          confirmRole: true,
        },
        {
          id: 'pmo-assurance',
          icon: 'shield-check',
          title: 'PMO / Delivery Assurance Lead',
          description: 'Making delivery visible and trustworthy through clear standards, reliable data and proportionate assurance.',
          outcome: 'Reporting the people funding delivery can trust, and services ready for assessment.',
          roleDone: 'I designed and embedded a Plan-Do-Check-Act delivery cadence across multiple teams and suppliers at NHSBSA, and lead services through accessibility (WCAG 2.2) and security assurance. My background as a Data and Process Analyst in the insurance sector shapes how I build reporting people can trust.',
          deliverables: [
            'Reporting framework and delivery dashboards',
            'Assurance reviews and service assessment preparation',
            'Automated planning and reporting',
          ],
          shapes: [
            'I lead your PMO or assurance function, setting the reporting standard and keeping delivery data reliable.',
            'I build a reporting framework and dashboards, or prepare a service for its assessment, against an agreed scope.',
            'I provide proportionate, independent assurance reviews at the points where you need confidence most.',
          ],
          experience: [
            ['Delivery manager for penetration testing', 'managed IT Health Check delivery end to end, from scoping with testers to remediation plans.'],
            ['Remediation', 'guided teams through accessibility remediation to WCAG 2.2 compliance and security remediation after testing.'],
            ['Legacy system remediation', 'assured the replacement of a legacy central government process with a modern platform.'],
          ],
          proof: [CV_LEAD, 'Assurance across the GDS lifecycle, NHSBSA', 'public sector', 'WCAG 2.2 and IT Health Checks', 'AI-assisted delivery reporting with human review'],
        },
      ],
    },
    {
      id: 'coaching',
      name: 'Coaching',
      intro: 'I build capability in your people so good delivery practice stays after my engagement ends.',
      services: [
        {
          id: 'delivery-coach',
          icon: 'message-circle',
          title: 'Delivery Coach',
          description: 'Coaching teams and delivery managers to strengthen their own practice while delivery continues.',
          outcome: 'Delivery managers and teams who forecast and report with confidence.',
          roleDone: 'As Agile Team Coach at a large UK bank I coached three distributed feature teams (18+ engineers) on Scrum, Kanban, estimation and Definitions of Ready and Done while they kept delivering, and I hold ICAgile ICP-ACC (Agile Coaching) and ICP-ATF (Agile Team Facilitation).',
          deliverables: [
            'Practice health check and improvement backlog',
            'Hands-on coaching for delivery managers and teams',
            'Stronger forecasting and metrics capability',
          ],
          shapes: [
            'I coach while I deliver, working alongside your delivery managers and teams so practice improves without pausing work.',
            'I run a practice health check and leave you with a prioritised improvement backlog and the first changes in place.',
            'I mentor delivery managers one to one on forecasting, metrics, stakeholder reporting and leading teams.',
          ],
          experience: [
            ['Delivery manager for applications', 'I bring live experience of leading application delivery to coaching sessions, not theory.'],
          ],
          proof: [CV_LEAD, 'Agile Team Coach, large UK bank', 'financial services', '3 distributed teams, 18+ engineers coached', 'Scrum, Kanban and SAFe applied with Lean principles'],
        },
        {
          id: 'agile-coach',
          icon: 'sprout',
          title: 'Agile Coach',
          description: 'Helping teams and leaders adopt agile ways of working that suit the organisation and its constraints.',
          outcome: 'Ways of working that suit your organisation, adopted by teams and leaders alike.',
          roleDone: 'I have applied Scrum, Kanban and SAFe in practice across banking, public sector and product companies, ran agile training for new and existing teams, facilitated team charters and embedded Test-Driven and Behaviour-Driven Development across distributed teams.',
          deliverables: [
            'Ways-of-working assessment and roadmap',
            'Framework selection and tailoring: Scrum, Kanban, SAFe',
            'Workshops and leadership coaching',
          ],
          shapes: [
            'I lead a ways-of-working change from the inside, coaching teams and leaders as they adopt the practices that suit you.',
            'I assess your current ways of working and produce a roadmap, with framework selection and tailoring across Scrum, Kanban and SAFe.',
            'I run regular workshops and leadership coaching sessions to keep adoption on track.',
          ],
          experience: [
            ['Cloud migration (experience)', 'coached teams through a scaled agile transition on a bank data-migration programme.'],
          ],
          proof: [CV_LEAD, 'Certified SAFe 5 Agilist', 'ICP-ACC', 'ICP-ATF', 'multi-framework practice across financial services, public sector and technology', '75% to 95% sprint goal achievement'],
        },
      ],
    },
  ],
  // "How I can work with you", Section 7.7. Reused on Home (6.6).
  models: [
    ['01', 'Interim delivery', 'Embedded in your team as a delivery lead, project manager, Scrum Master or release manager, accountable for day-to-day delivery.'],
    ['02', 'Delivery health check', 'A fixed-scope review of plans, flow, risks, release practice and reporting, ending with clear findings and a prioritised improvement roadmap.'],
    ['03', 'Advisory and coaching', 'Part-time support for delivery leaders and teams: coaching, assurance reviews and help with forecasting, metrics and reporting.'],
  ],
};
