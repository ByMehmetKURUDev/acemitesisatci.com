/* Tesisatçı Nusret, gerçekçi film: Blender Cycles'ta işlenmiş kareler (canvas.photo) kaydırmayla ilerler.
   Üstüne aynı kamera formülüyle iki canlı three.js katmanı oturur:
   canvas.base = termal tarama, damla, boru içi akış, robot, yağmur (saydam zemin); canvas.xray = röntgen merceği.
   Kamera yolu (KEYS/CTRL/camAt) blender/scene2.py içindekiyle birebir aynı olmalı; biri değişirse kareler yeniden işlenir.
   5 durak: dış cephe > duvar içindeki kaçak > bahçedeki gider ve robot > kombi ve petek > mahallenin üstü.
   Kaydırma: Lenis + GSAP ScrollTrigger (site3.js kurar, window.__film.progress'i besler). Three.js kareler başladıktan sonra yüklenir. */
(function () {
  var film = document.getElementById('film');
  if (!film) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var small = matchMedia('(max-width: 820px)').matches;
  var api = window.__film = window.__film || { progress: 0 };
  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function bump(s, c, w) { return clamp(1 - Math.abs(s - c) / w, 0, 1); }

  /* ---- kareler ---- */
  var SETS = { d: { per: 24, ar: 16 / 9, fov: 38, w: 1600, h: 900 }, m: { per: 16, ar: 0.5, fov: 52, w: 720, h: 1440 } };
  var pc = film.querySelector('canvas.photo'), g2 = pc.getContext('2d', { alpha: false });
  var VW = 1, VH = 1, mode = '', set, imgs, stills, gen = 0, dirty = 0, shown = null;
  var zoom = 1, ox = 0, oy = 0, E = 0;            // o an ekrandaki kare konumu (0..4)
  var base = film.dataset.frames, ver = film.dataset.fv;
  function url(n) { return base + mode + '/' + n + '.webp' + ver; }
  function loadSet() {
    var my = ++gen, N = set.per * 4, q = [], seen = {}, busy = 0;
    imgs = []; stills = []; shown = null;
    var lite = navigator.connection && navigator.connection.saveData;
    function add(k) { if (!seen[k]) { seen[k] = 1; q.push(k); } }
    var now = Math.round(clamp(api.progress, 0, 1) * 4); add('s' + now); add('s' + Math.min(4, now + 1));
    (lite ? [4] : [8, 4, 2, 1]).forEach(function (st) { for (var n = 0; n <= N; n += st) add(n); if (st === 4) for (var k = 0; k < 5; k++) add('s' + k); });
    function pump() {
      while (busy < 6 && q.length) {
        (function (k) {
          busy++; var im = new Image(); im.decoding = 'async';
          im.onload = function () { if (my !== gen) return; if (k[0] === 's') stills[+k.slice(1)] = im; else imgs[k] = im; dirty = 10; busy--; pump(); };
          im.onerror = function () { if (my !== gen) return; busy--; pump(); };
          im.src = url(k);
        })(q.shift());
      }
    }
    pump();
  }
  function pick(e) {
    var r = Math.round(e), n = Math.round(e * set.per);
    if (Math.abs(e - r) * set.per < 0.5 && stills[r]) return { im: stills[r], e: r };
    for (var d = 0; d <= set.per * 4; d++) {
      if (imgs[n - d]) return { im: imgs[n - d], e: (n - d) / set.per };
      if (imgs[n + d]) return { im: imgs[n + d], e: (n + d) / set.per };
    }
    return stills[r] ? { im: stills[r], e: r } : null;
  }
  function drawPhoto(e) {
    var p = pick(e); if (!p) return false;
    if (p.im !== shown) { dirty = 10; }
    if (dirty > 0) {
      var W = pc.width, H = pc.height, k = Math.max(W / set.ar, H) * zoom, w = k * set.ar, h = k, px = W / VW;
      g2.globalAlpha = shown && dirty > 1 && !reduce ? 0.5 : 1;   // kısa üst üste binme, kare atlamasını yumuşatır
      g2.drawImage(p.im, (W - w) / 2 - ox * px, (H - h) / 2 - oy * px, w, h);
      dirty--; if (!shown) film.classList.add('gl');
      shown = p.im;
    }
    E = p.e; return true;
  }
  function size() {
    VW = film.clientWidth; VH = film.querySelector('.stick').clientHeight;
    var m = VW / VH < 0.9 ? 'm' : 'd', pr = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
    pc.width = Math.round(VW * pr); pc.height = Math.round(VH * pr); dirty = 10; shown = null;
    if (m !== mode) { mode = m; set = SETS[m]; loadSet(); }
    if (api.resize3d) api.resize3d();
  }

  /* ---- kamera yolu ---- */
  function keys() {
    return mode === 'd'
      ? [[[15, 5.5, 22], [-5.5, 3.4, 0]], [[-0.6, 5.1, 2.4], [-4.35, 3.95, -3.3]], [[-7, 1.2, 10.2], [-5.9, -0.5, 5.5]], [[4.4, 1.9, 2.0], [0.9, 0.9, -3.3]], [[9, 24, 32], [-7, 1, -7]]]
      : [[[13, 7.5, 27], [1.2, 0.4, 2]], [[-0.9, 5.0, 2.6], [-3.35, 3.1, -3.3]], [[-6.6, 1.7, 10.6], [-4.75, -1.5, 5.6]], [[3.3, 1.75, 3.0], [2.3, -0.25, -3.3]], [[9, 25, 34], [0, -7, 4]]];
  }
  var CTRL = [[[6.5, 5.4, 14], [1.4, 5.1, 6.5]], [[-0.6, 5.1, 7.5], [-5.2, 3.6, 11]], [[-3.5, 1.7, 10.8], [4.2, 1.7, 7.5]], [[4.25, 1.9, 7], [7, 12, 22]]];
  function camAt(e) {
    var K = keys(), i = Math.min(3, Math.floor(e)), t = e - i, u = 1 - t, a = K[i], b = K[i + 1], c = CTRL[i], p = [], q = [];
    for (var k = 0; k < 3; k++) {
      p[k] = a[0][k] * u * u * u + 3 * c[0][k] * u * u * t + 3 * c[1][k] * u * t * t + b[0][k] * t * t * t;
      q[k] = a[1][k] * u + b[1][k] * t;
    }
    return [p, q];
  }

  /* ---- döngü ---- */
  var visible = true, sp = clamp(api.progress, 0, 1), last = -1, t0 = performance.now(), px = 0, py = 0, sx = 0, sy = 0;
  size(); addEventListener('resize', size);
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(film);
  if (fine && !reduce) film.addEventListener('pointermove', function (e) { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; });
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    sp += (clamp(api.progress, 0, 1) - sp) * (reduce ? 1 : 0.075);
    var s = sp * 4, i0 = Math.min(3, Math.floor(s)), e = i0 + ease(s - i0);
    if (fine && !reduce) {   // imleçle hafif kayma: fotoğraf ve 3D birlikte kayar
      zoom += (1.03 - zoom) * 0.03; sx += (px - sx) * 0.06; sy += (py - sy) * 0.06;
      var nx = sx * VW * (zoom - 1) * 0.9, ny = sy * VH * (zoom - 1) * 0.9;
      if (Math.abs(nx - ox) + Math.abs(ny - oy) > 0.05) { ox = nx; oy = ny; dirty = Math.max(dirty, 1); }
    }
    drawPhoto(e);
    var stage = Math.round(s);
    if (stage !== last) { last = stage; film.setAttribute('data-stage', stage); if (api.onStage) api.onStage(stage); }
    if (api.render3d) api.render3d((now - t0) / 1000, s, stage);
  }
  requestAnimationFrame(frame);

  /* ---- canlı 3D katmanlar: kareler başladıktan sonra ---- */
  var ts = document.createElement('script'); ts.src = film.dataset.three; ts.onload = init3d;
  setTimeout(function () { document.body.appendChild(ts); }, 300);
  function init3d() {
  var T = THREE;
  var baseC = film.querySelector('canvas.base'), xrC = film.querySelector('canvas.xray');
  function mk(canvas, alpha) {
    try {
      var r = new T.WebGLRenderer({ canvas: canvas, antialias: !small, alpha: alpha, powerPreference: 'high-performance' });
      r.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
      r.outputEncoding = T.sRGBEncoding;
      r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
      return r;
    } catch (e) { return null; }
  }
  var R1 = mk(baseC, true), R2 = (fine && !reduce) ? mk(xrC, false) : null;
  if (!R1) return;
  R1.setClearColor(0, 0);
  if (!R2 && xrC) xrC.remove();

  var BOTH = 1, XR = 2, BASE = 3, LIVE = 4;
  var scene = new T.Scene();
  var XRBG = new T.Color(0x03101f);
  var cam = new T.PerspectiveCamera(38, 1, 0.05, 300);

  // BASE: eski 3D dış görünüm. Yerini fotoğraf kareleri aldığı için sahneye eklenmez.
  function put(o, layer) { if (layer === BASE) return o; o.traverse(function (c) { c.layers.set(layer || BOTH); if (c.isLight) c.layers.enable(LIVE); }); scene.add(o); return o; }
  function live(o) { o.traverse(function (c) { c.layers.enable(LIVE); }); return o; }
  function M(color, o) { o = o || {}; o.color = color; return new T.MeshStandardMaterial(o); }
  function box(w, h, d, x, y, z, mat, layer) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return put(m, layer);
  }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---- ışık ---- */
  put(new T.HemisphereLight(0x5b7fa8, 0x05080f, 0.4));
  var moon = new T.DirectionalLight(0xa9c8ff, 0.55); moon.position.set(-20, 30, 15); put(moon);
  [[-3, 1.8, 0, 0xffb466, 0.9], [2.5, 1.8, 0, 0xffc37a, 0.75], [-3, 5, -1, 0xcfe6ff, 0.6], [2.5, 5, 0, 0xffb466, 0.6]].forEach(function (l) {
    var p = new T.PointLight(l[3], l[4], 9, 1.6); p.position.set(l[0], l[1], l[2]); put(p);
  });

  /* ---- zemin, sokak, şehir ---- */
  var groundMat = M(0x070f1a, { roughness: 1, transparent: true });
  var ground = new T.Mesh(new T.PlaneGeometry(220, 220), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.32; put(ground, BASE);
  var roadMat = M(0x0c131c, { roughness: 0.4, metalness: 0.2, transparent: true });
  box(220, 0.02, 6, 0, -0.3, 15.8, roadMat, BASE); // ıslak yol
  var grid = new T.GridHelper(60, 60, 0x2f8fdb, 0x16395a); grid.position.y = -0.3;
  grid.material.transparent = true; grid.material.opacity = 0.5; put(grid, XR);

  var bGeo = new T.BoxGeometry(1, 1, 1), dm = new T.Object3D(), i;

  /* ---- villa ---- */
  var W = 10, D = 7, H = 3.2;
  var fadeFront = [], garden = [];
  function FF(mat) { fadeFront.push({ m: mat, b: mat.opacity }); return mat; }   // içeri girince saydamlaşan cephe
  function GM(mat) { garden.push(mat); return mat; }                              // zeminle birlikte saydamlaşan bahçe
  var plaster = M(0xe8e4dc, { roughness: 0.85, transparent: true });
  var plasterF = FF(M(0xece8e0, { roughness: 0.85, transparent: true, opacity: 1 }));
  var stoneF = FF(M(0x6e675d, { roughness: 0.95, transparent: true, opacity: 1 }));
  var cladF = FF(M(0xb8693a, { metalness: 0.6, roughness: 0.42, emissive: 0x2a0d00, emissiveIntensity: 0.6, transparent: true, opacity: 1 }));
  var frameF = FF(M(0x151c27, { metalness: 0.6, roughness: 0.4, transparent: true, opacity: 1 }));
  var glassF = FF(new T.MeshStandardMaterial({ color: 0x1a1208, emissive: 0xff9a45, emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.42, depthWrite: false }));
  var glassUp = FF(new T.MeshStandardMaterial({ color: 0x0b1626, emissive: 0x9cc8ff, emissiveIntensity: 0.2, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.45, depthWrite: false }));
  var slab = M(0xe3e6e8, { roughness: 0.6 });
  var concrete = slab;
  var edgeMat = new T.LineBasicMaterial({ color: 0x4fb3ff, transparent: true, opacity: 0.75 });
  function wall(w, h, d, x, y, z, mat) {
    var m = box(w, h, d, x, y, z, mat, BASE);
    var e = new T.LineSegments(new T.EdgesGeometry(m.geometry), edgeMat); e.position.copy(m.position); put(e, XR);
    return m;
  }
  // arka ve sol: iki kat boyu beyaz sıva (iç tesisat bu duvarlarda)
  wall(W, 2 * H, 0.25, 0, H, -D / 2, plaster);
  wall(1.8, H, 0.25, 5.9, H * 1.5, -D / 2, plaster);
  wall(0.25, 2 * H, D, -W / 2, H, 0, plaster);
  wall(0.15, H, 3.2, -1.4, H * 1.5, -D / 2 + 1.6, plaster);
  // zemin kat ön cephe: taş kaplama, bakır kapı, boydan boya cam
  wall(2.8, H, 0.25, -3.6, H / 2, D / 2, stoneF);
  wall(1.2, 2.55, 0.12, -1.6, 1.275, D / 2 + 0.05, cladF);
  wall(1.2, H - 2.55, 0.25, -1.6, 2.55 + (H - 2.55) / 2, D / 2, plasterF);
  box(6, H - 0.1, 0.05, 2, H / 2, D / 2, glassF, BASE);
  [-1, 0.5, 2, 3.5, 5].forEach(function (x) { box(0.08, H, 0.12, x, H / 2, D / 2 + 0.03, frameF, BASE); });
  // zemin kat sağ cephe
  wall(0.25, H, D, W / 2, H / 2, 0, plasterF);
  box(0.05, 2.3, 2.6, W / 2 + 0.14, 1.3, 0.4, glassF, BASE);
  // üst kat: öne ve sağa taşan konsol kütle
  var ZF = 4.3, XR2 = 6.8;
  wall(11.8, 0.9, 0.2, 0.9, H + 0.45, ZF, plasterF);
  box(9.2, 1.8, 0.05, 2.2, H + 1.8, ZF, glassUp, BASE);
  [-2.4, 0.6, 3.7, 6.8].forEach(function (x) { box(0.08, 1.8, 0.1, x, H + 1.8, ZF + 0.03, frameF, BASE); });
  wall(2.6, 1.8, 0.2, -3.7, H + 1.8, ZF, cladF);
  wall(11.8, 0.5, 0.2, 0.9, 2 * H - 0.25, ZF, plasterF);
  wall(0.2, H, ZF + D / 2, XR2, H * 1.5, (ZF - D / 2) / 2, plasterF);
  box(0.05, 2.2, 0.7, XR2 + 0.12, H + 1.5, 2.6, glassUp, BASE);
  wall(0.2, H, ZF - D / 2, -W / 2, H * 1.5, (ZF + D / 2) / 2, plasterF);
  // döşemeler, saçaklı çatı, bakır saçak bandı
  box(W + 0.5, 0.3, D + 0.5, 0, -0.15, 0, slab);
  box(12.3, 0.3, 8.3, 0.9, H - 0.15, 0.4, slab);
  box(13.2, 0.4, 9.5, 1.0, 2 * H + 0.05, 0.55, slab);
  var fascia = M(0xc96a2c, { metalness: 0.75, roughness: 0.3, emissive: 0x4a1800, emissiveIntensity: 0.6 });
  box(13.2, 0.14, 0.06, 1.0, 2 * H - 0.08, 5.32, fascia);
  box(0.06, 0.14, 9.5, 7.62, 2 * H - 0.08, 0.55, fascia);
  // saçak altı gömme spotlar
  var downl = new T.MeshBasicMaterial({ color: 0xffd9a0 });
  [-3, 0, 3, 6].forEach(function (x) { box(0.25, 0.02, 0.25, x, 2 * H - 0.16, 4.9, downl); });

  // iç mekan
  var white = M(0xe6ecf1, { roughness: 0.5 }), tile = M(0x9fb3c2, { roughness: 0.4 });
  box(W - 0.3, 0.02, D - 0.3, 0, 0.01, 0, M(0x6b5240, { roughness: 0.8 }));
  box(3.8, 0.02, 3.2, -3.1, H + 0.01, -1.9, tile);
  box(2.6, 0.92, 0.65, -3, 0.46, -2.95, white);                    // mutfak tezgahı
  box(0.6, 0.95, 0.36, -0.5, 1.95, -3.18, white);                   // kombi
  box(2.6, 0.75, 0.95, 0.9, 0.38, 1.75, M(0x2d4a63, { roughness: 0.9 })); // kanepe
  var rad = new T.Group();
  for (var f = 0; f < 12; f++) { var fin = new T.Mesh(new T.BoxGeometry(0.13, 0.62, 0.09), white); fin.position.set(f * 0.155, 0, 0); rad.add(fin); }
  rad.position.set(2.0, 0.68, -3.2); put(rad);
  box(1.6, 0.55, 0.8, -3.95, H + 0.28, -2.9, white);                // küvet
  box(0.55, 0.12, 0.42, -2.2, H + 0.85, -3.15, white);              // lavabo
  box(0.14, 0.8, 0.14, -2.2, H + 0.42, -3.2, white);
  box(0.42, 0.42, 0.6, -4.25, H + 0.22, -1.3, white);               // klozet
  box(2, 0.45, 2.2, 2.6, H + 0.23, -1.8, M(0x3a536b, { roughness: 0.9 })); // yatak

  /* ---- borular ---- */
  function path(pts) {
    var p = new T.CurvePath();
    for (var i = 0; i < pts.length - 1; i++) p.add(new T.LineCurve3(new T.Vector3().fromArray(pts[i]), new T.Vector3().fromArray(pts[i + 1])));
    return p;
  }
  function tube(p, r, mat) { return put(new T.Mesh(new T.TubeGeometry(p, Math.max(64, Math.round(p.getLength() * 20)), r, 10, false), mat)); }
  var ZP = -3.25, ZH = -3.29;
  var copper = M(0xc96a2c, { metalness: 0.75, roughness: 0.3, emissive: 0x4a1800, emissiveIntensity: 0.5 });
  var hot = M(0xb3392f, { metalness: 0.5, roughness: 0.35, emissive: 0x5a0d05, emissiveIntensity: 0.7 });
  var cold = M(0x2f6fb3, { metalness: 0.5, roughness: 0.35, emissive: 0x08254a, emissiveIntensity: 0.7 });
  var pvc = M(0x8d99a4, { roughness: 0.55, transparent: true });
  var supTop = path([[-9, -0.25, ZP], [-4.6, -0.25, ZP], [-4.6, H + 1.0, ZP], [-2.2, H + 1.0, ZP], [-2.2, H + 0.95, -3.1]]);
  var supLow = path([[-9, -0.25, ZP], [-4.6, -0.25, ZP], [-4.6, 1.05, ZP], [-3, 1.05, ZP], [-3, 1.0, -3.0]]);
  var heatGo = path([[-0.5, 1.5, ZH], [-0.5, 0.3, ZH], [1.92, 0.3, ZH], [1.92, 0.42, ZH]]);
  var heatBack = path([[3.78, 0.42, ZH], [3.78, 0.18, ZH], [-0.3, 0.18, ZH], [-0.3, 1.5, ZH]]);
  var drain = path([[-4.25, H + 0.15, -1.3], [-4.7, H + 0.15, -1.3], [-4.7, -0.75, -1.3], [-4.7, -0.75, 13.2], [-4.7, -1.1, 15.6]]);
  tube(supTop, 0.07, copper); tube(supLow, 0.07, copper);
  tube(heatGo, 0.06, hot); tube(heatBack, 0.06, cold);
  tube(drain, 0.12, pvc);
  var drainL = drain.getLength();
  box(0.22, 0.22, 0.22, -4.6, 1.8, ZP, M(0xd9a441, { metalness: 0.8, roughness: 0.25 })); // vana

  var drop = new T.SphereGeometry(0.045, 8, 6);
  function flow(p, n, color, speed) {
    var m = new T.InstancedMesh(drop, new T.MeshBasicMaterial({ color: color }), n); put(m);
    return { p: p, n: n, m: m, s: speed };
  }
  var flows = [flow(supTop, 80, 0x7fe0ff, 0.05), flow(supLow, 45, 0x7fe0ff, 0.07),
    flow(heatGo, 30, 0xff7a4a, 0.08), flow(heatBack, 30, 0x6fb0ff, 0.08), flow(drain, 36, 0x8a7a64, 0.025)];

  /* ---- kaçak ---- */
  var LEAK = new T.Vector3(-3.4, H + 1.0, ZP);
  function radial(stops) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(function (s) { rg.addColorStop(s[0], s[1]); }); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  var heatTex = radial([[0, 'rgba(255,255,215,1)'], [0.22, 'rgba(255,205,50,.95)'], [0.48, 'rgba(240,70,40,.75)'], [0.75, 'rgba(140,30,170,.35)'], [1, 'rgba(50,0,110,0)']]);
  var heat = new T.Sprite(new T.SpriteMaterial({ map: heatTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
  heat.position.copy(LEAK); heat.position.z += 0.12; live(put(heat));
  var stain = new T.Mesh(new T.CircleGeometry(0.55, 32), new T.MeshStandardMaterial({ color: 0x6d6151, roughness: 1, transparent: true, opacity: 0.55 }));
  stain.position.set(LEAK.x, LEAK.y - 0.35, -D / 2 + 0.13); put(stain, BASE);
  var drips = [];
  for (i = 0; i < 5; i++) { var dd = new T.Mesh(drop, new T.MeshBasicMaterial({ color: 0x9fe8ff })); dd.userData.o = i / 5; live(put(dd)); drips.push(dd); }
  var scanMat = new T.MeshBasicMaterial({ color: 0xff7a3a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  var scan = new T.Mesh(new T.PlaneGeometry(0.05, 2.6), scanMat);
  var scanGlow = new T.Mesh(new T.PlaneGeometry(0.9, 2.6), new T.MeshBasicMaterial({ color: 0xff3f9a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  scan.add(scanGlow); scan.position.set(-5, H + 1.3, -D / 2 + 0.2); live(put(scan));
  // duvarın içindeki boru, taramayla birlikte hayalet gibi belirir
  var ghostM = new T.MeshBasicMaterial({ color: 0x2f9be0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  var ghost = new T.Mesh(new T.TubeGeometry(path([[-4.6, H + 0.7, ZP], [-4.6, H + 1.0, ZP], [-2.2, H + 1.0, ZP]]), 90, 0.035, 8, false), ghostM); ghost.layers.set(LIVE); scene.add(ghost);

  /* ---- robot (gider içinde) ---- */
  var robot = new T.Group();
  var body = new T.Mesh(new T.CapsuleGeometry(0.075, 0.2, 6, 12), M(0xf2b632, { metalness: 0.4, roughness: 0.35, emissive: 0x3a2600 }));
  body.rotation.z = Math.PI / 2; robot.add(body);
  var beam = new T.Mesh(new T.ConeGeometry(0.35, 1.2, 24, 1, true), new T.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  beam.rotation.z = Math.PI / 2; beam.position.x = 0.7; robot.add(beam);
  var rl = new T.PointLight(0xbfe9ff, 1.6, 3, 2); rl.position.x = 0.25; robot.add(rl);
  robot.scale.setScalar(1.2); live(put(robot));

  /* ---- yağmur: ince çizgiler ---- */
  var NR = small ? 260 : 700, rp = new Float32Array(NR * 6), rL = 0.42;
  for (i = 0; i < NR; i++) { var rx = (rnd() - 0.5) * 46, ry = rnd() * 24, rz = (rnd() - 0.5) * 40 + 6; rp.set([rx, ry, rz, rx + 0.03, ry + rL, rz], i * 6); }
  var rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
  var rainMat = new T.LineBasicMaterial({ color: 0xb9d6f2, transparent: true, opacity: 0, depthWrite: false });
  var rain = new T.LineSegments(rg, rainMat); rain.frustumCulled = false; rain.layers.set(LIVE); scene.add(rain);

  function resize3d() {
    R1.setSize(VW, VH, false); if (R2) R2.setSize(VW, VH, false);
  }
  api.resize3d = resize3d; resize3d();
  function aim() {
    var c = camAt(E), a = VW / VH, f = set.fov * Math.PI / 180;
    // kare ekranı kaplayacak biçimde kırpıldığı için görüş açısı da aynı oranda daralır
    cam.fov = a > set.ar ? 2 * Math.atan(Math.tan(f / 2) * set.ar / a) * 180 / Math.PI : set.fov;
    cam.aspect = a; cam.position.fromArray(c[0]); cam.lookAt(c[1][0], c[1][1], c[1][2]);
    cam.setViewOffset(VW * zoom, VH * zoom, VW * (zoom - 1) / 2 + ox, VH * (zoom - 1) / 2 + oy, VW, VH);
  }

  // mercek
  var mx = 0, my = 0, lensR = 0, lensTarget = 0;
  if (R2) {
    film.addEventListener('pointermove', function (e) {
      var r = film.querySelector('.stick').getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top; lensTarget = 1;
    });
    film.addEventListener('pointerleave', function () { lensTarget = 0; });
  }

  var drew = true, heatV = 0, XAX = new T.Vector3(1, 0, 0);
  api.render3d = function (t, s, stage) {
    aim();
    // katman ağırlıkları kameranın gerçek konumuna (E) bağlı: duvarın arkasında kalan şey görünmez
    var w1 = bump(E, 1, 0.22), w2 = bump(E, 2, 0.3), w3 = bump(E, 3, 0.16), wr = reduce ? 0 : 0.34 * (1 - clamp(E / 0.55, 0, 1)) + 0.26 * clamp((E - 3.55) / 0.4, 0, 1);

    // termal tarama (durak 1)
    var cyc = (t % 6) / 6, sx = -4.9 + Math.min(cyc / 0.6, 1) * 3.2;
    var found = (sx >= LEAK.x - 0.3 && cyc > 0.05) || reduce;
    scan.position.x = sx;
    var hTarget = found ? 0.95 : 0.12; heatV += (hTarget - heatV) * 0.08;
    var pul = 1.2 + Math.sin(t * 5) * 0.1; heat.scale.set(pul, pul, 1);
    drips.forEach(function (d) {
      var q = (t * 0.8 + d.userData.o) % 1;
      d.position.set(LEAK.x + 0.03, LEAK.y - 0.06 - q * q * (LEAK.y - H - 0.66), LEAK.z + 0.14);
    });

    // akış ve robot
    flows.forEach(function (fl, k) {
      if (!(lensR > 0.01) && !(w3 > 0.02 && (k === 2 || k === 3))) return;
      for (var i = 0; i < fl.n; i++) {
        fl.p.getPointAt(((t * fl.s) + i / fl.n) % 1, dm.position); dm.scale.setScalar(k === 2 || k === 3 ? 0.62 : 1);
        dm.updateMatrix(); fl.m.setMatrixAt(i, dm.matrix);
      }
      fl.m.instanceMatrix.needsUpdate = true;
    });
    var ru = (10.45 + ((t * 0.55) % 4.4)) / drainL;
    drain.getPointAt(ru, robot.position); var tan = drain.getTangentAt(ru);
    robot.quaternion.setFromUnitVectors(XAX, tan); robot.position.y -= 0.03;
    beam.material.opacity = 0.2;

    // canlı katman: fotoğrafın üstüne saydam zeminle
    var any = w1 > 0.02 || w2 > 0.02 || w3 > 0.02 || wr > 0.01;
    if (any || drew) {
      scan.visible = w1 > 0.02 && !reduce; scanMat.opacity = w1 * (cyc < 0.6 ? 0.7 : 0.7 * (1 - (cyc - 0.6) / 0.4)); scanGlow.material.opacity = scanMat.opacity * 0.25;
      heat.visible = w1 > 0.02; heat.material.opacity = heatV * w1;
      ghost.visible = w1 > 0.02; ghostM.opacity = 0.42 * w1 * heatV;
      drips.forEach(function (d) { d.visible = w1 > 0.4; });
      robot.visible = w2 > 0.35;
      flows.forEach(function (fl, k) { fl.m.visible = w3 > 0.3 && (k === 2 || k === 3); });
      rain.visible = wr > 0.01; rainMat.opacity = wr;
      if (rain.visible) {
        var a = rg.attributes.position.array;
        for (var r = 0; r < NR; r++) { var y = a[r * 6 + 1] - 0.42; if (y < -0.3) y += 24; a[r * 6 + 1] = y; a[r * 6 + 4] = y + rL; }
        rg.attributes.position.needsUpdate = true;
      }
      scene.background = null; cam.layers.set(LIVE); R1.render(scene, cam); drew = any;
    }

    // etiket
    var tag = film.querySelector('[data-tag]');
    if (tag) {
      var on = w1 > 0.8 && heatV > 0.55;
      if (on) { var v = LEAK.clone().project(cam); tag.style.transform = 'translate(' + ((v.x + 1) / 2 * VW) + 'px,' + ((1 - v.y) / 2 * VH) + 'px)'; }
      tag.classList.toggle('on', on);
    }

    // röntgen merceği
    if (R2) {
      lensR += (lensTarget * (stage === 4 ? 0 : 1) - lensR) * 0.12;
      xrC.style.clipPath = 'circle(' + (lensR * 150).toFixed(1) + 'px at ' + mx + 'px ' + my + 'px)';
      film.style.setProperty('--mx', mx + 'px'); film.style.setProperty('--my', my + 'px'); film.style.setProperty('--lens', lensR.toFixed(3));
      if (lensR > 0.01) {
        flows.forEach(function (fl) { fl.m.visible = true; }); drips.forEach(function (d) { d.visible = true; });
        robot.visible = heat.visible = true; heat.material.opacity = heatV; scan.visible = false;
        scene.background = XRBG; cam.layers.set(BOTH); cam.layers.enable(XR); R2.render(scene, cam);
      }
    }
  };
  }
})();
