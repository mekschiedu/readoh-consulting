/* Contact page: validate, send to /api/contact, then show the success message (Section 12). */
(function () {
  'use strict';
  var F = window.ReadohForms;
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var success = document.getElementById('form-success');

  F.counter(document.getElementById('message'), document.getElementById('message-count'), 2000);

  function validate(v) {
    var e = {};
    if (!v.name) e.name = 'Enter your name';
    if (!F.EMAIL.test(v.email || '')) e.email = 'Enter an email address in the correct format, like name@example.com';
    if (!v.organisation) e.organisation = 'Enter your organisation';
    if (!v.enquiryType) e.enquiryType = 'Choose an enquiry type';
    if (!v.message) e.message = "Tell me briefly what you'd like to discuss";
    if (!v.consent) e.consent = 'Tick the box to agree to the privacy notice';
    return e;
  }

  var ERROR = "Your message couldn't be sent. Please try again or email ben@readoh.co.uk.";

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    status.textContent = '';
    status.classList.remove('is-error');
    var v = F.values(form);
    var errors = validate(v);
    if (Object.keys(errors).length) return F.showErrors(form, errors);
    F.clearErrors(form);
    if (document.documentElement.hasAttribute('data-static-preview')) {
      status.textContent = "This preview can't send messages yet. To get in touch, email ben@readoh.co.uk.";
      status.setAttribute('tabindex', '-1');
      status.focus();
      return;
    }
    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = 'Sending…';
    F.postJson('/api/contact', v).then(function (r) {
      button.disabled = false;
      if (r.ok) {
        form.hidden = true;
        success.hidden = false;
        success.querySelector('.success-text').textContent = 'Thank you, ' + r.body.firstName + ". Your message is with me and I'll reply within one working day.";
        success.querySelector('h2').focus();
        if (window.readohTrack) window.readohTrack('contact_submitted', { enquiry_type: v.enquiryType });
        return;
      }
      if (r.status === 400 && r.body.errors) return F.showErrors(form, r.body.errors);
      status.textContent = r.status === 429 ? r.body.error : ERROR;
      status.classList.add('is-error');
    }).catch(function () {
      button.disabled = false;
      status.textContent = ERROR;
      status.classList.add('is-error');
    });
  });
})();
