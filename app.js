/* ============================================================
   صفحة حب — سكربت
   كلمة السر للعرض بس (حماية شكلية في المتصفح).
   ============================================================ */
(function () {
  'use strict';

  var PASSWORD = 'love2024';                 // ← كلمة السر
  var START = new Date(2025, 1, 14, 0, 0, 0); // ١٤ فبراير ٢٠٢٥

  var gate = document.getElementById('gate');
  var site = document.getElementById('site');
  var form = document.getElementById('gate-form');
  var pw = document.getElementById('pw');
  var err = document.getElementById('gate-error');
  var audio = document.getElementById('audio');

  /* ---------- قلوب طايرة ---------- */
  var HEART = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="COLOR"><path d="M12 21s-7.5-4.7-9.4-9A5.6 5.6 0 0 1 12 6.2 5.6 5.6 0 0 1 21.4 12C19.5 16.3 12 21 12 21z"/></svg>';
  function hearts(host, count) {
    if (!host) return;
    var colors = ['#c4606a', '#e7a3a3', '#d8a55c', '#ffffff', '#f4c1bd'];
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      s.innerHTML = HEART.replace('COLOR', colors[i % colors.length]);
      var sz = (12 + Math.random() * 16).toFixed(0) + 'px';
      s.style.width = sz; s.style.height = sz;
      s.style.insetInlineStart = (Math.random() * 92 + 2).toFixed(1) + '%';
      s.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
      s.style.animationDelay = (-Math.random() * 12).toFixed(1) + 's';
      host.appendChild(s);
    }
  }
  hearts(document.getElementById('gate-hearts'), 16);
  hearts(document.getElementById('hero-hearts'), 10);

  /* ---------- الفتح ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if ((pw.value || '').trim() === PASSWORD) {
      unlock();
    } else {
      err.textContent = 'كلمة السر مش مظبوطة، جرّب تاني';
      pw.classList.add('shake');
      setTimeout(function () { pw.classList.remove('shake'); }, 420);
      pw.select && pw.select();
    }
  });

  function unlock() {
    err.textContent = '';
    document.body.classList.remove('is-locked');
    gate.style.transition = 'opacity .5s ease, transform .5s ease';
    gate.style.opacity = '0';
    gate.style.transform = 'scale(1.03)';
    site.hidden = false;
    window.scrollTo(0, 0);
    setTimeout(function () { gate.remove(); }, 520);
    startTogether();
    observeReveals();
    confetti();
    tryPlay();
  }

  function tryPlay() {
    if (!audio) return;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ---------- عدّاد "مع بعض" ---------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  var els = {
    d: document.getElementById('t-d'),
    h: document.getElementById('t-h'),
    m: document.getElementById('t-m'),
    s: document.getElementById('t-s')
  };

  function startTogether() {
    function tick() {
      var diff = Math.max(0, Date.now() - START.getTime());
      var s = Math.floor(diff / 1000);
      if (els.d) els.d.textContent = Math.floor(s / 86400);
      if (els.h) els.h.textContent = pad(Math.floor(s % 86400 / 3600));
      if (els.m) els.m.textContent = pad(Math.floor(s % 3600 / 60));
      if (els.s) els.s.textContent = pad(s % 60);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- ظهور مع السكرول ---------- */
  function observeReveals() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* ---------- المشغل ---------- */
  var playBtn = document.getElementById('play');
  var bar = document.getElementById('bar');
  var fill = document.getElementById('bar-fill');
  var tCur = document.getElementById('t-cur');
  var tDur = document.getElementById('t-dur');

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    return Math.floor(sec / 60) + ':' + pad(Math.floor(sec % 60));
  }

  function paint() {
    var d = audio.duration || 0;
    var c = audio.currentTime || 0;
    var pct = d ? (c / d) * 100 : 0;
    if (fill) fill.style.width = pct + '%';
    if (bar) {
      bar.style.setProperty('--p', pct + '%');
      bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    if (tCur) tCur.textContent = fmt(c);
    if (tDur) tDur.textContent = fmt(d);
  }

  if (playBtn && audio) {
    playBtn.addEventListener('click', function () {
      if (audio.paused) audio.play().catch(function () {});
      else audio.pause();
    });
    audio.addEventListener('play', function () { playBtn.classList.add('is-playing'); playBtn.setAttribute('aria-label', 'إيقاف اللحن مؤقتًا'); });
    audio.addEventListener('pause', function () { playBtn.classList.remove('is-playing'); playBtn.setAttribute('aria-label', 'تشغيل اللحن'); });
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('loadedmetadata', paint);
    audio.addEventListener('ended', paint);
  }

  function seekFromEvent(clientX) {
    if (!bar || !audio || !audio.duration) return;
    var r = bar.getBoundingClientRect();
    var ratio = (r.right - clientX) / r.width;   // RTL
    ratio = Math.max(0, Math.min(1, ratio));
    audio.currentTime = ratio * audio.duration;
    paint();
  }

  if (bar && audio) {
    bar.addEventListener('pointerdown', function (e) {
      seekFromEvent(e.clientX);
      bar.setPointerCapture && bar.setPointerCapture(e.pointerId);
      var move = function (ev) { seekFromEvent(ev.clientX); };
      var up = function () {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
    });
    bar.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        var step = e.key === 'ArrowLeft' ? 5 : -5;
        audio.currentTime = Math.max(0, Math.min(audio.duration || 0, (audio.currentTime || 0) + step));
        paint();
      }
    });
  }

  /* ---------- كونفيتي قلوب ---------- */
  function confetti() {
    var cvs = document.getElementById('confetti');
    if (!cvs || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ctx = cvs.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = innerWidth * dpr; cvs.height = innerHeight * dpr;
    cvs.style.width = innerWidth + 'px'; cvs.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cvs.classList.add('on');
    var colors = ['#c4606a', '#e7a3a3', '#d8a55c', '#f4c1bd', '#ffffff'];
    var parts = [];
    for (var i = 0; i < 80; i++) {
      parts.push({
        x: innerWidth / 2 + (Math.random() - 0.5) * 120,
        y: innerHeight * 0.45 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 8,
        vy: -6 - Math.random() * 9,
        s: 4 + Math.random() * 6,
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        c: colors[(Math.random() * colors.length) | 0]
      });
    }
    var start = performance.now();
    var t0 = start;
    function frame(t) {
      var dt = Math.min(32, t - t0) / 16.67;
      t0 = t;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach(function (p) {
        p.vy += 0.3 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - (t - start) / 2600);
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.62);
        ctx.restore();
      });
      if (t - start < 2700) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); cvs.classList.remove('on'); }
    }
    requestAnimationFrame(frame);
  }
})();
