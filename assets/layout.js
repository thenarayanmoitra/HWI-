/* Han Wong International — the top and bottom of every page.
   They are written once here, so a change to the menu or footer shows on every page.
   Each page says HWILayout.top('name') and HWILayout.bottom(). */
(function () {
  'use strict';

  var WA_PUBLIC = 'https://wa.me/916294278034';
  var page = '';

  var SPRITE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
    '<symbol id="i-wa" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></symbol>' +
    '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-down" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></symbol>' +
    '</svg>';

  function wa() { return '<span class="wa-dot"><svg aria-hidden="true"><use href="#i-wa"/></svg></span>'; }
  // On the home page a link to one of its own sections must not reload the page
  function home(id) { return (page === 'home' ? '' : 'index.html') + '#' + id; }
  function link(href, words, name, cls) {
    return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + href + '"' + (name && name === page ? ' aria-current="page"' : '') + '>' + words + '</a>';
  }
  function hub(cls) {
    return link('downloads.html', 'Downloads', 'downloads', cls) + link('certificates.html', 'Certificates', 'certificates', cls) +
      link('watch.html', 'Watch', 'watch', cls) + link('news.html', 'News', 'news', cls);
  }
  function wordmark() {
    return '<a class="wordmark" href="index.html" aria-label="Han Wong International, home"><span class="wm-main">HanWong.</span><span class="wm-sub">International</span></a>';
  }

  function top() {
    return SPRITE +
      '<div class="top-strip"><div class="wrap"><p>Official online championships of Grand Master Han Wong, 9th Dan</p><nav aria-label="Championship hub">' +
        '<a class="live-now" data-live hidden href="watch.html">Live now</a>' + hub() + '</nav></div></div>' +
      '<header class="site-header">' +
        '<a class="live-bar" data-live hidden href="watch.html">Live now. Watch the championship</a>' +
        '<div class="wrap header-inner">' + wordmark() +
          '<nav class="main-nav" aria-label="Main">' +
            link(home('join'), 'How to join') + link(home('founder'), 'Our founder') + link(home('charity'), 'Charity') +
            link('results.html', 'Results', 'results') + link('partnership.html', 'For dojangs', 'partnership') + link('hall-of-fame.html', 'Hall of Fame', 'hall') +
          '</nav>' +
          '<a class="btn btn-cream header-cta" data-register data-wait="date" data-open-label="Register now" href="enter.html"><span class="lbl">Register now</span></a>' +
          '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-nav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span class="menu-label">Menu</span></button>' +
        '</div>' +
        '<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile">' +
          '<div class="m-hub">' + hub('m-hub-link') + '</div>' +
          (page === 'home' ? '<a class="m-link" href="#film">Watch the 30 second film</a>' : '') +
          link(home('join'), 'How to join', '', 'm-link') + link(home('event'), 'Next championship', '', 'm-link') +
          link('results.html', 'Results', 'results', 'm-link') + link('partnership.html', 'For dojangs', 'partnership', 'm-link') +
          link(home('founder'), 'Our founder', '', 'm-link') + link(home('charity'), 'Charity', '', 'm-link') +
          link('hall-of-fame.html', 'Hall of Fame', 'hall', 'm-link') + link(home('contact'), 'Contact', '', 'm-link') +
          '<div class="btn-row"><a class="btn btn-cream btn-lg" data-register data-open-label="Register now" href="enter.html"><span class="lbl">Register now</span></a>' +
          '<a class="btn btn-ink btn-lg" data-link="whatsappGroup" href="' + WA_PUBLIC + '" target="_blank" rel="noopener">' + wa() + 'WhatsApp group</a></div>' +
        '</nav>' +
        '<div class="progress" aria-hidden="true"><i></i></div>' +
      '</header>';
  }

  function bottom() {
    return '<footer class="site-footer on-dark"><div class="wrap"><div class="foot-grid">' +
        '<div>' + wordmark() + '<p class="foot-about">Online international Taekwondo championships since 2020, run by Han Wong International Academy in Edinburgh, Scotland. Every entry helps fund education for underprivileged children in Northeast India.</p></div>' +
        '<div class="foot-col"><div class="foot-h">Take part</div>' +
          link('enter.html', 'Enter a championship') + link('downloads.html', 'Downloads') + link('results.html', 'Results and standings') + link('watch.html', 'Watch broadcasts') + link('news.html', 'News') + link(home('faq'), 'Questions') + '</div>' +
        '<div class="foot-col"><div class="foot-h">For coaches</div>' +
          link('partnership.html', 'Dojang partnership') + link('dojang.html', 'Find your dojang') + link('certificates.html', 'Certificates') + link('shipping.html', 'Medal shipping') + '</div>' +
        '<div class="foot-col"><div class="foot-h">About us</div>' +
          link(home('founder'), 'Grand Master Han Wong') + link(home('charity'), 'Our charity work') + link('hall-of-fame.html', 'Hall of Fame') + '</div>' +
        '<div class="foot-col"><div class="foot-h">Contact</div>' +
          '<a data-link="email" href="mailto:director@hanwonginternational.org">Email us</a>' +
          '<a data-link="whatsappChat" href="' + WA_PUBLIC + '" target="_blank" rel="noopener">WhatsApp Master Pratim</a>' +
          '<a data-link="instagram" href="https://www.instagram.com/hanwongintl/" target="_blank" rel="noopener">Instagram</a>' +
          '<a data-link="facebook" href="https://www.facebook.com/profile.php?id=100063790375715" target="_blank" rel="noopener">Facebook</a>' +
          '<a data-link="youtube" href="https://www.youtube.com/@hanwongintl" target="_blank" rel="noopener">YouTube</a></div>' +
      '</div>' +
      '<div class="belt" aria-hidden="true"><i style="background:#e4e2dd"></i><i style="background:#e8b923"></i><i style="background:#3f8f4f"></i><i style="background:#2f5fa8"></i><i style="background:#db4a2b"></i></div>' +
      '<div class="foot-bottom"><span>© <span data-year>2027</span> Han Wong International · Edinburgh, Scotland</span><span>One World · One Taekwondo</span></div>' +
      '</div></footer>' +
      '<div class="action-bar"><a class="btn btn-orange" data-register data-wait-label="Get ready" data-open-label="Register" href="enter.html"><span class="lbl">Register</span></a>' +
      '<a class="btn btn-ink" data-link="whatsappGroup" href="' + WA_PUBLIC + '" target="_blank" rel="noopener">' + wa() + 'WhatsApp</a></div>';
  }

  function put(html) { document.currentScript.insertAdjacentHTML('beforebegin', html); }
  window.HWILayout = {
    top: function (name) { page = name || ''; put(top()); },
    bottom: function () { put(bottom()); }
  };
})();
