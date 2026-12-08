/* Runs in the page head before anything is drawn, exactly as on Readoh Academy: light is the default, so the dark
   class in the HTML is removed unless a "dark" choice is saved. A choice handed over from the sister site arrives
   as ?theme=light or ?theme=dark and is saved first. */
(function () {
  var dark = false, t;
  try {
    t = new URLSearchParams(location.search).get('theme');
    if (t === 'dark') localStorage.setItem('readoh:theme', 'dark'); else if (t === 'light') localStorage.removeItem('readoh:theme');
    dark = localStorage.getItem('readoh:theme') === 'dark';
  } catch (e) { dark = t === 'dark'; }
  if (!dark) document.documentElement.classList.remove('dark');
})();
