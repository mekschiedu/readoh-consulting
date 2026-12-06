/* Shared form helpers: inline errors with aria-describedby, an error summary that links to each field,
   character counters and JSON posting. */
(function () {
  'use strict';

  var ALERT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>';

  function fieldFor(form, name) {
    var input = form.querySelector('[name="' + name + '"]');
    return input ? { input: input, wrap: input.closest('.field, .book-step') } : null;
  }

  function clearErrors(form) {
    form.querySelectorAll('.field-error').forEach(function (el) { el.remove(); });
    form.querySelectorAll('.has-error').forEach(function (el) { el.classList.remove('has-error'); });
    form.querySelectorAll('[aria-invalid]').forEach(function (el) {
      el.removeAttribute('aria-invalid');
      var ids = (el.getAttribute('aria-describedby') || '').split(' ').filter(function (id) { return id && id.indexOf('-error') === -1; });
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
    });
    var summary = form.querySelector('.error-summary');
    if (summary) summary.hidden = true;
  }

  // errors: { fieldName: message }, in the order the fields appear. targets: optional { fieldName: elementId } for
  // things that aren't a single input, such as the slot picker.
  function showErrors(form, errors, targets) {
    clearErrors(form);
    var summary = form.querySelector('.error-summary');
    var list = summary.querySelector('ul');
    list.innerHTML = '';
    Object.keys(errors).forEach(function (name) {
      var f = fieldFor(form, name);
      var targetId = (targets && targets[name]) || (f && f.input.id) || '';
      var errId = name + '-error';
      if (f && f.wrap) {
        f.wrap.classList.add('has-error');
        var p = document.createElement('p');
        p.className = 'field-error';
        p.id = errId;
        p.innerHTML = ALERT + '<span></span>';
        p.querySelector('span').textContent = errors[name];
        var anchor = f.wrap.querySelector('label:not(.checkbox):not(.radio):not(.call-type), legend');
        if (f.input.type === 'checkbox' || !anchor) f.wrap.insertBefore(p, f.wrap.firstChild);
        else anchor.insertAdjacentElement('afterend', p);
        f.input.setAttribute('aria-invalid', 'true');
        var described = (f.input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
        described.unshift(errId);
        f.input.setAttribute('aria-describedby', described.join(' '));
      }
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + targetId;
      a.textContent = errors[name];
      a.addEventListener('click', function (e) {
        var t = document.getElementById(targetId);
        if (t) { e.preventDefault(); t.focus(); t.scrollIntoView({ block: 'center' }); }
      });
      li.appendChild(a);
      list.appendChild(li);
    });
    summary.hidden = false;
    summary.focus();
  }

  function counter(textarea, output, max) {
    function update() { output.textContent = textarea.value.length.toLocaleString('en-GB') + ' of ' + max.toLocaleString('en-GB') + ' characters'; }
    textarea.addEventListener('input', update);
    update();
  }

  function postJson(url, data) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (body) { return { status: r.status, ok: r.ok, body: body }; }); });
  }

  function values(form) {
    var out = {};
    new FormData(form).forEach(function (v, k) { out[k] = typeof v === 'string' ? v.trim() : v; });
    form.querySelectorAll('input[type="checkbox"]').forEach(function (c) { out[c.name] = c.checked; });
    return out;
  }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  window.ReadohForms = { showErrors: showErrors, clearErrors: clearErrors, counter: counter, postJson: postJson, values: values, EMAIL: EMAIL };
})();
