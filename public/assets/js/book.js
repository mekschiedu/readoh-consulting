/* Book a call: month calendar (role=grid, arrow keys) on tablet and laptop, a horizontal date scroller on phones,
   UK-time slots as radio buttons, then the request form (spec Sections 9 and 10). */
(function () {
  'use strict';
  var F = window.ReadohForms;
  var TZ = 'Europe/London';
  var form = document.getElementById('booking-form');
  var wrap = document.getElementById('cal-grid-wrap');
  var title = document.getElementById('cal-title');
  var prev = document.getElementById('cal-prev');
  var next = document.getElementById('cal-next');
  var empty = document.getElementById('cal-empty');
  var slotList = document.getElementById('slot-list');
  var slotsTitle = document.getElementById('slots-title');
  var selectedText = document.getElementById('slot-selected');
  var localText = document.getElementById('local-time');
  var status = document.getElementById('form-status');
  var success = document.getElementById('form-success');
  var phone = window.matchMedia('(max-width: 767px)');
  // Static preview (GitHub Pages): no API, so availability follows the standard rules in the browser and nothing is sent.
  var STATIC = document.documentElement.hasAttribute('data-static-preview');

  // A hidden field carries the chosen start time, so validation can point at the slot step.
  var startInput = document.createElement('input');
  startInput.type = 'hidden';
  startInput.name = 'startUtc';
  document.getElementById('slot-step').appendChild(startInput);
  document.getElementById('slot-step').setAttribute('tabindex', '-1');

  F.counter(document.getElementById('topic'), document.getElementById('topic-count'), 1000);

  var fmt = function (o) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ }, o)); };
  var fTime = fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  var fLong = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
  var fShort = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
  var fMonth = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  var visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  var state = { callType: 'intro_30', month: null, data: null, date: null, slot: null };
  var minutes = function () { return state.callType === 'discussion_45' ? 45 : 30; };

  // Start on the current London month.
  var nowParts = fmt({ year: 'numeric', month: '2-digit' }).formatToParts(new Date());
  state.month = nowParts.find(function (p) { return p.type === 'year'; }).value + '-' + nowParts.find(function (p) { return p.type === 'month'; }).value;

  function shiftMonth(m, by) {
    var y = +m.slice(0, 4), mo = +m.slice(5) - 1 + by;
    y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12;
    return y + '-' + String(mo + 1).padStart(2, '0');
  }

  function load(keepDate) {
    wrap.innerHTML = '<div class="skeleton" aria-hidden="true"></div>';
    empty.hidden = true;
    title.textContent = fMonth.format(new Date(Date.UTC(+state.month.slice(0, 4), +state.month.slice(5) - 1, 1)));
    var request = STATIC
      ? Promise.resolve(previewAvailability(state.callType, state.month))
      : fetch('/api/availability?callType=' + state.callType + '&month=' + state.month)
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); });
    return request
      .then(function (data) {
        state.data = data;
        prev.disabled = state.month <= data.minMonth;
        next.disabled = state.month >= data.maxMonth;
        if (!keepDate || !data.days[state.date]) { state.date = Object.keys(data.days)[0] || null; }
        if (state.slot && !(data.days[state.date] || []).includes(state.slot)) clearSlot();
        render();
        // Jump straight to the next month when nothing is left in this one but the horizon goes further.
        if (!Object.keys(data.days).length && state.month < data.maxMonth && state.month === data.minMonth) {
          state.month = shiftMonth(state.month, 1);
          return load(false);
        }
      })
      .catch(function () {
        wrap.innerHTML = '';
        status.textContent = 'Something went wrong loading my availability. Please try again or email ben@readoh.co.uk.';
        status.classList.add('is-error');
      });
  }

  // Mon-Fri 09:00-17:30 UK time, 30-minute steps, 24 hours' notice, 6 weeks ahead: the same rules as the server.
  function londonToUtc(y, mo, d, h, mi) {
    var guess = Date.UTC(y, mo - 1, d, h, mi);
    var p = {};
    fmt({ year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(guess)).forEach(function (x) { p[x.type] = +x.value; });
    return new Date(guess - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess));
  }
  function previewAvailability(callType, month) {
    var len = callType === 'discussion_45' ? 45 : 30;
    var now = Date.now(), earliest = now + 864e5, latest = now + 42 * 864e5;
    var y = +month.slice(0, 4), mo = +month.slice(5);
    var days = {};
    var count = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    for (var d = 1; d <= count; d++) {
      var dow = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
      if (dow === 0 || dow === 6) continue;
      var key = month + '-' + String(d).padStart(2, '0');
      for (var m = 9 * 60; m + len <= 17 * 60 + 30; m += 30) {
        var s = londonToUtc(y, mo, d, Math.floor(m / 60), m % 60);
        if (+s >= earliest && +s <= latest) (days[key] = days[key] || []).push(s.toISOString());
      }
    }
    var monthOf = function (t) { var p = {}; fmt({ year: 'numeric', month: '2-digit' }).formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; }); return p.year + '-' + p.month; };
    return { month: month, days: days, minMonth: monthOf(now), maxMonth: monthOf(latest) };
  }

  function render() {
    var days = state.data.days;
    empty.hidden = Object.keys(days).length > 0;
    if (phone.matches) renderScroller(days); else renderGrid(days);
    renderSlots();
  }

  // ---------- Month grid ----------
  function renderGrid(days) {
    var y = +state.month.slice(0, 4), m = +state.month.slice(5) - 1;
    var first = new Date(Date.UTC(y, m, 1));
    var count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    var lead = (first.getUTCDay() + 6) % 7; // Monday first
    var table = document.createElement('table');
    table.className = 'cal-grid';
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-labelledby', 'cal-title');
    var head = '<thead><tr>' + ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(function (d, i) {
      return '<th scope="col" abbr="' + ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i] + '">' + d + '</th>';
    }).join('') + '</tr></thead>';
    table.innerHTML = head + '<tbody></tbody>';
    var body = table.querySelector('tbody');
    var row;
    var focusKey = state.date && days[state.date] ? state.date : Object.keys(days)[0];
    for (var cell = 0; cell < lead + count; cell++) {
      if (cell % 7 === 0) { row = document.createElement('tr'); body.appendChild(row); }
      var td = document.createElement('td');
      td.setAttribute('role', 'gridcell');
      if (cell >= lead) {
        var d = cell - lead + 1;
        var key = state.month + '-' + String(d).padStart(2, '0');
        var n = (days[key] || []).length;
        var label = fLong.format(new Date(Date.UTC(y, m, d, 12))) + ', ' + (n ? n + (n === 1 ? ' slot' : ' slots') + ' available' : 'unavailable');
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'day' + (n ? ' is-available' : '');
        b.textContent = d;
        b.dataset.key = key;
        b.setAttribute('aria-label', label);
        if (!n) b.setAttribute('aria-disabled', 'true');
        if (key === state.date) b.classList.add('is-selected');
        td.setAttribute('aria-selected', String(key === state.date));
        b.tabIndex = key === (focusKey || state.month + '-01') ? 0 : -1;
        td.appendChild(b);
      }
      row.appendChild(td);
    }
    while (row.children.length < 7) row.appendChild(document.createElement('td'));
    wrap.innerHTML = '';
    wrap.appendChild(table);
    if (!table.querySelector('.day[tabindex="0"]')) table.querySelector('.day').tabIndex = 0;

    table.addEventListener('click', function (e) {
      var b = e.target.closest('.day');
      if (b && !b.hasAttribute('aria-disabled')) pickDate(b.dataset.key, true);
    });
    table.addEventListener('keydown', function (e) {
      var b = e.target.closest('.day');
      if (!b) return;
      var all = Array.prototype.slice.call(table.querySelectorAll('.day'));
      var i = all.indexOf(b);
      var to = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - 7, ArrowDown: i + 7, Home: i - (i + lead) % 7, End: i + 6 - (i + lead) % 7 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      to = Math.max(0, Math.min(all.length - 1, to));
      all.forEach(function (x) { x.tabIndex = -1; });
      all[to].tabIndex = 0;
      all[to].focus();
    });
  }

  // ---------- Phone: horizontal date scroller of available days ----------
  function renderScroller(days) {
    var keys = Object.keys(days);
    var div = document.createElement('div');
    div.className = 'date-scroller';
    div.setAttribute('role', 'group');
    div.setAttribute('aria-labelledby', 'cal-title');
    keys.forEach(function (key) {
      var parts = key.split('-').map(Number);
      var d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12));
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'date-chip';
      b.dataset.key = key;
      b.setAttribute('aria-pressed', String(key === state.date));
      b.innerHTML = '<span class="visually-hidden"></span><small aria-hidden="true">' + fmt({ weekday: 'short' }).format(d) + '</small><b aria-hidden="true">' + parts[2] + '</b><small aria-hidden="true">' + fmt({ month: 'short' }).format(d) + '</small>';
      b.firstChild.textContent = fLong.format(d) + ', ' + days[key].length + (days[key].length === 1 ? ' slot' : ' slots') + ' available';
      div.appendChild(b);
    });
    div.addEventListener('click', function (e) {
      var b = e.target.closest('.date-chip');
      if (b) pickDate(b.dataset.key, false);
    });
    wrap.innerHTML = '';
    wrap.appendChild(div);
    var cur = div.querySelector('[aria-pressed="true"]');
    if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  function pickDate(key, fromGrid) {
    state.date = key;
    if (state.slot && !(state.data.days[key] || []).includes(state.slot)) clearSlot();
    render();
    if (fromGrid) {
      var b = wrap.querySelector('.day[data-key="' + key + '"]');
      if (b) { wrap.querySelectorAll('.day').forEach(function (x) { x.tabIndex = -1; }); b.tabIndex = 0; b.focus(); }
    } else {
      var c = wrap.querySelector('.date-chip[data-key="' + key + '"]');
      if (c) c.focus();
    }
  }

  // ---------- Slots ----------
  function renderSlots() {
    slotList.innerHTML = '';
    if (!state.date) {
      slotsTitle.textContent = 'Choose a date';
      return;
    }
    var parts = state.date.split('-').map(Number);
    slotsTitle.textContent = fLong.format(new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12)));
    (state.data.days[state.date] || []).forEach(function (iso, i) {
      var label = document.createElement('label');
      label.className = 'slot';
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'slot';
      input.value = iso;
      input.checked = iso === state.slot;
      input.setAttribute('aria-label', fTime.format(new Date(iso)) + ' UK time');
      var span = document.createElement('span');
      span.textContent = fTime.format(new Date(iso));
      span.setAttribute('aria-hidden', 'true');
      label.appendChild(input);
      label.appendChild(span);
      slotList.appendChild(label);
      input.addEventListener('change', function () { chooseSlot(iso); });
    });
  }

  function chooseSlot(iso) {
    state.slot = iso;
    startInput.value = iso;
    var start = new Date(iso);
    var end = new Date(start.getTime() + minutes() * 60000);
    selectedText.textContent = 'Selected · ' + fTime.format(start) + '–' + fTime.format(end) + ', ' + fShort.format(start);
    if (visitorTz && visitorTz !== TZ) {
      var local = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).format(start);
      localText.textContent = "That's " + local + ' in your time zone (' + visitorTz.replace(/_/g, ' ') + ').';
      localText.hidden = false;
    }
  }

  function clearSlot() {
    state.slot = null;
    startInput.value = '';
    selectedText.textContent = '';
    localText.hidden = true;
  }

  prev.addEventListener('click', function () { state.month = shiftMonth(state.month, -1); load(false); });
  next.addEventListener('click', function () { state.month = shiftMonth(state.month, 1); load(false); });
  form.querySelectorAll('input[name="callType"]').forEach(function (r) {
    r.addEventListener('change', function () { state.callType = r.value; load(true); });
  });
  phone.addEventListener('change', function () { if (state.data) render(); });

  // ---------- Submit ----------
  var ERROR = 'Something went wrong sending your request. Please try again or email ben@readoh.co.uk.';

  function validate(v) {
    var e = {};
    if (!v.startUtc) e.startUtc = 'Choose a date and time';
    if (!v.name) e.name = 'Enter your name';
    if (!F.EMAIL.test(v.email || '')) e.email = 'Enter an email address in the correct format, like name@example.com';
    if (!v.organisation) e.organisation = 'Enter your organisation';
    if (!v.topic) e.topic = "Tell me briefly what you'd like to discuss";
    if (!v.consent) e.consent = 'Tick the box to agree to the privacy notice';
    return e;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    status.textContent = '';
    status.classList.remove('is-error');
    var v = F.values(form);
    delete v.slot;
    var errors = validate(v);
    if (Object.keys(errors).length) return F.showErrors(form, errors, { startUtc: 'slot-step' });
    F.clearErrors(form);
    var button = form.querySelector('button[type="submit"]');
    if (STATIC) {
      status.textContent = "This preview can't send requests yet. To book a call, email ben@readoh.co.uk with the time you chose.";
      status.setAttribute('tabindex', '-1');
      status.focus();
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending your request…';
    F.postJson('/api/bookings', v).then(function (r) {
      button.disabled = false;
      status.textContent = '';
      if (r.ok) {
        form.hidden = true;
        success.hidden = false;
        success.querySelector('.success-text').textContent = 'Thanks, ' + r.body.firstName + '. Your request for ' + r.body.when + " is with me. I'll confirm by email within one working day; the slot is held for you while I review it.";
        success.querySelector('h2').focus();
        if (window.readohTrack) window.readohTrack('booking_request_submitted', { call_type: v.callType });
        return;
      }
      if (r.status === 400 && r.body.errors) return F.showErrors(form, r.body.errors, { startUtc: 'slot-step' });
      if (r.status === 409) {
        clearSlot();
        status.textContent = 'Sorry, that time has just been requested by someone else. Please pick another.';
        status.classList.add('is-error');
        load(true).then(function () { document.getElementById('slot-step').focus(); });
        return;
      }
      status.textContent = r.status === 429 ? r.body.error : ERROR;
      status.classList.add('is-error');
    }).catch(function () {
      button.disabled = false;
      status.textContent = ERROR;
      status.classList.add('is-error');
    });
  });

  load(false);
})();
