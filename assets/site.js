/* Han Wong International — site behaviour.
   Words and people live in assets/content.js (window.HWI). Dates, files, results, videos
   and the switch come from the Google Sheet through assets/data.js (window.HWIData).
   This file turns both into page sections and adds the motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  var C = window.HWI;
  var D = window.HWIData;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('still');
  var FLAG_BASE = 'https://cdn.jsdelivr.net/npm/flag-icons@7.5.0/flags/4x3/';

  /* ------------------------------------------------------------ helpers */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function get(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, C);
  }
  function list(v) { return Array.isArray(v) ? v : []; }
  function fmt(n) { return Number(n).toLocaleString('en-GB'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console) console.warn('[HWI] could not show “' + name + '”:', e); }
  }

  var regionNames = null;
  try { regionNames = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { /* older browser */ }
  var SPECIAL = { 'gb-sct': 'Scotland', 'gb-eng': 'England', 'gb-wls': 'Wales', 'gb-nir': 'Northern Ireland', 'xk': 'Kosovo' };
  function code(c) { return String(c || '').toLowerCase().trim(); }
  function countryName(c) {
    c = code(c);
    if (!c) return '';
    if (SPECIAL[c]) return SPECIAL[c];
    try { return (regionNames && regionNames.of(c.toUpperCase())) || c.toUpperCase(); } catch (e) { return c.toUpperCase(); }
  }
  function flag(c, cls, eager) {
    c = code(c);
    if (!/^[a-z]{2}(-[a-z]{3})?$/.test(c)) return '';
    var n = esc(countryName(c));
    return '<img class="' + (cls || 'flag-img') + '" src="' + FLAG_BASE + c + '.svg" alt="' + n + '" title="' + n + '" width="28" height="21"' + (eager ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  function ytId(link) {
    link = String(link || '').trim();
    if (/^[\w-]{11}$/.test(link)) return link;
    var m = link.match(/(?:[?&]v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : '';
  }
  function isImage(path) { return /\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i.test(String(path || '')); }
  function fileType(path) {
    var m = String(path || '').match(/\.([a-z0-9]{2,4})(\?.*)?$/i);
    return m ? m[1].toUpperCase() : '';
  }

  /* The sheet says “Australia”, the flags need “au”. Two letter codes work as well. */
  var CODES = null, ALIAS = { usa: 'us', 'united states of america': 'us', america: 'us', uk: 'gb', 'great britain': 'gb', england: 'gb-eng', scotland: 'gb-sct', wales: 'gb-wls', 'northern ireland': 'gb-nir', korea: 'kr', 'republic of korea': 'kr', uae: 'ae', turkey: 'tr', turkiye: 'tr', vietnam: 'vn', 'hong kong': 'hk', macau: 'mo', 'czech republic': 'cz', 'ivory coast': 'ci', palestine: 'ps', burma: 'mm', macedonia: 'mk', kosovo: 'xk', 'democratic republic of the congo': 'cd' };
  function plain(v) { return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘'`.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function countryCode(v) {
    var t = String(v || '').trim();
    if (!t) return '';
    if (/^[a-z]{2}(-[a-z]{3})?$/i.test(t) && t.toLowerCase() !== 'uk') return t.toLowerCase();
    var p = plain(t);
    if (ALIAS[p]) return ALIAS[p];
    if (!CODES) {
      CODES = {};
      var old = ' BU CS DD NH RH VD YD ';
      for (var a = 65; regionNames && a < 91; a++) for (var b = 65; b < 91; b++) {
        var c = String.fromCharCode(a, b), n = '';
        try { n = regionNames.of(c); } catch (e) { n = ''; }
        if (!n || n === c || old.indexOf(' ' + c + ' ') > -1) continue;
        [plain(n), plain(n.replace(/\(.*?\)/g, '')), plain(n.replace(/ SAR China$/, ''))].forEach(function (k) { if (k && !CODES[k]) CODES[k] = c.toLowerCase(); });
      }
    }
    return CODES[p] || '';
  }
  function slug(v) { return plain(v).replace(/ /g, '-'); }

  /* Only web addresses and files on this website are ever turned into a link */
  function safeUrl(v) {
    v = String(v || '').trim();
    if (/^https?:\/\/[^\s"'<>]+$/i.test(v)) return v;
    if (/^[a-z0-9_][^:"'<>\\]*$/i.test(v) && v.indexOf('..') < 0) return v.replace(/ /g, '%20');
    return '';
  }
  function driveId(v) {
    if (!/^https:\/\/(drive|docs)\.google\.com\//i.test(v) || /\/folders\//.test(v)) return '';
    var m = v.match(/\/file\/d\/([\w-]{10,})/) || v.match(/[?&]id=([\w-]{10,})/);
    return m ? m[1] : '';
  }
  /* A Google Drive file downloads straight away. Large files open Drive’s own page instead. */
  function fileUrl(v, note) {
    v = safeUrl(v);
    var id = driveId(v);
    if (!id) return v;
    return /large file/i.test(note || '') ? 'https://drive.google.com/file/d/' + id + '/view' : 'https://drive.google.com/uc?export=download&id=' + id;
  }
  function pictureUrl(v) { var id = driveId(v); return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1000' : isImage(v) ? v : ''; }
  function yes(v) { return /^(yes|y|true|1)$/i.test(String(v || '').trim()); }

  var ARROW = '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var DOWNLOAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  var CAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

  /* ------------------------------------------------------------ content missing */
  if (!C) {
    root.classList.add('no-content');
    if (window.console) console.error('[HWI] assets/content.js did not load or has a mistake. Open check.html to see where.');
  }

  /* ------------------------------------------------------------ dates
     Every date is a day in Edinburgh, so the countdown is the same everywhere in the world. */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dayParts(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || '').trim());
    if (!m) return null;
    var u = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
    return u.getUTCMonth() === m[2] - 1 ? u : null;
  }
  /* The sheet may say “21 March 2027”, “2027-03-21” or “21/03/2027”. All become 2027-03-21. */
  function toDay(v) {
    v = String(v || '').trim();
    if (!v) return '';
    var m, y, mo, d;
    function month(w) { for (var i = 0; i < 12; i++) if (w.length > 2 && MONTHS[i].toLowerCase().indexOf(w.toLowerCase()) === 0) return i + 1; return 0; }
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/.exec(v))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (mo > 12) { d = +m[2]; mo = +m[1]; } }
    else if ((m = /(\d{1,2})(?:st|nd|rd|th)?[\s\-]+([a-z]{3,9})\.?,?[\s\-]+(\d{4})/i.exec(v))) { d = +m[1]; mo = month(m[2]); y = +m[3]; }
    else if ((m = /([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i.exec(v))) { d = +m[2]; mo = month(m[1]); y = +m[3]; }
    else return '';
    var iso = y + '-' + pad(mo) + '-' + pad(d);
    return dayParts(iso) ? iso : '';
  }
  function edinburghOffset(ms) {
    try {
      var p = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = +x.value; });
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - ms;
    } catch (e) { return 0; }
  }
  function startOf(d, nextDay) {
    var u = dayParts(d);
    if (!u) return null;
    var ms = u.getTime() + (nextDay ? 86400000 : 0);
    return new Date(ms - edinburghOffset(ms));
  }
  function endOf(d) { return startOf(d, true); }
  function dayMonth(d) { var u = dayParts(d); return u ? u.getUTCDate() + ' ' + MONTHS[u.getUTCMonth()] : ''; }
  function fullDate(d) { var u = dayParts(d); return u ? dayMonth(d) + ' ' + u.getUTCFullYear() : ''; }
  function weekday(d) { var u = dayParts(d); return u ? DAYS[u.getUTCDay()] : ''; }
  function longDate(d) { var u = dayParts(d); return u ? weekday(d) + ' ' + fullDate(d) : 'Coming soon'; }

  /* ------------------------------------------------------------ the Google Sheet
     Each tab is null until it has been read. Until then the page shows content.js. */
  var S = { settings: null, championships: null, downloads: null, broadcasts: null, awards: null, results: null };
  var CH = [];            // every championship, from both places
  var DOCS = { 'poster': 'poster', 'poster for printing': 'posterPrint', 'brochure and guidelines': 'guide', 'brochure': 'guide', 'guidelines': 'guide', 'group chart': 'groupChart', 'finalist chart': 'finalChart', 'finalists chart': 'finalChart', 'final chart': 'finalChart', 'results': 'resultsPdf', 'official results': 'resultsPdf' };
  var OLD_FORM = /heDtq8czy6ZpUTfZ8/;   // the 2026 entry form must never come back

  function setting(key) {
    var r = list(S.settings).filter(function (x) { return plain(x.key) === plain(key); })[0];
    return r ? String(r.value || '').trim() : '';
  }
  function shortText(ch) { return 'Open to all belts. Film at your dojang, and compete against athletes from around the world. Every entry helps fund education for underprivileged children in Northeast India.'; }
  function withYear(ch) { return ch.year && ch.name.indexOf(ch.year) < 0 ? ch.name + ' ' + ch.year : ch.name; }
  function sameName(a, b) { return plain(a).replace(/ 20\d\d$/, '') === plain(b).replace(/ 20\d\d$/, ''); }

  function build() {
    var base = {};
    list(C && C.championships).forEach(function (c) { base[c.id] = c; });
    CH = !list(S.championships).length ? list(C && C.championships) : S.championships.map(function (r, i) {
      var b = base[r.id] || {}, o = {};
      Object.keys(b).forEach(function (k) { o[k] = b[k]; });
      o.id = r.id; o.name = r.name || b.name; o.year = r.year || '';
      o.entriesOpen = toDay(r.entries_open) || b.entriesOpen || '';
      o.lastDay = toDay(r.entries_close) || b.lastDay || '';
      o.results = toDay(r.results_date) || b.results || '';
      o.status = plain(r.status);
      o.sort = Number(r.sort) || i + 1;
      o.fullName = withYear(o);
      o.summary = b.summary || shortText(o);
      return o;
    });
    // The settings tab holds the dates of the championship being promoted. If someone moved on to the
    // next championship and forgot these rows, they still hold the old dates, so they are left alone.
    var ev = event();
    if (ev.id) [['entries_open', 'entriesOpen'], ['entries_close', 'lastDay'], ['results_date', 'results']].forEach(function (k) {
      var v = toDay(setting(k[0]));
      if (!v || v === ev[k[1]]) return;
      var stale = ev[k[1]] && CH.some(function (c) { return c !== ev && c[k[1]] === v; });
      if (!stale) { var i = CH.indexOf(ev), o = {}; Object.keys(ev).forEach(function (p) { o[p] = ev[p]; }); o[k[1]] = v; CH[i] = ev = o; }
    });
  }

  /* ------------------------------------------------------------ the championship being promoted */
  // The ones with entry dates. These fill the calendar.
  function championships() {
    var from = String(event().results || event().year || '').slice(0, 4);
    return CH.filter(function (c) { return c.entriesOpen && c.lastDay && (!from || String(c.results || c.entriesOpen).slice(0, 4) >= from); })
      .sort(function (a, b) { return a.entriesOpen < b.entriesOpen ? -1 : a.entriesOpen > b.entriesOpen ? 1 : 0; });
  }
  function event() {
    var name = setting('current_championship');
    return CH.filter(function (c) { return name && (c.id === name || sameName(c.name, name)); })[0] ||
      CH.filter(function (c) { return C && c.id === C.current; })[0] || CH[0] || {};
  }
  function byId(id) { return CH.filter(function (c) { return c.id === id; })[0] || null; }
  function entryForm() { var v = setting('entry_form_url'); return /^https:\/\//i.test(v) && !OLD_FORM.test(v) ? v : ''; }
  function canEnter() { return phase() === 'open' && !!entryForm(); }
  /* The athlete from the poster, in front of the poster's own blocks of colour. Without an athlete the poster itself is shown. */
  function stage(ch, cls) {
    var a = ch && ch.athlete, pic = files(ch).picture;
    if (a && a.photo) return '<figure class="stage look-' + esc(a.look || 'orange') + ' at-' + esc(ch.id) + ' ' + (cls || '') + '"><img src="' + esc(a.photo) + '" alt="' + esc(a.alt || 'A Taekwondo athlete') + '" width="' + (a.width || 1100) + '" height="' + (a.height || 1100) + '" decoding="async">' +
      (a.name ? '<figcaption>Pictured, <b>' + esc(a.name) + (a.country ? ',</b> ' + esc(countryName(a.country)) : '</b>') + '</figcaption>' : '') + '</figure>';
    return pic ? '<figure class="stage is-poster look-orange ' + (cls || '') + '"><img src="' + esc(pic) + '" alt="' + esc(ch.name) + ' poster" width="1000" height="1414" decoding="async"></figure>' : '';
  }
  function putStage(box, ch, cls) {
    if (!box) return;
    var key = (ch.id || '') + (ch.athlete ? ch.athlete.photo : files(ch).picture || '');
    if (box.getAttribute('data-stage') === key) return;
    box.setAttribute('data-stage', key);
    box.innerHTML = stage(ch, cls);
    box.hidden = !box.innerHTML;
  }
  function files(ch) {
    var f = { broadcasts: [] };
    if (!ch || !ch.id) return f;
    list(S.downloads).forEach(function (r) {
      var slot = DOCS[plain(r.document)];
      if (r.championship_id !== ch.id || !slot || f[slot] || !yes(r.published) || !safeUrl(r.file_url)) return;
      f[slot] = fileUrl(r.file_url, r.note);
      if (slot === 'poster') f.picture = pictureUrl(safeUrl(r.file_url));
    });
    f.broadcasts = list(S.broadcasts).filter(function (b) { return b.championship_id === ch.id && ytId(b.youtube_url); }).map(function (b) { return 'https://www.youtube.com/watch?v=' + ytId(b.youtube_url); });
    return f;
  }

  /* The switch in the settings tab is one of quiet, open, closed, live, results */
  function season() { var p = plain(setting('phase')); return ['quiet', 'open', 'closed', 'live', 'results'].indexOf(p) > -1 ? p : 'quiet'; }
  function isLive() { return season() === 'live'; }

  /* before   entries have not opened yet
     soon     the opening day has passed but the switch is still quiet
     open     people can enter
     closed   the last day has passed, results are on their way
     finished results are out, or results day is over */
  function phaseOf(ch) {
    var now = Date.now(), sw = ch === event() ? season() : '';
    var opens = startOf(ch.entriesOpen), shuts = endOf(ch.lastDay), results = endOf(ch.results);
    if (sw === 'results' || ch.status === 'finished' || (results && now >= results)) return 'finished';
    if (sw === 'closed' || sw === 'live' || (shuts && now >= shuts)) return 'closed';
    if (sw === 'open') return 'open';
    if (opens && now < opens) return 'before';
    return 'soon';
  }
  function phase() { return phaseOf(event()); }

  // Once the promoted championship is over, the closing line of each page points to the one after it
  function upcoming() {
    if (phase() !== 'finished') return event();
    return championships().filter(function (c) { return phaseOf(c) === 'before'; })[0] || event();
  }

  function statusText() {
    var ev = event();
    switch (phase()) {
      case 'before': return 'Entries open ' + dayMonth(ev.entriesOpen);
      case 'open':
        var t = endOf(ev.lastDay);
        if (!t) return 'Entries are open';
        var days = Math.ceil((t - Date.now()) / 86400000);
        return days <= 1 ? 'Last day to enter' : 'Entries close in ' + days + ' days';
      case 'closed': return 'Entries closed';
      case 'finished': return 'Championship finished';
      default: return 'Entries open soon';
    }
  }

  /* ------------------------------------------------------------ links + text */
  var LINKS = (C && C.links) || {};
  /* A WhatsApp link with the message already written */
  function whatsapp(message, coaches) { return 'https://wa.me/' + String((coaches ? LINKS.dojangPhone : LINKS.phone) || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(message); }
  function bindLinks() {
    var L = {}, from = (C && C.links) || {};
    Object.keys(from).forEach(function (k) { L[k] = from[k]; });
    // Numbers and links in the settings tab win over the ones in content.js
    var pub = setting('whatsapp_public'), coach = setting('whatsapp_coaches'), group = setting('whatsapp_group_url'), mail = setting('email');
    if (/^https:\/\//i.test(group)) L.whatsappGroup = group;
    if (pub.replace(/\D/g, '').length > 7) { L.phone = pub; L.whatsappChat = 'https://wa.me/' + pub.replace(/\D/g, ''); }
    if (coach.replace(/\D/g, '').length > 7) { L.dojangPhone = coach; L.partnership = 'https://wa.me/' + coach.replace(/\D/g, '') + String(L.partnership || '').replace(/^[^?]*/, ''); }
    if (/^[^@\s]+@[^@\s]+$/.test(mail)) L.email = mail;
    LINKS = L;
    $$('[data-live]').forEach(function (e) { e.hidden = !isLive(); });
    var nominate = $('[data-nominate]'), nf = setting('nomination_form_url');
    if (nominate && /^https:\/\//i.test(nf)) { nominate.href = nf; nominate.target = '_blank'; nominate.rel = 'noopener'; $('.lbl', nominate).textContent = 'Nominate someone'; }
    $$('[data-link]').forEach(function (a) {
      var key = a.getAttribute('data-link');
      var v = L[key];
      if (!v) return;
      if (key === 'email') { a.href = 'mailto:' + v; if (a.hasAttribute('data-show')) a.textContent = v; return; }
      a.href = v;
      if (a.hasAttribute('data-show')) a.textContent = key === 'whatsappChat' ? (L.phone || v) : key === 'partnership' ? (L.dojangPhone || v) : v;
    });
    $$('[data-text]').forEach(function (el) {
      var path = el.getAttribute('data-text');
      var v = path.indexOf('event.') === 0 ? event()[path.slice(6)] : get(path);
      if (v != null && v !== '') el.textContent = v;
    });
    $$('[data-date]').forEach(function (el) { el.textContent = longDate(event()[el.getAttribute('data-date')]); });

    // Every entry button opens the entry page. Only its words change.
    var ph = phase();
    $$('[data-before-only]').forEach(function (e) { e.hidden = ph !== 'before'; });
    $$('[data-register]').forEach(function (a) {
      var l = $('.lbl', a) || a;
      if (ph === 'open') l.textContent = a.getAttribute('data-open-label') || 'Register now';
      else if (ph === 'before' && a.getAttribute('data-wait') === 'date') l.textContent = statusText();
      else if (ph === 'closed' || ph === 'finished') l.textContent = a.hasAttribute('data-wait-label') ? 'Entry dates' : 'See entry dates';
      else l.textContent = a.getAttribute('data-wait-label') || 'Get ready to enter';
      a.setAttribute('href', 'enter.html');
    });
  }

  /* ------------------------------------------------------------ event + countdown */
  function renderEventPill() {
    var pill = $('#event-pill');
    if (!pill || !event().name) return;
    var s = statusText();
    pill.innerHTML = '<b>Next</b> ' + esc(event().name) + (s ? ' · ' + esc(s.charAt(0).toLowerCase() + s.slice(1)) : '');
  }

  var clock = null;
  function renderCountdowns() {
    clearInterval(clock);
    var ph = phase();
    var target = ph === 'before' ? startOf(event().entriesOpen) : ph === 'open' ? endOf(event().lastDay) : null;
    $$('[data-countdown]').forEach(function (box) {
      if (!target) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = '<p class="countdown-title">' + (ph === 'before' ? 'Entries open in' : 'Time left to enter') + '</p>' +
        '<div class="countdown" role="timer">' + ['Days', 'Hours', 'Minutes', 'Seconds'].map(function (u) { return '<div><b>0</b><span>' + u + '</span></div>'; }).join('') + '</div>' +
        '<p class="countdown-note">' + (ph === 'before' ? 'Entries open at the start of ' + longDate(event().entriesOpen) : 'Entries close at the end of ' + longDate(event().lastDay)) + ', Edinburgh time.</p>';
    });
    if (!target) return;
    clock = setInterval(tick, 1000);
    function tick() {
      var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      $$('[data-countdown]').forEach(function (box) {
        $$('.countdown b', box).forEach(function (c, i) { c.textContent = i === 0 ? v[0] : pad(v[i]); });
      });
      // The moment it reaches zero, every label on the page moves on by itself
      if (Date.now() >= target) { clearInterval(clock); renderState(); }
    }
    tick();
  }

  var FILE_SLOTS = [
    ['guide', 'Brochure and guidelines'], ['poster', 'Poster'], ['posterPrint', 'Poster for printing'],
    ['groupChart', 'Group chart'], ['finalChart', 'Finalist chart'], ['resultsPdf', 'Official results']
  ];

  function fillDownload(el, file, label) {
    if (!el) return;
    if (file) {
      el.href = file;
      el.classList.remove('is-soon');
      el.removeAttribute('aria-disabled');
      if (/^https?:/i.test(file)) { el.target = '_blank'; el.rel = 'noopener'; el.removeAttribute('download'); }
      else el.setAttribute('download', '');
      var t = fileType(file);
      el.innerHTML = DOWNLOAD + '<span class="dl-txt"><span>' + esc(label) + '</span><small>' + (t && !/^https?:/i.test(file) ? t + ' file' : 'Opens in a new tab') + '</small></span>';
    } else {
      el.removeAttribute('href');
      el.classList.add('is-soon');
      el.setAttribute('aria-disabled', 'true');
      el.innerHTML = DOWNLOAD + '<span class="dl-txt"><span>' + esc(label) + '</span><small>Coming soon</small></span>';
    }
  }

  function renderEvent() {
    var box = $('#event');
    if (!box) return;
    var ev = event(), f = files(ev);

    var nm = $('.event-name', box);
    if (nm && (ev.fullName || ev.name)) nm.textContent = ev.fullName || ev.name;

    var st = $('[data-ev-status]', box);
    if (st) st.textContent = statusText();

    var dl = $('#event-details');
    if (dl) {
      var rows = [['Entries open', phaseOf(ev) === 'before' ? longDate(ev.entriesOpen) : ''], ['Last day to enter', longDate(ev.lastDay)], ['Results', longDate(ev.results)]]
        .filter(function (d) { return d[1]; }).concat(list(C.eventFacts).filter(function (d) { return d && d[0]; }));
      dl.innerHTML = rows.map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('');
    }

    fillDownload($('#dl-guide'), f.guide, 'Brochure and guidelines');
    fillDownload($('#dl-poster'), f.posterPrint || f.poster, 'Poster for printing');
    // The charts and the results join these two buttons once they exist
    $$('.dl-extra', box).forEach(function (e) { e.remove(); });
    var row = $('.dl-row', box);
    FILE_SLOTS.slice(3).forEach(function (s) {
      if (!row || !f[s[0]]) return;
      var a = document.createElement('a');
      a.className = 'btn btn-line dl dl-extra';
      row.appendChild(a);
      fillDownload(a, f[s[0]], 'Download ' + s[1].toLowerCase());
    });

    var poster = $('#event-poster');
    if (poster) {
      if (f.picture) {
        poster.innerHTML = '<a href="' + esc(f.poster) + '" target="_blank" rel="noopener" aria-label="Open the ' + esc(ev.name) + ' poster"><img src="' + esc(f.picture) + '" alt="' + esc(ev.name) + ' poster" width="1000" height="1414" loading="lazy"></a>';
      } else {
        var words = esc(ev.name || 'Next championship').split(' ');
        var last = words.pop();
        poster.innerHTML =
          '<div class="poster-ph">' +
            '<div class="ph-top"><span class="ph-mark">HW.</span><span class="ph-tag">Online championship</span></div>' +
            '<div class="ph-name">' + words.join(' ') + ' <em>' + last + '</em></div>' +
            '<div class="ph-meta"><span>Poster coming soon</span></div>' +
          '</div>';
      }
    }
  }

  /* ------------------------------------------------------------ the season panel under the top of the home page */
  function renderSeason() {
    var box = $('#season');
    if (!box) return;
    var ev = event(), ph = phase(), f = files(ev), due = toDay(setting('shipping_deadline'));
    var group = '<a class="btn btn-orange" href="' + esc(LINKS.whatsappGroup) + '" target="_blank" rel="noopener"><span class="wa-dot"><svg aria-hidden="true"><use href="#i-wa"/></svg></span>';
    function go(href, words) { return '<a class="btn btn-orange" href="' + esc(href) + '">' + words + ARROW + '</a>'; }
    function also(href, words, out) { return '<a class="text-link" href="' + esc(href) + '"' + (out ? ' target="_blank" rel="noopener"' : '') + '>' + words + '</a>'; }
    var left = endOf(ev.lastDay) ? Math.ceil((endOf(ev.lastDay) - Date.now()) / 86400000) : 0;
    var V = {
      before: ['Next championship', 'Entries open on ' + longDate(ev.entriesOpen) + '. Join our WhatsApp group and we will tell you when they open.',
        [[dayMonth(ev.entriesOpen), 'Entries open'], [dayMonth(ev.lastDay), 'Last day to enter'], [dayMonth(ev.results), 'Results']],
        group + 'Tell me when entries open</a>' + also('results.html', 'See the latest results')],
      soon: ['Next championship', 'Entries open soon. Join our WhatsApp group and we will tell you when they open.',
        [[dayMonth(ev.lastDay), 'Last day to enter'], [dayMonth(ev.results), 'Results']], group + 'Tell me when entries open</a>' + also('results.html', 'See the latest results')],
      open: ['Entries are open', 'Register with one short Google Form. It takes ' + (get('entryTime') || 'a few minutes') + ' for each event.',
        [[left > 1 ? left + ' days' : 'Today', left > 1 ? 'left to enter' : 'is the last day'], [dayMonth(ev.lastDay), 'Last day to enter'], [dayMonth(ev.results), 'Results']],
        '<a class="btn btn-orange btn-lg" data-entry-button href="enter.html">Register now' + ARROW + '</a>' + also('downloads.html?championship=' + ev.id, 'Poster and brochure')],
      closed: ['Entries closed · judging in progress', (f.groupChart ? 'The group chart is ready. Please check that every athlete is in the right group. ' : 'Thank you to every athlete and coach. ') + 'Results follow on ' + longDate(ev.results) + '.',
        [[dayMonth(ev.results), 'Results']],
        f.groupChart ? go('downloads.html?championship=' + ev.id, 'Get the group chart') + also(whatsapp('Hi, I would like to report a wrong group at the ' + ev.name + '.'), 'Report a wrong group', true) : go('watch.html', 'Watch past broadcasts')],
      live: ['Live now', 'Watch every performance as it happens.', [], go('watch.html', 'Watch live now')],
      finished: ['Results are out', 'See the team awards, standings and broadcast.' + (due && setting('shipping_form_url') ? ' Coaches, please send your medal shipping form by ' + longDate(due) + '.' : ''), [],
        go('results.html#' + ev.id, 'See the results') + also('certificates.html?championship=' + ev.id, 'Certificates') + (setting('shipping_form_url') ? also('shipping.html', 'Medal shipping form') : '')]
    };
    // Results day can pass before the switch is moved. Until then there is nothing to announce, so show what comes next.
    var now = isLive() ? 'live' : ph;
    if (ph === 'finished' && season() !== 'results') { var nx = upcoming(); if (nx !== ev) { ev = nx; now = 'before'; V.before[1] = V.before[1].replace(longDate(event().entriesOpen), longDate(nx.entriesOpen)); V.before[2] = [[dayMonth(nx.entriesOpen), 'Entries open'], [dayMonth(nx.lastDay), 'Last day to enter'], [dayMonth(nx.results), 'Results']]; } }
    var v = V[now];
    box.classList.toggle('is-live', now === 'live');
    putStage($('[data-season="stage"]', box), ev, 'season-stage');
    $('[data-season="label"]', box).textContent = v[0];
    $('[data-season="name"]', box).textContent = ev.fullName || ev.name;
    $('[data-season="text"]', box).textContent = v[1];
    $('[data-season="facts"]', box).innerHTML = v[2].filter(function (x) { return x[0]; }).map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('');
    $('[data-season="actions"]', box).innerHTML = v[3];
  }

  /* ------------------------------------------------------------ the end of every page: the next championship, its poster and one button */
  function renderNext() {
    var ch = upcoming(), ph = phaseOf(ch), f = files(ch), name = ch.fullName || ch.name;
    $$('[data-next]').forEach(function (box) {
      var h = $('[data-next-title]', box), p = $('[data-next-text]', box), facts = $('[data-next-facts]', box), pic = $('[data-next-poster]', box), guide = $('[data-next-guide]', box);
      if (h && name) h.firstChild.nodeValue = name;
      if (p) p.textContent = { before: 'Entries open on ' + longDate(ch.entriesOpen) + '.', open: 'Entries are open. Enter by ' + longDate(ch.lastDay) + '.', closed: 'Entries are closed. Thank you to every athlete and coach.' }[ph] || 'Entries open soon.';
      if (facts) facts.innerHTML = [ph === 'before' && [dayMonth(ch.entriesOpen), 'Entries open'], ph !== 'closed' && [dayMonth(ch.lastDay), 'Last day to enter'], [dayMonth(ch.results), 'Results']]
        .filter(function (x) { return x && x[0]; }).map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('');
      if (pic) {
        pic.hidden = !f.picture;
        if (f.picture) {
          pic.href = f.poster;
          pic.setAttribute('aria-label', 'Open the ' + ch.name + ' poster');
          var i = $('img', pic);
          if (i.getAttribute('src') !== f.picture) i.src = f.picture;
          i.alt = ch.name + ' poster';
        }
      }
      if (guide) {
        guide.hidden = !f.guide;
        if (f.guide) { guide.href = f.guide; if (/^https?:/i.test(f.guide)) { guide.target = '_blank'; guide.rel = 'noopener'; guide.removeAttribute('download'); } else guide.setAttribute('download', ''); }
      }
    });
  }

  /* ------------------------------------------------------------ entry page */
  function embedUrl(link) {
    // Only full Google Forms addresses can be shown inside the page. Short links open from the button.
    if (!/^https:\/\/docs\.google\.com\/forms\/.+\/viewform/i.test(link)) return '';
    return link.replace(/[?#].*$/, '') + '?embedded=true';
  }
  /* Wide screens show the form inside the page. Phones get one large button. */
  function mountForm(page, holder, url, title) {
    $$('[data-form-link]', page).forEach(function (a) { a.href = url; });
    var src = embedUrl(url), wide = window.matchMedia('(min-width: 761px)');
    function place() {
      var show = !!src && wide.matches;
      holder.hidden = !show;
      page.classList.toggle('has-embed', show);
      if (show && !holder.firstChild) {
        var i = document.createElement('iframe');
        i.src = src;
        i.title = title;
        i.loading = 'lazy';
        holder.appendChild(i);
      }
    }
    place();
    if (holder.__bound) return;
    holder.__bound = true;
    if (wide.addEventListener) wide.addEventListener('change', place);
  }
  function renderEntry() {
    var page = $('#entry');
    if (!page) return;
    var ev = event(), ph = phase(), form = entryForm();
    var open = canEnter();
    $$('[data-when]', page).forEach(function (el) { el.hidden = (el.getAttribute('data-when') === 'open') !== open; });

    var intro = $('#entry-intro');
    if (intro) {
      intro.textContent = open ? 'Fill in one short Google Form. We confirm by email within 48 hours.'
        : ph === 'before' ? 'Entries open on ' + longDate(ev.entriesOpen) + '. Coaches can tell us their team size today.'
        : ph === 'closed' || ph === 'finished' ? 'Entries for this championship are closed. Coaches can tell us their team size for the next one.'
        : 'The entry form is coming soon. Coaches can tell us their team size today.';
    }
    // Already on this page, so every Register button opens the Google Form, or goes to the team size form before entries open
    $$('[data-register]').forEach(function (a) {
      a.setAttribute('href', open ? form : '#team-size');
      if (open) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); }
    });
    $$('[data-form-link]', page).forEach(function (a) { a.href = form || '#'; });
    putStage($('#entry-stage'), ev, 'enter-stage');
    var subject = $('#team-subject');
    if (subject) subject.value = 'Team size · ' + upcoming().name;
    var which = $('#team-championship');
    if (which) which.value = upcoming().name;
  }

  /* Everything that depends on today’s date */
  function renderState() {
    safe('sheet', build);
    safe('links', bindLinks);
    safe('season', renderSeason);
    safe('event', renderEventPill);
    safe('event section', renderEvent);
    safe('calendar', renderCalendar);
    safe('next deadline', renderNext);
    safe('entry page', renderEntry);
    safe('countdown', renderCountdowns);
  }

  /* ------------------------------------------------------------ stats + flags */
  function renderStats() {
    var grid = $('#stats-grid');
    if (!grid) return;
    grid.innerHTML = list(C.stats).map(function (s, i) {
      if (s.text) return '<div class="stat stat-words" data-reveal style="--d:' + (i * 90) + 'ms"><div class="stat-num">' + esc(s.text) + '</div><div class="stat-lbl">' + esc(s.label) + '</div></div>';
      var n = Number(s.number) || 0;
      return '<div class="stat" data-reveal style="--d:' + (i * 90) + 'ms"><div class="stat-num"><span class="count" data-to="' + n + '">' + fmt(n) + '</span><em>' + esc(s.after || '') + '</em></div><div class="stat-lbl">' + esc(s.label) + '</div></div>';
    }).join('');
  }

  function renderFlags() {
    var track = $('#flag-track');
    if (!track) return;
    var seen = {};
    var codes = String(C.flags || '').toLowerCase().split(/[\s,]+/).filter(function (c) {
      if (!/^[a-z]{2}(-[a-z]{3})?$/.test(c) || seen[c]) return false;
      return (seen[c] = true);
    });
    var chips = codes.map(function (c) {
      return '<span class="flag-chip">' + flag(c, 'flag-img', true) + '<span>' + esc(countryName(c)) + '</span></span>';
    }).join('');
    track.innerHTML = '<div class="marquee-group">' + chips + '</div><div class="marquee-group" aria-hidden="true">' + chips + '</div>';
    track.style.setProperty('--dur', Math.max(40, codes.length * 2.4) + 's');
    var lbl = $('#flag-count');
    if (lbl) lbl.textContent = codes.length;
  }

  /* ------------------------------------------------------------ join section */
  function renderCalendar() {
    var box = $('#calendar');
    if (!box) return;
    var all = championships(), years = all.map(function (c) { return String(c.entriesOpen).slice(0, 4); }).filter(function (y, i, a) { return a.indexOf(y) === i; });
    var head = $('[data-season-title]'), WORDS = ['', 'One championship', 'Two championships', 'Three championships', 'Four championships', 'Five championships', 'Six championships'];
    if (head && all.length) head.textContent = (WORDS[all.length] || all.length + ' championships') + ' in ' + years.join(' and ');
    box.innerHTML = all.map(function (ch) {
      var ph = phaseOf(ch), now = ch === event(), f = files(ch);
      var tag = ph === 'finished' ? 'Finished' : ph === 'closed' ? 'Entries closed' : ph === 'open' ? 'Entries open' : now ? 'Next' : String(ch.entriesOpen || '').slice(0, 4);
      var dates = [['Entries open', ch.entriesOpen], ['Last day to enter', ch.lastDay], ['Results', ch.results]].map(function (d) {
        return '<div><dt>' + d[0] + '</dt><dd><span>' + esc(weekday(d[1])) + '</span> ' + esc(fullDate(d[1]) || 'Coming soon') + '</dd></div>';
      }).join('');
      var slots = FILE_SLOTS.map(function (s) {
        var v = f[s[0]];
        return '<li><span>' + s[1] + '</span>' + (v ? '<a href="' + esc(v) + '"' + (/^https?:/i.test(v) ? ' target="_blank" rel="noopener"' : ' download') + ' aria-label="Download ' + esc(s[1].toLowerCase()) + ' for the ' + esc(ch.name) + '">Download</a>' : '<em>Coming soon</em>') + '</li>';
      }).join('');
      var casts = list(f.broadcasts).filter(Boolean);
      slots += '<li><span>Broadcast</span>' + (casts.length ? '<span class="cal-casts">' + casts.map(function (v, i) { return '<a href="' + esc(v) + '" target="_blank" rel="noopener" aria-label="Watch broadcast ' + (i + 1) + ' of the ' + esc(ch.name) + '">Watch' + (casts.length > 1 ? ' ' + (i + 1) : '') + '</a>'; }).join('') + '</span>' : '<em>Coming soon</em>') + '</li>';
      return '<div class="cal-row' + (now ? ' is-next' : '') + '">' + stage(ch, 'cal-stage').replace('<img ', '<img loading="lazy" ') + '<div class="cal-body"><div class="cal-top"><h3 class="cal-name">' + esc(ch.name) + '</h3>' +
        (tag ? '<span class="tag' + (now && ph !== 'finished' ? ' tag-next' : ph === 'finished' ? ' tag-done' : '') + '">' + esc(tag) + '</span>' : '') + '</div>' +
        '<dl class="cal-dates">' + dates + '</dl>' +
        '<details class="cal-files"><summary>Files and broadcast<span class="sr-only"> for the ' + esc(ch.name) + '</span></summary><ul>' + slots + '</ul></details></div></div>';
    }).join('');
    var cats = $('#categories');
    if (cats) cats.innerHTML = list(C.categories).map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('');
  }

  /* ------------------------------------------------------------ charity */
  function renderCharity() {
    var box = $('#mosaic');
    if (!box) return;
    var ch = C.charity || {};
    var photos = list(ch.photos).slice(0, 5);
    var fb = (C.links || {}).facebookPhotos || (C.links || {}).facebook || '#';
    box.innerHTML = photos.map(function (p, i) {
      var more = i === photos.length - 1 && photos.length > 1
        ? '<a class="more-tile" href="' + esc(fb) + '" target="_blank" rel="noopener">' + CAMERA + '<b>' + esc(ch.morePhotos ? ch.morePhotos + ' more' : 'More photos') + '</b><span>on Facebook</span></a>' : '';
      return '<figure data-reveal-img style="--d:' + (i * 110) + 'ms"><img src="' + esc(p.src) + '" alt="' + esc(p.alt || p.caption || 'Charity work') + '" width="540" height="675" loading="lazy">' +
        (p.caption && !more ? '<figcaption>' + esc(p.caption) + '</figcaption>' : '') + more + '</figure>';
    }).join('');
    var btn = $('#more-photos');
    if (btn) {
      btn.href = fb;
      var l = $('.lbl', btn);
      if (l) l.textContent = ch.morePhotos ? 'View ' + ch.morePhotos + ' more photos on Facebook' : 'View more photos on Facebook';
    }
  }

  /* ------------------------------------------------------------ results / leaderboard */
  var SLOW = '<p class="slow">This list is taking a moment to load. Please refresh, or message us on WhatsApp.</p>';
  function newestFirst(a, b) { return a.results && b.results && a.results !== b.results ? (a.results < b.results ? 1 : -1) : (a.sort || 0) - (b.sort || 0); }
  /* The newest championship that has rows in this tab */
  function latestWith(rows) {
    var has = {};
    list(rows).forEach(function (r) { has[r.championship_id] = true; });
    return CH.filter(function (c) { return has[c.id]; }).sort(newestFirst)[0] || null;
  }
  function rowsOf(rows, ch) { return list(rows).filter(function (r) { return ch && r.championship_id === ch.id; }); }
  function teamLink(name) { return 'dojang.html?team=' + encodeURIComponent(slug(name)); }

  function awardsHtml(rows) {
    return rows.map(function (a, i) {
      var c = countryCode(a.country);
      return '<li class="award' + (i === 0 ? ' award-first' : '') + '" data-reveal style="--d:' + (i * 70) + 'ms"><span class="award-name">' + esc(a.award) + '</span><b>' + esc(a.team) + '</b><span class="award-country">' + flag(c, 'flag-img sm') + esc(a.country) + '</span></li>';
    }).join('');
  }
  function renderLatest() {
    var box = $('#latest-results');
    if (!box) return;
    if (!S.awards) { $('[data-awards]', box).innerHTML = failed.awards ? '<li class="slow-item">' + SLOW + '</li>' : ''; return; }
    var ch = latestWith(S.awards);
    box.hidden = !ch;
    if (!ch) return;
    $('[data-latest-name]', box).textContent = ch.fullName || ch.name;
    $('[data-awards]', box).innerHTML = awardsHtml(rowsOf(S.awards, ch));
    // The button appears by itself once the results file is published
    var pdf = files(ch).resultsPdf, get = $('#dl-results');
    get.hidden = !pdf;
    if (pdf) fillDownload(get, pdf, 'Download official results');
  }

  var ORD = ['1st', '2nd', '3rd'];
  /* A row without a dojang name carries the name of its country */
  function byCountry(r) { return plain(r.dojang) === plain(r.country); }
  /* Rows that say how many were gold, silver and bronze are ranked by gold, then silver, then bronze.
     Rows with only a total keep the order of the sheet. */
  function standings(rows) {
    var out = rows.map(function (r) {
      var g = /^\d+$/.test(r.gold || '');
      return { dojang: r.dojang, coach: r.coach, country: countryCode(r.country), land: r.country, athletes: Number(r.athletes) || 0, medals: Number(r.medals) || 0,
        gold: g ? Number(r.gold) : null, silver: g ? Number(r.silver) || 0 : null, bronze: g ? Number(r.bronze) || 0 : null, landOnly: byCountry(r) };
    });
    if (out.length && out.every(function (t) { return t.gold != null; })) {
      out.sort(function (a, b) { return b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze || (plain(a.dojang) < plain(b.dojang) ? -1 : 1); });
      out.byGold = true;
    }
    // Equal medals share a place
    out.forEach(function (t, i) { var p = out[i - 1]; t.pos = out.byGold && p && p.gold === t.gold && p.silver === t.silver && p.bronze === t.bronze ? p.pos : i + 1; });
    return out;
  }
  function standingsNote(teams) { return teams.byGold ? (C && C.standingsNoteGold) || '' : (C && C.standingsNote) || ''; }
  function renderResults(box) {
    if (!S.results) { box.innerHTML = failed.results ? SLOW : ''; return; }
    var ch = latestWith(S.results), teams = ch ? standings(rowsOf(S.results, ch)) : [];
    $$('[data-standings-name]').forEach(function (e) { if (ch) e.textContent = ch.fullName || ch.name; });
    $$('[data-standings-note]').forEach(function (e) { e.textContent = standingsNote(teams); });
    box.innerHTML = ch ? standingsHtml(teams) : '';
  }
  function teamName(t) { return t.landOnly ? esc(t.dojang) : '<a href="' + esc(teamLink(t.dojang)) + '">' + esc(t.dojang) + '</a>'; }
  function gsb(t) {
    return '<span class="gsb">' + [['gold', t.gold], ['silver', t.silver], ['bronze', t.bronze]].map(function (m) { return '<span class="gsb-' + m[0] + (m[1] ? '' : ' is-none') + '"><b>' + m[1] + '</b> ' + m[0] + '</span>'; }).join('') + '</span>';
  }
  function standingsHtml(teams) {
    var max = Math.max.apply(null, teams.map(function (t) { return Number(t.medals) || 0; })) || 1, gold = !!teams.byGold;

    var podium = teams.slice(0, 3).map(function (t, i) {
      return '<article class="pod pod-' + (i + 1) + '" data-reveal style="--d:' + [120, 0, 240][i] + 'ms">' +
        '<div class="pod-card">' +
          '<div class="pod-head"><span class="medal medal-' + (i + 1) + '" aria-label="' + ORD[i] + ' place">' + (i + 1) + '</span>' +
          '<span class="pod-country">' + flag(t.country) + esc(t.land) + '</span></div>' +
          '<h3 class="pod-name">' + teamName(t) + '</h3>' +
          '<div class="pod-coach">' + esc(t.coach || '') + '</div>' +
          '<div class="pod-stats">' + (gold ? '<div><b class="count" data-to="' + t.gold + '">' + t.gold + '</b><span>gold</span></div><div><b>' + t.silver + '</b><span>silver</span></div><div><b>' + t.bronze + '</b><span>bronze</span></div>'
            : '<div><b class="count" data-to="' + t.medals + '">' + t.medals + '</b><span>' + (t.medals === 1 ? 'medal' : 'medals') + '</span></div>' +
              (t.athletes ? '<div><b>' + esc(t.athletes) + '</b><span>' + (t.athletes === 1 ? 'athlete' : 'athletes') + '</span></div>' : '')) + '</div>' +
        '</div>' +
        '<div class="pod-step" aria-hidden="true">' + ORD[i] + '</div>' +
      '</article>';
    }).join('');

    var ath = !gold && teams.some(function (t) { return t.athletes; });
    var rows = teams.slice(3).map(function (t, i) {
      var w = Math.max(4, Math.round((Number(t.medals) || 0) / max * 100)), sub = [t.coach, t.landOnly ? '' : t.land].filter(Boolean).join(' · ');
      var who = flag(t.country) + '<span><b>' + esc(t.dojang) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>';
      return '<li class="lb-row" data-reveal style="--d:' + Math.min(i * 60, 420) + 'ms">' +
        '<span class="lb-pos">' + pad(t.pos || i + 4) + '</span>' +
        (t.landOnly ? '<span class="lb-team">' + who + '</span>' : '<a class="lb-team" href="' + esc(teamLink(t.dojang)) + '">' + who + '</a>') +
        (gold ? gsb(t) : '<span class="lb-ath">' + (t.athletes ? '<b>' + esc(t.athletes) + '</b><small>' + (t.athletes === 1 ? 'athlete' : 'athletes') + '</small>' : '') + '</span>') +
        '<span class="lb-medals">' + (gold ? '' : '<span class="lb-bar"><i style="--w:' + w + '%"></i></span>') + '<b>' + esc(t.medals) + '</b></span>' +
      '</li>';
    }).join('');

    return '<div class="podium">' + podium + '</div>' +
      (rows ? '<div class="' + (gold ? 'lb-gold' : 'lb-total') + '"><div class="lb-head" aria-hidden="true"><span>Pos</span><span>Dojang</span><span class="lb-ath">' + (gold ? 'Gold, silver, bronze' : ath ? 'Athletes' : '') + '</span><span>Medals</span></div><ol class="lb-list" start="4">' + rows + '</ol></div>' : '');
  }

  function renderTeams() {
    var box = $('#teams');
    if (!box) return;
    box.innerHTML = list(C.winningTeams).map(function (t, i) {
      return '<figure class="team-card" data-reveal style="--d:' + (i % 3 * 100) + 'ms"><img src="' + esc(t.photo) + '" alt="' + esc(t.name) + ' team with their medals" width="800" height="600" loading="lazy">' +
        '<figcaption>' + esc(t.name) + '<span>' + flag(t.country, 'flag-img sm') + esc(countryName(t.country)) + '</span></figcaption></figure>';
    }).join('');
  }

  /* ------------------------------------------------------------ people */
  function masterCard(a, i) {
    return '<article class="master" data-reveal style="--d:' + (i % 4 * 90) + 'ms">' +
      '<div class="master-img"><img src="' + esc(a.photo) + '" alt="' + esc(a.name) + '" width="720" height="900" loading="lazy"><span class="flag">' + flag(a.country) + '</span></div>' +
      '<div class="master-body"><div class="master-name">' + esc(a.name) + '</div>' +
      '<div class="master-role">' + esc(countryName(a.country)) + (a.role ? ' · ' + esc(a.role) : '') + '</div>' +
      '<p class="master-quote">' + esc(a.line || '') + '</p></div></article>';
  }
  function renderPeople() {
    var amb = list(C.ambassadors);
    var featured = $('#masters-grid');
    if (featured) featured.innerHTML = amb.filter(function (a) { return a.featured; }).slice(0, 4).map(masterCard).join('');
    var all = $('#ambassadors-grid');
    if (all) all.innerHTML = amb.map(masterCard).join('');

    function hofCard(tag) {
      return function (h, i) {
        return '<article class="hof-card" data-reveal style="--d:' + (i % 3 * 90) + 'ms"><div class="hof-img"><img src="' + esc(h.photo) + '" alt="' + esc(h.name) + '" width="720" height="900" loading="lazy"><span class="flag">' + flag(h.country) + '</span></div>' +
          '<div class="hof-body"><div class="hof-tag">' + tag + '</div><h3 class="hof-name">' + esc(h.name) + '</h3>' +
          '<div class="hof-meta">' + esc(countryName(h.country)) + (h.meta ? ' · ' + esc(h.meta) : '') + '</div><p>' + esc(h.bio || '') + '</p></div></article>';
      };
    }
    var hof = $('#hof-grid');
    if (hof) hof.innerHTML = list(C.hallOfFame).map(hofCard('Hall of Fame')).join('');
    var ach = $('#achievers-grid');
    if (ach) ach.innerHTML = list(C.achievers).map(hofCard('Achievers Award')).join('');
    $$('[data-count-of]').forEach(function (el) { el.textContent = list(C[el.getAttribute('data-count-of')]).length; });
  }

  /* ------------------------------------------------------------ testimonials */
  function renderTestimonials() {
    var box = $('#tslider');
    if (!box) return;
    var items = list(C.testimonials).filter(function (t) { return t && t.quote; });
    if (!items.length) { box.closest('section').classList.add('is-empty'); return; }

    $('.t-slides', box).innerHTML = items.map(function (t, i) {
      return '<figure class="t-slide' + (i === 0 ? ' is-active' : '') + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + items.length + '"' + (i ? ' aria-hidden="true"' : '') + '>' +
        (t.photo ? '<div class="t-photo"><img src="' + esc(t.photo) + '" alt="' + esc(t.name) + '" width="720" height="900" loading="lazy"></div>' : '<div class="t-photo t-initials">' + esc(String(t.name || '?').replace(/^(GM|Master|Grand Master)\s+/i, '').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</div>') +
        '<div class="t-body"><blockquote class="t-quote">' + esc(t.quote) + '</blockquote>' +
        '<figcaption class="t-cite"><b>' + esc(t.name) + '</b><span>' + flag(t.country, 'flag-img sm') + esc([t.role, countryName(t.country)].filter(Boolean).join(', ')) + '</span></figcaption></div></figure>';
    }).join('');

    var slides = $$('.t-slide', box);
    var dots = $('.t-dots', box);
    var count = $('.t-count', box);
    dots.innerHTML = slides.map(function (_, i) {
      return '<button class="t-dot' + (i === 0 ? ' is-active' : '') + '" type="button" aria-label="Show testimonial ' + (i + 1) + '"><i></i></button>';
    }).join('');
    var dotEls = $$('.t-dot', dots);
    var cur = 0;
    var auto = !reduceMotion && slides.length > 1;
    if (!auto) box.classList.add('static');
    if (slides.length < 2) $('.t-controls', box).hidden = true;

    function show(n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var on = i === cur;
        s.classList.toggle('is-active', on);
        if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
      });
      dotEls.forEach(function (d, i) { d.classList.toggle('is-active', i === cur); });
      if (count) count.textContent = (cur + 1) + ' / ' + slides.length;
    }
    show(0);
    $('[data-t="prev"]', box).addEventListener('click', function () { show(cur - 1); });
    $('[data-t="next"]', box).addEventListener('click', function () { show(cur + 1); });
    dotEls.forEach(function (d, i) {
      d.addEventListener('click', function () { show(i); });
      d.addEventListener('animationend', function () { if (auto && i === cur) show(cur + 1); });
    });
    function pause() { box.classList.add('paused'); }
    function play() { box.classList.remove('paused'); }
    box.addEventListener('mouseenter', pause);
    box.addEventListener('mouseleave', play);
    box.addEventListener('focusin', pause);
    box.addEventListener('focusout', play);
    // Only run while visible
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { box.classList.toggle('offscreen', !e[0].isIntersecting); }, { threshold: 0.25 }).observe(box);
    }
    // Swipe on phones
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; pause(); }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      x0 = null; play();
    });
  }

  /* ------------------------------------------------------------ videos */
  /* The featured video comes first, then the order of the sheet */
  function videoList() {
    return list(S.broadcasts).map(function (v, i) { return { id: ytId(v.youtube_url), title: v.title, date: v.year || '', ch: v.championship_id || '', first: yes(v.featured), n: i }; })
      .filter(function (v) { return v.id; }).sort(function (a, b) { return (b.first - a.first) || (a.n - b.n); });
  }
  function renderVideos() {
    var box = $('#videos');
    if (!box) return;
    if (!S.broadcasts) { if (failed.broadcasts) $('#vlist', box).innerHTML = '<li>' + SLOW + '</li>'; return; }
    if (box.__rows === S.broadcasts) return;    // already drawn, and someone may be watching
    box.__rows = S.broadcasts;
    var vids = videoList();
    if (!vids.length) { box.closest('section').classList.add('is-empty'); return; }
    var main = $('#vmain-frame', box);
    var title = $('#vmain-title', box);
    var date = $('#vmain-date', box);
    var listEl = $('#vlist', box);
    var first = 0;
    for (var k = 0; k < vids.length; k++) { if (vids[k].id) { first = k; break; } }

    var n = vids.filter(function (v) { return v.id; }).length;
    var cnt = $('#vcount', box);
    if (cnt) cnt.textContent = n + (n === 1 ? ' video' : ' videos');

    listEl.innerHTML = vids.map(function (v, i) {
      var inner = '<span class="vthumb' + (v.id ? '' : ' soon') + '">' +
        (v.id ? '<img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" width="320" height="180" loading="lazy"><span class="vplay">' + PLAY + '</span>' : '<span>Coming soon</span>') +
        '</span><span class="vtext"><b>' + esc(v.title) + '</b><span>' + esc(v.date) + '</span></span>';
      return '<li>' + (v.id
        ? '<button type="button" class="vitem" data-i="' + i + '"' + (i === first ? ' aria-current="true"' : '') + '>' + inner + '</button>'
        : '<div class="vitem is-soon">' + inner + '</div>') + '</li>';
    }).join('');

    function load(i, play) {
      var v = vids[i];
      if (!v || !v.id) return;
      title.textContent = v.title;
      date.textContent = v.date;
      $$('.vitem[data-i]', listEl).forEach(function (b) {
        if (+b.getAttribute('data-i') === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      if (play) {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0';
        f.title = v.title;
        f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        main.replaceChildren(f);
      } else {
        main.innerHTML = '<button class="yt" type="button" aria-label="Play ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" width="480" height="360" loading="lazy"><span class="play">' + PLAY + '</span></button>';
        $('.yt', main).addEventListener('click', function () { load(i, true); });
      }
    }
    load(first, false);
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('.vitem[data-i]');
      if (!b) return;
      load(+b.getAttribute('data-i'), true);
      var r = main.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight) main.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ------------------------------------------------------------ render everything */
  var failed = {};
  function renderSheetLists() {
    safe('latest results', renderLatest);
    safe('results', function () { $$('[data-results]').forEach(renderResults); });
    safe('videos', renderVideos);
  }
  if (C) {
    ['settings', 'championships', 'downloads', 'broadcasts', 'awards', 'results'].forEach(function (t) { S[t] = D ? D.saved(t) : null; });
    renderState();
    renderSheetLists();
    safe('numbers', renderStats);
    safe('flags', renderFlags);
    safe('charity photos', renderCharity);
    safe('team photos', renderTeams);
    safe('people', renderPeople);
    safe('testimonials', renderTestimonials);
  }

  function readTab(t) {
    if (!D) { failed[t] = true; return Promise.resolve(null); }
    return D.load(t).then(function (rows) { S[t] = rows; return rows; }, function () { failed[t] = true; return null; });
  }
  // The dates and the switch arrive together, so the page never shows half of a change
  var core = Promise.all(['settings', 'championships', 'downloads', 'broadcasts'].map(readTab)).then(function () { if (C) renderState(); });
  var lists = Promise.all([core].concat([['#latest-results', 'awards'], ['[data-results]', 'results']].filter(function (x) { return $(x[0]); }).map(function (x) { return readTab(x[1]); }))).then(function () {
    if (C) renderSheetLists();
    motion(document);
    if (location.hash && !moved) toHash();
  });

  /* ------------------------------------------------------------ land on #section links correctly
     (sections above fill in after the browser's first jump, so jump again) */
  function toHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var t = id && document.getElementById(id);
    if (t) t.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  var moved = false;
  if (location.hash) {
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
      window.addEventListener(ev, function () { moved = true; }, { once: true, passive: true });
    });
    toHash();
    window.addEventListener('load', function () { if (!moved) toHash(); });
  }

  /* ------------------------------------------------------------ motion: reveal + count-up */
  function countUp(el) {
    if (el.__done) return;
    el.__done = true;
    var to = Number(el.getAttribute('data-to')) || 0;
    if (reduceMotion || to === 0) { el.textContent = fmt(to); return; }
    var dur = 1600, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  /* Anything drawn later calls motion() again, so nothing is left invisible */
  var io = null, cio = null;
  if ('IntersectionObserver' in window && !reduceMotion) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countUp(en.target);
        cio.unobserve(en.target);
      });
    }, { threshold: 0.6 });
  }
  function motion(scope) {
    $$('[data-reveal]:not(.in), [data-reveal-img]:not(.in)', scope).forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
    $$('.count[data-to]', scope).forEach(function (el) { if (cio && !el.__done) cio.observe(el); });
    safe('sliding cards', swipe);
  }
  motion(document);

  /* ------------------------------------------------------------ phones: cards that slide sideways, and the bar at the bottom */
  function swipe() {
    ['.steps', '#calendar', '#masters-grid', '#ambassadors-grid', '#mosaic'].forEach(function (s) {
      $$(s).forEach(function (row) {
        if (s === '.steps' && !$('.step-pic', row)) return;
        var n = row.children.length, dots = row.nextElementSibling;
        if (!dots || !dots.classList.contains('swipe-dots')) {
          if (n < 2) return;
          dots = document.createElement('div');
          dots.className = 'swipe-dots';
          dots.setAttribute('aria-hidden', 'true');
          row.parentNode.insertBefore(dots, row.nextSibling);
          row.addEventListener('scroll', mark, { passive: true });
        }
        if (dots.children.length !== n) dots.innerHTML = new Array(n + 1).join('<i></i>');
        function mark() {
          var kids = row.children, end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4, at = 0;
          for (var i = 0; i < kids.length; i++) if (kids[i].offsetLeft - kids[0].offsetLeft <= row.scrollLeft + 40) at = i;
          if (end && row.scrollLeft > 4) at = kids.length - 1;
          for (var j = 0; j < dots.children.length; j++) dots.children[j].className = j === at ? 'on' : '';
        }
        mark();
      });
    });
  }
  safe('bottom bar', function () {
    var first = $('.hero .btn, .page-hero .btn, .enter-hero .go');
    function bar() {
      var gone = first && first.offsetParent ? first.getBoundingClientRect().bottom < 60 : window.pageYOffset > 260;
      document.body.classList.toggle('bar-on', gone);
    }
    window.addEventListener('scroll', bar, { passive: true });
    window.addEventListener('resize', bar);
    bar();
  });

  /* ------------------------------------------------------------ intro film */
  safe('intro film', function () {
    var video = $('#film-video');
    var cover = $('.film-play');
    if (!video || !cover) return;
    var label = $('.film-play-lbl', cover);
    var tracked = false;
    // Without this script the browser's own controls stay on; with it, a big play button sits on the poster
    video.controls = false;
    cover.hidden = false;
    function start() {
      video.controls = true;
      cover.hidden = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    cover.addEventListener('click', start);
    video.addEventListener('play', function () {
      video.controls = true;
      cover.hidden = true;
      if (!tracked && typeof window.gtag === 'function') { tracked = true; window.gtag('event', 'film_play', { video_title: 'HWI in 30 seconds' }); }
    });
    video.addEventListener('ended', function () {
      video.controls = false;
      if (label) label.textContent = 'Watch again · 0:30';
      cover.hidden = false;
    });
    // "Watch the 30-second film" links scroll down and start it
    $$('[data-film-play]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        video.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        start();
      });
    });
    // Pause when it scrolls out of view
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { if (!e[0].isIntersecting && !video.paused) video.pause(); }, { threshold: 0.2 }).observe(video);
    }
  });

  /* ------------------------------------------------------------ header, progress, menu */
  var header = $('.site-header');
  var bar = $('.progress i');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var btn = $('.menu-btn');
  var menu = $('#mobile-nav');
  function setMenu(open) {
    if (!btn || !menu) return;
    if (open) menu.style.top = Math.max(0, Math.round($('.header-inner').getBoundingClientRect().bottom)) + 'px';
    btn.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
    $('.menu-label', btn).textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1240) setMenu(false); });
  }

  /* ------------------------------------------------------------ Google Analytics
     Only what was pressed and where. Never a name, an email, a phone number, a code or a dojang. */
  function track(name, details) { if (typeof window.gtag === 'function') window.gtag('event', name, details || {}); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-register], [data-entry-link], [data-entry-button]');
    if (!a) return;
    var where = a.closest('.site-header') ? 'menu' : a.closest('.action-bar') ? 'phone bar' : a.closest('[data-next]') ? 'closing line' : ((a.closest('section[id]') || {}).id || 'top of page');
    track('entry_button_press', { button_place: where, entries: phase() });
  });

  /* ------------------------------------------------------------ forms (Formspree): email news and team size */
  $$('form[data-send]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var box = form.closest('.signup');
      var submit = form.querySelector('button[type="submit"]');
      var label = submit.querySelector('.lbl');
      var error = $('.form-error', form);
      var words = label.textContent;
      var data = new FormData(form);
      // If the coach gave an email address, a reply from our inbox goes straight to them
      var contact = String(data.get('contact') || '').trim();
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)) data.append('email', contact);
      submit.disabled = true;
      label.textContent = 'Sending…';
      if (error) error.hidden = true;
      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          box.classList.add('done');
          if (form.hasAttribute('data-team-form')) track('team_size_sent');
          var ok = $('.signup-ok', box);
          if (ok) {
            ok.setAttribute('tabindex', '-1');
            ok.focus({ preventScroll: true });
            // The form has gone, so the page is shorter. Bring the thank you message back into view.
            box.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        })
        .catch(function () {
          submit.disabled = false;
          label.textContent = words;
          if (error) error.hidden = false;
        });
    });
  });

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* What the hub pages need (assets/hub.js) */
  window.HWISite = {
    $: $, $$: $$, esc: esc, list: list, plain: plain, slug: slug, flag: flag, countryCode: countryCode, ytId: ytId, yes: yes,
    safeUrl: safeUrl, fileUrl: fileUrl, fileType: fileType, toDay: toDay, longDate: longDate, fullDate: fullDate, dayMonth: dayMonth,
    S: S, read: readTab, core: core, setting: setting, all: function () { return CH; }, event: event, byId: byId, phaseOf: phaseOf, season: season, isLive: isLive, upcoming: upcoming,
    files: files, newestFirst: newestFirst, rowsOf: rowsOf, awardsHtml: awardsHtml, standings: standings, standingsHtml: standingsHtml, standingsNote: standingsNote, byCountry: byCountry, gsb: gsb, upcoming: upcoming, videoList: videoList, teamLink: teamLink,
    mountForm: mountForm, whatsapp: whatsapp, links: function () { return LINKS; }, motion: motion, toHash: function () { if (location.hash && !moved) toHash(); }, track: track,
    SLOW: SLOW, PLAY: PLAY, ARROW: ARROW, DOWNLOAD: DOWNLOAD, smooth: reduceMotion ? 'auto' : 'smooth'
  };
  window.__hwiReady = true;
})();
