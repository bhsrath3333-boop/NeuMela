/* bizi-B: puts the game links on the main site.
   - Homepage: a "Games" button in the top bar and a "Play while you wait" section with both games.
   - Other pages (events, saved): a "Games" link in the menu.
   The site's pages are prebuilt React pages that redraw themselves once loaded, so the links are
   added after that and put back if a redraw removes them. Loaded from each page with
   <script src="/play/links.js" defer></script>. */
(function () {
  'use strict';
  if (window.__bizibGames) return;
  window.__bizibGames = true;

  var GAMES = [
    { id: 'sidehustle', url: '/play/mba/', img: '/play/mba/share.jpg', name: 'Side Hustle', tag: 'New · 5 min',
      line: 'One day of an MBA. CP, a broken deck, a surprise quiz, and your own flea market stall in Bandra by 7 pm.' },
    { id: 'stallbysunset', url: '/play/', img: '/play/share.jpg', name: 'Stall by Sunset', tag: '2 min',
      line: 'Drive your stock across Mumbai to a Bandra flea market before the evening crowd arrives.' }
  ];

  function track(place, game) {
    try { if (typeof window.gtag === 'function') window.gtag('event', 'game_link_click', { place: place, game: game }); } catch (e) {}
  }

  var css = document.createElement('style');
  css.textContent =
    '.bzg{max-width:72rem;margin:0 auto;padding:4rem 1.25rem 0}' +
    '.bzg h2{margin:0}.bzg>p{margin:.35rem 0 0;opacity:.7}' +
    '.bzg-grid{display:grid;gap:1rem;margin-top:1rem}@media(min-width:640px){.bzg-grid{grid-template-columns:1fr 1fr}}' +
    '.bzg-card{display:flex;flex-direction:column;overflow:hidden;padding:0!important;color:inherit;text-decoration:none;transition:transform .15s}' +
    '.bzg-card:hover{transform:translateY(-2px)}' +
    '.bzg-card img{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;background:#2a1a1c}' +
    '.bzg-body{display:flex;flex-direction:column;flex:1;padding:1.1rem 1.25rem 1.25rem}' +
    '.bzg-tag{font-size:.85rem;font-weight:600;color:#e8602c}' +
    '.bzg-body h3{margin:.3rem 0 0;font-size:1.35rem;line-height:1.15}' +
    '.bzg-body p{margin:.4rem 0 0;font-size:.92rem;line-height:1.45;opacity:.72;flex:1}' +
    '.bzg-body .btn-primary{margin-top:1rem;align-self:flex-start}' +
    '.bzg-top{display:flex;gap:.5rem;margin-left:auto;margin-right:.5rem}' +
    '.bzg-chip{background:#e8602c!important;border-color:#e8602c!important;color:#fff!important}' +
    '@media(prefers-reduced-motion:reduce){.bzg-card{transition:none}}';
  document.head.appendChild(css);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function section() {
    var s = el('section', 'bzg');
    s.id = 'games';
    s.setAttribute('data-bzg', '');
    s.appendChild(el('h2', 'font-display text-3xl font-bold', 'Play while you wait'));
    s.appendChild(el('p', '', 'Two free games from bizi-B. No sign-up, and they work on your phone.'));
    var grid = el('div', 'bzg-grid');
    GAMES.forEach(function (g) {
      var a = el('a', 'card bzg-card');
      a.href = g.url;
      a.addEventListener('click', function () { track('home_section', g.id); });
      var img = el('img');
      img.src = g.img; img.alt = ''; img.loading = 'lazy'; img.width = 1200; img.height = 630;
      var b = el('div', 'bzg-body');
      b.appendChild(el('span', 'bzg-tag', g.tag));
      b.appendChild(el('h3', 'font-display font-bold', g.name));
      b.appendChild(el('p', '', g.line));
      b.appendChild(el('span', 'btn-primary', 'Play now'));
      a.appendChild(img); a.appendChild(b);
      grid.appendChild(a);
    });
    s.appendChild(grid);
    return s;
  }

  function goToGames(e) {
    var s = document.getElementById('games');
    if (!s) return;
    e.preventDefault();
    s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function ensure() {
    var home = location.pathname === '/' || location.pathname === '/index.html';
    var header = document.querySelector('header');
    if (home) {
      // Section below "Happening soon" (or at the end of the page if that heading moves).
      if (!document.querySelector('[data-bzg]')) {
        var main = document.querySelector('main');
        if (main) {
          var after = null;
          main.querySelectorAll('section').forEach(function (s) {
            var h = s.querySelector('h2');
            if (!after && h && /happening soon/i.test(h.textContent)) after = s;
          });
          var s = section();
          if (after && after.parentNode === main) main.insertBefore(s, after.nextSibling);
          else main.appendChild(s);
          if (location.hash === '#games') s.scrollIntoView();
        }
      }
      // "Blog" and "Games" buttons in the top bar, after the logo. (The page's own Blog button
      // is in the saved HTML but the app drops it once it loads, so it is put back here.)
      if (header && header.firstElementChild && !header.querySelector('[data-bzg-link]')) {
        var CHIP = 'chip border-cream/30 bg-ink/30 text-cream backdrop-blur';
        var wrap = el('div', 'bzg-top');
        wrap.setAttribute('data-bzg-link', '');
        var hasBlog = false;
        header.querySelectorAll('a').forEach(function (a) { if (/^\s*blog\s*$/i.test(a.textContent)) hasBlog = true; });
        if (!hasBlog) {
          var blog = el('a', CHIP, 'Blog');
          blog.href = 'https://blog.bizi-b.shop/blog/';
          wrap.appendChild(blog);
        }
        var chip = el('a', CHIP + ' bzg-chip', 'Games');
        chip.href = '/#games';
        chip.addEventListener('click', function (e) { track('home_menu', 'list'); goToGames(e); });
        wrap.appendChild(chip);
        header.insertBefore(wrap, header.firstElementChild.nextSibling);
      }
    } else if (header) {
      // "Games" link in the menu of the other pages.
      var nav = header.querySelector('nav');
      if (nav && !nav.querySelector('[data-bzg-link]')) {
        var link = el('a', 'rounded-full px-3 py-2 hover:bg-canvas', 'Games');
        link.href = '/#games';
        link.setAttribute('data-bzg-link', '');
        link.addEventListener('click', function () { track('menu', 'list'); });
        nav.appendChild(link);
      }
    }
  }

  var queued = false;
  function soon() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; ensure(); }, 60);
  }

  // Wait until the page has finished hydrating, so React doesn't see nodes it didn't render.
  var waited = 0;
  (function start() {
    if (self.$_TSR && waited < 6000) { waited += 100; return setTimeout(start, 100); }
    ensure();
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    addEventListener('popstate', soon);
  })();
})();
