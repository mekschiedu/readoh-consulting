// Privacy notice (Section 13: UK GDPR). Unconfirmed facts stay as placeholders.
const { legalPage } = require('../content/legal');

module.exports = legalPage({
  path: '/privacy',
  title: 'Privacy notice | Readoh Consulting Services',
  description: 'How Readoh Consulting Services uses the details you give me when you send an enquiry or request a call.',
  heading: 'Privacy notice',
  body: c => `
        <p class="lead">This notice explains what I do with the details you give me when you send an enquiry or request a call through this website.</p>

        <h2>Who I am</h2>
        <p>The controller of your personal data is Readoh ${c.config.legalEntity ? '(' + c.esc(c.config.legalEntity) + ')' : c.ph('confirm legal entity name and registered address, e.g. Readoh Ltd')}. Readoh Consulting Services is my solo delivery practice, so I am the only person who reads and handles your details. You can contact me about anything in this notice at ${c.emailLink()}.</p>

        <h2>What I collect</h2>
        <ul>
          <li><strong>Enquiries:</strong> your name, email address, phone number (optional), organisation, enquiry type, IR35 status (optional) and your message.</li>
          <li><strong>Call requests:</strong> your name, email address, phone number (optional), organisation, role (optional), what you'd like to discuss, the call type and the time you chose.</li>
          <li><strong>Proof of consent:</strong> the time you ticked the consent box and the version of the wording you agreed to.</li>
          <li><strong>Security:</strong> your IP address, held briefly to stop the forms being misused (no more than five requests an hour from one address).</li>
        </ul>

        <h2>Why I use it, and my lawful basis</h2>
        <p>I use your details only to reply to your enquiry, to arrange, confirm or rearrange a call, and to keep a record of the conversation. My lawful basis is my legitimate interest in responding to people who contact me, and taking steps at your request before entering into a contract. I record your consent to these uses when you send a form.</p>
        <p>I don't sell your details, use them for marketing or add you to a mailing list.</p>

        <h2>Who else handles it</h2>
        <p>I use a small number of service providers (processors) to run the site and the booking flow. They act only on my instructions and store data in the UK or EU:</p>
        <ul>
          <li>Website hosting ${c.ph('confirm provider and data location')}</li>
          <li>Email delivery for confirmations and replies ${c.ph('confirm provider and data location')}</li>
          <li>SMS or push alerts to my phone, which contain only your name, role, organisation and the requested time ${c.ph('confirm provider and data location')}</li>
          <li>My work calendar and Microsoft Teams, for approved calls ${c.ph('confirm provider and data location')}</li>
        </ul>

        <h2>How long I keep it</h2>
        <p>If an enquiry or booking doesn't lead to work together, I delete it after 12 months ${c.config.retention ? '' : c.ph('confirm')}. If it does, I keep what I need for the contract and my business records for as long as the law requires.</p>

        <h2>Your rights</h2>
        <p>You can ask me for a copy of your data, to correct it, to delete it, to restrict or object to how I use it, or to move it to someone else. Email ${c.emailLink()} and I'll reply within one month. If you're unhappy with how I've handled your data, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener">ico.org.uk${c.icon('external-link', 'icon icon-ext')}<span class="visually-hidden"> (opens in new tab)</span></a>.</p>

        <h2>Cookies and analytics</h2>
        <p>This site uses only essential cookies and no tracking. See the <a href="/cookies">cookie policy</a>.</p>

        <p class="muted">Consent wording version 1.0, 6 December 2026.</p>`,
});
