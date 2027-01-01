/* ==========================================================================
   HAN WONG INTERNATIONAL · THE GOOGLE SHEET
   --------------------------------------------------------------------------
   The website reads everything that changes during a championship from one
   Google Sheet called “HWI website data”. Each tab has its own link.

   HOW TO CONNECT A TAB
   1. In the Google Sheet choose File, Share, Publish to web.
   2. Pick the tab, pick “Comma separated values (.csv)”, press Publish.
   3. Copy the link and paste it between the quotes next to that tab’s name.

   While a link is empty, the website reads its own copy of that tab from the
   assets/data folder. README.md explains the whole job step by step.
   ========================================================================== */

window.HWI_SHEET = {
  settings:      "",   // the switch, dates, form links and phone numbers
  championships: "",   // every championship, with its dates
  downloads:     "",   // posters, brochures, charts and results files
  results:       "",   // checked medal totals, one row for each dojang
  awards:        "",   // team awards
  broadcasts:    "",   // YouTube videos
  news:          "",   // announcements
  certificates:  "",   // one row for each certificate
  teams:         "",   // certificate folders, one row for each dojang
  athlete_times: "",   // when each athlete appears in a broadcast
};


/* ==========================================================================
   You never need to change anything below this line.
   ========================================================================== */
(function () {
  'use strict';

  var MINUTES = 10;
  // need: the page cannot work without these columns. also: columns the sheet should have as well.
  var TABS = {
    settings:      { need: ['key', 'value'], row: ['key'] },
    championships: { need: ['id', 'name', 'status'], also: ['year', 'entries_open', 'entries_close', 'results_date', 'sort'], row: ['id', 'name'] },
    downloads:     { need: ['championship_id', 'document', 'file_url', 'published'], also: ['note'], row: ['championship_id', 'document'] },
    results:       { need: ['championship_id', 'dojang', 'medals'], also: ['coach', 'country', 'athletes', 'gold', 'silver', 'bronze'], row: ['championship_id', 'dojang'] },
    awards:        { need: ['championship_id', 'award', 'team'], also: ['country'], row: ['championship_id', 'award', 'team'] },
    broadcasts:    { need: ['title', 'youtube_url'], also: ['year', 'featured', 'championship_id'], row: ['title', 'youtube_url'] },
    news:          { need: ['title'], also: ['date', 'tag', 'body', 'link', 'pinned'], row: ['title'] },
    // These three hold people’s names, so a copy is never kept in the visitor’s browser
    certificates:  { need: ['code'], also: ['name', 'dojang', 'award', 'category', 'championship_id', 'file_url'], row: ['code'], keep: false },
    teams:         { need: ['championship_id', 'dojang'], also: ['country', 'folder_url', 'zip_url', 'coach_certificate_url', 'trophy_certificate_url'], row: ['championship_id', 'dojang'], keep: false },
    athlete_times: { need: ['name', 'youtube_url_at_time'], also: ['dojang', 'category', 'group'], row: ['name', 'youtube_url_at_time'], keep: false }
  };

  /* Reads CSV text, including commas, quote marks and line breaks inside quotes */
  function parse(text) {
    var rows = [], row = [], cell = '', quoted = false, i = 0, c;
    text = String(text).replace(/^\uFEFF/, '');
    for (; i < text.length; i++) {
      c = text[i];
      if (quoted) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
        else cell += c;
      } else if (c === '"' && cell === '') quoted = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function columnName(v) { return String(v).trim().toLowerCase().replace(/\s+/g, '_'); }

  /* Turns the text of a tab into a list of rows, and leaves out empty rows and rows that only hold a note */
  function toRows(tab, text) {
    var table = parse(text), head = (table.shift() || []).map(columnName);
    var missing = TABS[tab].need.filter(function (c) { return head.indexOf(c) < 0; });
    if (missing.length) { var e = new Error('The ' + tab + ' tab has no column called ' + missing.join(' or ')); e.missing = missing; e.head = head; throw e; }
    var rows = table.map(function (r) {
      var o = {};
      head.forEach(function (h, i) { if (h) o[h] = String(r[i] == null ? '' : r[i]).trim(); });
      return o;
    }).filter(function (o) { return TABS[tab].row.every(function (c) { return o[c]; }); });
    rows.head = head;
    return rows;
  }

  /* The address a tab is read from. A “Publish to web” page link is turned into its CSV link. */
  function source(tab) {
    var u = String((window.HWI_SHEET || {})[tab] || '').trim();
    if (!u) return 'assets/data/' + tab + '.csv';
    if (/\/pubhtml/.test(u)) u = u.replace('/pubhtml', '/pub');
    if (/docs\.google\.com\/spreadsheets\/.*\/pub(\?|$)/.test(u) && !/output=csv/.test(u)) u += (u.indexOf('?') < 0 ? '?' : '&') + 'output=csv';
    return u;
  }

  function key(tab) { return 'hwi:' + tab + ':' + source(tab); }
  function saved(tab) {
    if (TABS[tab].keep === false) return null;
    try {
      var s = JSON.parse(sessionStorage.getItem(key(tab)));
      return s && Date.now() - s.t < MINUTES * 60000 && s.t <= Date.now() ? s.rows : null;
    } catch (e) { return null; }
  }
  function save(tab, rows) {
    if (TABS[tab].keep === false) return;
    try { sessionStorage.setItem(key(tab), JSON.stringify({ t: Date.now(), rows: rows })); } catch (e) { /* private window or full */ }
  }

  function download(tab) {
    var stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (stop) stop.abort(); }, 15000);
    return fetch(source(tab), { cache: 'no-cache', signal: stop ? stop.signal : undefined }).then(function (r) {
      if (!r.ok) throw new Error('The ' + tab + ' tab answered with error ' + r.status);
      return r.text();
    }).then(function (text) {
      clearTimeout(timer);
      if (/^\s*<(!doctype|html)/i.test(text)) throw new Error('The ' + tab + ' link opens a web page, not a CSV file. Publish the tab to the web as CSV.');
      return toRows(tab, text);
    }, function (e) { clearTimeout(timer); throw e; });
  }

  var asked = {};
  function load(tab) {
    if (!asked[tab]) {
      var old = saved(tab);
      asked[tab] = old ? Promise.resolve(old) : download(tab).then(function (rows) { save(tab, rows); return rows; });
      asked[tab].catch(function (e) { if (window.console) console.warn('[HWI] ' + e.message); });
    }
    return asked[tab];
  }

  window.HWIData = {
    tabs: TABS,
    source: source,
    parse: parse,
    saved: saved,        // what this visitor already has, or null
    load: load,          // gives a promise of the rows
    fresh: download      // always asks again, used by check.html
  };
})();
