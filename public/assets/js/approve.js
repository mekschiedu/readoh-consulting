/* Ben's approve / decline / suggest screen, opened from the SMS link (Section 9, screen 3). */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var id = q.get('b'), token = q.get('t');
  var $ = function (s) { return document.getElementById(s); };
  var loadStatus = $('load-status'), body = $('approve-body'), result = $('result');
  var CHECK = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
  var ALERT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>';
  var data;

  function expiresText(ms) {
    var h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h + ' h ' + m + ' m';
  }

  function show(d) {
    data = d;
    loadStatus.textContent = '';
    loadStatus.hidden = true;
    body.hidden = false;
    var v = d.visitor;
    $('approve-status').textContent = d.status === 'pending'
      ? 'Pending · expires in ' + expiresText(d.expiresInMs)
      : d.status.charAt(0).toUpperCase() + d.status.slice(1);
    $('v-initials').textContent = v.name.split(/\s+/).map(function (p) { return p.charAt(0); }).slice(0, 2).join('').toUpperCase();
    $('v-name').textContent = v.name;
    $('v-meta').textContent = [v.role, v.organisation].filter(Boolean).join(', ');
    $('v-email').textContent = v.email;
    $('v-email').href = 'mailto:' + v.email;
    if (v.phone) {
      $('v-phone').textContent = v.phone;
      $('v-phone').href = 'tel:' + v.phone.replace(/[^+\d]/g, '');
      $('v-phone-wrap').hidden = false;
    }
    $('s-when').textContent = d.slot.when + ' UK time (' + d.slot.zone + ')';
    $('s-type').textContent = d.slot.callType;
    $('s-duration').textContent = d.slot.minutes + ' minutes';
    $('v-topic').textContent = v.topic;
    var clash = $('clash');
    if (d.clash.clash) {
      clash.className = 'clash is-clash';
      clash.innerHTML = ALERT + '<span></span>';
      clash.querySelector('span').textContent = 'Clashes with ' + d.clash.title + ' ' + d.clash.start + '–' + d.clash.end;
    } else {
      clash.className = 'clash is-clear';
      clash.innerHTML = CHECK + '<span>No clashes in your calendar</span>';
    }
    var pending = d.status === 'pending';
    $('actions').hidden = !pending && d.status !== 'approved';
    $('btn-approve').hidden = !pending;
    $('btn-suggest').hidden = !pending;
    $('btn-decline').hidden = !pending;
    if (d.status === 'approved') {
      var cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn btn-secondary';
      cancel.textContent = 'Cancel this call';
      cancel.addEventListener('click', function () {
        if (window.confirm('Cancel this call and email ' + v.name + '?')) decide({ action: 'cancel' });
      });
      $('actions').appendChild(cancel);
    }
    var list = $('suggest-list');
    list.innerHTML = '';
    d.freeSlots.forEach(function (s) {
      var l = document.createElement('label');
      l.className = 'checkbox';
      l.innerHTML = '<input type="checkbox" value="' + s.start + '"> <span></span>';
      l.querySelector('span').textContent = s.label + ' UK time';
      list.appendChild(l);
    });
    list.addEventListener('change', function () {
      var ticked = list.querySelectorAll('input:checked');
      list.querySelectorAll('input:not(:checked)').forEach(function (i) { i.disabled = ticked.length >= 3; });
    });
  }

  function decide(payload) {
    result.classList.remove('is-error');
    result.textContent = 'Sending…';
    document.querySelectorAll('#approve-body button').forEach(function (b) { b.disabled = true; });
    fetch('/api/approval', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ b: id, t: token }, payload)),
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (r) {
        if (!r.ok) throw new Error(r.body.error || 'Something went wrong.');
        result.textContent = r.body.message;
        $('actions').hidden = true;
        $('decline-panel').hidden = true;
        $('suggest-panel').hidden = true;
        $('approve-status').textContent = r.body.status.charAt(0).toUpperCase() + r.body.status.slice(1);
        result.focus();
      })
      .catch(function (e) {
        result.textContent = e.message;
        result.classList.add('is-error');
        document.querySelectorAll('#approve-body button').forEach(function (b) { b.disabled = false; });
        result.focus();
      });
  }

  $('btn-approve').addEventListener('click', function () { decide({ action: 'approve' }); });
  $('btn-decline').addEventListener('click', function () {
    $('suggest-panel').hidden = true;
    $('decline-panel').hidden = false;
    $('decline-note').focus();
  });
  $('btn-decline-confirm').addEventListener('click', function () { decide({ action: 'decline', note: $('decline-note').value.trim() }); });
  $('btn-suggest').addEventListener('click', function () {
    $('decline-panel').hidden = true;
    $('suggest-panel').hidden = false;
    var first = $('suggest-list').querySelector('input');
    if (first) first.focus();
  });
  $('btn-suggest-confirm').addEventListener('click', function () {
    var slots = Array.prototype.map.call($('suggest-list').querySelectorAll('input:checked'), function (i) { return i.value; });
    if (!slots.length) { result.textContent = 'Pick at least one time to suggest.'; result.classList.add('is-error'); return; }
    decide({ action: 'suggest', slots: slots });
  });

  if (!id || !token) {
    loadStatus.textContent = 'This link is missing its details. Use the link from the text message.';
    return;
  }
  fetch('/api/approval?b=' + encodeURIComponent(id) + '&t=' + encodeURIComponent(token))
    .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
    .then(function (r) { if (!r.ok) throw new Error(r.body.error); show(r.body); })
    .catch(function (e) { loadStatus.textContent = e.message || 'Something went wrong loading this request.'; });
})();
