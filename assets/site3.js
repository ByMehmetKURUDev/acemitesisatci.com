/* Sürüm 3 etkileşimleri: yumuşak kaydırma (Lenis), sahneye bağlı kaydırma (GSAP ScrollTrigger),
   film bölümleri, çizimle açılan tesisat planı, açılış yazısı, footer ışığı, isteğe bağlı ortam sesi. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var film = document.getElementById('film');
  var api = window.__film = window.__film || { progress: 0 };
  var hasG = window.gsap && window.ScrollTrigger;
  if (hasG) gsap.registerPlugin(ScrollTrigger);

  /* ---- yumuşak kaydırma ---- */
  var lenis = null;
  if (!reduce && window.Lenis && hasG) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function go(y) { if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var el = document.querySelector(id); if (!el) return;
      e.preventDefault(); go(el.getBoundingClientRect().top + scrollY - 70);
    });
  });

  /* ---- film ilerlemesi ---- */
  if (film) {
    var chaps = film.querySelectorAll('.chap'), dots = document.querySelectorAll('.rail button');
    var ring = document.querySelector('.rail .ring circle.p'), C = ring ? 2 * Math.PI * ring.r.baseVal.value : 0;
    if (ring) { ring.style.strokeDasharray = C; }
    function upd() {
      var r = film.getBoundingClientRect(), span = film.offsetHeight - innerHeight;
      var p = Math.max(0, Math.min(1, -r.top / span));
      api.progress = p;
      if (ring) ring.style.strokeDashoffset = C * (1 - p);
      document.body.classList.toggle('in-film', r.bottom > innerHeight * 0.5);
    }
    if (hasG) ScrollTrigger.create({ trigger: film, start: 'top top', end: 'bottom bottom', onUpdate: upd, onRefresh: upd });
    addEventListener('scroll', upd, { passive: true }); upd();
    api.onStage = function (s) {
      chaps.forEach(function (c) { c.classList.toggle('on', +c.dataset.s === s); });
      dots.forEach(function (d) { d.classList.toggle('on', +d.dataset.s === s); d.setAttribute('aria-current', +d.dataset.s === s ? 'step' : 'false'); });
      blip(s);
    };
    // 3D yüklenene kadar (ya da hiç yüklenemezse) bölüm yazıları kaydırmayla değişsin
    var lastS = 0;
    addEventListener('scroll', function () {
      if (film.classList.contains('gl')) return;
      var s = Math.round(api.progress * 4); if (s !== lastS) { lastS = s; api.onStage(s); }
    }, { passive: true });
    // 3D sahne ilk etkileşimde yüklenir: ilk açılış hızlı kalır, poster görüntüsü yerini tutar
    var loaded = false, evs = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'];
    function load3d() {
      if (loaded) return; loaded = true;
      evs.forEach(function (e) { removeEventListener(e, load3d); });
      var f = document.createElement('script'); f.src = film.dataset.film; document.body.appendChild(f); // three.js'i film.js yükler
    }
    evs.forEach(function (e) { addEventListener(e, load3d, { passive: true }); });
    api.onStage(0);
    dots.forEach(function (d) {
      d.addEventListener('click', function () {
        var span = film.offsetHeight - innerHeight;
        go(film.offsetTop + span * (+d.dataset.s / 4) + 2);
      });
    });
  }


  /* ---- tesisat planı: kaydırdıkça çizilir (kurulum boşta yapılır, ilk açılışı yavaşlatmasın) ---- */
  function idle(fn) { (window.requestIdleCallback || function (f) { setTimeout(f, 1); })(fn, { timeout: 1200 }); }
  idle(function () {
  var plan = document.querySelector('.plan svg');
  if (plan && hasG && !reduce) {
    var layers = ['walls', 'supply', 'drain', 'heat', 'leak'];
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.plan', start: 'top top', end: '+=260%', scrub: 0.6, pin: '.plan .pinwrap' } });
    var steps = document.querySelectorAll('.plan .steps li');
    function setStep(i) { steps.forEach(function (s, k) { s.classList.toggle('on', k === i); }); }
    layers.forEach(function (name, i) {
      var g = plan.querySelectorAll('.' + name + ' path, .' + name + ' line, .' + name + ' rect, .' + name + ' polyline, .' + name + ' circle');
      g.forEach(function (el) {
        var L = el.getTotalLength ? el.getTotalLength() : 400; el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
      });
      tl.to(g, { strokeDashoffset: 0, duration: 1, ease: 'none', stagger: 0.04 }, i);
      tl.fromTo(plan.querySelectorAll('.' + name + ' .lab'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, i + 0.7);
    });
    tl.to({}, { duration: 0.6 });
    tl.eventCallback('onUpdate', function () { setStep(Math.min(4, Math.floor(tl.time()))); });
    setStep(0);
  }

    ScrollTrigger.refresh();
  });
  /* ---- bölüm girişleri ---- */
  if (hasG && !reduce) {
    gsap.utils.toArray('.rv').forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) return; // ilk ekrandakiler hemen görünsün
      gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.utils.toArray('.big .ln > span').forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) return;
      gsap.from(el, { yPercent: 105, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
  }

  /* bölümler çizildikçe yükseklikler değişir; tetik noktalarını güncel tut */
  if (hasG && window.ResizeObserver) {
    var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { ScrollTrigger.refresh(); }, 200); }).observe(document.body);
  }

  /* ---- hizmet satırları: imleçte ikon takip ---- */
  if (fine) document.querySelectorAll('.svc li').forEach(function (li) {
    li.addEventListener('pointermove', function (e) {
      var r = li.getBoundingClientRect(); li.style.setProperty('--x', (e.clientX - r.left) + 'px');
    });
  });

  /* ---- footer ışığı ---- */
  var foot = document.querySelector('.foot');
  if (foot && fine) foot.addEventListener('pointermove', function (e) {
    var r = foot.getBoundingClientRect();
    foot.style.setProperty('--fx', (e.clientX - r.left) + 'px'); foot.style.setProperty('--fy', (e.clientY - r.top) + 'px');
  });

  /* ---- ses (varsayılan kapalı): akan su ve geçişte damla ---- */
  var ac = null, gain = null, soundOn = false, btn = document.querySelector('.sound');
  function startAudio() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    var len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.15; lg.gain.value = 250; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    gain = ac.createGain(); gain.gain.value = 0;
    src.connect(lp); lp.connect(gain); gain.connect(ac.destination); src.start();
  }
  function blip(s) {
    if (!soundOn || !ac) return;
    var o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(1100 - s * 90, n); o.frequency.exponentialRampToValueAtTime(380, n + 0.18);
    g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(0.12, n + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.35);
    o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + 0.4);
  }
  if (btn) btn.addEventListener('click', function () {
    if (!ac) startAudio();
    soundOn = !soundOn; ac.resume();
    gain.gain.setTargetAtTime(soundOn ? 0.05 : 0, ac.currentTime, 0.4);
    btn.setAttribute('aria-pressed', soundOn); btn.querySelector('span').textContent = soundOn ? 'Ses açık' : 'Ses kapalı';
  });

  /* ---- Cloudflare Web Analytics: ilk etkileşimde ya da 10 sn sonra yüklenir, açılışın kritik zincirine girmez.
     Cloudflare otomatik eklemişse (panel ayarı "Enable") ikinci kez yüklenmez. ---- */
  var sayacEv = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'], sayacT = setTimeout(sayac, 10000);
  function sayac() {
    clearTimeout(sayacT); sayacEv.forEach(function (e) { removeEventListener(e, sayac); });
    if (location.hostname.indexOf('acemitesisatci.com') < 0 || document.querySelector('script[src*="cloudflareinsights.com"]')) return;
    var s = document.createElement('script'); s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', '{"token":"b2adc24d994e45068bbaf5eb5a0f197f"}'); document.body.appendChild(s);
  }
  sayacEv.forEach(function (e) { addEventListener(e, sayac, { passive: true }); });
})();
