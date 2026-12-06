/* Runs before the page paints, so a visitor who chose the light theme never sees a dark flash. */
try { if (localStorage.getItem('readoh:theme') === 'light') document.documentElement.setAttribute('data-theme', 'light'); } catch (e) {}
