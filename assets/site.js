/* ---- v3: live conditions, audio summaries, plant match ---- */
(function () {
  var d = document, w = window, $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  function ev(n, p) { try { w.gtag && w.gtag('event', n, p || {}); } catch (e) {} }
  /* location: precise (stored) or estimated from the time zone */
  var TZ = { 'America/New_York': 40.7, 'America/Chicago': 41.9, 'America/Denver': 39.7, 'America/Los_Angeles': 34.1, 'America/Phoenix': 33.4, 'America/Anchorage': 61.2, 'Pacific/Honolulu': 21.3, 'America/Toronto': 43.7, 'America/Vancouver': 49.3, 'America/Halifax': 44.6, 'America/Mexico_City': 19.4, 'America/Bogota': 4.7, 'America/Lima': -12.0, 'America/Santiago': -33.4, 'America/Argentina/Buenos_Aires': -34.6, 'America/Buenos_Aires': -34.6, 'America/Sao_Paulo': -23.5, 'America/Montevideo': -34.9, 'America/Caracas': 10.5, 'America/Asuncion': -25.3, 'America/La_Paz': -16.5, 'America/Guayaquil': -2.2, 'America/Panama': 9.0, 'America/Puerto_Rico': 18.4, 'Europe/London': 51.5, 'Europe/Dublin': 53.3, 'Europe/Paris': 48.9, 'Europe/Madrid': 40.4, 'Europe/Berlin': 52.5, 'Europe/Rome': 41.9, 'Europe/Amsterdam': 52.4, 'Europe/Brussels': 50.8, 'Europe/Zurich': 47.4, 'Europe/Vienna': 48.2, 'Europe/Stockholm': 59.3, 'Europe/Oslo': 59.9, 'Europe/Copenhagen': 55.7, 'Europe/Helsinki': 60.2, 'Europe/Lisbon': 38.7, 'Europe/Warsaw': 52.2, 'Europe/Prague': 50.1, 'Europe/Athens': 38.0, 'Europe/Istanbul': 41.0, 'Europe/Moscow': 55.8, 'Asia/Dubai': 25.2, 'Asia/Riyadh': 24.7, 'Asia/Jerusalem': 31.8, 'Asia/Kolkata': 28.6, 'Asia/Calcutta': 28.6, 'Asia/Singapore': 1.35, 'Asia/Kuala_Lumpur': 3.1, 'Asia/Tokyo': 35.7, 'Asia/Seoul': 37.6, 'Asia/Shanghai': 31.2, 'Asia/Hong_Kong': 22.3, 'Asia/Taipei': 25.0, 'Asia/Manila': 14.6, 'Asia/Jakarta': -6.2, 'Asia/Bangkok': 13.8, 'Asia/Ho_Chi_Minh': 10.8, 'Australia/Sydney': -33.9, 'Australia/Melbourne': -37.8, 'Australia/Brisbane': -27.5, 'Australia/Perth': -32.0, 'Australia/Adelaide': -34.9, 'Pacific/Auckland': -36.8, 'Africa/Johannesburg': -26.2, 'Africa/Lagos': 6.5, 'Africa/Cairo': 30.0, 'Africa/Nairobi': -1.3, 'Africa/Casablanca': 33.6 };
  function loc() {
    try { var s = JSON.parse(localStorage.getItem('fw_loc') || 'null'); if (s) return s; } catch (e) {}
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var lat = TZ[tz];
    if (lat == null) lat = /^Australia|^Pacific\/Auckland/.test(tz) ? -33 : /^America\/(Argentina|Santiago|Sao_Paulo|Montevideo)/.test(tz) ? -30 : 40;
    var city = tz.split('/').pop().replace(/_/g, ' ');
    return { lat: lat, place: city || 'your area', est: true };
  }
  function sun(lat, date) {
    var start = Date.UTC(date.getFullYear(), 0, 0), n = Math.floor((date - start) / 864e5);
    var dec = 23.44 * Math.sin(2 * Math.PI * (284 + n) / 365), r = Math.PI / 180;
    var x = (Math.sin(-0.833 * r) - Math.sin(lat * r) * Math.sin(dec * r)) / (Math.cos(lat * r) * Math.cos(dec * r)); x = Math.max(-1, Math.min(1, x));
    return { day: 2 * Math.acos(x) / r / 15, noon: Math.max(0, 90 - Math.abs(lat - dec)), dec: dec };
  }
  function state() {
    var L = loc(), now = new Date(), s = sun(L.lat, now), t = sun(L.lat, new Date(now.getTime() + 7 * 864e5));
    var south = L.lat < 0, m = now.getMonth(), eq = south ? (m + 6) % 12 : m; /* northern-equivalent month */
    var season = ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter'][eq];
    if ((eq === 2 && now.getDate() < 20) || (eq === 5 && now.getDate() < 21)) season = eq === 2 ? 'Late winter' : 'Late spring';
    var longer = t.day > s.day, tropic = Math.abs(L.lat) < 15;
    var phase = tropic ? 'Steady growth' : s.day >= 12.5 ? 'Active growth' : s.day >= 11 ? (longer ? 'Waking up' : 'Slowing down') : 'Rest';
    var grow = phase === 'Active growth' || phase === 'Steady growth' || phase === 'Waking up';
    return { L: L, s: s, longer: longer, season: season, phase: phase, grow: grow, eq: eq, south: south };
  }
  function hm(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H++; M = 0; } return H + 'h ' + (M < 10 ? '0' : '') + M + 'm'; }
  function set(k, v) { $$('[data-live="' + k + '"]').forEach(function (e) { e.textContent = v; }); }
  function paint() {
    var S = state(), L = S.L, now = new Date();
    var place = L.est ? L.place : (L.place || 'your location');
    set('dateline', now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase() + ' · ' + place.toUpperCase());
    set('headline', S.season + ' in ' + place + '. ' + (S.grow ? 'Your plants are growing.' : 'Your plants are resting.'));
    set('lede', S.grow ? 'Long days mean thirsty, hungry plants: check soil more often, feed every two to four weeks and turn pots so growth stays even.' : 'Short days mean slow growth: stretch the time between waterings, pause fertilizer and move sun-lovers closer to the glass.');
    set('daylight', hm(S.s.day)); set('daylight2', (S.longer ? 'getting longer' : 'getting shorter') + ' this week');
    set('noon', Math.round(S.s.noon) + '°'); set('noon2', S.s.noon > 55 ? 'strong: watch south windows' : S.s.noon > 35 ? 'moderate sun' : 'low, weak winter sun');
    set('phase', S.phase); set('phase2', S.grow ? 'water & feed on the growing rhythm' : 'water less, no fertilizer');
    set('place', L.est ? place + ' (estimated from your time zone)' : 'precise location set');
    var b = $('.brief .player');
    if (b) b.setAttribute('data-listen', 'Here is your plant care brief for ' + now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + '. It is ' + S.season.toLowerCase() + ' where you are, with ' + hm(S.s.day).replace('h', ' hours').replace('m', ' minutes') + ' of daylight, and the days are getting ' + (S.longer ? 'longer' : 'shorter') + '. ' + (S.grow ? 'Your plants are in their growing phase. Check the soil of tropical foliage plants about once a week, feed every two to four weeks with a diluted fertilizer, and rotate pots a quarter turn so they grow evenly. Strong sun through south and west windows can scorch leaves, so pull sensitive plants a little back from the glass. Warm, dry air is when spider mites spread: look under the leaves once a week.' : 'Your plants are resting. Stretch the time between waterings, and only water once the soil has dried to the right depth. Pause fertilizer until growth returns. Move sun-loving plants closer to the window, keep everything away from radiators and cold drafts, and group humidity lovers together. Yellow lower leaves now usually mean too much water, not too little.') + ' That is your brief. Happy growing.');
    /* plant page */
    var pl = $('[data-plant-live]');
    if (pl) {
      var days = S.grow ? +pl.dataset.sum : +pl.dataset.win, nm = pl.dataset.name;
      pl.querySelector('[data-now]').innerHTML = '<b>' + S.season + ' in ' + place + ' · ' + hm(S.s.day) + ' of daylight.</b> ' + (S.grow ? 'Your ' + nm.toLowerCase() + ' should be growing: check the soil about every <b>' + days + ' days</b> and feed every 2–4 weeks.' : 'Your ' + nm.toLowerCase() + ' is in its slow season: check the soil about every <b>' + days + ' days</b> and skip fertilizer until new growth starts.');
    }
    $$('table.cal').forEach(function (t) { $$('[data-m]', t); Array.prototype.forEach.call(t.querySelectorAll('[data-m]'), function (c) { c.classList.toggle('now', +c.dataset.m === S.eq); }); });
    var cn = $('[data-cal-note]'); if (cn && S.south) cn.textContent = 'You are in the Southern Hemisphere, so the highlighted column shows where your plant is in its year right now (the calendar is shifted six months for you). Indoors, the real signal is growth: feed and water more when you see new leaves, and less when the plant rests.';
    else if (cn) cn.textContent = 'The highlighted column is where your plant is in its year right now. Indoors, the real signal is growth: feed and water more when you see new leaves, and less when the plant rests.';
    $$('.nc').forEach(function (c) { var n = S.grow ? c.dataset.sum : c.dataset.win; var sm = c.querySelector('[data-nc]'); if (sm) sm.textContent = 'Check soil every ~' + n + ' days'; });
    w.FW_STATE = S;
  }
  paint();
  $$('[data-geo]').forEach(function (b) {
    if (!navigator.geolocation) { b.hidden = true; return; }
    b.addEventListener('click', function () {
      b.textContent = 'Locating…';
      navigator.geolocation.getCurrentPosition(function (p) { try { localStorage.setItem('fw_loc', JSON.stringify({ lat: Math.round(p.coords.latitude * 10) / 10, place: 'your location', est: false })); } catch (e) {} b.textContent = 'Location set'; paint(); ev('tool_use', { tool_name: 'precise_location' }); }, function () { b.textContent = 'Location unavailable'; }, { timeout: 8000, maximumAge: 864e5 });
    });
  });

  /* audio summaries (browser speech) */
  var syn = w.speechSynthesis, cur = null;
  $$('.player').forEach(function (pl) {
    if (!syn) { pl.hidden = true; return; }
    var btn = pl.querySelector('.pbtn'), spd = pl.querySelector('.pspd'), bars = pl.querySelectorAll('.wave i'), rate = 1;
    function stop() { syn.cancel(); pl.classList.remove('on'); cur = null; }
    function prog(f) { var n = Math.round(f * bars.length); for (var i = 0; i < bars.length; i++) bars[i].classList.toggle('done', i < n); }
    btn.addEventListener('click', function () {
      if (cur === pl) { if (syn.paused) { syn.resume(); pl.classList.add('on'); } else { syn.pause(); pl.classList.remove('on'); } return; }
      syn.cancel(); $$('.player.on').forEach(function (x) { x.classList.remove('on'); });
      var txt = pl.getAttribute('data-listen'), u = new SpeechSynthesisUtterance(txt);
      var vs = syn.getVoices().filter(function (v) { return /^en(-|_)/i.test(v.lang); });
      var pick = vs.filter(function (v) { return /natural|google|samantha|aria|jenny|daniel/i.test(v.name); })[0] || vs[0]; if (pick) u.voice = pick;
      u.lang = 'en-US'; u.rate = rate;
      u.onboundary = function (e) { prog(e.charIndex / txt.length); };
      u.onend = function () { prog(1); pl.classList.remove('on'); cur = null; setTimeout(function () { prog(0); }, 1500); };
      cur = pl; pl.classList.add('on'); prog(0); syn.speak(u);
      ev('audio_play', { page_type: 'listen', link_text: pl.querySelector('.mono').textContent });
    });
    spd.addEventListener('click', function () { rate = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : 1; spd.textContent = rate + '×'; if (cur === pl) { stop(); btn.click(); } });
  });
  w.addEventListener('pagehide', function () { syn && syn.cancel(); });

  /* plant match */
  var mf = $('#match');
  if (mf && w.FW_MATCH) {
    var run = function () {
      var f = mf.elements, L = +f.l.value, P = f.p.value === '1', W = +f.w.value, Z = f.z.value;
      var res = w.FW_MATCH.filter(function (p) { return !P || p.p; }).map(function (p) {
        var sc = 0;
        sc += p.l === L ? 4 : p.l < L ? 2.5 : -6;
        sc += p.w === W ? 3 : Math.abs(p.w - W) === 1 ? 1 : -1;
        if (W === 3 && p.c === 'challenging') sc -= 2; if (W === 1 && p.c !== 'easy') sc += .5;
        sc += Z === 'hang' ? (p.h === 'trailing' ? 3 : -2) : Z === 'floor' ? (p.z === 'large' ? 3 : -1.5) : (p.z !== 'large' ? 2 : -2);
        return { p: p, sc: sc };
      }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3);
      $('#mres').innerHTML = '<span class="mono">YOUR TOP MATCHES</span>' + res.map(function (r, i) { var pct = Math.max(52, Math.min(98, Math.round(60 + r.sc * 3.6) - i * 2)); return '<a href="/plants/' + r.p.s + '"><img src="' + r.p.i + '" alt="' + r.p.n + '" width="56" height="56"><span><b>' + r.p.n + '</b><small>' + (r.p.p ? 'Pet-safe · ' : '') + ['', 'Low light OK', 'Medium light', 'Bright light'][r.p.l] + '</small></span><em class="mono">' + pct + '%</em></a>'; }).join('');
    };
    mf.addEventListener('change', function () { run(); ev('tool_use', { tool_name: 'plant_match' }); }); run();
  }
})();

/* Frondwise app scripts */
(function () {
  var d = document, w = window, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var toastT; function toast(m) { var t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200); }
  function ev(n, p) { try { w.gtag && w.gtag('event', n, p || {}); } catch (e) {} }
  /* ---- My Plants storage ---- */
  function load() { try { return JSON.parse(localStorage.getItem('fw_my') || '[]'); } catch (e) { return []; } }
  function save(l) { try { localStorage.setItem('fw_my', JSON.stringify(l)); } catch (e) {} counts(); }
  function counts() { var n = load().length; $$('.mycount').forEach(function (b) { b.textContent = n; b.hidden = !n; }); }
  counts();
  $$('[data-add]').forEach(function (b) {
    var s = b.getAttribute('data-add');
    var set = function () { var on = load().some(function (x) { return x.s === s; }); b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'In My Plants' : 'Add to My Plants'; };
    set();
    b.addEventListener('click', function () {
      var l = load(), i = l.findIndex(function (x) { return x.s === s; });
      if (i > -1) { l.splice(i, 1); toast('Removed from My Plants'); } else { l.push({ s: s, nick: '', last: new Date().toISOString().slice(0, 10) }); toast('Added to My Plants'); ev('add_my_plant', { plant: s }); }
      save(l); set();
    });
  });
  $$('[data-share]').forEach(function (b) { b.addEventListener('click', function () { if (navigator.share) navigator.share({ title: d.title, url: location.href }).catch(function () {}); else { navigator.clipboard && navigator.clipboard.writeText(location.href); toast('Link copied'); } ev('share', { page: location.pathname }); }); });
  /* home summary */
  var ms = $('#my-sum'); if (ms) { var n = load().length; if (n) ms.textContent = 'You have ' + n + ' plant' + (n > 1 ? 's' : '') + ' saved. See which ones to check today.'; }

  /* ---- search sheet ---- */
  var sheet = $('#sheet'), q = $('#q'), res = $('#sres'), IDX = null, sel = -1;
  function open() { sheet.hidden = false; q.value = ''; render(''); setTimeout(function () { q.focus(); }, 30); if (!IDX) fetch('/assets/search.json').then(function (r) { return r.json(); }).then(function (j) { IDX = j; render(q.value); }); }
  function close() { sheet.hidden = true; }
  function render(v) {
    if (!IDX) { res.innerHTML = '<p class="small" style="padding:12px">Loading…</p>'; return; }
    var t = v.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var hits = t.length ? IDX.filter(function (x) { return t.every(function (k) { return x.k.indexOf(k) > -1; }); }) : IDX.filter(function (x) { return x.y !== 'Guide'; }).slice(0, 8);
    sel = -1;
    res.innerHTML = hits.slice(0, 12).map(function (h) { return '<a href="' + h.u + '"><span>' + h.t + '<br><small>' + h.s + '</small></span><em>' + h.y + '</em></a>'; }).join('') || '<p class="small" style="padding:12px">No match. Try a plant name or a symptom like “brown tips”.</p>';
  }
  if (sheet) {
    $$('[data-open-search]').forEach(function (b) { b.addEventListener('click', open); });
    $$('[data-close-search]').forEach(function (b) { b.addEventListener('click', close); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    q.addEventListener('input', function () { render(q.value); });
    q.addEventListener('keydown', function (e) {
      var a = $$('a', res); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(a.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); a.forEach(function (x, i) { x.classList.toggle('sel', i === sel); }); }
      if (e.key === 'Enter' && a.length) { ev('search', { search_term: q.value }); location.href = (a[sel] || a[0]).href; }
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); if (e.key === '/' && sheet.hidden && !/input|textarea|select/i.test(d.activeElement.tagName)) { e.preventDefault(); open(); } });
  }

  /* ---- plant page: tabs highlight + symptom checker ---- */
  var tabs = $$('.tabs a');
  if (tabs.length && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) tabs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('href') === '#' + x.target.id); }); }); }, { rootMargin: '-40% 0px -55% 0px' });
    tabs.forEach(function (t) { var el = d.getElementById(t.getAttribute('href').slice(1)); if (el) io.observe(el); });
  }
  $$('[data-sym]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-sym]').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); $$('[data-symres]').forEach(function (r) { r.hidden = r.getAttribute('data-symres') !== b.getAttribute('data-sym'); }); ev('tool_use', { tool_name: 'symptom_checker' }); }); });

  /* ---- plants filter ---- */
  var pf = $('#pfilter');
  if (pf) {
    var sp = new URLSearchParams(location.search);
    ['light', 'care', 'size'].forEach(function (k) { if (sp.get(k)) pf.elements[k].value = sp.get(k); });
    if (sp.get('pet') === '1') pf.elements.pet.checked = true;
    var run = function () {
      var L = pf.elements.light.value, C = pf.elements.care.value, S = pf.elements.size.value, P = pf.elements.pet.checked, n = 0;
      $$('#plist .pcard').forEach(function (c) {
        var ok = (!L || +c.dataset.light <= +L) && (!C || c.dataset.care === C) && (!P || c.dataset.pet === '1') && (!S || (S === 'trailing' ? c.dataset.habit === 'trailing' : c.dataset.size === S));
        c.hidden = !ok; if (ok) n++;
      });
      $('#pcount').textContent = n + (n === 1 ? ' plant' : ' plants'); $('#pempty').hidden = n > 0;
      var u = new URLSearchParams(); if (L) u.set('light', L); if (C) u.set('care', C); if (S) u.set('size', S); if (P) u.set('pet', 1);
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
    };
    pf.addEventListener('change', function () { run(); ev('tool_use', { tool_name: 'plant_filter' }); }); run();
  }

  /* ---- plant doctor ---- */
  var docB = $$('[data-doc]');
  if (docB.length) {
    var show = function (id, scroll) { docB.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.doc === id); }); $$('[data-docres]').forEach(function (r) { r.classList.toggle('show', r.dataset.docres === id); }); var el = d.getElementById(id); if (el && scroll) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    docB.forEach(function (b) { b.addEventListener('click', function () { history.replaceState(null, '', '#' + b.dataset.doc); show(b.dataset.doc, true); ev('tool_use', { tool_name: 'plant_doctor', symptom: b.dataset.doc }); }); });
    if (location.hash) show(location.hash.slice(1), true);
  }

  /* ---- light meter ---- */
  var lm = $('#lm');
  if (lm && w.FW_LM) {
    var LV = { 3: ['Bright', 'Great for monstera, fiddle leaf fig, bird of paradise, succulents and most flowering plants.'], 2: ['Medium', 'Good for pothos, philodendron, calathea, prayer plant, peperomia and many ferns.'], 1: ['Low', 'Choose tolerant plants such as snake plant, ZZ plant, Chinese evergreen and parlor palm — or add a grow light.'] };
    var calc = function () {
      var f = lm.elements, dir = f.dir.value, dist = +f.dist.value;
      var base = { S: 4, W: 3.6, E: 3.2, N: 2.2, X: 0.6 }[dir];
      var s = base - dist * 0.9 - (f.sheer.checked ? 0.5 : 0) - (f.shade.checked ? 0.8 : 0);
      var lvl = s >= 2.7 ? 3 : s >= 1.5 ? 2 : 1;
      $('#lmout').innerHTML = '<div class="lvl">' + LV[lvl][0] + ' light</div><div><p>' + LV[lvl][1] + '</p>' + (dir === 'S' || dir === 'W' ? (dist === 0 ? '<p>Expect direct sun on the sill: fine for succulents, but move foliage plants back a little in summer.</p>' : '') : '') + '</div>';
      var list = w.FW_LM.filter(function (p) { return p.l <= lvl && (!f.pet.checked || p.p) && (lvl < 3 || p.l >= 2 || true); });
      list.sort(function (a, b) { return Math.abs(lvl - a.l) - Math.abs(lvl - b.l); });
      $('#lmres').innerHTML = list.map(function (p) { return '<a class="pcard" href="/plants/' + p.s + '"><div class="pimg"><img src="' + p.i + '" alt="' + p.n + '" loading="lazy" width="400" height="460"></div><div class="pbody"><h3>' + p.n + '</h3><div class="chips">' + (p.l === lvl ? '<span class="chip chip-ok">Ideal</span>' : '<span class="chip">Tolerates</span>') + (p.p ? '<span class="chip chip-ok">Pet-safe</span>' : '') + '</div></div></a>'; }).join('');
    };
    lm.addEventListener('change', function () { calc(); ev('tool_use', { tool_name: 'light_meter' }); }); calc();
  }

  /* ---- compare ---- */
  var cf = $('#cmp');
  if (cf && w.FW_CMP) {
    var sp2 = new URLSearchParams(location.search), keys = Object.keys(w.FW_CMP);
    cf.elements.a.value = sp2.get('a') && w.FW_CMP[sp2.get('a')] ? sp2.get('a') : keys[0];
    cf.elements.b.value = sp2.get('b') && w.FW_CMP[sp2.get('b')] ? sp2.get('b') : (cf.elements.a.value === 'golden-pothos' ? 'philodendron-hederaceum' : 'golden-pothos');
    if (sp2.get('c')) cf.elements.c.value = sp2.get('c');
    var draw = function () {
      var sel = [cf.elements.a.value, cf.elements.b.value, cf.elements.c.value].filter(Boolean).map(function (s) { return [s, w.FW_CMP[s]]; });
      var h = '<thead><tr><th></th>' + sel.map(function (x) { return '<th><img src="' + x[1].i + '" alt="' + x[1].n + '"><a href="/plants/' + x[0] + '">' + x[1].n + '</a><br><small><em>' + x[1].sc + '</em></small></th>'; }).join('') + '</tr></thead><tbody>';
      w.FW_CMP_LABELS.forEach(function (lab, i) { h += '<tr><th scope="row">' + lab + '</th>' + sel.map(function (x) { return '<td>' + x[1].r[i] + '</td>'; }).join('') + '</tr>'; });
      $('#cmpt').innerHTML = h + '</tbody>';
      history.replaceState(null, '', location.pathname + '?' + sel.map(function (x, i) { return 'abc'[i] + '=' + x[0]; }).join('&'));
    };
    cf.addEventListener('change', function () { draw(); ev('tool_use', { tool_name: 'compare' }); }); draw();
  }

  /* ---- my plants page ---- */
  var ml = $('#mylist');
  if (ml && w.FW_MY) {
    var day = 864e5, today = new Date(new Date().toISOString().slice(0, 10));
    var interval = function (s) { var p = w.FW_MY[s], S = w.FW_STATE; return S ? (S.grow ? p.d : p.w) : p.d; };
    var paint = function () {
      var l = load();
      if (!l.length) { ml.innerHTML = '<div class="panel"><p>No plants yet. Add one above, or tap <b>Add to My Plants</b> on any plant page.</p></div>'; return; }
      l.forEach(function (x) { x.next = new Date(new Date(x.last).getTime() + interval(x.s) * day); });
      l.sort(function (a, b) { return a.next - b.next; });
      ml.innerHTML = l.map(function (x) {
        var p = w.FW_MY[x.s], diff = Math.round((x.next - today) / day);
        var when = diff <= 0 ? '<p class="due">Check soil today</p>' : '<p>Next check in ' + diff + ' day' + (diff > 1 ? 's' : '') + '</p>';
        return '<div class="myitem"><img src="' + p.i + '" alt="' + p.n + '"><div><h3><a href="/plants/' + x.s + '">' + (x.nick || p.n) + '</a></h3><p>' + (x.nick ? p.n + ' · ' : '') + p.t + ' · every ~' + interval(x.s) + ' days</p>' + when + '</div><div class="btns"><button class="btn btn-pri" data-w="' + x.s + '">Watered</button><button class="btn" data-r="' + x.s + '">Remove</button></div></div>';
      }).join('');
    };
    ml.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var l = load();
      if (b.dataset.w) { l.forEach(function (x) { if (x.s === b.dataset.w) x.last = new Date().toISOString().slice(0, 10); }); toast('Nice. Next check scheduled.'); ev('tool_use', { tool_name: 'my_plants_watered' }); }
      if (b.dataset.r) { l = l.filter(function (x) { return x.s !== b.dataset.r; }); }
      save(l); paint();
    });
    $('#myadd').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target, l = load(); l.push({ s: f.s.value, nick: f.nick.value.trim(), last: new Date().toISOString().slice(0, 10) }); f.nick.value = ''; save(l); paint(); toast('Added'); ev('add_my_plant', { plant: f.s.value }); });
    $('#myclear').addEventListener('click', function () { if (load().length) { save([]); paint(); } });
    $('#myics').addEventListener('click', function () {
      var l = load(); if (!l.length) { toast('Add a plant first'); return; }
      var pad = function (n) { return (n < 10 ? '0' : '') + n; }, fmt = function (dt) { return dt.getFullYear() + pad(dt.getMonth() + 1) + pad(dt.getDate()); };
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Frondwise//My Plants//EN'];
      l.forEach(function (x) { var p = w.FW_MY[x.s], start = new Date(new Date(x.last).getTime() + interval(x.s) * day); ics.push('BEGIN:VEVENT', 'UID:' + x.s + '-' + Date.now() + '@frondwise.com', 'DTSTAMP:' + fmt(new Date()) + 'T090000Z', 'DTSTART;VALUE=DATE:' + fmt(start), 'RRULE:FREQ=DAILY;INTERVAL=' + interval(x.s), 'SUMMARY:Check soil: ' + (x.nick || p.n), 'DESCRIPTION:' + p.t + '. Water only if the soil has dried to the right depth. https://frondwise.com/plants/' + x.s, 'END:VEVENT'); });
      ics.push('END:VCALENDAR');
      var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([ics.join('\r\n')], { type: 'text/calendar' })); a.download = 'frondwise-my-plants.ics'; a.click(); ev('tool_use', { tool_name: 'my_plants_ics' });
    });
    paint();
  }
})();

