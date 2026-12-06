// Book a call: request-and-approve booking (Sections 9 and 10, screen 1).
// The calendar and slots are filled by /assets/js/book.js from /api/availability.
module.exports = {
  path: '/book',
  nav: 'book',
  bottomBar: false,
  title: 'Book a Call with Ben Chiedu | Readoh Consulting',
  description: 'Request a 30-minute intro call or a 45-minute delivery discussion at a time that suits you, in UK time.',
  scripts: ['/assets/js/forms.js', '/assets/js/book.js'],
  previewNote: `This is a preview of the site. You can try the calendar and the form, but requests aren't sent yet. To book a call now, email <a href="mailto:ben@readoh.co.uk">ben@readoh.co.uk</a>.`,
  body: c => `
    <section class="page-head glow" aria-labelledby="page-title">
      <div class="container narrow-left">
        <p class="eyebrow">Book a call</p>
        <h1 id="page-title">Book a call with me</h1>
        <p class="lead">Choose the call that fits, pick a date and a time in UK time, and tell me a little about your programme.</p>
        <p>${c.ir35Badge()}</p>
      </div>
    </section>

    <section class="section section-tight">
      <div class="container">
        <form id="booking-form" class="booking" novalidate>
          <div class="error-summary" id="error-summary" tabindex="-1" hidden>
            <h2 class="h3">There is a problem</h2>
            <ul></ul>
          </div>

          <fieldset class="book-step">
            <legend><span class="step-num">1</span> Call type</legend>
            <div class="call-types">
              <label class="call-type">
                <input type="radio" name="callType" value="intro_30" checked>
                <span><strong>30-minute intro call:</strong> a first conversation about your programme and whether I can help.</span>
              </label>
              <label class="call-type">
                <input type="radio" name="callType" value="discussion_45">
                <span><strong>45-minute delivery discussion:</strong> a deeper look at a specific delivery challenge, role or health check.</span>
              </label>
            </div>
          </fieldset>

          <fieldset class="book-step" id="slot-step">
            <legend><span class="step-num">2</span> Date and time</legend>
            <p class="hint">All times are UK time (GMT/BST).</p>
            <div class="picker">
              <div class="card calendar" id="calendar">
                <div class="cal-head">
                  <h2 class="cal-title h3" id="cal-title" aria-live="polite">&nbsp;</h2>
                  <div class="cal-nav">
                    <button type="button" class="icon-btn" id="cal-prev">${c.icon('chevron-left')}<span class="visually-hidden">Previous month</span></button>
                    <button type="button" class="icon-btn" id="cal-next">${c.icon('chevron-right')}<span class="visually-hidden">Next month</span></button>
                  </div>
                </div>
                <div class="cal-grid-wrap" id="cal-grid-wrap">
                  <div class="skeleton" aria-hidden="true"></div>
                </div>
                <p class="cal-empty" id="cal-empty" hidden>I'm fully booked this month. Try next month, or email me at ${c.emailLink()}.</p>
                <ul class="cal-legend" aria-hidden="true">
                  <li><span class="key key-available"></span>Available</li>
                  <li><span class="key key-unavailable"></span>Unavailable</li>
                  <li><span class="key key-selected"></span>Selected</li>
                </ul>
              </div>
              <div class="card slots" id="slots">
                <div class="slots-head">
                  <h2 class="h3" id="slots-title">Choose a date</h2>
                  <span class="hint">UK time</span>
                </div>
                <div id="slot-list" class="slot-list" role="radiogroup" aria-labelledby="slots-title"></div>
                <p class="slot-selected" id="slot-selected" aria-live="polite"></p>
                <p class="hint local-time" id="local-time" hidden></p>
              </div>
            </div>
          </fieldset>

          <fieldset class="book-step">
            <legend><span class="step-num">3</span> Your details</legend>
            <div class="field-pair">
              <div class="field">
                <label for="name">Name<span class="req" aria-hidden="true">*</span></label>
                <input id="name" name="name" type="text" autocomplete="name" required maxlength="120">
              </div>
              <div class="field">
                <label for="email">Email<span class="req" aria-hidden="true">*</span></label>
                <input id="email" name="email" type="email" autocomplete="email" required maxlength="200">
              </div>
            </div>
            <div class="field-pair">
              <div class="field">
                <label for="phone">Phone <span class="optional">(optional)</span></label>
                <input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40">
              </div>
              <div class="field">
                <label for="organisation">Organisation<span class="req" aria-hidden="true">*</span></label>
                <input id="organisation" name="organisation" type="text" autocomplete="organization" required maxlength="160">
              </div>
            </div>
            <div class="field">
              <label for="role">Your role <span class="optional">(optional)</span></label>
              <input id="role" name="role" type="text" autocomplete="organization-title" maxlength="120">
            </div>
            <div class="field">
              <label for="topic">What would you like to discuss?<span class="req" aria-hidden="true">*</span></label>
              <textarea id="topic" name="topic" rows="5" maxlength="1000" required aria-describedby="topic-count"></textarea>
              <p class="hint counter" id="topic-count" aria-live="polite">0 of 1,000 characters</p>
            </div>
            <div class="field hp" aria-hidden="true">
              <label for="website">Leave this field empty</label>
              <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>
            <div class="field">
              <label class="checkbox"><input type="checkbox" id="consent" name="consent" required> <span>I agree to Readoh Consulting Services using these details to respond to my booking request, as described in the <a href="/privacy">privacy notice</a>.<span class="req" aria-hidden="true">*</span></span></label>
            </div>
          </fieldset>

          <div class="submit-row">
            <button class="btn btn-primary" type="submit">${c.icon('calendar')}Request this time</button>
            <p class="hint">This is a request &mdash; I'll approve it and send you a calendar invite.</p>
          </div>
          <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
        </form>

        <div class="card form-success" id="form-success" hidden>
          <h2 tabindex="-1">${c.icon('check-circle')}<span>Request sent</span></h2>
          <p class="lead success-text"></p>
        </div>
      </div>
    </section>`,
};
