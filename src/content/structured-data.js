// JSON-LD from Section 13: Person, ProfessionalService (parent organisation Readoh) and the eight services.
const config = require('../../site.config.json');
const { areas } = require('./services');

const site = config.siteUrl;

const personLd = {
  '@type': 'Person',
  '@id': site + '/#ben',
  name: 'Ben Chiedu',
  alternateName: 'Benjamin Emeka Chiedu',
  jobTitle: 'Senior Delivery Manager',
  worksFor: { '@type': 'Organization', name: 'NHS Business Services Authority' },
  address: { '@type': 'PostalAddress', addressLocality: 'Salford', addressCountry: 'GB' },
  ...(config.linkedinUrl ? { sameAs: [config.linkedinUrl] } : {}),
};

const orgLd = {
  '@type': 'ProfessionalService',
  '@id': site + '/#practice',
  name: 'Readoh Consulting Services',
  url: site + '/',
  email: config.email,
  image: site + '/assets/img/readoh-consulting-share.png',
  logo: site + '/assets/img/readoh-icon-512.png',
  founder: { '@id': site + '/#ben' },
  areaServed: 'GB',
  address: { '@type': 'PostalAddress', addressLocality: 'Salford', addressCountry: 'GB' },
  parentOrganization: { '@type': 'Organization', name: 'Readoh' },
};

const servicesLd = areas.flatMap(a => a.services.map(s => ({
  '@type': 'Service',
  name: s.title,
  description: s.description,
  category: a.name,
  url: `${site}/services#${s.id}`,
  provider: { '@id': site + '/#practice' },
  areaServed: 'GB',
})));

module.exports = { personLd, orgLd, servicesLd };
