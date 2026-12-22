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
    var interval = function (s) { var m = new Date().getMonth(); var p = w.FW_MY[s]; return (m >= 10 || m <= 1) ? p.w : p.d; };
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
