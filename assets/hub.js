/* Han Wong International — downloads, results, certificates, dojang, watch, news and shipping pages.
   Everything they show comes from the Google Sheet (assets/data.js). */
(function () {
  'use strict';
  var W = window.HWISite;
  if (!W) return;
  var $ = W.$, $$ = W.$$, esc = W.esc, list = W.list, plain = W.plain;
  var SITE = 'https://hanwonginternational.org/';
  var params = new URLSearchParams(location.search);

  function use(name) { return '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function title(ch) { return ch.fullName || ch.name; }
  function page(id, fn) {
    var box = document.getElementById(id);
    if (!box) return;
    W.core.then(function () {
      try { return fn(box); } catch (e) { if (window.console) console.warn('[HWI] ' + id + ' page:', e); box.innerHTML = '<div class="wrap">' + W.SLOW + '</div>'; }
    });
  }
  function finished() { return W.all().filter(function (c) { return W.phaseOf(c) === 'finished'; }).sort(W.newestFirst); }
  function waiting(words, message, label, coaches) {
    return '<div class="note-box"><p>' + esc(words) + '</p><a class="btn btn-ink" href="' + esc(W.whatsapp(message, coaches)) + '" target="_blank" rel="noopener"><span class="wa-dot">' + use('wa') + '</span>' + esc(label || 'Message us on WhatsApp') + '</a></div>';
  }
  // slot, name, what it is for, and when it comes if it can only exist later
  var DOC = [
    ['poster', 'Poster', 'Share it with your students and their parents.'],
    ['posterPrint', 'Poster for printing', 'Put it on the wall at your dojang.'],
    ['guide', 'Brochure and guidelines', 'Rules, categories, fees and filming, all in one file.'],
    ['groupChart', 'Group chart', 'Which group every athlete is in. It is not a ranking.', 'the group chart after entries close'],
    ['finalChart', 'Finalist chart', 'Every finalist, section by section.', 'the finalist chart after judging'],
    ['resultsPdf', 'Results', 'Official results for every category.', 'the official results']
  ];
  function opener(url) { window.open(url, '_blank', 'noopener'); }
  // The sheet could not be read at all
  function broken(rows, box) { if (rows) return false; box.innerHTML = W.SLOW; return true; }

  /* ============================================================ championships in order
     The next one first, then the ones coming up, then the ones that are over, newest first. */
  function inOrder() {
    var ev = W.upcoming(), open = W.all().filter(function (c) { return W.phaseOf(c) !== 'finished'; }).sort(function (a, b) { return a === ev ? -1 : b === ev ? 1 : String(a.entriesOpen) < String(b.entriesOpen) ? -1 : 1; });
    return { next: open.slice(0, 1), later: open.slice(1), past: finished() };
  }
  function hasRows(rows, c) { return W.rowsOf(rows, c).length > 0; }

  /* ============================================================ downloads */
  page('downloads-page', function (box) {
    if (!W.S.downloads) { $('#doc-list', box).innerHTML = W.SLOW; return; }
    return Promise.all([W.read('results'), W.read('teams'), W.read('certificates')]).then(function (got) {
      var results = got[0], teams = got[1], certs = got[2], sets = inOrder();
      // Once a championship is over, it stays in this list only if it has something to download or open
      function certificates(c) { return hasRows(teams, c) || hasRows(certs, c); }
      sets.past = sets.past.filter(function (c) { var f = W.files(c); return DOC.some(function (d) { return f[d[0]]; }) || hasRows(results, c) || certificates(c); });
      var all = sets.next.concat(sets.later, sets.past), asked = W.byId(params.get('championship'));
      var now = all.indexOf(asked) > -1 ? asked : W.season() === 'results' && all.indexOf(W.event()) > -1 ? W.event() : all[0];
      if (!now) { $('#doc-list', box).innerHTML = W.SLOW; return; }

      function when(c) {
        var ph = W.phaseOf(c);
        if (ph === 'finished') return c.results ? 'Results ' + W.fullDate(c.results) : 'Finished' + (c.year ? ' · ' + c.year : '');
        return ph === 'before' ? 'Entries open ' + W.fullDate(c.entriesOpen) : ph === 'open' ? 'Entries are open' : ph === 'closed' ? 'Entries closed' : 'Entries open soon';
      }
      function group(name, rows) {
        return rows.length ? '<p class="dl-group">' + name + '</p>' + rows.map(function (c) {
          return '<label class="choice"><input type="radio" name="championship" value="' + esc(c.id) + '"' + (c === now ? ' checked' : '') + '><span><b>' + esc(title(c)) + '</b><small>' + esc(when(c)) + '</small></span></label>';
        }).join('') : '';
      }
      $('#dl-choices', box).innerHTML = group('Next championship', sets.next) + group('Coming up', sets.later) + group(sets.past.length === 1 ? 'Past championship' : 'Past championships', sets.past);

      function row(kind, name, text, action) {
        return '<li class="doc' + (action ? '' : ' is-soon') + '"><span class="doc-type" aria-hidden="true">' + esc(kind) + '</span><div><b>' + esc(name) + '</b><span>' + esc(text) + '</span></div>' + (action || '<em>Coming soon</em>') + '</li>';
      }
      function show(c) {
        var ph = W.phaseOf(c), done = ph === 'finished', f = W.files(c), html = '', later = [];
        DOC.forEach(function (d) {
          var url = f[d[0]];
          if (!url) {
            // The poster and brochure say Coming soon. The charts and results share one line, because they come after entries close.
            if (!done && d[3]) later.push(d[3]);
            if (done || d[3]) return;
          }
          var out = /^https?:/i.test(url || ''), kind = url ? (out ? 'FILE' : W.fileType(url)) : d[0] === 'poster' ? 'JPG' : 'PDF';
          html += row(kind, d[1], d[2], url ? '<a class="btn btn-ink" href="' + esc(url) + '"' + (out ? ' target="_blank" rel="noopener"' : ' download') + ' aria-label="Download the ' + esc(d[1].toLowerCase()) + ' for the ' + esc(c.name) + '">' + use('down') + 'Download</a>' : '');
        });
        if (hasRows(results, c)) html += row('WEB', 'Team standings', 'Gold, silver and bronze for every team.', '<a class="btn btn-line" href="results.html#' + esc(c.id) + '">Open</a>');
        if (done && certificates(c)) html += row('WEB', 'Certificates', 'Find them with your dojang or country.', '<a class="btn btn-line" href="certificates.html?championship=' + esc(c.id) + '">Open</a>');
        if (f.broadcasts.length) html += row('VIDEO', 'Broadcast', 'Watch the championship again.', '<a class="btn btn-line" href="watch.html#' + esc(c.id) + '">Watch</a>');
        else if (!done) later.push('the broadcast on results day');
        if (later.length) { var words = later.length > 1 ? later.slice(0, -1).join(', ') + ' and ' + later[later.length - 1] : later[0]; html += '<li class="doc-later"><b>Still to come</b><span>' + esc(words.charAt(0).toUpperCase() + words.slice(1)) + '.</span></li>'; }
        $('#doc-list', box).innerHTML = html;
        $('#doc-name', box).textContent = title(c);
        $('#doc-when', box).textContent = done ? when(c) : ph === 'before' ? 'Entries open ' + W.longDate(c.entriesOpen) + ' and close ' + W.longDate(c.lastDay) + '.' : ph === 'open' ? 'Entries are open. Enter by ' + W.longDate(c.lastDay) + '.' : when(c) + '. Results on ' + W.longDate(c.results) + '.';
        var pic = $('#doc-poster', box), tell = $('#doc-tell', box), enter = $('#doc-enter', box);
        pic.hidden = !f.picture;
        if (f.picture) { pic.href = f.poster; pic.setAttribute('aria-label', 'Open the ' + c.name + ' poster'); $('img', pic).src = f.picture; }
        enter.hidden = ph !== 'open';
        tell.hidden = done || ph === 'open' || ph === 'closed';
        tell.href = W.whatsapp('Hi Master Pratim, please tell me when entries open for the ' + c.name + '.');
      }
      show(now);
      $('#dl-choices', box).addEventListener('change', function (e) {
        var c = W.byId(e.target.value);
        if (!c) return;
        show(c);
        history.replaceState(null, '', location.pathname + '?championship=' + encodeURIComponent(c.id));
        // On a phone the files are below the list, so bring them into view
        if (window.innerWidth <= 900) $('#doc-panel', box).scrollIntoView({ behavior: W.smooth, block: 'start' });
      });
    });
  });

  /* ============================================================ dojangs across championships */
  /* “Olympic Minsk” and “Olympic Minsk Belarus” are one dojang when the country is the same */
  function dojangs(results, awards) {
    var out = [];
    // Two teams in one championship are never the same dojang, even when one name starts like the other
    function find(name, country, id) {
      var p = plain(name), c = W.countryCode(country) || plain(country);
      var hit = out.filter(function (d) { return d.key === c && d.names.indexOf(p) > -1; })[0] || out.filter(function (d) {
        return d.key === c && !(id && d.medals[id] != null) && d.names.some(function (n) { return n === p || (Math.min(n.length, p.length) > 6 && ((n + ' ').indexOf(p + ' ') === 0 || (p + ' ').indexOf(n + ' ') === 0)); });
      })[0];
      if (!hit) { hit = { name: name, names: [], key: c, country: W.countryCode(country), land: country || '', coach: '', medals: {}, split: {}, athletes: {}, awards: [], total: 0 }; out.push(hit); }
      if (hit.names.indexOf(p) < 0) hit.names.push(p);
      return hit;
    }
    var order = {};
    W.all().slice().sort(W.newestFirst).forEach(function (c, i) { order[c.id] = i; });
    list(results).filter(function (r) { return !W.byCountry(r); }).sort(function (a, b) { return order[a.championship_id] - order[b.championship_id]; }).forEach(function (r) {
      var d = find(r.dojang, r.country, r.championship_id), n = Number(r.medals) || 0;
      if (/^\d+$/.test(r.gold || '')) d.split[r.championship_id] = W.gsb(W.standings([r])[0]);
      d.medals[r.championship_id] = (d.medals[r.championship_id] || 0) + n;
      d.athletes[r.championship_id] = Number(r.athletes) || 0;
      d.total += n;
      if (!d.coach) d.coach = r.coach || '';
    });
    list(awards).forEach(function (a) { find(a.team, a.country).awards.push(a); });
    return out;
  }
  function names(chs) { var n = chs.map(title); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }

  /* ============================================================ results */
  page('results-page', function (box) {
    return Promise.all([W.read('results'), W.read('awards'), W.read('teams'), W.read('certificates')]).then(function (got) {
      var results = got[0], awards = got[1], teams = got[2], certs = got[3], seen = 0, table = $('#all-time', box), by = $('#by-championship', box);
      if (!broken(results, table)) {
        var chs = finished().filter(function (c) { return W.rowsOf(results, c).length; }), gold = [], flat = [];
        chs.forEach(function (c) { (W.standings(W.rowsOf(results, c)).byGold ? gold : flat).push(c); });
        if (!chs.length) $('#standings', box).hidden = true;
        else {
        $('#all-time-note', box).textContent = 'Total medals at the ' + names(chs) + '.' + (gold.length && flat.length ? ' The ' + names(gold) + ' counts a pair or team as one medal. The ' + names(flat) + ' counts every athlete in it.' : '');
          var rows = chs.length === 1 ? W.standings(W.rowsOf(results, chs[0]))
            : dojangs(results.filter(function (r) { return chs.some(function (c) { return c.id === r.championship_id; }); })).map(function (d, i) { return { dojang: d.name, coach: d.coach, country: d.country, land: d.land, athletes: 0, medals: d.total, n: i }; })
              .sort(function (a, b) { return b.medals - a.medals || a.n - b.n; });
          rows.forEach(function (t, i) { t.pos = i && rows[i - 1].medals === t.medals ? rows[i - 1].pos : i + 1; });
          table.innerHTML = W.standingsHtml(rows);
        }
      }
      if (!awards && !results) { by.innerHTML = W.SLOW; return; }
      by.innerHTML = finished().map(function (c) {
        var f = W.files(c), a = W.rowsOf(awards, c), r = W.rowsOf(results, c);
        // A championship without awards, standings or a results file has nothing to show here. Its broadcast is on the watch page.
        if (!a.length && !r.length && !f.resultsPdf) return '';
        var acts = f.resultsPdf ? '<a class="btn btn-ink" href="' + esc(f.resultsPdf) + '"' + (/^https?:/i.test(f.resultsPdf) ? ' target="_blank" rel="noopener"' : ' download') + '>' + use('down') + 'Official results</a>' : '';
        if (f.broadcasts.length) acts += '<a class="btn btn-line" href="watch.html#' + esc(c.id) + '">Watch the broadcast</a>';
        if (hasRows(teams, c) || hasRows(certs, c)) acts += '<a class="btn btn-line" href="certificates.html?championship=' + esc(c.id) + '">Certificates</a>';
        var rank = W.standings(r), first = !seen++;
        return '<article class="champ" id="' + esc(c.id) + '"><div class="champ-head"><h3 class="h3">' + esc(title(c)) + '</h3><p class="muted">' + esc(c.results ? 'Results announced ' + W.fullDate(c.results) : c.year) + '</p></div>' +
          (a.length ? '<h4 class="mini">Team awards</h4><ul class="awards">' + W.awardsHtml(a) + '</ul>' : '') +
          (r.length ? '<details class="more"' + (first ? ' open' : '') + '><summary>Team standings<span>' + r.length + ' teams</span></summary><p class="rank-note">' + esc(W.standingsNote(rank)) + '</p><ol class="plain-table' + (rank.byGold ? ' has-gsb' : '') + '">' + rank.map(function (t) {
            return '<li><span>' + t.pos + '</span>' + (t.landOnly ? '<span class="pt-name">' + esc(t.dojang) + '</span>' : '<a class="pt-name" href="' + esc(W.teamLink(t.dojang)) + '">' + esc(t.dojang) + '</a>') +
              '<span class="pt-land">' + W.flag(t.country, 'flag-img sm') + esc(t.landOnly ? '' : t.land) + '</span>' + (rank.byGold ? W.gsb(t) : '') + '<b class="pt-total">' + t.medals + (t.medals === 1 ? ' medal' : ' medals') + '</b></li>';
          }).join('') + '</ol></details>' : '') +
          (acts ? '<div class="champ-acts">' + acts + '</div>' : '') + '</article>';
      }).join('');
      W.motion(box);
      W.toHash();
    });
  });

  /* ============================================================ certificates */
  page('certificates-page', function (box) {
    return Promise.all([W.read('teams'), W.read('certificates')]).then(function (ready) {
    // Only championships with certificates on the website are in the list
    var have = finished().filter(function (c) { return hasRows(ready[0], c) || hasRows(ready[1], c); }), done = have.length ? have : finished().slice(0, 1), pick = $('#cert-championship', box);
    pick.innerHTML = done.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(title(c)) + '</option>'; }).join('');
    if (done.some(function (c) { return c.id === params.get('championship'); })) pick.value = params.get('championship');
    $('#cert-names', box).innerHTML = suggestions();
    pick.addEventListener('change', function () { $('#cert-names', box).innerHTML = suggestions(); });
    // Dojang and country names only, never the name of a person
    function suggestions() {
      var ch = W.byId(pick.value), out = [];
      W.rowsOf(ready[0], ch).forEach(function (r) { [r.dojang, r.country].forEach(function (n) { if (n && out.indexOf(n) < 0) out.push(n); }); });
      return out.sort().map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('');
    }

    /* ---- two big choices at the top, two smaller ones under the first */
    function choose(name, value, focus) {
      $$('[data-choose="' + name + '"]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.value === value)); });
      $$('[data-panel^="' + name + ':"]', box).forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name + ':' + value; });
      if (focus) { var i = $('[data-panel="' + name + ':' + value + '"] input[type=text]', box); if (i && i.offsetParent) i.focus({ preventScroll: true }); }
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-choose]');
      if (b) choose(b.getAttribute('data-choose'), b.value, true);
      var get = e.target.closest('[data-get]');
      if (get && links[get.getAttribute('data-get')]) { W.track('certificate_download', { certificate_type: get.getAttribute('data-kind') }); opener(links[get.getAttribute('data-get')]); }
    });
    var links = {}, n = 0;   // addresses stay here and never in the page, so no file name reaches Analytics
    function getButton(url, kind, words, small, main) {
      links[++n] = url;
      return '<button type="button" class="btn ' + (main ? 'btn-orange' : 'btn-line') + ' get" data-get="' + n + '" data-kind="' + kind + '">' + use('down') + '<span>' + esc(words) + (small ? '<small>' + esc(small) + '</small>' : '') + '</span></button>';
    }
    function say(out, html) { out.innerHTML = html; out.hidden = false; out.focus({ preventScroll: true }); var r = out.getBoundingClientRect(); if (r.bottom > window.innerHeight || r.top < 90) out.scrollIntoView({ behavior: W.smooth, block: r.height > window.innerHeight - 140 ? 'start' : 'center' }); }
    function clean(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

    /* ---- one certificate, by its code only */
    function check(form, download) {
      var out = $('.answer', form), code = clean($('input', form).value), b = $('button[type=submit]', form);
      if (!code) { say(out, '<div class="note-box"><p>Please type the code from the certificate first.</p></div>'); $('input', form).focus(); return; }
      b.disabled = true;
      W.read('certificates').then(function (rows) {
        b.disabled = false;
        if (!rows) return say(out, W.SLOW);
        if (!rows.length) return say(out, waiting('Checking a code online is not ready yet. Send us a photo of the certificate and we will check it for you.', 'Hi, please can you check a certificate for me? I will send a photo.', 'Send a photo on WhatsApp'));
        var c = rows.filter(function (r) { return clean(r.code) === code; })[0];
        if (!c) return say(out, '<div class="note-box is-no"><h3 class="h3">We could not find this code</h3><p>Check each letter and number. If it still does not match, send us a photo of the certificate and we will check it for you.</p><a class="btn btn-ink" href="' + esc(W.whatsapp('Hi, please can you check a certificate for me? I will send a photo.')) + '" target="_blank" rel="noopener"><span class="wa-dot">' + use('wa') + '</span>Send a photo on WhatsApp</a></div>');
        var ch = W.byId(c.championship_id), url = W.fileUrl(c.file_url);
        var facts = [['Awarded to', c.name], ['Award', c.award], ['Category', c.category], ['Championship', ch ? title(ch) : ''], ['Dojang', c.dojang], ['Signed by', 'Grand Master Han Wong, 9th Dan']].filter(function (f) { return f[1]; });
        say(out, '<div class="note-box is-real"><h3 class="h3">' + use('check') + 'This certificate is real</h3><dl>' + facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
          (url ? getButton(url, 'student', 'Download this certificate', '', true) : download ? '<p>This certificate is not ready to download yet. Message us on WhatsApp and we will help you.</p>' : '') + '</div>');
      });
    }
    $$('form[data-code]', box).forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); check(f, f.getAttribute('data-code') === 'download'); }); });

    /* ---- a whole team, by the name of the dojang or the country */
    var team = $('#team-form', box);
    function sameLand(a, b) { var x = W.countryCode(a), y = W.countryCode(b); return x && y ? x === y : plain(a) === plain(b); }
    function found(rows, typed) {
      var p = plain(typed);
      var hit = rows.filter(function (r) { return plain(r.dojang) === p; });
      if (!hit.length) hit = rows.filter(function (r) { return r.country && sameLand(r.country, typed); });
      // Part of a name is enough. A short one, like HCT, must be a whole word.
      if (!hit.length && p.length > 2) hit = rows.filter(function (r) { var q = ' ' + plain(r.dojang) + ' '; return q.indexOf(' ' + p + (p.length > 3 ? '' : ' ')) > -1 || (' ' + p + ' ').indexOf(q) > -1; });
      return hit;
    }
    function links4(cell) { return String(cell || '').split(/[\s,;]+/).map(function (u) { return W.fileUrl(u); }).filter(Boolean); }
    team.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = $('.answer', team), typed = $('#cert-dojang', box).value.trim(), ch = W.byId(pick.value), b = $('button[type=submit]', team);
      if (!plain(typed) || !ch) { say(out, '<div class="note-box"><p>Please type the name of your dojang or your country first.</p></div>'); $('#cert-dojang', box).focus(); return; }
      b.disabled = true;
      Promise.all([W.read('teams'), W.read('results')]).then(function (got) {
        var rows = got[0];
        b.disabled = false;
        if (!rows) return say(out, W.SLOW);
        var mine = W.rowsOf(rows, ch), hi = 'Hi Master Pratim, I would like the certificates for my team from the ' + ch.name + '.';
        if (!mine.length) return say(out, waiting('Team certificates for the ' + title(ch) + ' are not on the website yet. Message us on WhatsApp and we will help you.', hi, 'Ask for our certificates', true));
        var hit = found(mine, typed);
        // The team took part, but has no file here yet
        if (!hit.length && found(W.rowsOf(got[1], ch), typed).length) return say(out, waiting('The certificates for your team are not on the website yet. Message us on WhatsApp and we will help you.', hi, 'Ask for our certificates', true));
        if (!hit.length) return say(out, waiting('We could not find that dojang or country at the ' + title(ch) + '. Check the spelling, or message us and we will help you.', hi, 'Message us on WhatsApp', true));
        var ask = false;
        say(out, hit.map(function (r) {
          var zip = W.fileUrl(r.zip_url, 'large file'), folder = W.safeUrl(r.folder_url), coach = links4(r.coach_certificate_url), trophy = links4(r.trophy_certificate_url);
          if (!zip && !folder) ask = true;
          var acts = (zip ? getButton(zip, 'team_zip', 'Download all certificates', 'One ZIP file', true) : '') + (folder ? getButton(folder, 'team_folder', 'Open the folder', 'Choose certificates one by one', !zip) : '') +
            coach.map(function (u, i) { return getButton(u, 'coach', coach.length > 1 ? 'Coach certificate ' + (i + 1) : 'Coach certificate', 'PDF file'); }).join('') +
            trophy.map(function (u) { return getButton(u, 'team_trophy', 'Team award certificate', 'PDF file'); }).join('');
          return '<div class="note-box is-found"><h3 class="h3">' + esc(r.dojang) + '</h3><p>' + esc([W.byCountry(r) ? '' : r.country, title(ch)].filter(Boolean).join(' · ')) + '</p>' + (acts ? '<div class="gets">' + acts + '</div>' : '<p>Your certificates are not ready to download yet. Message us on WhatsApp and we will help you.</p>') + '</div>';
        }).join('') + (ask ? waiting('Need the certificates of your athletes? Message us and we will send them to you.', hi, 'Ask for athlete certificates', true) : ''));
      });
    });

    choose('job', 'download'); choose('who', 'team');
    // A link or QR mark can carry the code. The page takes it out of the address before anything else runs.
    if (window.__hwiCode) { choose('job', 'check'); $('#code-check', box).value = clean(window.__hwiCode); check($('form[data-code="check"]', box)); }
    });
  });

  /* ============================================================ one page for each dojang */
  page('dojang-page', function (box) {
    return Promise.all([W.read('results'), W.read('awards')]).then(function (got) {
      if (!got[0] && !got[1]) { $('#dojang-list', box).innerHTML = W.SLOW; return; }
      var all = dojangs(got[0], got[1]).filter(function (d) { return d.total || d.awards.length; });
      var asked = params.get('team'), d = asked && all.filter(function (x) { return x.names.some(function (n) { return n.replace(/ /g, '-') === asked.toLowerCase(); }); })[0];
      if (d) return one(d);

      if (asked) $('#dojang-missing', box).hidden = false;
      all.sort(function (a, b) { return plain(a.name) < plain(b.name) ? -1 : 1; });
      var ul = $('#dojang-list', box), none = $('#dojang-none', box);
      ul.innerHTML = all.map(function (x) {
        return '<li data-find="' + esc(x.names.join(' ') + ' ' + plain(x.land)) + '"><a href="' + esc(W.teamLink(x.name)) + '">' + W.flag(x.country) + '<span><b>' + esc(x.name) + '</b><small>' + esc([x.land, x.total ? x.total + (x.total === 1 ? ' medal' : ' medals') : x.awards.length + (x.awards.length === 1 ? ' team award' : ' team awards')].filter(Boolean).join(' · ')) + '</small></span>' + W.ARROW + '</a></li>';
      }).join('');
      $('#dojang-search', box).addEventListener('input', function () {
        var q = plain(this.value), hits = 0;
        $$('li', ul).forEach(function (li) { var ok = li.getAttribute('data-find').indexOf(q) > -1; li.hidden = !ok; if (ok) hits++; });
        none.hidden = hits > 0;
      });

      function one(d) {
        var chs = W.all().filter(function (c) { return d.medals[c.id] != null || d.awards.some(function (a) { return a.championship_id === c.id; }); }).sort(W.newestFirst);
        document.title = d.name + ' · Han Wong International';
        $('#dojang-find', box).hidden = true;
        $('#dojang-one', box).hidden = false;
        $('#dj-name').textContent = d.name;
        $('#dj-sub').hidden = true;
        $('#dj-facts').innerHTML = [['Country', d.land], ['Coach', d.coach], ['Medals', d.total || ''], ['Team awards', d.awards.length || '']].filter(function (f) { return f[1]; }).map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + (f[0] === 'Country' ? W.flag(d.country) : '') + esc(f[1]) + '</dd></div>'; }).join('');
        $('#dj-facts').hidden = false;
        $('#dj-table', box).innerHTML = chs.map(function (c) {
          var a = d.awards.filter(function (x) { return x.championship_id === c.id; }), m = d.medals[c.id];
          return '<li><div><b>' + esc(title(c)) + '</b>' + (a.length ? '<span class="dj-awards">' + a.map(function (x) { return '<span class="chip chip-ink">' + esc(x.award) + '</span>'; }).join('') + '</span>' : '') + '</div>' +
            '<span class="dj-medals">' + (m != null ? '<b>' + m + '</b>' + (m === 1 ? 'medal' : 'medals') : '') + (d.split[c.id] || '') + '</span>' +
            '<a class="text-link" href="results.html#' + esc(c.id) + '">See the results</a></li>';
        }).join('');
        var address = SITE + 'dojang?team=' + d.names[0].replace(/ /g, '-');
        var words = d.name + (d.land ? ', ' + d.land : '') + '. ' + (d.total ? d.total + (d.total === 1 ? ' medal' : ' medals') + ' at Han Wong International online Taekwondo championships. ' : 'Award winners at the Han Wong International online Taekwondo championships. ') + 'See our dojang page ' + address;
        $('#dj-share', box).addEventListener('click', function () { W.track('dojang_page_share', { share_method: 'whatsapp' }); opener('https://wa.me/?text=' + encodeURIComponent(words)); });
        $('#dj-copy', box).addEventListener('click', function () {
          var b = this, l = $('.lbl', b), t = l.textContent;
          function ok() { W.track('dojang_page_share', { share_method: 'copy' }); l.textContent = 'Link copied'; setTimeout(function () { l.textContent = t; }, 2500); }
          function hand() { var i = $('#dj-address', box); i.hidden = false; i.value = address; i.focus(); i.select(); }
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(address).then(ok, hand); else hand();
        });
        W.motion(document);
      }
    });
  });

  /* ============================================================ watch */
  page('watch-page', function (box) {
    var videos = W.videoList(), frame = $('#watch-frame', box), cap = $('#watch-title', box), grid = $('#watch-grid', box);
    function player(id, name, start) {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0' + (start ? '&start=' + start : '');
      f.title = name;
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      return f;
    }
    function cover(v) { return '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" width="480" height="360" loading="lazy"><span class="play">' + W.PLAY + '</span>'; }
    function choose(v, play, start) {
      cap.textContent = v.title;
      if (play) frame.replaceChildren(player(v.id, v.title, start));
      else { frame.innerHTML = '<button class="yt" type="button" aria-label="Play ' + esc(v.title) + '">' + cover(v) + '</button>'; $('.yt', frame).addEventListener('click', function () { choose(v, true); }); }
      $$('[data-video]', grid).forEach(function (b) { if (b.getAttribute('data-video') === v.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }

    /* ---- live or not */
    var ev = W.event(), liveId = W.ytId(W.setting('live_youtube_url')), panel = $('#watch-now', box);
    if (W.isLive()) {
      box.classList.add('is-live');
      panel.innerHTML = '<div class="live-head"><span class="live-now">Live now</span><h2 class="h2">' + esc(title(ev)) + '<span class="dot">.</span></h2></div>' +
        (liveId ? '<div class="live-frame"><button class="yt" type="button" aria-label="Play the live broadcast">' + cover({ id: liveId }) + '</button></div>' : '<p class="lead">We are live on our YouTube channel.</p>') +
        '<div class="btn-row">' + (liveId ? '' : '<a class="btn btn-orange" href="' + esc(W.links().youtube) + '" target="_blank" rel="noopener">Watch on YouTube</a>') +
        '<button class="btn btn-line" type="button" id="live-share"><span class="wa-dot">' + use('wa') + '</span>Share on WhatsApp</button>' + (W.files(ev).groupChart ? '<a class="btn btn-line" href="downloads.html?championship=' + esc(ev.id) + '">Group chart</a>' : '') + '</div>';
      var lf = $('.live-frame', panel);
      if (lf) $('.yt', lf).addEventListener('click', function () { lf.replaceChildren(player(liveId, title(ev) + ', live')); });
      $('#live-share', panel).addEventListener('click', function () { opener('https://wa.me/?text=' + encodeURIComponent('The ' + title(ev) + ' is live now. Watch it here ' + SITE + 'live')); });
    } else {
      var next = W.upcoming(), ph = W.phaseOf(next);
      panel.innerHTML = '<div class="quiet-live"><div><h2 class="h3">No live broadcast today</h2><p>' + (ph === 'finished' ? 'We will announce the next one in our WhatsApp group.' : 'The next live broadcast is the ' + esc(title(next)) + '. Results day is ' + esc(W.longDate(next.results)) + '.') + '</p></div>' +
        '<a class="btn btn-ink" href="' + esc(W.links().whatsappGroup) + '" target="_blank" rel="noopener"><span class="wa-dot">' + use('wa') + '</span>Tell me when it starts</a></div>';
    }

    if (!W.S.broadcasts) { grid.innerHTML = '<li>' + W.SLOW + '</li>'; frame.parentNode.hidden = true; }
    else if (!videos.length) $('#watch-past', box).hidden = true;
    else {
      grid.innerHTML = videos.map(function (v) {
        return '<li><button type="button" class="w-card" data-video="' + esc(v.id) + '"><span class="vthumb"><img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" width="320" height="180" loading="lazy"><span class="vplay">' + W.PLAY + '</span></span><b>' + esc(v.title) + '</b>' + (v.date ? '<span>' + esc(v.date) + '</span>' : '') + '</button></li>';
      }).join('');
      var wanted = function () { var h = location.hash.slice(1); return h ? videos.filter(function (v) { return v.ch === h; })[0] : null; };
      choose(wanted() || videos[0], false);
      if (wanted()) $('#watch-past', box).scrollIntoView({ block: 'start', behavior: 'auto' });
      grid.addEventListener('click', function (e) {
        var b = e.target.closest('[data-video]');
        if (!b) return;
        choose(videos.filter(function (v) { return v.id === b.getAttribute('data-video'); })[0], true);
        frame.scrollIntoView({ behavior: W.smooth, block: 'center' });
      });
    }

    /* ---- find your athlete, only once the list of times exists */
    W.read('athlete_times').then(function (rows) {
      if (!list(rows).length) return;
      var find = $('#watch-find', box), input = $('#athlete', box), out = $('#athlete-list', box);
      find.hidden = false;
      input.addEventListener('input', function () {
        var q = plain(input.value);
        if (q.length < 2) { out.innerHTML = ''; return; }
        var hits = rows.filter(function (r) { return (plain(r.name) + ' ' + plain(r.dojang)).indexOf(q) > -1 && W.ytId(r.youtube_url_at_time); }).slice(0, 20);
        out.innerHTML = hits.length ? hits.map(function (r, i) { return '<li><button type="button" data-hit="' + i + '"><b>' + esc(r.name) + '</b><span>' + esc([r.dojang, r.category, r.group].filter(Boolean).join(' · ')) + '</span></button></li>'; }).join('') : '<li class="none">No athlete found. Check the spelling, or type the dojang name.</li>';
        out.__hits = hits;
      });
      out.addEventListener('click', function (e) {
        var b = e.target.closest('[data-hit]');
        if (!b) return;
        var r = out.__hits[+b.getAttribute('data-hit')], m = /[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?/.exec(r.youtube_url_at_time) || [], sec = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
        choose({ id: W.ytId(r.youtube_url_at_time), title: [r.category, r.group].filter(Boolean).join(' · ') || 'Championship broadcast' }, true, sec);
        frame.scrollIntoView({ behavior: W.smooth, block: 'center' });
      });
    });
  });

  /* ============================================================ news */
  page('news-page', function (box) {
    return W.read('news').then(function (rows) {
      var ul = $('#news-list', box), pin = $('#news-pinned', box), chips = $('#news-tags', box);
      if (!rows) { ul.innerHTML = '<li>' + W.SLOW + '</li>'; return; }
      var items = rows.map(function (r, i) { return { day: W.toDay(r.date), tag: r.tag, title: r.title, body: r.body, link: W.safeUrl(r.link), pinned: W.yes(r.pinned), n: i }; })
        .sort(function (a, b) { return a.day === b.day ? a.n - b.n : a.day < b.day ? 1 : -1; });
      function more(x) { return x.link ? '<a class="text-link" href="' + esc(x.link) + '"' + (/^https?:/i.test(x.link) && x.link.indexOf(SITE) < 0 ? ' target="_blank" rel="noopener"' : '') + '>' + 'Read more<span class="sr-only"> about ' + esc(x.title) + '</span></a>' : ''; }
      var top = items.filter(function (x) { return x.pinned; })[0];
      if (top) {
        pin.hidden = false;
        $('.feature-body', pin).innerHTML = '<p class="eyebrow">' + esc([top.tag, W.fullDate(top.day)].filter(Boolean).join(' · ')) + '</p><h2 class="h3">' + esc(top.title) + '</h2><p>' + esc(top.body) + '</p>' + (top.link ? '<div class="btn-row"><a class="btn btn-cream" href="' + esc(top.link) + '">Read more' + W.ARROW + '</a></div>' : '');
      }
      var rest = items.filter(function (x) { return x !== top; });
      var tags = rest.map(function (x) { return x.tag; }).filter(function (t, i, a) { return t && a.indexOf(t) === i; });
      chips.hidden = tags.length < 2;
      chips.innerHTML = ['All'].concat(tags).map(function (t, i) { return '<button type="button" class="chip-btn" aria-pressed="' + (i === 0) + '" value="' + esc(i ? t : '') + '">' + esc(t) + '</button>'; }).join('');
      function show(tag) {
        ul.innerHTML = rest.filter(function (x) { return !tag || x.tag === tag; }).map(function (x) {
          return '<li><div class="news-meta">' + (x.tag ? '<span class="chip">' + esc(x.tag) + '</span>' : '') + (x.day ? '<time datetime="' + x.day + '">' + esc(W.fullDate(x.day)) + '</time>' : '') + '</div><h3>' + esc(x.title) + '</h3>' + (x.body ? '<p>' + esc(x.body) + '</p>' : '') + more(x) + '</li>';
        }).join('') || (top ? '' : '<li>No news yet.</li>');
      }
      show('');
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        $$('button', chips).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        show(b.value);
      });
      var soon = W.all().filter(function (c) { return W.phaseOf(c) !== 'finished' && c.entriesOpen; }).sort(function (a, b) { return a.entriesOpen < b.entriesOpen ? -1 : 1; });
      $('#news-year', box).innerHTML = soon.map(function (c) { return '<li><b>' + esc(c.name) + '</b><span>' + esc(W.dayMonth(c.entriesOpen)) + ' Entries open</span><span>' + esc(W.dayMonth(c.lastDay)) + ' Last day to enter</span><span>' + esc(W.dayMonth(c.results)) + ' Results</span></li>'; }).join('');
      $('#news-year', box).parentNode.hidden = !soon.length;
    });
  });

  /* ============================================================ medal shipping */
  page('shipping-page', function (box) {
    var url = W.setting('shipping_form_url'), due = W.toDay(W.setting('shipping_deadline')), ready = /^https:\/\//i.test(url);
    $('#ship-open', box).hidden = !ready;
    $('#ship-wait', box).hidden = ready;
    var d = $('#ship-due', box);
    d.hidden = !(ready && due);
    d.textContent = 'Please send the form by ' + W.longDate(due) + '.';
    if (ready) W.mountForm($('#ship-open', box), $('#ship-form', box), url, 'Medal shipping form');
    var next = W.upcoming();
    if (!ready && W.phaseOf(next) !== 'finished') $('#ship-next', box).textContent = 'The next results day is ' + W.longDate(next.results) + ', for the ' + title(next) + '.';
  });
})();
