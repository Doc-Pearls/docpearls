(function () {
  var cards = [].slice.call(document.querySelectorAll('.card'));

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

  var chips = [].slice.call(document.querySelectorAll('.chipbtn'));
  var groups = [].slice.call(document.querySelectorAll('.group'));
  var q = document.getElementById('q');
  var hint = document.getElementById('hint');
  var activeSub = 'all';

  function apply() {
    var term = (q.value || '').trim().toLowerCase();
    var shown = 0;
    groups.forEach(function (group) {
      var sub = group.getAttribute('data-sub');
      var subOk = activeSub === 'all' || activeSub === sub;
      var any = 0;
      [].slice.call(group.querySelectorAll('.card')).forEach(function (card) {
        var textOk = !term || (card.getAttribute('data-text') || '').toLowerCase().indexOf(term) !== -1;
        var vis = subOk && textOk;
        card.hidden = !vis;
        if (vis) any++;
      });
      group.hidden = any === 0;
      shown += any;
    });
    if (term) {
      hint.hidden = false;
      hint.textContent = shown ? (shown + ' محاضرة فيها «' + q.value.trim() + '»') : ('مفيش حاجة فيها «' + q.value.trim() + '»');
    } else {
      hint.hidden = true;
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      activeSub = chip.getAttribute('data-sub');
      apply();
    });
  });
  q.addEventListener('input', apply);

  var themeBtn = document.getElementById('theme');
  var root = document.documentElement;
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
})();
