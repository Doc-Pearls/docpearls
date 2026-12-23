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
