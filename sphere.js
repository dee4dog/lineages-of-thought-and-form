// Radial 2.5D view: a flat disc where the centre is 1800 and each ring outward is a decade, out to today.
// Each discipline owns a wedge and grows as a tree from the centre. The camera pans over the disc,
// rotates around it, and tilts a little for depth.
(function () {
  var API = window.TREE_API;
  var app = document.getElementById("app"), wrap = document.getElementById("sphere-canvas");
  var slider = document.getElementById("gamma"), gammaOut = document.getElementById("gamma-out");
  var crossBox = document.getElementById("show-cross"), tiltIn = document.getElementById("tilt"), tiltOut = document.getElementById("tilt-out");
  var THREE_URL = "vendor/three.min.js";
  var ORBIT_URL = "vendor/OrbitControls.js";
  var R0 = 6, R1 = 100, NODE = 3.6, GAP = 0.06, MAX_TILT = 40, HOME = 335;
  var T, scene, camera, renderer, controls, raycaster, pointer, raf = 0, ready = false, loading = null;
  var gammaTarget = +slider.value, gamma = gammaTarget, lastT = 0;
  // Playback: the year sweeps outward from 1800; YEARS_PER_SEC at 1× speed
  var playYear = API.TODAY, playing = false, speed = 1, YEARS_PER_SEC = 9, LEAD = 15, ticker = [], shownYear = null;
  var playBtn = document.getElementById("play"), yearIn = document.getElementById("year"), speedIn = document.getElementById("speed");
  var hudYear = document.getElementById("hud-year"), hudCount = document.getElementById("hud-count"), hudTicker = document.getElementById("hud-ticker");
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function easeOutBack(x) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function startYear(n) { return Math.max(n.s, API.Y0); }
  function setPlaying(on) {
    if (on && playYear >= API.TODAY - 0.01) { playYear = API.Y0; ticker = []; }
    playing = on; updatePlayBtn();
  }
  function updatePlayBtn() {
    var end = playYear >= API.TODAY - 0.01;
    playBtn.textContent = playing ? "❚❚ Pause" : end ? "↺ Replay" : "▶ Play";
    playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
  }
  var tiltTarget = null, spinLeft = 0;
  var items = {}, edges = [], crosses = [], rings = [], laneTitles = [], rays = [], cache = { shown: {}, match: {} };
  var hovered = null, downXY = null, colors = {}, labelRay = 0;
  var focus = null; // camera glide toward a newly selected movement
  var sats = [], satFor = null, hoveredSat = null, floatBox = document.getElementById("fig-float");

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function laneColor(L) { return css(L.c.replace(/^var\((.*)\)$/, "$1")); }
  function radius(year) {
    var t = Math.min(1, Math.max(0, (year - API.Y0) / (API.Y1 - API.Y0)));
    return R0 + (R1 - R0) * Math.pow(t, gamma);
  }
  function polar(r, a, out) { return (out || new T.Vector3()).set(r * Math.cos(a), 0, r * Math.sin(a)); }
  function load(src) {
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function smooth(t) { return t * t * (3 - 2 * t); }

  // Canvas-drawn textures: round image badges for movements, pill labels, plain text
  function badge(item) {
    var c = document.createElement("canvas"); c.width = c.height = 128;
    var g = c.getContext("2d"), tex = new T.CanvasTexture(c);
    item.paint = function () {
      g.clearRect(0, 0, 128, 128);
      g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fillStyle = colors[item.n.lane.k]; g.fill();
      g.save(); g.beginPath(); g.arc(64, 64, 52, 0, 7); g.clip();
      if (item.img) {
        var s = Math.max(104 / item.img.width, 104 / item.img.height), w = item.img.width * s, h = item.img.height * s;
        g.drawImage(item.img, 64 - w / 2, 64 - h / 2, w, h);
      } else { g.fillStyle = colors.panel; g.fillRect(0, 0, 128, 128); }
      g.restore(); tex.needsUpdate = true;
    };
    item.paint();
    var info = window.IMAGES && window.IMAGES[item.n.id];
    if (info) { var im = new Image(); im.onload = function () { item.img = im; item.paint(); }; im.src = info.src; }
    return tex;
  }
  function textSprite(lines, opts) {
    var c = document.createElement("canvas"), g = c.getContext("2d"), pad = 14;
    var fonts = [opts.display ? '700 44px "Bodoni Moda", Didot, Georgia, serif' : '600 30px "Public Sans", "Segoe UI", sans-serif', '400 21px "IBM Plex Mono", Consolas, monospace'];
    var w = 0; lines.forEach(function (t, i) { g.font = fonts[i]; w = Math.max(w, g.measureText(t).width); });
    c.width = Math.ceil(w + pad * 2); c.height = lines.length > 1 ? 80 : opts.display ? 62 : 46;
    var tex = new T.CanvasTexture(c), mat = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false });
    var sp = new T.Sprite(mat);
    sp.aspect = c.width / c.height; sp.baseH = opts.height || 2.6;
    sp.scale.set(sp.baseH * sp.aspect, sp.baseH, 1);
    sp.redraw = function () {
      g.clearRect(0, 0, c.width, c.height);
      if (opts.pill) { g.fillStyle = colors.panel; g.globalAlpha = 0.88; roundRect(g, 0, 0, c.width, c.height, 12); g.fill(); g.globalAlpha = 1; }
      lines.forEach(function (t, i) {
        g.font = fonts[i]; g.textBaseline = "top";
        g.fillStyle = i ? colors.muted : (opts.color ? colors[opts.color] : colors.ink);
        g.fillText(t, pad, i ? 46 : 8);
      });
      tex.needsUpdate = true;
    };
    sp.redraw();
    return sp;
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function readColors() {
    API.LANES.forEach(function (L) { colors[L.k] = laneColor(L); });
    colors.panel = css("--panel"); colors.ink = css("--ink"); colors.muted = css("--muted");
  }

  // Radial tree layout: each discipline gets a wedge sized by how many end branches it has,
  // and every movement's wedge is split among its branches the same way.
  function layoutAngles(keep) {
    keep = keep || function () { return true; };
    function kids(id) { return API.childrenOf(id).filter(keep); }
    var ang = {}, leaves = {};
    function count(n) { var k = kids(n.id); leaves[n.id] = k.length ? k.reduce(function (s, c) { return s + count(c); }, 0) : 1; return leaves[n.id]; }
    function place(list, a0, a1) {
      var tot = list.reduce(function (s, n) { return s + leaves[n.id]; }, 0), a = a0;
      list.forEach(function (n) {
        var w = (a1 - a0) * leaves[n.id] / tot;
        ang[n.id] = a + w / 2;
        place(kids(n.id), a, a + w);
        a += w;
      });
    }
    var roots = {}, laneLeaves = {}, total = 0;
    API.LANES.forEach(function (L) {
      roots[L.k] = API.all.filter(function (n) { return n.lane === L && !n.p && keep(n); }).sort(function (a, b) { return a.s - b.s; });
      laneLeaves[L.k] = roots[L.k].reduce(function (s, n) { return s + count(n); }, 0); total += laneLeaves[L.k];
    });
    var free = Math.PI * 2 - GAP * API.LANES.length, a = -Math.PI / 2 + GAP / 2, sectors = [];
    API.LANES.forEach(function (L) {
      var w = total ? free * laneLeaves[L.k] / total : 0;
      place(roots[L.k], a, a + w);
      sectors.push({ L: L, a0: a, a1: a + w });
      a += w + GAP;
    });
    return { ang: ang, sectors: sectors };
  }

  function build() {
    T = window.THREE;
    readColors();
    scene = new T.Scene(); scene.background = new T.Color(colors.panel);
    camera = new T.PerspectiveCamera(42, 1, 0.5, 3000);
    renderer = new T.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    wrap.innerHTML = ""; wrap.appendChild(renderer.domElement);

    controls = new T.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.1;
    controls.screenSpacePanning = false;                 // drag moves across the disc
    controls.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.ROTATE };
    controls.touches = { ONE: T.TOUCH.PAN, TWO: T.TOUCH.DOLLY_ROTATE };
    controls.minPolarAngle = 0; controls.maxPolarAngle = MAX_TILT * Math.PI / 180;
    controls.minDistance = 25; controls.maxDistance = 520;
    controls.addEventListener("start", function () { tiltTarget = null; spinLeft = 0; focus = null; });
    raycaster = new T.Raycaster(); pointer = new T.Vector2(-9, -9);

    var L = layoutAngles();
    labelRay = L.sectors[0].a0 - GAP / 2;

    // The disc, its decade rings, wedge dividers and discipline titles
    var disc = new T.Mesh(new T.CircleGeometry(1, 96), new T.MeshBasicMaterial({ color: colors.ink, transparent: true, opacity: 0.025, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = -0.05; scene.add(disc); rings.disc = disc;
    var pts = []; for (var i = 0; i <= 160; i++) { var a = i / 160 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a), 0, Math.sin(a))); }
    var ringGeo = new T.BufferGeometry().setFromPoints(pts);
    var years = []; for (var y = 1810; y <= 2020; y += 10) years.push(y); years.push(API.TODAY);
    years.forEach(function (yr) {
      var major = yr % 100 === 0, mid = yr % 50 === 0, today = yr === API.TODAY;
      var ring = new T.LineLoop(ringGeo, new T.LineBasicMaterial({ color: colors.ink, transparent: true, opacity: today ? 0.55 : major ? 0.4 : mid ? 0.24 : 0.11 }));
      var label = textSprite([today ? "Today" : String(yr)], { height: major || today ? 3.4 : 2.4 });
      scene.add(ring); scene.add(label);
      rings.push({ year: yr, ring: ring, label: label, op: major || today ? 0.95 : 0.65 });
    });
    var core = new T.Mesh(new T.CircleGeometry(1.4, 32), new T.MeshBasicMaterial({ color: colors.ink }));
    core.rotation.x = -Math.PI / 2; scene.add(core); rings.core = core;
    var coreLabel = textSprite(["1800"], { height: 3.2 }); coreLabel.center.set(0.5, -0.3); scene.add(coreLabel); rings.coreLabel = coreLabel;

    L.sectors.forEach(function (s) {
      [s.a0 - GAP / 2].forEach(function (a) {
        var geo = new T.BufferGeometry().setFromPoints([polar(R0, a), polar(R1 + 6, a)]);
        var ln = new T.Line(geo, new T.LineBasicMaterial({ color: colors.ink, transparent: true, opacity: 0.12 }));
        scene.add(ln); rays.push({ line: ln, a: a, aT: a, k: s.L.k });
      });
      var title = textSprite([s.L.name], { display: true, color: s.L.k, height: 7 });
      scene.add(title); laneTitles.push({ sp: title, a: (s.a0 + s.a1) / 2, aT: (s.a0 + s.a1) / 2, k: s.L.k, on: 1, op: 1 });
    });

    API.all.forEach(function (n) {
      var it = { n: n, a: L.ang[n.id], aT: L.ang[n.id], pos: new T.Vector3(), vis: 0, size: 0 };
      it.sprite = new T.Sprite(new T.SpriteMaterial({ map: badge(it), transparent: true, depthWrite: false }));
      it.sprite.userData.id = n.id;
      it.label = textSprite([n.name, API.fmt(n.s) + "–" + API.fmt(n.e)], { pill: true, color: n.lane.k, height: 2.6 });
      it.label.center.set(0.5, -0.5);
      scene.add(it.sprite); scene.add(it.label);
      items[n.id] = it;
    });
    function curve(count, color, dashed) {
      var geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(new Float32Array(count * 3), 3));
      var mat = dashed ? new T.LineDashedMaterial({ color: color, dashSize: 1.6, gapSize: 1.3, transparent: true, depthWrite: false })
                       : new T.LineBasicMaterial({ color: color, transparent: true, depthWrite: false });
      var line = new T.Line(geo, mat); scene.add(line); return line;
    }
    API.all.forEach(function (n) { if (n.p) edges.push({ a: items[n.p], b: items[n.id], line: curve(24, colors[n.lane.k]) }); });
    API.CROSS.forEach(function (c) { if (items[c[0]] && items[c[1]]) crosses.push({ a: items[c[0]], b: items[c[1]], line: curve(28, colors.ink, true) }); });

    var el = renderer.domElement;
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    el.addEventListener("pointermove", setPointer);
    el.addEventListener("pointerleave", function () { pointer.set(-9, -9); });
    el.addEventListener("pointerdown", function (e) { downXY = [e.clientX, e.clientY]; });
    el.addEventListener("pointerup", function (e) {
      var moved = !downXY || Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 5;
      downXY = null; if (moved || e.button !== 0) return;
      setPointer(e); pick(); if (hoveredSat) openFloat(hoveredSat.name); else if (hovered) API.select(hovered.n.id);
    });
    new ResizeObserver(resize).observe(wrap); resize();
    resetView();
    ready = true;
    refreshState(); API.onChange(refreshState);
  }

  function setPointer(e) {
    var r = renderer.domElement.getBoundingClientRect();
    pointer.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  }
  // Key figures orbit the selected movement as small portrait circles
  function satTexture(name, laneKey) {
    var c = document.createElement("canvas"); c.width = c.height = 96;
    var g = c.getContext("2d"), tex = new T.CanvasTexture(c), img = null;
    function paint() {
      g.clearRect(0, 0, 96, 96);
      g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fillStyle = colors[laneKey]; g.fill();
      g.save(); g.beginPath(); g.arc(48, 48, 40, 0, 7); g.clip(); g.fillStyle = colors.panel; g.fillRect(0, 0, 96, 96);
      if (img) { var sc = Math.max(80 / img.width, 80 / img.height), w = img.width * sc, h = img.height * sc; g.drawImage(img, 48 - w / 2, 48 - h * 0.42, w, h); }
      else {
        g.fillStyle = colors.muted; g.font = '700 30px "Bodoni Moda", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(name.split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join(""), 48, 50);
      }
      g.restore(); tex.needsUpdate = true;
    }
    paint();
    if (window.FigCards) window.FigCards.portrait(name).then(function (src) { if (!src) return; var im = new Image(); im.onload = function () { img = im; paint(); }; im.src = src; });
    return tex;
  }
  function clearSats() {
    sats.forEach(function (st) {
      scene.remove(st.sprite); scene.remove(st.label); scene.remove(st.line);
      st.sprite.material.map.dispose(); st.sprite.material.dispose(); st.label.material.map.dispose(); st.label.material.dispose(); st.line.geometry.dispose();
    });
    sats = []; hoveredSat = null;
  }
  function rebuildSats(id) {
    var first = satFor === null;
    clearSats(); satFor = id; closeFloat();
    var host = items[id]; if (!host) return;
    if (!first) focus = { id: id, dist: Math.min(camera.position.distanceTo(controls.target), 150) };
    var now = performance.now();
    host.n.fig.forEach(function (name, i) {
      var sp = new T.Sprite(new T.SpriteMaterial({ map: satTexture(name, host.n.lane.k), transparent: true, depthWrite: false }));
      sp.renderOrder = 6; sp.userData.sat = i;
      var lab = textSprite([name], { pill: true, height: 1.7 }); lab.renderOrder = 7;
      var geo = new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]);
      var line = new T.Line(geo, new T.LineBasicMaterial({ color: colors[host.n.lane.k], transparent: true, depthWrite: false }));
      scene.add(line); scene.add(sp); scene.add(lab);
      sats.push({ name: name, sprite: sp, label: lab, line: line, at: now + i * 90, pos: new T.Vector3() });
    });
  }
  function closeFloat() { if (floatBox) { floatBox.hidden = true; floatBox.innerHTML = ""; } }
  function openFloat(name) {
    var host = items[satFor]; if (!host || !window.FigCards) return;
    floatBox.innerHTML = ""; floatBox.style.setProperty("--c", host.n.lane.c);
    var x = document.createElement("button"); x.className = "fig-close"; x.setAttribute("aria-label", "Close"); x.textContent = "×";
    x.addEventListener("click", closeFloat);
    floatBox.appendChild(x); floatBox.appendChild(window.FigCards.build(name)); floatBox.hidden = false; floatBox.scrollTop = 0;
  }
  function pick() {
    raycaster.setFromCamera(pointer, camera);
    var sh = raycaster.intersectObjects(sats.map(function (st) { return st.sprite; }).filter(function (sp) { return sp.visible; }));
    hoveredSat = sh.length ? sats[sh[0].object.userData.sat] : null;
    if (hoveredSat) { hovered = null; renderer.domElement.style.cursor = "pointer"; return; }
    var hits = raycaster.intersectObjects(Object.keys(items).map(function (k) { return items[k].sprite; }).filter(function (s) { return s.visible; }));
    hovered = hits.length ? items[hits[0].object.userData.id] : null;
    renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
  }
  function resize() {
    if (!renderer) return;
    var w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function resetView() {
    var tilt = 22 * Math.PI / 180, fit = HOME * Math.max(1, 1.25 / Math.max(0.6, camera.aspect));
    controls.target.set(0, 0, 0);
    camera.position.set(0, fit * Math.cos(tilt), fit * Math.sin(tilt));
    controls.update(); tiltTarget = null; spinLeft = 0;
  }
  var focusSig = "";
  function refreshState() {
    API.all.forEach(function (n) { cache.shown[n.id] = API.isShown(n.id); cache.match[n.id] = API.matches(n); });
    var out = API.all.filter(function (n) { return !API.inFocus(n.id); }).map(function (n) { return n.id; }).join(",");
    if (out === focusSig || !ready) { focusSig = out; return; }
    focusSig = out;
    var L = out ? layoutAngles(function (n) { return API.inFocus(n.id); }) : layoutAngles();
    Object.keys(items).forEach(function (k) { if (L.ang[k] != null) items[k].aT = L.ang[k]; });
    L.sectors.forEach(function (sc) {
      laneTitles.forEach(function (t) { if (t.k === sc.L.k) { t.aT = (sc.a0 + sc.a1) / 2; t.on = sc.a1 - sc.a0 > 1e-3 ? 1 : 0; } });
      rays.forEach(function (r) { if (r.k === sc.L.k) r.aT = sc.a0 - GAP / 2; });
    });
  }
  function turn(a, aT, k) { var d = ((aT - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; return a + d * k; }
  function retheme() {
    if (!ready) return;
    readColors(); scene.background = new T.Color(colors.panel);
    Object.keys(items).forEach(function (k) { items[k].paint(); items[k].label.redraw(); });
    rings.forEach(function (r) { r.ring.material.color.set(colors.ink); r.label.redraw(); });
    rings.disc.material.color.set(colors.ink); rings.core.material.color.set(colors.ink); rings.coreLabel.redraw();
    rays.forEach(function (r) { r.line.material.color.set(colors.ink); });
    laneTitles.forEach(function (t) { t.sp.redraw(); });
    edges.forEach(function (e) { e.line.material.color.set(colors[e.b.n.lane.k]); });
    crosses.forEach(function (c) { c.line.material.color.set(colors.ink); });
  }

  // A branch leaves its parent heading outward, then swings across to the child's angle
  function setBranch(line, a, b, n, f) {
    var p = line.geometry.attributes.position, ra = a.pos.length(), rb = b.pos.length();
    var aa = Math.atan2(a.pos.z, a.pos.x), ab = turn(aa, Math.atan2(b.pos.z, b.pos.x), 1);
    for (var i = 0; i < n; i++) {
      var t = f * i / (n - 1), r = ra + (rb - ra) * t, ang = aa + (ab - aa) * smooth(Math.min(1, t * 1.35));
      p.setXYZ(i, r * Math.cos(ang), 0, r * Math.sin(ang));
    }
    p.needsUpdate = true; line.geometry.computeBoundingSphere();
  }
  // Links across disciplines bend in toward the centre, like a bundled chord
  function setChord(line, a, b, n) {
    var p = line.geometry.attributes.position, c = a.pos.clone().add(b.pos).multiplyScalar(0.18);
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), u = 1 - t;
      p.setXYZ(i, u * u * a.pos.x + 2 * u * t * c.x + t * t * b.pos.x, 0.02, u * u * a.pos.z + 2 * u * t * c.z + t * t * b.pos.z);
    }
    p.needsUpdate = true; line.geometry.computeBoundingSphere(); line.computeLineDistances();
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    var now = performance.now(), dt = Math.min(0.25, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
    var ease = API.reduce ? 1 : Math.min(1, dt * 8);
    gamma += (gammaTarget - gamma) * ease;
    if (playing) {
      playYear = Math.min(API.TODAY, playYear + dt * YEARS_PER_SEC * speed);
      if (playYear >= API.TODAY) { playing = false; updatePlayBtn(); }
    }
    var growYear = playYear, yr = Math.floor(playYear);
    if (yr !== shownYear) {
      shownYear = yr; hudYear.textContent = yr >= API.TODAY ? "Today" : yr;
      if (document.activeElement !== yearIn) yearIn.value = yr;
    }

    // Button-driven rotation and the tilt slider move the camera around the current target
    var off = camera.position.clone().sub(controls.target), sph = new T.Spherical().setFromVector3(off);
    if (spinLeft) { var st = API.reduce ? spinLeft : spinLeft * Math.min(1, dt * 7); sph.theta += st; spinLeft -= st; if (Math.abs(spinLeft) < 1e-3) spinLeft = 0; }
    if (tiltTarget !== null) { sph.phi += (tiltTarget - sph.phi) * ease; if (Math.abs(tiltTarget - sph.phi) < 1e-3) tiltTarget = null; }
    if (spinLeft || tiltTarget !== null) { sph.makeSafe(); camera.position.copy(controls.target).add(off.setFromSpherical(sph)); }
    if (tiltTarget === null && document.activeElement !== tiltIn) { var deg = Math.round(controls.getPolarAngle() * 180 / Math.PI); if (+tiltIn.value !== deg) { tiltIn.value = deg; tiltOut.textContent = deg + "°"; } }

    var sel = API.getSel(), dim = API.hasQuery(), dist = camera.position.distanceTo(controls.target);
    var zoomScale = Math.max(0.7, Math.min(2.6, dist / 120));
    var lastR = -9;
    rings.forEach(function (r) {
      var rr = radius(r.year), on = r.year <= growYear + 0.01;
      r.ring.scale.setScalar(rr); r.ring.visible = on;
      polar(rr + 0.6, labelRay, r.label.position);
      var show = on && (rr - lastR > 3.2 * zoomScale || r.year % 100 === 0 || r.year === API.TODAY);
      if (show) lastR = rr;
      r.label.visible = show; r.label.material.opacity = r.op;
      r.label.scale.set(r.label.baseH * zoomScale * r.label.aspect, r.label.baseH * zoomScale, 1);
    });
    rings.disc.scale.setScalar(radius(Math.min(growYear, API.TODAY)) + 1.5);
    rings.coreLabel.scale.set(rings.coreLabel.baseH * zoomScale * rings.coreLabel.aspect, rings.coreLabel.baseH * zoomScale, 1);
    var spin = API.reduce ? 1 : Math.min(1, dt * 5);
    rays.forEach(function (r) {
      r.a = turn(r.a, r.aT, spin);
      var p0 = r.line.geometry.attributes.position; p0.setXYZ(0, R0 * Math.cos(r.a), 0, R0 * Math.sin(r.a));
      var p = r.line.geometry.attributes.position, rr = radius(Math.min(growYear, API.TODAY)) + 6;
      p.setXYZ(1, rr * Math.cos(r.a), 0, rr * Math.sin(r.a)); p.needsUpdate = true;
    });
    laneTitles.forEach(function (t) {
      t.a = turn(t.a, t.aT, spin); t.op += (t.on - t.op) * ease;
      t.sp.material.opacity = t.op; t.sp.visible = t.op > 0.02;
      polar(radius(API.TODAY) + 6 + 4 * zoomScale, t.a, t.sp.position);
      t.sp.scale.set(t.sp.baseH * t.sp.aspect * Math.max(1, zoomScale * 0.8), t.sp.baseH * Math.max(1, zoomScale * 0.8), 1);
    });

    var activeCount = 0, tickerDirty = false;
    Object.keys(items).forEach(function (k) {
      var it = items[k], n = it.n;
      it.a = turn(it.a, it.aT, spin);
      polar(radius(Math.max(n.s, API.Y0)), it.a, it.pos);
      it.vis += ((cache.shown[k] ? 1 : 0) - it.vis) * ease;
      // Birth: a movement pops in when the year reaches its start, then keeps growing while it is active
      var s0 = startYear(n), born = growYear >= s0;
      if (born && !it.born) { it.born = true; it.popAt = API.reduce ? null : now; it.glowAt = playing ? now : null; if (playing && cache.shown[k]) { ticker.unshift(n); ticker.length = Math.min(ticker.length, 4); tickerDirty = true; } }
      else if (!born && it.born) { it.born = false; it.popAt = it.glowAt = null; }
      var pop = !born ? 0 : it.popAt ? easeOutBack(clamp01((now - it.popAt) / 520)) : 1;
      var grow = 0.68 + 0.6 * clamp01((growYear - s0) / Math.max(10, Math.min(n.e, API.TODAY) - s0));
      if (born && growYear <= n.e) activeCount++;
      var size = NODE * (k === sel ? 1.5 : it === hovered ? 1.25 : 1) * it.vis * pop * grow * Math.max(0.85, Math.min(1.6, zoomScale));
      it.size = size;
      it.sprite.position.copy(it.pos); it.sprite.scale.set(size, size, 1); it.sprite.visible = born && it.vis > 0.03;
      it.sprite.material.opacity = (dim && !cache.match[k] ? 0.25 : 1) * (growYear > n.e + 0.5 ? 0.78 : 1);
      it.sprite.renderOrder = k === sel ? 5 : 2;
      // Labels: always for roots, the selection, hover and search hits; the rest fade in as you zoom closer
      var always = !n.p || k === sel || it === hovered || (dim && cache.match[k]);
      var fade = Math.max(0, Math.min(1, (210 - dist) / 70));
      var glow = it.glowAt ? clamp01(1 - (now - it.glowAt - 1600) / 900) : 0;
      var lo = always ? 1 : Math.max(fade * (dim ? 0.15 : 1), glow);
      it.label.position.copy(it.pos);
      it.label.material.opacity = born ? lo * it.vis * Math.min(1, pop) : 0; it.label.visible = it.label.material.opacity > 0.02;
      it.label.renderOrder = k === sel || it === hovered ? 10 : 3;
      var ls = (k === sel ? 1.15 : 1) * zoomScale * 0.9;
      it.label.scale.set(it.label.baseH * it.label.aspect * ls, it.label.baseH * ls, 1);
      it.label.center.set(0.5, -0.5 * (size / (it.label.baseH * ls)) - 0.15);
    });

    if (focusSig) {
      var vis = Object.keys(items).map(function (k) { return items[k]; }).filter(function (it) { return it.sprite.visible; });
      for (var pass = 0; pass < 12; pass++) {
        var moved = false;
        for (var i = 0; i < vis.length; i++) for (var j = i + 1; j < vis.length; j++) {
          var A = vis[i], B = vis[j], dx = B.pos.x - A.pos.x, dz = B.pos.z - A.pos.z, dd = Math.hypot(dx, dz);
          var need = (A.size + B.size) / 2 * 1.18;
          if (dd >= need) continue;
          if (dd < 1e-4) { dx = Math.cos(i + j); dz = Math.sin(i + j); dd = 1; }
          var push = (need - (dd < 1e-4 ? 0 : dd)) / 2 / dd;
          A.pos.x -= dx * push; A.pos.z -= dz * push; B.pos.x += dx * push; B.pos.z += dz * push; moved = true;
        }
        if (!moved) break;
      }
      vis.forEach(function (it) { it.sprite.position.copy(it.pos); it.label.position.copy(it.pos); });
    }

    edges.forEach(function (e) {
      // The branch starts drawing a little before the child appears and reaches it on its start year
      var ta = startYear(e.a.n), tb = startYear(e.b.n), t0 = Math.max(ta, tb - LEAD);
      var f = tb - t0 < 0.5 ? (growYear >= tb ? 1 : 0) : clamp01((growYear - t0) / (tb - t0));
      var v = Math.min(e.a.vis, e.b.vis), hot = e.a.n.id === sel || e.b.n.id === sel;
      e.line.visible = v > 0.03 && f > 0.001 && e.a.born;
      e.line.material.opacity = v * (hot ? 1 : dim ? 0.2 : 0.6);
      if (e.line.visible) setBranch(e.line, e.a, e.b, 24, f);
    });
    crosses.forEach(function (c) {
      var v = Math.min(c.a.vis, c.b.vis) * (c.a.born && c.b.born ? 1 : 0), hot = c.a.n.id === sel || c.b.n.id === sel;
      c.line.visible = crossBox.checked && v > 0.03;
      if (!c.line.visible) return;
      c.line.material.opacity = v * (hot ? 0.95 : 0.25);
      setChord(c.line, c.a, c.b, 28);
    });

    hudCount.textContent = activeCount + (activeCount === 1 ? " movement active" : " movements active");
    if (tickerDirty) drawTicker();
    if (!downXY) pick();
    controls.update();
    // Glide the camera so the selected movement and its key figures come into view
    if (focus && items[focus.id]) {
      var fp = items[focus.id].pos, k2 = API.reduce ? 1 : Math.min(1, dt * 4);
      var offv = camera.position.clone().sub(controls.target);
      var newLen = offv.length() + (focus.dist - offv.length()) * k2;
      controls.target.lerp(fp, k2);
      camera.position.copy(controls.target).add(offv.setLength(newLen));
      if (controls.target.distanceTo(fp) < 0.05 && Math.abs(newLen - focus.dist) < 0.5) focus = null;
    }
    // Satellites follow the selected movement and pop out one after another
    if (sel !== satFor) rebuildSats(sel);
    var host = items[sel], hostOn = host && host.born && host.vis > 0.5;
    var placed = [], others = hostOn ? Object.keys(items).map(function (k) { return items[k]; }).filter(function (it) { return it !== host && it.sprite.visible; }) : [];
    sats.forEach(function (st, i) {
      var k = sats.length, ang = host.a + (i + 0.5) / k * Math.PI * 2, d = 7.6 * zoomScale * (k > 4 ? 1.12 : 1);
      var full = 3.1 * zoomScale;
      for (var tries = 0; tries < 36 && hostOn; tries++) {
        var cand = ang + (tries % 2 ? 1 : -1) * Math.ceil(tries / 2) * (Math.PI / 18), dd2 = d * (1 + Math.floor(tries / 12) * 0.35);
        var cx = host.pos.x + Math.cos(cand) * dd2, cz = host.pos.z + Math.sin(cand) * dd2;
        var clear = others.every(function (o) { return Math.hypot(o.pos.x - cx, o.pos.z - cz) > (o.size + full) / 2 * 1.12; }) &&
                    placed.every(function (q) { return Math.hypot(q[0] - cx, q[1] - cz) > full * 1.12; }) &&
                    Math.hypot(host.pos.x - cx, host.pos.z - cz) > (host.size + full) / 2 * 1.12;
        if (clear) { ang = cand; d = dd2; break; }
      }
      placed.push([host.pos.x + Math.cos(ang) * d, host.pos.z + Math.sin(ang) * d]);
      var pop = hostOn ? (API.reduce ? 1 : easeOutBack(clamp01((now - st.at) / 450))) : 0;
      st.pos.set(host.pos.x + Math.cos(ang) * d * Math.min(1, pop), 0.4, host.pos.z + Math.sin(ang) * d * Math.min(1, pop));
      var sz = 3.1 * zoomScale * pop * (st === hoveredSat ? 1.3 : 1);
      st.sprite.position.copy(st.pos); st.sprite.scale.set(sz, sz, 1); st.sprite.visible = pop > 0.02;
      var p = st.line.geometry.attributes.position; p.setXYZ(0, host.pos.x, 0.2, host.pos.z); p.setXYZ(1, st.pos.x, 0.4, st.pos.z); p.needsUpdate = true; st.line.geometry.computeBoundingSphere();
      st.line.visible = pop > 0.02; st.line.material.opacity = 0.55 * Math.min(1, pop);
      var lh = st.label.baseH * zoomScale;
      st.label.position.copy(st.pos); st.label.scale.set(lh * st.label.aspect, lh, 1);
      st.label.center.set(0.5, 0.5 + (sz / 2) / lh + 0.55);
      st.label.material.opacity = Math.min(1, pop); st.label.visible = pop > 0.3;
    });
    renderer.render(scene, camera);
  }

  function start() {
    if (ready) { lastT = 0; if (!raf) frame(); resize(); return; }
    if (!loading) {
      wrap.innerHTML = '<p class="sphere-msg">Loading the radial view…</p>';
      loading = load(THREE_URL).then(function () { return load(ORBIT_URL); }).then(function () {
        build();
        if (API.reduce) playYear = API.TODAY; else { playYear = API.Y0; playing = true; }
        updatePlayBtn(); frame();
      }).catch(function () {
        wrap.innerHTML = '<p class="sphere-msg">The radial view could not load its graphics library. Reload the page and try again.</p>';
        loading = null;
      });
    }
  }
  function drawTicker() {
    hudTicker.innerHTML = "";
    ticker.forEach(function (n, i) {
      var li = document.createElement("li"); li.style.setProperty("--c", n.lane.c); li.style.opacity = String(1 - i * 0.22);
      li.textContent = n.name + " · " + API.fmt(n.s); hudTicker.appendChild(li);
    });
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  // Controls
  function setView(v) {
    var radial = v === "radial";
    app.classList.toggle("sphere-view", radial);
    document.getElementById("chart").hidden = radial;
    document.getElementById("sphere").hidden = !radial;
    document.querySelectorAll("#view-seg button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.view === v ? "true" : "false"); });
    radial ? start() : (stop(), closeFloat());
  }
  document.querySelectorAll("#view-seg button").forEach(function (b) { b.addEventListener("click", function () { setView(b.dataset.view); }); });
  slider.addEventListener("input", function () { gammaTarget = +slider.value; gammaOut.textContent = (+slider.value).toFixed(2); });
  tiltIn.addEventListener("input", function () { tiltTarget = +tiltIn.value * Math.PI / 180; tiltOut.textContent = tiltIn.value + "°"; });
  document.getElementById("rot-left").addEventListener("click", function () { spinLeft += Math.PI / 8; });
  document.getElementById("rot-right").addEventListener("click", function () { spinLeft -= Math.PI / 8; });
  document.getElementById("reset-view").addEventListener("click", function () { if (ready) resetView(); });
  playBtn.addEventListener("click", function () { setPlaying(!playing); });
  yearIn.addEventListener("input", function () { playYear = +yearIn.value; if (playing) setPlaying(false); else updatePlayBtn(); });
  speedIn.addEventListener("change", function () { speed = +speedIn.value; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && floatBox && !floatBox.hidden) closeFloat(); });
  document.addEventListener("keydown", function (e) {
    if (!app.classList.contains("sphere-view") || e.key !== " " || /INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) return;
    if (document.activeElement.closest && document.activeElement.closest(".node")) return;
    e.preventDefault(); setPlaying(!playing);
  });
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  if (mq.addEventListener) mq.addEventListener("change", retheme);
  new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (location.hash === "#radial" || location.hash === "#sphere") setView("radial");
})();
