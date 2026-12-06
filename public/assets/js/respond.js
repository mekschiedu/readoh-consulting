/* The visitor's links from emails: pick one of Ben's suggested times, or cancel a call. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var id = q.get('b'), token = q.get('t'), slot = q.get('slot');
  var text = document.getElementById('respond-text');
  var actions = document.getElementById('respond-actions');
  var fallback = document.getElementById('respond-fallback');

  function post(payload) {
    text.textContent = 'One moment…';
    actions.hidden = true;
    return fetch('/api/respond', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ b: id, t: token }, payload)),
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (r) {
        text.textContent = r.ok ? r.body.message : r.body.error;
        fallback.hidden = r.ok && payload.action === 'pick';
        document.getElementById('respond-title').focus();
      });
  }

  function button(label, cls, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + cls;
    b.textContent = label;
    b.addEventListener('click', onClick);
    actions.appendChild(b);
  }

  if (!id || !token) {
    text.textContent = 'This link is missing its details. Use the link from my email.';
    fallback.hidden = false;
    return;
  }

  fetch('/api/respond?b=' + encodeURIComponent(id) + '&t=' + encodeURIComponent(token))
    .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
    .then(function (r) {
      if (!r.ok) { text.textContent = r.body.error; fallback.hidden = false; return; }
      var d = r.body;
      if (slot !== null && d.suggestions.length) {
        var s = d.suggestions[Number(slot)];
        if (!s) { text.textContent = 'That time is not one of the suggestions.'; fallback.hidden = false; return; }
        text.textContent = 'Hi ' + d.firstName + ', confirm your ' + d.callType + ' on ' + s.label + '?';
        button('Confirm this time', 'btn-primary', function () { post({ action: 'pick', slot: s.index }); });
        actions.hidden = false;
        fallback.hidden = false;
        return;
      }
      if (d.status === 'approved' && d.upcoming) {
        text.textContent = 'Hi ' + d.firstName + ', your ' + d.callType + ' is confirmed for ' + d.when + '. To change the time, cancel here and choose another slot, or reply to my email.';
        button('Cancel this call', 'btn-secondary', function () {
          if (window.confirm('Cancel your call on ' + d.when + '?')) post({ action: 'cancel' });
        });
        actions.hidden = false;
        fallback.hidden = false;
        return;
      }
      if (d.status === 'pending') {
        text.textContent = 'Hi ' + d.firstName + ', your request for ' + d.when + " is with me. I'll confirm by email within one working day.";
        button('Withdraw my request', 'btn-secondary', function () { post({ action: 'cancel' }); });
        actions.hidden = false;
        return;
      }
      text.textContent = 'This call is ' + d.status + '.';
      fallback.hidden = false;
    })
    .catch(function () { text.textContent = 'Something went wrong. Please try again or email ben@readoh.co.uk.'; fallback.hidden = false; });
})();
