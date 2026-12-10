// Tiny include loader: <div data-include="partials/x.html"></div> is replaced by the file.
// Every page of the site shares one header and footer; edit them once, in partials/.
window.includesReady = Promise.all(
  [...document.querySelectorAll('[data-include]')].map(async el => {
    const r = await fetch(el.dataset.include);
    el.outerHTML = r.ok ? await r.text() : '';
  })
);
