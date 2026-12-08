/* Tesisatçı Nusret, sürüm 3: kaydırmayla ilerleyen sinematik 3D film.
   Sahne: Anadolu yakasında gece, yağmur altında iki katlı bir apartman.
   5 durak: dış cephe > duvar içindeki kaçak > zemin altındaki gider ve robot > kombi ve petek > şehrin üstü.
   İmleç binanın üstünde gezince "röntgen" merceği duvarların içini gösterir (ikinci canvas, CSS clip-path).
   Kaydırma: Lenis + GSAP ScrollTrigger (site3.js kurar, window.__film.progress'i besler). */
(function () {
  var film = document.getElementById('film');
  if (!film || !window.THREE) return;
  var T = THREE;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var small = matchMedia('(max-width: 820px)').matches;
  var baseC = film.querySelector('canvas.base'), xrC = film.querySelector('canvas.xray');
  var api = window.__film = window.__film || { progress: 0 };

  function mk(canvas) {
    try {
      var r = new T.WebGLRenderer({ canvas: canvas, antialias: !small, alpha: false, powerPreference: 'high-performance' });
      r.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
      r.outputEncoding = T.sRGBEncoding;
      r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
      return r;
    } catch (e) { return null; }
  }
  var R1 = mk(baseC);
  if (!R1) { film.classList.add('nogl'); return; }
  var R2 = (fine && !reduce) ? mk(xrC) : null;
  if (!R2 && xrC) xrC.remove();

  var BOTH = 1, XR = 2, BASE = 3;
  var scene = new T.Scene();
  var NIGHT = new T.Color(0x060f1c), XRBG = new T.Color(0x03101f);
  scene.background = NIGHT;
  scene.fog = new T.FogExp2(0x060f1c, 0.018);
  var cam = new T.PerspectiveCamera(38, 1, 0.05, 300);

  function put(o, layer) { o.traverse(function (c) { c.layers.set(layer || BOTH); }); scene.add(o); return o; }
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
  box(220, 0.02, 6, 0, -0.3, 9.5, roadMat, BASE); // ıslak yol
  var grid = new T.GridHelper(60, 60, 0x2f8fdb, 0x16395a); grid.position.y = -0.3;
  grid.material.transparent = true; grid.material.opacity = 0.5; put(grid, XR);

  var NB = small ? 60 : 110, bGeo = new T.BoxGeometry(1, 1, 1);
  var city = new T.InstancedMesh(bGeo, M(0x0b1830, { roughness: 0.9 }), NB), dm = new T.Object3D();
  var winPos = [];
  for (var i = 0; i < NB; i++) {
    var ang = rnd() * Math.PI * 2, rad = 32 + rnd() * 55;
    var w = 3 + rnd() * 6, h = 4 + Math.pow(rnd(), 2) * 30, d = 3 + rnd() * 6;
    var x = Math.cos(ang) * rad, z = Math.sin(ang) * rad - 10;
    if (z > 6 && x > -20) { z = -z - 20; } // kameraların durduğu ön taraf açık kalsın
    dm.position.set(x, h / 2 - 0.3, z); dm.scale.set(w, h, d); dm.updateMatrix(); city.setMatrixAt(i, dm.matrix);
    var nw = Math.floor(h * 1.4);
    for (var k = 0; k < nw; k++) if (rnd() < 0.55) winPos.push(x + (rnd() - 0.5) * w, rnd() * h, z + d / 2 + 0.05);
  }
  put(city, BASE);
  var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(winPos, 3));
  put(new T.Points(wg, new T.PointsMaterial({ color: 0xffc477, size: 0.35, sizeAttenuation: true, transparent: true, opacity: 0.85 })), BASE);

  /* ---- bina ---- */
  var W = 10, D = 7, H = 3.2;
  var plaster = M(0xc4bcae, { roughness: 0.92, transparent: true });
  var plasterF = M(0xc4bcae, { roughness: 0.92, transparent: true });
  var concrete = M(0x8b9098, { roughness: 0.85 });
  var edgeMat = new T.LineBasicMaterial({ color: 0x4fb3ff, transparent: true, opacity: 0.75 });
  function wall(w, h, d, x, y, z, mat) {
    var m = box(w, h, d, x, y, z, mat, BASE);
    var e = new T.LineSegments(new T.EdgesGeometry(m.geometry), edgeMat); e.position.copy(m.position); put(e, XR);
    return m;
  }
  wall(W, 2 * H, 0.25, 0, H, -D / 2, plaster);
  wall(0.25, 2 * H, D, -W / 2, H, 0, plaster);
  wall(0.25, 2 * H, D, W / 2, H, 0, plasterF);
  wall(W, 2 * H, 0.25, 0, H, D / 2, plasterF);
  wall(0.15, H, 3.2, -1.4, H * 1.5, -D / 2 + 1.6, plaster);
  [0, H, 2 * H].forEach(function (y, i) { box(W + 0.5, i === 2 ? 0.4 : 0.3, D + 0.5, 0, y - 0.15, 0, concrete); });
  box(W + 0.5, 0.6, 0.15, 0, 2 * H + 0.3, D / 2 + 0.18, concrete);
  box(4.2, 0.18, 1.3, 1.8, H, D / 2 + 0.75, concrete); // balkon
  var glassWarm = new T.MeshStandardMaterial({ color: 0x2a1a08, emissive: 0xff8a2e, emissiveIntensity: 1.7, roughness: 0.3, transparent: true });
  var glassCool = new T.MeshStandardMaterial({ color: 0x0b1a2a, emissive: 0x8fc4ff, emissiveIntensity: 1.2, roughness: 0.3, transparent: true });
  var wins = [];
  [[-3, 1.6, glassWarm], [1.2, 1.6, glassWarm], [-3, H + 1.6, glassCool], [1.8, H + 1.6, glassWarm]].forEach(function (q) {
    wins.push(box(1.8, 1.4, 0.06, q[0], q[1], D / 2 + 0.14, q[2], BASE));
  });
  wins.push(box(1.0, 2.1, 0.06, 3.7, 1.05, D / 2 + 0.14, M(0x3b2a1e, { roughness: 0.6, transparent: true }), BASE));
  [[1.6, 0, -1.6], [1.6, H, 1.2]].forEach(function (q) {
    var m = box(0.06, 1.4, 1.6, W / 2 + 0.14, q[1] + 1.6, q[2], glassWarm, BASE); wins.push(m);
  });

  // iç mekan
  var white = M(0xe6ecf1, { roughness: 0.5 }), tile = M(0x9fb3c2, { roughness: 0.4 });
  box(W - 0.3, 0.02, D - 0.3, 0, 0.01, 0, M(0x6b5240, { roughness: 0.8 }));
  box(3.8, 0.02, 3.2, -3.1, H + 0.01, -1.9, tile);
  box(2.6, 0.92, 0.65, -3, 0.46, -2.95, white);                    // mutfak tezgahı
  box(0.6, 0.75, 0.35, -0.5, 1.9, -3.18, white);                   // kombi
  box(2.2, 0.75, 0.9, 1.5, 0.38, 1.2, M(0x2d4a63, { roughness: 0.9 })); // kanepe
  var rad = new T.Group();
  for (var f = 0; f < 12; f++) { var fin = new T.Mesh(new T.BoxGeometry(0.08, 0.6, 0.09), white); fin.position.set(f * 0.13, 0, 0); rad.add(fin); }
  rad.position.set(2.1, 0.6, -3.22); put(rad);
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
  var ZP = -3.25;
  var copper = M(0xc96a2c, { metalness: 0.75, roughness: 0.3, emissive: 0x4a1800, emissiveIntensity: 0.5 });
  var hot = M(0xb3392f, { metalness: 0.5, roughness: 0.35, emissive: 0x5a0d05, emissiveIntensity: 0.7 });
  var cold = M(0x2f6fb3, { metalness: 0.5, roughness: 0.35, emissive: 0x08254a, emissiveIntensity: 0.7 });
  var pvc = M(0x8d99a4, { roughness: 0.55, transparent: true });
  var supTop = path([[-9, -0.25, ZP], [-4.6, -0.25, ZP], [-4.6, H + 1.0, ZP], [-2.2, H + 1.0, ZP], [-2.2, H + 0.95, -3.1]]);
  var supLow = path([[-9, -0.25, ZP], [-4.6, -0.25, ZP], [-4.6, 1.05, ZP], [-3, 1.05, ZP], [-3, 1.0, -3.0]]);
  var heatGo = path([[-0.5, 1.5, ZP], [-0.5, 0.3, ZP], [2.0, 0.3, ZP], [2.0, 0.45, -3.22]]);
  var heatBack = path([[3.6, 0.45, -3.22], [3.6, 0.18, ZP], [-0.3, 0.18, ZP], [-0.3, 1.5, ZP]]);
  var drain = path([[-4.25, H + 0.15, -1.3], [-4.7, H + 0.15, -1.3], [-4.7, -0.75, -1.3], [-4.7, -0.75, 6.8], [-4.7, -1.1, 9.6]]);
  tube(supTop, 0.07, copper); tube(supLow, 0.07, copper);
  tube(heatGo, 0.06, hot); tube(heatBack, 0.06, cold);
  tube(drain, 0.12, pvc);
  box(0.22, 0.22, 0.22, -4.6, 1.8, ZP, M(0xd9a441, { metalness: 0.8, roughness: 0.25 })); // vana

  var drop = new T.SphereGeometry(0.045, 8, 6);
  function flow(p, n, color, speed) {
    var m = new T.InstancedMesh(drop, new T.MeshBasicMaterial({ color: color }), n); put(m);
    return { p: p, n: n, m: m, s: speed };
  }
  var flows = [flow(supTop, 80, 0x7fe0ff, 0.05), flow(supLow, 45, 0x7fe0ff, 0.07),
    flow(heatGo, 30, 0xff7a4a, 0.08), flow(heatBack, 30, 0x6fb0ff, 0.08), flow(drain, 26, 0x8a7a64, 0.035)];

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
  heat.position.copy(LEAK); heat.position.z += 0.12; put(heat);
  var stain = new T.Mesh(new T.CircleGeometry(0.55, 32), new T.MeshStandardMaterial({ color: 0x6d6151, roughness: 1, transparent: true, opacity: 0.55 }));
  stain.position.set(LEAK.x, LEAK.y - 0.35, -D / 2 + 0.13); put(stain, BASE);
  var drips = [];
  for (i = 0; i < 5; i++) { var dd = new T.Mesh(drop, new T.MeshBasicMaterial({ color: 0x9fe8ff })); dd.userData.o = i / 5; put(dd); drips.push(dd); }
  var scanMat = new T.MeshBasicMaterial({ color: 0xff7a3a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  var scan = new T.Mesh(new T.PlaneGeometry(0.05, 2.6), scanMat);
  var scanGlow = new T.Mesh(new T.PlaneGeometry(0.9, 2.6), new T.MeshBasicMaterial({ color: 0xff3f9a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  scan.add(scanGlow); scan.position.set(-5, H + 1.3, -D / 2 + 0.2); put(scan);

  /* ---- robot (gider içinde) ---- */
  var robot = new T.Group();
  var body = new T.Mesh(new T.CapsuleGeometry(0.075, 0.2, 6, 12), M(0xf2b632, { metalness: 0.4, roughness: 0.35, emissive: 0x3a2600 }));
  body.rotation.z = Math.PI / 2; robot.add(body);
  var beam = new T.Mesh(new T.ConeGeometry(0.35, 1.2, 24, 1, true), new T.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  beam.rotation.z = Math.PI / 2; beam.position.x = 0.7; robot.add(beam);
  var rl = new T.PointLight(0xbfe9ff, 1.6, 3, 2); rl.position.x = 0.25; robot.add(rl);
  put(robot);

  /* ---- yağmur ---- */
  var NR = small ? 700 : 1600, rp = new Float32Array(NR * 3);
  for (i = 0; i < NR; i++) { rp[i * 3] = (rnd() - 0.5) * 50; rp[i * 3 + 1] = rnd() * 22; rp[i * 3 + 2] = (rnd() - 0.5) * 40 + 4; }
  var rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
  var rainMat = new T.PointsMaterial({ color: 0x9cc7ef, size: 0.06, transparent: true, opacity: 0.7, depthWrite: false });
  put(new T.Points(rg, rainMat), BASE);

  /* ---- kamera durakları ---- */
  var KEYS = [
    { p: [15, 5.5, 22], t: [-5.5, 3.4, 0] },
    { p: [-0.6, H + 1.9, 2.4], t: [-3.4, H + 0.95, -3.3] },
    { p: [-1.0, 0.05, 8.8], t: [-4.7, -0.75, 1.5] },
    { p: [5.6, 1.9, 1.6], t: [1.6, 0.7, -3.3] },
    { p: [9, 24, 32], t: [-7, 1, -7] }
  ];
  KEYS.forEach(function (k) { k.p = new T.Vector3().fromArray(k.p); k.t = new T.Vector3().fromArray(k.t); });
  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function bump(s, c, w) { return clamp(1 - Math.abs(s - c) / w, 0, 1); }
  var P = new T.Vector3(), TG = new T.Vector3(), XAX = new T.Vector3(1, 0, 0);

  function size() {
    var w = film.clientWidth, h = window.innerHeight;
    R1.setSize(w, h, false); if (R2) R2.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < 0.9 ? 52 : 38; cam.updateProjectionMatrix();
  }
  size(); addEventListener('resize', size);

  // mercek
  var mx = 0, my = 0, lensR = 0, lensTarget = 0, px = 0, py = 0;
  if (R2) {
    film.addEventListener('pointermove', function (e) {
      var r = film.querySelector('.stick').getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top; lensTarget = 1;
      px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5;
    });
    film.addEventListener('pointerleave', function () { lensTarget = 0; });
  }

  var visible = true;
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(film);

  var sp = 0, t0 = performance.now(), last = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    var t = (now - t0) / 1000;
    sp += (api.progress - sp) * (reduce ? 1 : 0.075);
    var s = clamp(sp, 0, 1) * 4, i0 = Math.min(3, Math.floor(s)), f = ease(s - i0);
    P.lerpVectors(KEYS[i0].p, KEYS[i0 + 1].p, f); TG.lerpVectors(KEYS[i0].t, KEYS[i0 + 1].t, f);
    var drift = reduce ? 0 : 1;
    P.x += (Math.sin(t * 0.21) * 0.25 + px * 1.2) * drift; P.y += (Math.sin(t * 0.17) * 0.12 - py * 0.6) * drift;
    cam.position.copy(P); cam.lookAt(TG);

    // cephe ve zemin saydamlığı
    var inside = clamp((s - 0.25) / 0.5, 0, 1) * (1 - clamp((s - 3.4) / 0.5, 0, 1));
    plasterF.opacity = 1 - inside * 0.94; plasterF.depthWrite = plasterF.opacity > 0.9;
    wins.forEach(function (w) { w.material.opacity = 1 - inside * 0.9; });
    plaster.opacity = 1 - bump(s, 2, 0.8) * 0.5;
    groundMat.opacity = 1 - bump(s, 2, 0.75) * 0.85; groundMat.depthWrite = groundMat.opacity > 0.9;
    roadMat.opacity = groundMat.opacity; roadMat.depthWrite = groundMat.depthWrite;
    pvc.opacity = 0.55 + bump(s, 2, 0.8) * 0.45;
    rainMat.opacity = 0.7 * (1 - clamp(s / 0.7, 0, 1)) + 0.5 * clamp((s - 3.3) / 0.7, 0, 1);

    // termal tarama (durak 1)
    var b1 = bump(s, 1, 0.75), cyc = (t % 6) / 6, sx = -4.9 + Math.min(cyc / 0.6, 1) * 4.6;
    scan.position.x = sx; scanMat.opacity = b1 * (cyc < 0.6 ? 0.7 : 0.7 * (1 - (cyc - 0.6) / 0.4));
    scanGlow.material.opacity = scanMat.opacity * 0.25;
    var found = (sx >= LEAK.x - 0.3 && cyc > 0.05) || reduce;
    var hTarget = found ? 0.95 * Math.max(b1, 0.35) : 0.18;
    heat.material.opacity += (hTarget - heat.material.opacity) * 0.08;
    var pul = 1.35 + Math.sin(t * 5) * 0.12; heat.scale.set(pul, pul, 1);
    drips.forEach(function (d) {
      var q = (t * 0.8 + d.userData.o) % 1;
      d.position.set(LEAK.x + 0.03, LEAK.y - 0.06 - q * (LEAK.y - H - 0.1), LEAK.z + 0.14);
    });

    // akış ve robot
    flows.forEach(function (fl) {
      for (var i = 0; i < fl.n; i++) {
        fl.p.getPointAt(((t * fl.s) + i / fl.n) % 1, dm.position); dm.scale.set(1, 1, 1);
        dm.updateMatrix(); fl.m.setMatrixAt(i, dm.matrix);
      }
      fl.m.instanceMatrix.needsUpdate = true;
    });
    var ru = 0.32 + ((t * 0.035) % 0.6);
    drain.getPointAt(ru, robot.position); var tan = drain.getTangentAt(ru);
    robot.quaternion.setFromUnitVectors(XAX, tan);
    beam.material.opacity = 0.08 + 0.2 * bump(s, 2, 0.9);

    // yağmur
    if (rainMat.opacity > 0.01) {
      var a = rg.attributes.position.array;
      for (var r = 0; r < NR; r++) { a[r * 3 + 1] -= 0.28; if (a[r * 3 + 1] < -0.3) a[r * 3 + 1] = 22; }
      rg.attributes.position.needsUpdate = true;
    }

    // etiket
    var tag = film.querySelector('[data-tag]');
    if (tag) {
      var on = b1 > 0.5 && heat.material.opacity > 0.55;
      if (on) { var v = LEAK.clone().project(cam); tag.style.transform = 'translate(' + ((v.x + 1) / 2 * film.clientWidth) + 'px,' + ((1 - v.y) / 2 * innerHeight) + 'px)'; }
      tag.classList.toggle('on', on);
    }

    var stage = Math.round(s);
    if (stage !== last) { last = stage; film.setAttribute('data-stage', stage); if (api.onStage) api.onStage(stage); }

    cam.layers.disableAll(); cam.layers.enable(BOTH); cam.layers.enable(BASE);
    R1.render(scene, cam);
    if (R2) {
      lensR += (lensTarget * (stage === 4 ? 0 : 1) - lensR) * 0.12;
      xrC.style.clipPath = 'circle(' + (lensR * 150).toFixed(1) + 'px at ' + mx + 'px ' + my + 'px)';
      xrC.style.setProperty('--lx', mx + 'px'); film.style.setProperty('--mx', mx + 'px'); film.style.setProperty('--my', my + 'px');
      film.style.setProperty('--lens', lensR.toFixed(3));
      if (lensR > 0.01) {
        scene.background = XRBG;
        cam.layers.disableAll(); cam.layers.enable(BOTH); cam.layers.enable(XR);
        R2.render(scene, cam);
        scene.background = NIGHT;
      }
    }
  }
  film.classList.add('gl');
  requestAnimationFrame(frame);
})();
