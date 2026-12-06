/* Runs in the page head before anything is drawn, exactly as on Readoh Academy: dark is the default (the dark
   class is in the HTML); a saved "light" choice removes it. A choice handed over from the sister site arrives as
   ?theme=light or ?theme=dark and is saved first. */
try {
  var t = new URLSearchParams(location.search).get('theme');
  if (t === 'light') localStorage.setItem('readoh:theme', 'light'); else if (t === 'dark') localStorage.removeItem('readoh:theme');
  if (localStorage.getItem('readoh:theme') === 'light') document.documentElement.classList.remove('dark');
} catch (e) {}
