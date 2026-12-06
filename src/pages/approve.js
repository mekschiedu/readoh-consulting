// Ben's approve / decline screen (Section 9, screen 3). Opened from the SMS link, which carries a signed,
// single-use, expiring token. Not indexed; /assets/js/approve.js fills it from /api/approval.
module.exports = {
  path: '/approve',
  nav: null,
  bottomBar: false,
  noindex: true,
  title: 'Booking request | Readoh Consulting',
  description: 'Approve, decline or suggest another time for a booking request.',
  scripts: ['/assets/js/approve.js'],
  body: c => `
    <section class="section section-tight approve-page">
      <div class="container approve-wrap">
        <div class="approve-head">
          <h1 class="h2">Booking request</h1>
          <p class="approve-status" id="approve-status" aria-live="polite"></p>
        </div>
        <p class="form-status" id="load-status" role="status" aria-live="polite">Loading the request&hellip;</p>

        <div id="approve-body" hidden>
          <div class="card visitor-card">
            <span class="avatar" id="v-initials" aria-hidden="true"></span>
            <div>
              <p class="visitor-name" id="v-name"></p>
              <p class="muted" id="v-meta"></p>
              <p><a id="v-email"></a></p>
              <p id="v-phone-wrap" hidden><a id="v-phone"></a> <span class="muted">(tap to call)</span></p>
            </div>
          </div>
          <dl class="card approve-facts">
            <div><dt>When</dt><dd id="s-when"></dd></div>
            <div><dt>Call type</dt><dd id="s-type"></dd></div>
            <div><dt>Duration</dt><dd id="s-duration"></dd></div>
          </dl>
          <div class="card">
            <h2 class="eyebrow">What they'd like to discuss</h2>
            <p id="v-topic" class="pre-line"></p>
          </div>
          <p class="clash" id="clash"></p>

          <div class="approve-actions" id="actions">
            <button type="button" class="btn btn-primary" id="btn-approve">Approve</button>
            <button type="button" class="btn btn-secondary" id="btn-decline">Decline</button>
            <button type="button" class="btn btn-text" id="btn-suggest">Suggest another time</button>
          </div>

          <div class="card" id="decline-panel" hidden>
            <label for="decline-note">Optional note to include in the email</label>
            <textarea id="decline-note" rows="3" maxlength="500"></textarea>
            <p class="button-row"><button type="button" class="btn btn-secondary" id="btn-decline-confirm">Decline and send other times</button></p>
          </div>

          <div class="card" id="suggest-panel" hidden>
            <fieldset>
              <legend>Pick up to three of your free slots</legend>
              <div id="suggest-list" class="suggest-list"></div>
            </fieldset>
            <p class="button-row"><button type="button" class="btn btn-primary" id="btn-suggest-confirm">Send these times</button></p>
          </div>

          <p class="hint">Approved bookings are added to my calendar and the visitor gets an invite automatically.</p>
          <p class="result" id="result" role="status" aria-live="polite" tabindex="-1"></p>
        </div>
      </div>
    </section>`,
};
