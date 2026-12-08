// Contact: enquiry form with the booking flow as the alternative (Section 12).
module.exports = {
  path: '/contact',
  nav: 'contact',
  bottomBar: false,
  title: 'Contact Ben Chiedu | Readoh Consulting Services',
  description: 'Need interim delivery cover, a delivery health check or agile coaching? Get in touch or book a call.',
  scripts: ['/assets/js/forms.js', '/assets/js/contact.js'],
  previewNote: `This is a preview of the site. The form isn't sent yet. To get in touch now, email <a href="mailto:ben@readoh.co.uk">ben@readoh.co.uk</a>.`,
  body: c => `
    <section class="page-head glow" aria-labelledby="page-title">
      <div class="container narrow-left">
        <p class="eyebrow">Contact</p>
        <h1 id="page-title">Let's talk about your delivery</h1>
        <p class="lead">Whether you need interim cover, an independent view of delivery health or support for your teams, I'd be glad to discuss what would help.</p>
        <p class="key-point">Not sure yet exactly what help you need? That's fine. Most first calls start with a rough picture, and we decide the next step together.</p>
      </div>
    </section>

    <section class="section section-tight">
      <div class="container contact-grid">
        <div class="card form-card">
          <form id="contact-form" novalidate>
            <div class="error-summary" id="error-summary" tabindex="-1" hidden>
              <h2 class="h3">There is a problem</h2>
              <ul></ul>
            </div>
            <div class="field-pair">
              <div class="field">
                <label for="name">Name</label>
                <input id="name" name="name" type="text" autocomplete="name" required maxlength="120">
              </div>
              <div class="field">
                <label for="email">Email</label>
                <input id="email" name="email" type="email" autocomplete="email" required maxlength="200">
              </div>
            </div>
            <div class="field-pair">
              <div class="field">
                <label for="phone">Phone <span class="optional">(optional)</span></label>
                <p class="hint" id="phone-hint">If you'd prefer I call you</p>
                <input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40" aria-describedby="phone-hint">
              </div>
              <div class="field">
                <label for="organisation">Organisation</label>
                <input id="organisation" name="organisation" type="text" autocomplete="organization" required maxlength="160">
              </div>
            </div>
            <div class="field">
              <label for="enquiryType">Enquiry type</label>
              <select id="enquiryType" name="enquiryType" required>
                <option value="">Choose one</option>
                <option>Interim role</option>
                <option>Health check</option>
                <option>Advisory &amp; coaching</option>
                <option>Recruiter enquiry</option>
                <option>Other</option>
              </select>
            </div>
            <fieldset class="field">
              <legend>IR35 status <span class="optional">(optional)</span></legend>
              <div class="radio-row">
                <label class="radio"><input type="radio" name="ir35" value="Inside"> Inside</label>
                <label class="radio"><input type="radio" name="ir35" value="Outside"> Outside</label>
                <label class="radio"><input type="radio" name="ir35" value="Not sure"> Not sure</label>
              </div>
            </fieldset>
            <div class="field">
              <label for="message">Message</label>
              <textarea id="message" name="message" rows="6" maxlength="2000" required aria-describedby="message-count"></textarea>
              <p class="hint counter" id="message-count" aria-live="polite">0 of 2,000 characters</p>
            </div>
            <div class="field hp" aria-hidden="true">
              <label for="website">Leave this field empty</label>
              <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>
            <div class="field">
              <label class="checkbox"><input type="checkbox" id="consent" name="consent" required> <span>I agree to Readoh Consulting Services using these details to respond to my enquiry, as described in the <a href="/privacy">privacy notice</a>.</span></label>
            </div>
            <button class="btn btn-primary" type="submit">Send enquiry</button>
            <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
          </form>
          <div class="form-success" id="form-success" hidden>
            <h2 tabindex="-1">${c.icon('check-circle')}<span class="success-text"></span></h2>
          </div>
        </div>

        <aside class="card side-panel" aria-labelledby="other-title">
          <h2 id="other-title" class="h3">Other ways to reach me</h2>
          <ul class="contact-list">
            <li>${c.icon('mail')}<span>Email: ${c.emailLink()}</span></li>
            <li>${c.icon('phone')}<span>Phone: ${c.phoneLink()}</span></li>
            <li>${c.icon('globe')}<span>Web: ${c.webLink()}</span></li>
            <li>${c.icon('link')}<span>LinkedIn: ${c.config.linkedinUrl ? c.linkedinLink(c.config.linkedinUrl.replace(/^https?:\/\//, '')) : c.ph('LinkedIn URL')}</span></li>
            <li>${c.icon('map-pin')}<span>Based in Salford, working across the UK</span></li>
          </ul>
          <h3>Prefer to talk?</h3>
          <p>Pick a time that suits you and I'll confirm it personally.</p>
          <p>${c.bookButton('Book a call', 'contact-side')}</p>
          <p class="side-badge">${c.ir35Badge()} <span>${c.availableFrom()}</span></p>
        </aside>
      </div>
    </section>`,
};
