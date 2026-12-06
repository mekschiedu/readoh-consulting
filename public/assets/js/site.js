/* Readoh Consulting Services: header, menu drawer, service tabs, accordions and cookie-free analytics events. */
(function () {
  'use strict';

  // Header border once scrolled.
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Theme: dark by default, light if the visitor chooses it (remembered in this browser) ----------
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function showTheme() {
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    var label = light ? 'Switch to dark theme' : 'Switch to light theme';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
    });
    if (themeMeta) themeMeta.setAttribute('content', light ? '#f8fafc' : '#0f172a');
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var light = document.documentElement.getAttribute('data-theme') !== 'light';
      if (light) document.documentElement.setAttribute('data-theme', 'light');
      else document.documentElement.removeAttribute('data-theme');
      try { if (light) localStorage.setItem('readoh:theme', 'light'); else localStorage.removeItem('readoh:theme'); } catch (e) { /* storage blocked: lasts until the page closes */ }
      showTheme();
    });
  });
  showTheme();

  // Footer year.
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // ---------- Drawer: focus trapped, Esc or the close button to leave ----------
  var drawer = document.getElementById('nav-drawer');
  var backdrop = document.querySelector('.drawer-backdrop');
  var opener = document.querySelector('.menu-button');
  var closer = drawer.querySelector('.drawer-close');

  function focusables() {
    return Array.prototype.filter.call(drawer.querySelectorAll('a[href], button:not([disabled])'), function (el) { return el.offsetParent !== null; });
  }
  function openDrawer() {
    drawer.hidden = false;
    backdrop.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closer.focus();
  }
  function closeDrawer() {
    drawer.hidden = true;
    backdrop.hidden = true;
    opener.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    opener.focus();
  }
  opener.addEventListener('click', openDrawer);
  closer.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);
  drawer.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
    if (e.key !== 'Tab') return;
    var items = focusables();
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // Close the drawer if the window grows to laptop width, where the full nav shows.
  window.matchMedia('(min-width: 1200px)').addEventListener('change', function (m) { if (m.matches && !drawer.hidden) closeDrawer(); });

  // ---------- Services: highlight the area tab in view ----------
  var tabs = document.querySelectorAll('.area-tabs a');
  if (tabs.length && 'IntersectionObserver' in window) {
    var byId = {};
    tabs.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tabs.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        var tab = byId[en.target.id];
        if (tab) { tab.classList.add('is-active'); tab.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  // ---------- About: "Key work" accordions are open on tablet and laptop, closed on phones ----------
  var wide = window.matchMedia('(min-width: 768px)');
  function setAccordions() {
    document.querySelectorAll('details[data-mobile-closed]').forEach(function (d) { d.open = wide.matches; });
  }
  setAccordions();

  // ---------- Analytics: cookie-free events, only if Plausible is loaded ----------
  window.readohTrack = function (name, props) {
    if (typeof window.plausible === 'function') window.plausible(name, props ? { props: props } : undefined);
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-event]');
    if (!el) return;
    var props = el.getAttribute('data-location') ? { location: el.getAttribute('data-location') } : null;
    window.readohTrack(el.getAttribute('data-event'), props);
  });
})();
