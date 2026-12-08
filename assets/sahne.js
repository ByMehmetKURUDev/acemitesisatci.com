/* Tesisatçı Nusret: 3D tesisat sahnesi ve kart eğme efekti.
   Sahne: iki katlı evin kesiti, bakır borularda akan su, duvar içinde bir kaçak.
   Termal tarayıcı duvarı soldan sağa geçer, kaçağın üstünden geçince ısı lekesi belirir.
   three.js aynı sunucudan, sayfa yüklendikten sonra yüklenir; o zamana kadar çizim (SVG) görünür. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Kart eğme ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
        c.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
        c.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function () {
        c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- 3D sahne ---------- */
  var stage = document.querySelector('[data-stage]');
  if (!stage) return;
  var canvas = stage.querySelector('canvas'), tag = stage.querySelector('[data-tag]');

  function webglOk() {
    try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  }
  if (!webglOk()) return;

  function load() {
    var s = document.createElement('script');
    s.src = '/assets/three.min.js';
    s.onload = build;
    document.head.appendChild(s);
  }
  function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(load); }
  if (document.readyState === 'complete') later(); else addEventListener('load', later);

  function build() {
    var T = window.THREE;
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(30, 2, 0.1, 100);
    camera.position.set(11.5, 8.2, 14);
    camera.lookAt(0, 1.8, 0);

    scene.add(new T.HemisphereLight(0xa8dcff, 0x061a2c, 0.75));
    var sun = new T.DirectionalLight(0xffffff, 0.9); sun.position.set(6, 12, 8); scene.add(sun);
    scene.add(new T.AmbientLight(0x88aacc, 0.25));

    var house = new T.Group(); scene.add(house);
    var BLUE = 0x2f8fdb, COPPER = 0xd0743a;

    function edges(mesh, op) {
      var l = new T.LineSegments(new T.EdgesGeometry(mesh.geometry),
        new T.LineBasicMaterial({ color: BLUE, transparent: true, opacity: op }));
      l.position.copy(mesh.position); l.rotation.copy(mesh.rotation); house.add(l);
    }
    function box(w, h, d, x, y, z, mat, op) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); house.add(m); if (op) edges(m, op); return m;
    }
    var glass = new T.MeshStandardMaterial({ color: 0x0f3a5c, transparent: true, opacity: 0.32, roughness: 0.9, depthWrite: false });
    var slab = new T.MeshStandardMaterial({ color: 0x123f63, roughness: 0.8 });
    var white = new T.MeshStandardMaterial({ color: 0xdfe9f1, roughness: 0.55 });

    var grid = new T.GridHelper(16, 32, 0x1d4b70, 0x10314d); grid.position.y = -0.12; scene.add(grid);
    box(8.4, 0.18, 5.4, 0, -0.09, 0, slab, 0.9);           // zemin
    box(8.4, 0.14, 5.4, 0, 2.6, 0, glass, 0.8);            // ara kat
    box(8.4, 5.4, 0.12, 0, 2.6, -2.7, glass, 0.7);         // arka duvar
    box(0.12, 5.4, 5.4, -4.2, 2.6, 0, glass, 0.7);         // sol duvar
    var roof = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(8.4, 5.4, 5.4)),
      new T.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.35 }));
    roof.position.set(0, 2.6, 0); house.add(roof);

    // eşyalar: alt kat mutfak tezgahı, üst kat küvet, lavabo, klozet
    box(2.4, 0.9, 0.7, -1.6, 0.45, -2.25, white, 0.4);
    box(0.7, 0.06, 0.45, -1.6, 0.93, -2.25, new T.MeshStandardMaterial({ color: 0x9fb4c4, metalness: 0.6, roughness: 0.3 }));
    box(1.9, 0.55, 0.85, 2.7, 2.95, -2.15, white, 0.4);
    box(0.6, 0.12, 0.42, 0.2, 3.5, -2.35, white, 0.4);
    box(0.16, 0.8, 0.16, 0.2, 3.07, -2.4, white);
    box(0.45, 0.42, 0.6, -2.4, 2.88, -2.2, white, 0.3);

    // borular
    function path(pts) {
      var p = new T.CurvePath();
      for (var i = 0; i < pts.length - 1; i++) p.add(new T.LineCurve3(new T.Vector3().fromArray(pts[i]), new T.Vector3().fromArray(pts[i + 1])));
      return p;
    }
    var Z = -2.52;
    var up = [[-5.4, 0.25, Z], [-3.9, 0.25, Z], [-3.9, 3.25, Z]];
    var pathTop = path(up.concat([[2.4, 3.25, Z], [2.4, 3.35, -2.3]]));
    var pathLow = path([[-5.4, 0.25, Z], [-3.9, 0.25, Z], [-3.9, 0.6, Z], [-1.6, 0.6, Z], [-1.6, 1.0, -2.3]]);
    var copper = new T.MeshStandardMaterial({ color: COPPER, metalness: 0.65, roughness: 0.32, emissive: 0x3a1200, emissiveIntensity: 0.4 });
    [pathTop, pathLow].forEach(function (p) {
      house.add(new T.Mesh(new T.TubeGeometry(p, 240, 0.07, 10, false), copper));
    });
    var gray = new T.MeshStandardMaterial({ color: 0x7d8f9e, roughness: 0.6 });
    house.add(new T.Mesh(new T.TubeGeometry(path([[3.3, 2.75, -2.3], [3.3, 0.05, -2.3], [3.3, 0.05, -2.3], [3.3, -0.05, -2.3], [5.6, -0.05, -2.3]]), 120, 0.1, 10, false), gray));
    // vana
    box(0.22, 0.22, 0.22, -3.9, 1.6, Z, new T.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.7, roughness: 0.3 }));

    // akan su
    var drop = new T.SphereGeometry(0.05, 8, 6);
    var water = new T.MeshBasicMaterial({ color: 0x6fd3ff });
    function flow(p, n) { var m = new T.InstancedMesh(drop, water, n); house.add(m); return { p: p, n: n, m: m }; }
    var flows = [flow(pathTop, 70), flow(pathLow, 40)];
    var dummy = new T.Object3D();

    // kaçak: ısı lekesi (sprite) ve damlalar
    var LEAK = new T.Vector3(0.9, 3.25, Z);
    var tc = document.createElement('canvas'); tc.width = tc.height = 128;
    var g = tc.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,210,1)'); rg.addColorStop(0.25, 'rgba(255,200,40,.95)');
    rg.addColorStop(0.5, 'rgba(240,70,40,.75)'); rg.addColorStop(0.75, 'rgba(150,30,160,.35)'); rg.addColorStop(1, 'rgba(60,0,120,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    var heat = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(tc), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
    heat.position.copy(LEAK); heat.position.z += 0.08; heat.scale.set(1.6, 1.6, 1); house.add(heat);
    var drips = [];
    for (var i = 0; i < 4; i++) {
      var d = new T.Mesh(drop, water); d.userData.o = i / 4; house.add(d); drips.push(d);
    }

    // termal tarayıcı
    var scanMat = new T.MeshBasicMaterial({ color: 0xff7a3a, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    var scan = new T.Mesh(new T.PlaneGeometry(0.06, 2.4), scanMat);
    var glow = new T.Mesh(new T.PlaneGeometry(0.7, 2.4), new T.MeshBasicMaterial({ color: 0xff4fa0, transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    scan.add(glow); scan.position.set(-4, 3.9, -2.55); house.add(scan);

    // boyut
    function size() {
      var w = stage.clientWidth, h = stage.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.position.set(11.5, 8.2, 14).multiplyScalar(w / h < 1.3 ? 1.12 : 0.95);
      camera.lookAt(0, 1.8, 0); camera.updateProjectionMatrix();
    }
    size(); new ResizeObserver(size).observe(stage);

    // etkileşim
    var tx = 0, ty = 0, rx = 0, ry = 0;
    if (fine) addEventListener('pointermove', function (e) {
      tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5);
    });

    var visible = true;
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) tick(); }).observe(stage);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });

    var CYCLE = 7, t0 = performance.now(), running = false;
    function frame(now) {
      var t = (now - t0) / 1000, c = (t % CYCLE) / CYCLE;
      // tarayıcı: döngünün ilk %70'inde duvarı geçer
      var sx = -4 + Math.min(c / 0.7, 1) * 8;
      scan.position.x = sx; scanMat.opacity = c < 0.7 ? 0.55 : 0.55 * (1 - (c - 0.7) / 0.3);
      glow.material.opacity = scanMat.opacity * 0.22;
      var found = sx >= LEAK.x - 0.35;
      var target = found ? 0.95 : 0;
      if (c < 0.04) target = 0;
      heat.material.opacity += (target - heat.material.opacity) * 0.08;
      var pulse = 1.5 + Math.sin(t * 5) * 0.15; heat.scale.set(pulse, pulse, 1);
      if (tag) {
        var show = heat.material.opacity > 0.5;
        if (show) {
          var v = LEAK.clone(); house.localToWorld(v); v.project(camera);
          var W = stage.clientWidth, hw = tag.offsetWidth / 2 + 8;
          tag.style.left = Math.max(hw, Math.min(W - hw, (v.x + 1) / 2 * W)) + 'px'; tag.style.top = ((1 - v.y) / 2 * 100) + '%';
        }
        tag.classList.toggle('on', show);
      }
      flows.forEach(function (f, k) {
        for (var i = 0; i < f.n; i++) {
          f.p.getPointAt(((t * (k ? 0.09 : 0.06)) + i / f.n) % 1, dummy.position);
          dummy.updateMatrix(); f.m.setMatrixAt(i, dummy.matrix);
        }
        f.m.instanceMatrix.needsUpdate = true;
      });
      drips.forEach(function (d) {
        var p = (t * 0.9 + d.userData.o) % 1;
        d.position.set(LEAK.x + 0.03, LEAK.y - 0.05 - p * 0.55, LEAK.z + 0.12);
        d.visible = heat.material.opacity > 0.2;
      });
      var autoY = fine ? 0 : Math.sin(t * 0.25) * 0.2;
      rx += ((ty * 0.12) - rx) * 0.05; ry += ((tx * 0.5 + autoY) - ry) * 0.05;
      house.rotation.set(rx, -0.15 + ry, 0); grid.rotation.y = house.rotation.y;
      renderer.render(scene, camera);
    }
    function tick() {
      if (running || reduce) return; running = true;
      requestAnimationFrame(function loop(now) {
        if (!visible || document.hidden) { running = false; return; }
        frame(now); requestAnimationFrame(loop);
      });
    }
    if (reduce) { t0 = performance.now() - 0.85 * CYCLE * 1000; heat.material.opacity = 0.95; frame(performance.now()); frame(performance.now()); }
    else tick();
    stage.classList.add('on');
  }
})();
