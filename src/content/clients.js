// Who I help and how they feel afterwards: the "Clients often come to me when..." list (Home), testimonials
// (Home and About), and values with outcomes (About).
// Added at Ben's request to make the site easier to scan (not in spec v1.0). The wording uses only facts from the
// spec and CV: Ben to review before launch. Testimonials stay as placeholders until Ben supplies real quotes.

module.exports = {
  painPoints: [
    'Running a programme that keeps slipping, with forecasts that senior stakeholders no longer trust.',
    'Managing several suppliers and Statements of Work without one person owning delivery.',
    'Replacing legacy systems while live public services have to keep running.',
    'Preparing a service for release, security testing or a service assessment.',
    'Moving teams to agile, or finding that Scrum has stopped delivering.',
    'Needing delivery capability that stays after the contractor leaves.',
  ],

  // Real quotes only. Each null quote shows as a placeholder card until Ben supplies the quote and attribution.
  testimonials: [
    { quote: null, by: null },
    { quote: null, by: null },
    { quote: null, by: null },
  ],

  values: [
    ['01', 'Evidence over optimism', 'Forecasts come from real capacity and recent throughput, so the plan is one you can make decisions on.'],
    ['02', 'No surprises', 'If something is going off track, you hear it from me first, with options.'],
    ['03', 'One person, start to finish', 'I work on my own, so the person you speak to is the person who does the work.'],
    ['04', 'Better when I leave', 'I coach as I go, so the practices, dashboards and habits stay with your team.'],
  ],

  outcomes: {
    leaders: [
      'Early sight of risks and decisions',
      'Forecasts they can plan with',
      'Reporting they can trust',
    ],
    organisations: [
      'Releases that land safely and on time',
      'Teams that keep improving',
      'Delivery capability that stays',
    ],
  },
};
