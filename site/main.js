// Reveals each diagram, picture and the run's log once, as it scrolls into view,
// and counts the hero figures up once. The class "motion" is set in the page head
// only when the reader allows motion; without it the page is static and complete.
// Theme button: light by default, dark on request, remembered for the next visit.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');
  var meta = document.querySelector('meta[name=theme-color]');
  if (!btn) return;
  function apply(dark) {
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    if (meta) meta.content = dark ? '#1f1d1a' : '#f6f3ed';
    // Console snapshots come in a light and a dark file: follow the page theme.
    document.querySelectorAll('.console-frame[src]').forEach(function (f) {
      f.src = 'console/' + f.getAttribute('data-screen') + (dark ? '.dark' : '.light') + '.html';
    });
  }
  apply(root.getAttribute('data-theme') === 'dark');
  btn.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    apply(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });
})();

(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion') || !('IntersectionObserver' in window)) {
    root.classList.remove('motion');
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // Count-up: the final value is already in the page, so screen readers and
  // no-script readers get it as is. Runs once, about 0.9 s, ease-out.
  var fmt = new Intl.NumberFormat('en-US');
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var start = null;
    var dur = 900;
    function step(t) {
      if (start === null) start = t;
      var k = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt.format(Math.round(end * eased));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counter = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        countUp(entry.target);
        counter.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(function (el) { counter.observe(el); });
})();

// Console tabs: arrow keys move between tabs, Home and End jump to the ends.
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tablist [role="tab"]'));
  if (!tabs.length) return;
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) t.removeAttribute('tabindex'); else t.setAttribute('tabindex', '-1');
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) {
        panel.hidden = !on;
        // A snapshot loads only when its tab is first shown.
        var frame = panel.querySelector('.console-frame');
        if (on && frame && !frame.hasAttribute('src')) {
          var dark = document.documentElement.getAttribute('data-theme') === 'dark';
          frame.src = 'console/' + frame.getAttribute('data-screen') + (dark ? '.dark' : '.light') + '.html';
        }
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(tabs[n], true); }
    });
  });
  // Links elsewhere on the page can open a given screen.
  document.querySelectorAll('a[data-tab]').forEach(function (a) {
    a.addEventListener('click', function () {
      var tab = document.getElementById('tab-' + a.getAttribute('data-tab'));
      if (tab) select(tab, false);
    });
  });
})();

// Request flow: the legend shows the steps where an agent, a code check or a person decides.
(function () {
  var fig = document.querySelector('#flow .diagram');
  if (!fig) return;
  var buttons = Array.prototype.slice.call(document.querySelectorAll('#flow .legend button'));
  var pinned = null;
  function show(who) {
    fig.classList.remove('f-agent', 'f-check', 'f-person', 'focusing');
    if (who) fig.classList.add('focusing', 'f-' + who);
  }
  buttons.forEach(function (b) {
    var who = b.getAttribute('data-who');
    b.addEventListener('click', function () {
      pinned = pinned === who ? null : who;
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-who') === pinned ? 'true' : 'false'); });
      show(pinned);
    });
    b.addEventListener('mouseenter', function () { show(who); });
    b.addEventListener('mouseleave', function () { show(pinned); });
  });

  var motion = document.documentElement.classList.contains('motion');
  if (!motion) { fig.classList.add('settled'); return; }
  if (!('IntersectionObserver' in window)) { fig.classList.add('settled'); return; }
  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    setTimeout(function () { fig.classList.add('settled'); }, 1500);
  }, { threshold: 0.4 });
  io.observe(fig);
})();

// Architecture: the zone buttons show one zone.
(function () {
  var fig = document.querySelector('#architecture .diagram');
  if (!fig) return;
  var buttons = Array.prototype.slice.call(document.querySelectorAll('#architecture .legend button'));
  var pinned = null;
  function show(z) {
    fig.classList.remove('z-host', 'z-guest', 'z-gh');
    if (z) fig.classList.add('z-' + z);
  }
  buttons.forEach(function (b) {
    var z = b.getAttribute('data-zone');
    b.addEventListener('click', function () {
      pinned = pinned === z ? null : z;
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-zone') === pinned ? 'true' : 'false'); });
      show(pinned);
    });
    b.addEventListener('mouseenter', function () { show(z); });
    b.addEventListener('mouseleave', function () { show(pinned); });
  });
  if (!document.documentElement.classList.contains('motion')) { fig.classList.add('settled'); return; }
  if (!('IntersectionObserver' in window)) { fig.classList.add('settled'); return; }
  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    setTimeout(function () { fig.classList.add('settled'); }, 1600);
  }, { threshold: 0.4 });
  io.observe(fig);
})();

// Lessons: on wide screens, a list of the seven on the left and the selected one on
// the right. On narrow screens, and without script, all seven are shown in turn.
(function () {
  var view = document.querySelector('.lesson-view');
  if (!view) return;
  var tabs = Array.prototype.slice.call(view.querySelectorAll('[role="tab"]'));
  view.classList.add('is-tabs');
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) t.removeAttribute('tabindex'); else t.setAttribute('tabindex', '-1');
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.classList.toggle('on', on);
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(tabs[n], true); }
    });
  });
})();

// Scroll: blocks come in from below and go out upward, tied to the scroll position.
(function () {
  if (!document.documentElement.classList.contains('motion')) return;
  var els = Array.prototype.slice.call(document.querySelectorAll(
    'main .wrap > *, .hero-copy, .decider-card'
  )).filter(function (el) { return !el.classList.contains('hero-in'); });
  els.forEach(function (el) { el.classList.add('fx'); });
  var vh = window.innerHeight;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  var ticking = false;
  function update() {
    ticking = false;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var r = el.getBoundingClientRect();
      // Untransformed position: undo the shift applied last frame.
      var shift = parseFloat(el.style.getPropertyValue('--y')) || 0;
      var top = r.top - shift, bottom = r.bottom - shift;
      var enter = ease(clamp((vh - top) / (vh * 0.28)));      // 0 below the screen, 1 once a quarter in
      var leave = clamp((vh * 0.22 - bottom) / (vh * 0.22));   // 0 on screen, 1 once its end has gone up
      var o = Math.min(enter, 1 - leave);
      var y = (1 - enter) * 56 - leave * 40;
      var sc = 1 - leave * 0.04;
      el.style.setProperty('--o', o.toFixed(3));
      el.style.setProperty('--y', y.toFixed(1) + 'px');
      el.style.setProperty('--s', sc.toFixed(4));
    }
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; request(); });
  update();
})();
