(function () {
  var cards = [].slice.call(document.querySelectorAll('.card'));
  var groups = [].slice.call(document.querySelectorAll('.group'));
  var tiles = document.getElementById('tiles');
  var crumb = document.getElementById('crumb');
  var q = document.getElementById('q');
  var hint = document.getElementById('hint');
  var root = document.documentElement;

  /* ---- card behaviour ---- */
  cards.forEach(function (card) {
    var head = card.querySelector('.head');
    var body = card.querySelector('.body');
    head.addEventListener('click', function () {
      var open = head.getAttribute('aria-expanded') === 'true';
      head.setAttribute('aria-expanded', open ? 'false' : 'true');
      body.hidden = open;
    });
    var voice = card.querySelector('.voice');
    if (voice) {
      voice.addEventListener('click', function () {
        var audio = card.querySelector('.audio');
        if (!audio.src) audio.src = voice.getAttribute('data-src');
        if (audio.hidden) { audio.hidden = false; audio.play().catch(function () {}); }
        else if (audio.paused) { audio.play().catch(function () {}); }
        else { audio.pause(); }
      });
    }
  });

  function setOpen(card, open) {
    var head = card.querySelector('.head');
    var body = card.querySelector('.body');
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.hidden = !open;
  }

  /* ---- routing ---- */
  function parse() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var p = h.split('/').filter(Boolean);
    if (p[0] === 's' && p[1]) {
      return p[2] ? { v: 'lecture', sub: p[1], id: p[2] } : { v: 'subject', sub: p[1] };
    }
    return { v: 'home' };
  }

  function subName(group) {
    var el = group.querySelector('.ghead span');
    return el ? el.textContent : group.getAttribute('data-sub');
  }

  function crumbLink(label, href) {
    var a = document.createElement('a');
    a.textContent = label;
    a.href = href;
    return a;
  }

  function drawCrumb(r) {
    if (r.v === 'home') { crumb.hidden = true; crumb.innerHTML = ''; return; }
    var group = groups.filter(function (g) { return g.getAttribute('data-sub') === r.sub; })[0];
    crumb.hidden = false;
    crumb.innerHTML = '';
    crumb.appendChild(crumbLink('الكل', '#/'));
    function sep() {
      var s = document.createElement('span');
      s.className = 'crumb-sep';
      s.textContent = '/';
      crumb.appendChild(s);
    }
    if (r.v === 'subject') {
      sep();
      var b = document.createElement('b');
      b.textContent = group ? subName(group) : r.sub;
      crumb.appendChild(b);
      return;
    }
    sep();
    crumb.appendChild(crumbLink(group ? subName(group) : r.sub, '#/s/' + r.sub));
    sep();
    var card = cards.filter(function (c) { return c.getAttribute('data-id') === r.id; })[0];
    var eb = card ? card.querySelector('.eyebrow') : null;
    var b2 = document.createElement('b');
    b2.textContent = eb ? eb.textContent : 'محاضرة';
    crumb.appendChild(b2);
  }

  function render() {
    var r = parse();
    var term = (q.value || '').trim().toLowerCase();
    var shown = 0;

    tiles.hidden = !(r.v === 'home' && !term);

    groups.forEach(function (group) {
      var sub = group.getAttribute('data-sub');
      var subOk = r.v === 'home' ? Boolean(term) : sub === r.sub;
      var any = 0;
      [].slice.call(group.querySelectorAll('.card')).forEach(function (card) {
        var textOk = !term || (card.getAttribute('data-text') || '').toLowerCase().indexOf(term) !== -1;
        var vis = subOk && textOk;
        if (r.v === 'lecture') vis = vis && card.getAttribute('data-id') === r.id;
        card.hidden = !vis;
        if (vis) {
          any++;
          if (r.v === 'lecture') setOpen(card, true);
        }
      });
      group.hidden = any === 0;
      shown += any;
    });

    [].slice.call(document.querySelectorAll('.subnav-i')).forEach(function (a) {
      var href = a.getAttribute('href');
      var on = href === '#/' ? r.v === 'home' : href === '#/s/' + r.sub;
      if (on) {
        a.setAttribute('aria-current', 'page');
        var nav = document.getElementById('subnav');
        if (nav) {
          var nr = nav.getBoundingClientRect(), ar2 = a.getBoundingClientRect();
          if (ar2.left < nr.left || ar2.right > nr.right) {
            nav.scrollLeft += (ar2.left - nr.left) - (nr.width - ar2.width) / 2;
          }
        }
      } else a.removeAttribute('aria-current');
    });

    drawCrumb(r);

    if (term) {
      hint.hidden = false;
      hint.textContent = shown ? (shown + ' محاضرة فيها «' + q.value.trim() + '»') : ('مفيش حاجة فيها «' + q.value.trim() + '»');
    } else {
      hint.hidden = true;
    }
  }

  q.addEventListener('input', render);
  window.addEventListener('hashchange', function () { render(); track(); });

  /* ---- analytics: count each SPA route as its own path ---- */
  var trackTries = 0;
  function track() {
    try {
      var h = (location.hash || '').replace(/^#\/?/, '');
      var path = h ? '/docpearls/' + h : '/docpearls/';
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(function (props) {
          props.url = path;
          props.title = document.title;
          return props;
        });
      } else if (trackTries < 20) {
        trackTries++;
        setTimeout(track, 250);
      }
    } catch (e) {}
  }

  /* ---- theme ---- */
  var themeBtn = document.getElementById('theme');
  function paint() {
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.textContent = dark ? '☀️ فاتح' : '🌙 غامق';
  }
  themeBtn.addEventListener('click', function () {
    try { localStorage.setItem('dp-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); } catch (e) {}
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    paint();
  });
  paint();

  render();
  track();
})();

/* ---- latest note (welcome card) ---- */
(function () {
  var MONTHS = { 'يناير':1,'فبراير':2,'مارس':3,'أبريل':4,'ابريل':4,'مايو':5,'يونيو':6,'يوليو':7,'أغسطس':8,'اغسطس':8,'سبتمبر':9,'أكتوبر':10,'اكتوبر':10,'نوفمبر':11,'ديسمبر':12 };
  function en(s) { return String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); }

  var best = null, bestKey = -1;
  [].slice.call(document.querySelectorAll('.card')).forEach(function (card, i) {
    var meta = card.querySelector('.meta');
    if (!meta || !/نقطة/.test(meta.textContent)) return;
    var pt = card.querySelector('.ptext');
    if (!pt || !pt.textContent.trim()) return;
    var date = null;
    [].slice.call(meta.querySelectorAll('.chip')).forEach(function (c) {
      var t = (c.textContent || '').trim();
      var m = /^([0-9]{1,2})\s+(\S+)$/.exec(en(t));
      if (m && MONTHS[m[2]]) date = { d: +m[1], mo: MONTHS[m[2]], text: t };
    });
    if (!date) return;
    var key = ((date.mo >= 9 ? date.mo : date.mo + 12) * 100 + date.d) * 1000 + i;
    if (key > bestKey) { bestKey = key; best = { card: card, date: date, pt: pt }; }
  });
  if (!best) return;

  var id = best.card.getAttribute('data-id');
  var sub = best.card.getAttribute('data-sub');
  var key2 = 'dp-latest-dismissed';
  var stamp = id + '|' + best.date.mo + '-' + best.date.d;
  try { if (localStorage.getItem(key2) === stamp) return; } catch (e) {}

  var css = ''
    + '.latest{position:fixed;inset-inline-start:14px;bottom:14px;z-index:60;max-width:340px;'
    + 'background:var(--card);border:1px solid var(--gold);border-radius:14px;padding:12px 14px;'
    + 'box-shadow:0 10px 28px rgba(43,36,22,.16);color:var(--ink);font-size:14px;'
    + 'animation:latestIn .28s cubic-bezier(.2,.7,.2,1) both}'
    + '@keyframes latestIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'
    + '.latest-x{position:absolute;inset-inline-end:4px;top:2px;background:none;border:0;font:inherit;'
    + 'font-size:20px;line-height:1;color:var(--meta);cursor:pointer;padding:4px 9px;border-radius:9px}'
    + '.latest-x:hover{background:var(--chip);color:var(--ink)}'
    + '.latest-k{margin:0 0 5px;display:flex;gap:7px;align-items:center;font-size:11.5px;font-weight:700;'
    + 'letter-spacing:.6px;color:var(--gold-soft)}'
    + '.latest-d{font-weight:600;letter-spacing:0;color:var(--meta)}'
    + '.latest-t{margin:0 0 6px;font-size:13px;line-height:1.5;color:var(--soft)}'
    + '.latest-p{margin:0 0 9px;line-height:1.65;display:-webkit-box;-webkit-line-clamp:4;'
    + '-webkit-box-orient:vertical;overflow:hidden}'
    + '.latest-a{font-size:13px;font-weight:700;color:var(--gold-soft);text-decoration:none;'
    + 'border-bottom:1px solid var(--border);padding-bottom:1px}'
    + '.latest-a:hover{border-bottom-color:var(--gold)}'
    + 'body.has-latest{padding-bottom:170px}'
    + '@media (max-width:640px){.latest{inset-inline:12px;max-width:none;bottom:12px;font-size:13.5px}'
    + 'body.has-latest{padding-bottom:190px}}'
    + '@media (prefers-reduced-motion:reduce){.latest{animation:none}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var el = document.createElement('aside');
  el.className = 'latest';
  el.setAttribute('aria-label', 'آخر تنبيه');

  var x = document.createElement('button');
  x.className = 'latest-x'; x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.textContent = '×';

  var k = document.createElement('p');
  k.className = 'latest-k';
  k.appendChild(document.createTextNode('آخر تنبيه'));
  var d = document.createElement('span');
  d.className = 'latest-d'; d.textContent = best.date.text;
  k.appendChild(d);

  var t = document.createElement('p');
  t.className = 'latest-t';
  var group = document.querySelector('.group[data-sub="' + sub + '"] .ghead span');
  var eb = best.card.querySelector('.eyebrow');
  var ti = best.card.querySelector('.title');
  t.textContent = [group ? group.textContent : '', eb ? eb.textContent : '', ti ? ti.textContent : '']
    .filter(Boolean).join(' · ');

  var p = document.createElement('p');
  p.className = 'latest-p';
  p.innerHTML = best.pt.innerHTML;

  var a = document.createElement('a');
  a.className = 'latest-a';
  a.href = '#/s/' + sub + '/' + id;
  a.textContent = 'افتح المحاضرة';

  /* an explicit update note, when the page carries one, wins over the newest card */
  var noteEl = document.getElementById('latest-note');
  if (noteEl) {
    var ds = noteEl.dataset || {};
    if (ds.date) d.textContent = ds.date;
    if (ds.title) t.textContent = ds.title;
    if (ds.text) p.innerHTML = ds.text;
    if (ds.href) { a.href = ds.href; a.textContent = ds.label || a.textContent; }
  }

  el.appendChild(x); el.appendChild(k); el.appendChild(t); el.appendChild(p); el.appendChild(a);
  document.body.appendChild(el);
  document.body.classList.add('has-latest');

  x.addEventListener('click', function () {
    try { localStorage.setItem(key2, stamp); } catch (e) {}
    el.parentNode && el.parentNode.removeChild(el);
    document.body.classList.remove('has-latest');
  });
})();

/* ---- update note (explicit, from #latest-note) ---- */
(function () {
  try {
    var n = document.getElementById('latest-note');
    if (!n || !n.dataset) return;
    if (document.querySelector('.latest')) return;
    var ds = n.dataset;
    var key = 'dp-latest-note';
    var stamp = (ds.date || '') + '|' + (ds.title || '');
    try { if (localStorage.getItem(key) === stamp) return; } catch (e) {}

    var css = document.getElementById('latest-css');
    if (!css) {
      css = document.createElement('style');
      css.id = 'latest-css';
      css.textContent = ''
        + '.latest{position:fixed;inset-inline-start:14px;bottom:14px;z-index:60;max-width:340px;'
        + 'background:var(--card);border:1px solid var(--gold);border-radius:14px;padding:12px 14px;'
        + 'box-shadow:0 10px 28px rgba(43,36,22,.16);color:var(--ink);font-size:14px}'
        + '.latest-x{position:absolute;inset-inline-end:4px;top:2px;background:none;border:0;font:inherit;'
        + 'font-size:20px;line-height:1;color:var(--meta);cursor:pointer;padding:4px 9px;border-radius:9px}'
        + '.latest-x:hover{background:var(--chip);color:var(--ink)}'
        + '.latest-k{margin:0 0 5px;display:flex;gap:7px;align-items:center;font-size:11.5px;font-weight:700;'
        + 'letter-spacing:.6px;color:var(--gold-soft)}'
        + '.latest-d{font-weight:600;letter-spacing:0;color:var(--meta)}'
        + '.latest-t{margin:0 0 6px;font-size:13px;line-height:1.5;color:var(--soft)}'
        + '.latest-p{margin:0 0 9px;line-height:1.65}'
        + '.latest-a{font-size:13px;font-weight:700;color:var(--gold-soft);text-decoration:none;'
        + 'border-bottom:1px solid var(--border);padding-bottom:1px}'
        + 'body.has-latest{padding-bottom:170px}';
      document.head.appendChild(css);
    }

    var el = document.createElement('aside');
    el.className = 'latest';
    el.setAttribute('aria-label', 'آخر تنبيه');

    var x = document.createElement('button');
    x.className = 'latest-x'; x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.textContent = '×';

    var k = document.createElement('p');
    k.className = 'latest-k';
    k.appendChild(document.createTextNode('آخر تنبيه'));
    var d = document.createElement('span');
    d.className = 'latest-d'; d.textContent = ds.date || '';
    k.appendChild(d);

    var t = document.createElement('p');
    t.className = 'latest-t';
    t.textContent = ds.title || '';

    var p = document.createElement('p');
    p.className = 'latest-p';
    p.innerHTML = ds.text || '';

    var a = document.createElement('a');
    a.className = 'latest-a';
    a.href = ds.href || '#/';
    a.textContent = ds.label || 'افتح';

    el.appendChild(x); el.appendChild(k); el.appendChild(t); el.appendChild(p); el.appendChild(a);
    document.body.appendChild(el);
    document.body.classList.add('has-latest');

    x.addEventListener('click', function () {
      try { localStorage.setItem(key, stamp); } catch (e) {}
      if (el.parentNode) el.parentNode.removeChild(el);
      document.body.classList.remove('has-latest');
    });
  } catch (e) {}
})();
