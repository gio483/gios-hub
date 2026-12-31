/* Walk mode: a simple 3D model of the yard, built from the plan, that you can move around in.
   Plan coordinates: x runs 0 to 1400 (left to right), z runs 0 to 1271 (house at the top, lower garden at the bottom).
   11 plan units are about one foot. Heights are in the same units. */
(function () {
  "use strict";
  var T, WT;
  var FT = 11, EYE = 5.4 * FT, W = 1400, H = 1271;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 2D helpers ---------- */
  function distSeg(px, pz, a, b) {
    var dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
    var t = l ? ((px - a[0]) * dx + (pz - a[1]) * dz) / l : 0;
    t = Math.max(0, Math.min(1, t));
    return { d: Math.hypot(px - (a[0] + dx * t), pz - (a[1] + dz * t)), t: t };
  }
  function inPoly(px, pz, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > pz) !== (b[1] > pz) && px < (b[0] - a[0]) * (pz - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function distPoly(px, pz, poly) {
    var m = 1e9;
    for (var i = 0; i < poly.length; i++) m = Math.min(m, distSeg(px, pz, poly[i], poly[(i + 1) % poly.length]).d);
    return m;
  }
  function sstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------- the lot ---------- */
  var LOT = [[215, 0], [0, 240], [0, 667], [1280, 1215], [1299, 1147], [1390, 664], [1400, 600], [1400, 0]];
  var UPPER = [[322, 0], [208, 270], [150, 410], [367, 537], [397, 601], [1310, 653], [1370, 324], [1400, 328], [1400, 0]];
  var HOUSE = [[435, -20], [435, 100], [892, 100], [892, 116], [1088, 116], [1106, 57], [1120, -20]];
  var WING = [[1106, 57], [1064, 220], [1382, 307], [1400, 312], [1400, -20], [1120, -20]];
  var SHED_C = [1290, 406], SHED_AX = [-0.488, 0.874], SHED_L = 112, SHED_D = 76;
  var SHED = (function () {
    var ax = SHED_AX, nx = [ax[1], -ax[0]], c = SHED_C, hl = SHED_L / 2 + 4, hd = SHED_D / 2 + 4;
    return [[c[0] + ax[0] * hl + nx[0] * hd, c[1] + ax[1] * hl + nx[1] * hd], [c[0] + ax[0] * hl - nx[0] * hd, c[1] + ax[1] * hl - nx[1] * hd],
            [c[0] - ax[0] * hl - nx[0] * hd, c[1] - ax[1] * hl - nx[1] * hd], [c[0] - ax[0] * hl + nx[0] * hd, c[1] - ax[1] * hl + nx[1] * hd]];
  })();
  var WALL = [[397, 601], [1310, 653], [1370, 324]];
  var STAIR = [[440, 498], [377, 588], [338, 682]], STAIR_MID = STAIR[1];
  var STAIR_TOP = [452, 474], STAIR_BOT = [340, 700];
  /* where to stand for a stop whose drawn viewpoint is not a spot you can walk to */
  var STAND = { 0: [232, 452] };
  /* things in the yard you walk around, as boxes: middle x, middle z, half width, half depth */
  var SOLID = [[255, 345, 21, 51], [328, 345, 21, 51], [408, 345, 21, 51], [340, 445, 51, 21], [585, 150, 68, 26], [542, 190, 24, 28], [612, 204, 34, 20], [1000, 180, 34, 34], [1186, 554, 27, 27]];
  /* Lines you cannot walk through */
  var BLOCK = [
    [[397, 601], [1310, 653]], [[1310, 653], [1370, 324]], [[1297, 315], [1370, 324]],
    [[322, 0], [208, 270]], [[208, 270], [150, 410]], [[150, 410], [367, 537]], [[357, 550], [250, 750]],
    [[0, 667], [1280, 1215]], [[1299, 1147], [1390, 664]], [[1390, 664], [1400, 600]],
    [[435, 0], [435, 100]], [[435, 100], [892, 100]], [[892, 100], [892, 116]], [[892, 116], [1088, 116]],
    [[1106, 57], [1064, 220]], [[1064, 220], [1382, 307]]
  ];
  for (var si = 0; si < 4; si++) BLOCK.push([SHED[si], SHED[(si + 1) % 4]]);

  function distWall(x, z) { return Math.min(distSeg(x, z, WALL[0], WALL[1]).d, distSeg(x, z, WALL[1], WALL[2]).d); }
  function baseH(x, z) {
    if (inPoly(x, z, UPPER)) return 0;
    var d = distPoly(x, z, UPPER);
    /* the ground drops straight away below the wall, and eases down as a slope everywhere else */
    var bank = 32 * (1 - sstep(0, 90, distWall(x, z) - d)) * sstep(0, 14, d);
    return -Math.min(78, bank + 24 * sstep(0, 150, d) + 0.03 * d);
  }
  var L1 = Math.hypot(STAIR[1][0] - STAIR[0][0], STAIR[1][1] - STAIR[0][1]);
  var L2 = Math.hypot(STAIR[2][0] - STAIR[1][0], STAIR[2][1] - STAIR[1][1]);
  function stair(x, z) {
    var a = distSeg(x, z, STAIR[0], STAIR[1]), b = distSeg(x, z, STAIR[1], STAIR[2]);
    return a.d <= b.d ? { lat: a.d, t: a.t * L1 / (L1 + L2) } : { lat: b.d, t: (L1 + b.t * L2) / (L1 + L2) };
  }
  function stairPoint(t) {
    var s = t * (L1 + L2), a, b, k;
    if (s <= L1) { a = STAIR[0]; b = STAIR[1]; k = s / L1; } else { a = STAIR[1]; b = STAIR[2]; k = (s - L1) / L2; }
    return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, dx: (b[0] - a[0]), dz: (b[1] - a[1]) };
  }
  var STAIR_END = baseH(STAIR[2][0], STAIR[2][1]);
  function hAt(x, z) {
    var b = baseH(x, z), s = stair(x, z);
    if (s.lat < 36) { var hs = STAIR_END * sstep(0.06, 0.96, s.t), w = 1 - sstep(22, 36, s.lat); return b + (hs - b) * w; }
    return b;
  }
  function isUpper(x, z) { return inPoly(x, z, UPPER) && hAt(x, z) > -10; }
  function free(x, z) {
    if (!inPoly(x, z, LOT) || inPoly(x, z, HOUSE) || inPoly(x, z, WING) || inPoly(x, z, SHED)) return false;
    if (!inPoly(x, z, UPPER) && ((x > 1300 && z < 662) || z < 405 || x < 365 - 0.535 * (z - 537))) return false;
    for (var i = 0; i < BLOCK.length; i++) if (distSeg(x, z, BLOCK[i][0], BLOCK[i][1]).d < 11) return false;
    for (var j = 0; j < SOLID.length; j++) if (Math.abs(x - SOLID[j][0]) < SOLID[j][2] + 5 && Math.abs(z - SOLID[j][1]) < SOLID[j][3] + 5) return false;
    return true;
  }

  /* ---------- state ---------- */
  var el, canvas, renderer, scene, camera, ground, ring, markers = [], flames = [];
  var built = false, running = false, raf = 0, lastT = 0;
  var pos = { x: 560, z: 470 }, yaw = 0, pitch = -0.04, camY = EYE;
  var keys = {}, glide = null, turnTo = null, nearStop = -1, coarse = false;
  var ray, v2;

  /* ---------- building blocks ---------- */
  function lam(color, opt) { var o = { color: color }; if (opt) for (var k in opt) o[k] = opt[k]; return new T.MeshLambertMaterial(o); }
  function add(mesh, parent, noShadow) {
    if (!noShadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    (parent || scene).add(mesh); return mesh;
  }
  function box(w, h, d, mat, x, y0, z, ry, parent) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y0 + h / 2, z); if (ry) m.rotation.y = ry;
    return add(m, parent);
  }
  function cyl(rt, rb, h, mat, x, y0, z, segs, parent) {
    var m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, segs || 16), mat);
    m.position.set(x, y0 + h / 2, z); return add(m, parent);
  }
  function wallSeg(a, b, thick, y0, y1, mat) {
    var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    return box(L + thick, y1 - y0, thick, mat, (a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, -Math.atan2(dz, dx));
  }
  /* A roof shaped like a tent: `span` wide, `rise` tall, `len` long. Sits with its start at the origin, running along local +Z. */
  function gable(span, rise, len, capMat, slopeMat) {
    var s = new T.Shape(); s.moveTo(-span / 2, 0); s.lineTo(span / 2, 0); s.lineTo(0, rise); s.closePath();
    var g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    return new T.Mesh(g, [capMat, slopeMat]);
  }
  function quad(p, q, yp, yq, h, mat, u, v) {
    var g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute([p[0], yp, p[1], q[0], yq, q[1], q[0], yq + h, q[1], p[0], yp + h, p[1]], 3));
    g.setAttribute("uv", new T.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    var m = new T.Mesh(g, mat); m.castShadow = false; m.receiveShadow = false; scene.add(m); return m;
  }
  function fence(pts, hgt, mat, postMat, step, tile) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step));
      for (var k = 0; k < n; k++) {
        var p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
        var q = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n];
        var yp = hAt(p[0], p[1]) - 2, yq = hAt(q[0], q[1]) - 2;
        quad(p, q, yp, yq, hgt, mat, (L / n) / tile, hgt / tile);
        cyl(1.4, 1.4, hgt + 4, postMat, p[0], yp, p[1], 6);
      }
      cyl(1.4, 1.4, hgt + 4, postMat, b[0], hAt(b[0], b[1]) - 2, b[1], 6);
    }
  }
  function blob(x, y, z, r, mat, parent, sy) {
    var m = new T.Mesh(new T.IcosahedronGeometry(r, 1), mat);
    m.position.set(x, y, z); m.scale.y = sy || 0.85; m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    return add(m, parent);
  }
  var greens, trunkMat;
  function tree(x, z, r, ht, mats) {
    var y = hAt(x, z);
    cyl(r * 0.06, r * 0.09, ht * 0.62, trunkMat, x, y - 4, z, 7);
    var n = r > 60 ? 8 : 5;
    for (var i = 0; i < n; i++) {
      var a = rnd() * 6.283, d = rnd() * r * 0.55;
      blob(x + Math.cos(a) * d, y + ht * (0.62 + rnd() * 0.3), z + Math.sin(a) * d, r * (0.5 + rnd() * 0.28), mats[i % mats.length]);
    }
  }
  function shrub(x, z, r, mat) {
    var y = hAt(x, z);
    for (var i = 0; i < 3; i++) blob(x + (rnd() - 0.5) * r, y + r * 0.55, z + (rnd() - 0.5) * r, r * (0.55 + rnd() * 0.3), mat);
  }
  function spikes(x, z, h, mat, n, spread) {
    var y = hAt(x, z);
    for (var i = 0; i < n; i++) {
      var m = new T.Mesh(new T.ConeGeometry(h * 0.09, h * (0.7 + rnd() * 0.5), 5), mat);
      var a = rnd() * 6.283, d = rnd() * spread;
      m.position.set(x + Math.cos(a) * d, y + h * 0.4, z + Math.sin(a) * d);
      m.rotation.set((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7);
      add(m);
    }
  }
  function rock(x, z, r, mat) {
    var m = new T.Mesh(new T.DodecahedronGeometry(r, 0), mat);
    m.position.set(x, hAt(x, z) + r * 0.3, z); m.scale.set(1.15, 0.62, 0.9); m.rotation.y = rnd() * 3;
    add(m);
  }
  /* A lounge chair that faces the point (fx, fz) */
  function lounge(x, z, fx, fz, cushion, frame, size) {
    var s = size || 34, g = new T.Group();
    g.position.set(x, hAt(x, z), z); g.rotation.y = Math.atan2(fx - x, fz - z); scene.add(g);
    box(s, 5, s, frame, 0, 4, 0, 0, g);
    box(s - 2, 9, s - 4, cushion, 0, 9, 1, 0, g);
    box(s - 2, 24, 8, cushion, 0, 12, -s / 2 + 5, 0, g);
    return g;
  }
  function win(x, y0, z, w, h, ry, frame, glass) {
    box(w + 7, h + 7, 2.4, frame, x, y0 - 3.5, z, ry);
    var g = box(w, h, 3.2, glass, x, y0, z, ry); g.castShadow = false;
  }

  /* ---------- the ground picture ---------- */
  function groundTexture(img) {
    var c = document.createElement("canvas"), k = img.naturalWidth / W;
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    var x = c.getContext("2d");
    x.drawImage(img, 0, 0);
    function patch(sx, sy, sw, sh) {
      var p = document.createElement("canvas"); p.width = Math.round(sw * k); p.height = Math.round(sh * k);
      p.getContext("2d").drawImage(img, sx * k, sy * k, sw * k, sh * k, 0, 0, p.width, p.height);
      return x.createPattern(p, "repeat");
    }
    var mulch = patch(1040, 680, 130, 76), tan = patch(125, 415, 100, 44);
    function dot(px, pz, r, fill) { x.fillStyle = fill; x.beginPath(); x.arc(px * k, pz * k, r * k, 0, 6.3); x.fill(); }
    function poly(pts, fill) { x.fillStyle = fill; x.beginPath(); pts.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](p[0] * k, p[1] * k); }); x.closePath(); x.fill(); }
    function clean(px, pz, r) {
      /* swap only the near-black pixels (the plan's tree drawings) for mulch */
      var x0 = Math.round((px - r) * k), y0 = Math.round((pz - r) * k), s = Math.round(2 * r * k);
      var t = document.createElement("canvas"); t.width = t.height = s; var tx = t.getContext("2d");
      tx.fillStyle = mulch; tx.fillRect(0, 0, s, s);
      var a = x.getImageData(x0, y0, s, s), b = tx.getImageData(0, 0, s, s), A = a.data, B = b.data;
      for (var i = 0; i < A.length; i += 4) if (A[i] * 0.3 + A[i + 1] * 0.59 + A[i + 2] * 0.11 < 74) { A[i] = B[i]; A[i + 1] = B[i + 1]; A[i + 2] = B[i + 2]; }
      x.putImageData(a, x0, y0);
    }
    TREES.forEach(function (t) { if (t[2] > 60) dot(t[0], t[1], t[2] * 1.2, mulch); else clean(t[0], t[1], 62); });
    clean(320, 568, 46);
    CHAIRS.forEach(function (p) { dot(p[0], p[1], 24, tan); });
    dot(1186, 554, 22, tan);
    var conc = "#c9c9c5";
    poly([[435, 0], [435, 40], [490, 40], [490, 247], [1120, 247], [1120, 0]], conc);
    poly([[1106, 50], [1060, 224], [1400, 316], [1400, 0], [1120, 0]], conc);
    poly(SHED, conc);
    /* soften everything past the property line */
    x.fillStyle = "#c6c5bb"; x.beginPath(); x.rect(0, 0, c.width, c.height);
    LOT.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](p[0] * k, p[1] * k); }); x.closePath(); x.fill("evenodd");
    var t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  var TREES = [
    [165, 628, 100, 300], [1254, 1044, 78, 250],
    [324, 565, 34, 105], [412, 684, 36, 110], [690, 715, 38, 118], [545, 815, 36, 108], [640, 855, 34, 104], [800, 830, 36, 112],
    [941, 783, 40, 124], [907, 925, 36, 110], [1066, 973, 38, 118], [1180, 880, 36, 112], [1333, 810, 30, 100], [1338, 880, 30, 104],
    [1106, 1061, 34, 104], [1163, 1112, 32, 98]
  ];
  var CHAIRS = [[1160, 506], [1231, 528], [1137, 585], [1211, 599]];

  function build(img) {
    scene = new T.Scene();
    var sky = document.createElement("canvas"); sky.width = 4; sky.height = 256;
    var sx = sky.getContext("2d"), gr = sx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#aebfca"); gr.addColorStop(0.55, "#d3dadc"); gr.addColorStop(1, "#e6e7e2");
    sx.fillStyle = gr; sx.fillRect(0, 0, 4, 256);
    var skyT = new T.CanvasTexture(sky); skyT.colorSpace = T.SRGBColorSpace; scene.background = skyT;
    scene.fog = new T.Fog(0xdcdeda, 1700, 7000);

    camera = new T.PerspectiveCamera(68, 1, 2, 9000);
    camera.rotation.order = "YXZ";
    scene.add(new T.HemisphereLight(0xffffff, 0xb8ad9c, 2.1));
    var sun = new T.DirectionalLight(0xfff3df, 2.3);
    sun.position.set(250, 1100, 1350); sun.target.position.set(720, 0, 560); scene.add(sun.target);
    sun.castShadow = true;
    var sm = coarse ? 1024 : 2048; sun.shadow.mapSize.set(sm, sm);
    var sc = sun.shadow.camera; sc.left = -950; sc.right = 950; sc.top = 950; sc.bottom = -950; sc.near = 200; sc.far = 3200;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 2.5;
    scene.add(sun);

    /* ground, shaped so the lower garden sits below the wall */
    var gx = 140, gz = 127, geo = new T.PlaneGeometry(W, H, gx, gz);
    geo.rotateX(-Math.PI / 2); geo.translate(W / 2, 0, H / 2);
    var pa = geo.attributes.position;
    for (var i = 0; i < pa.count; i++) pa.setY(i, hAt(pa.getX(i), pa.getZ(i)));
    geo.computeVertexNormals();
    ground = new T.Mesh(geo, new T.MeshLambertMaterial({ map: groundTexture(img) }));
    ground.receiveShadow = true; scene.add(ground);
    var far = new T.Mesh(new T.CircleGeometry(8000, 40), new T.MeshLambertMaterial({ color: 0xc6c5bb }));
    far.rotation.x = -Math.PI / 2; far.position.set(700, -78.5, 600); scene.add(far);

    var stucco = lam(0xcdbba6), roof = lam(0x7a5546), white = lam(0xf4f2ec), wallW = lam(0xefece4);
    var frame = lam(0xf7f6f2), glass = lam(0xa9bac4), wood = lam(0xb99a6f), cream = lam(0xece6d8), grey = lam(0xbdbbb5);
    var dark = lam(0x3a3936), metal = lam(0xb4b9bd), soil = lam(0x4d3b2e), concrete = lam(0xa7a7a3);
    greens = [lam(0x2f4a2b, { flatShading: true }), lam(0x3b5a33, { flatShading: true }), lam(0x24391f, { flatShading: true })];
    var leafy = [lam(0x47703a, { flatShading: true }), lam(0x3c6232, { flatShading: true }), lam(0x55803f, { flatShading: true })];
    var olive = [lam(0x8a9a78, { flatShading: true }), lam(0x7b8c6c, { flatShading: true })];
    var pink = lam(0xc77b8c, { flatShading: true }), plum = lam(0x8d5c86, { flatShading: true }), grass = lam(0x5f8a45, { flatShading: true });
    var redleaf = lam(0x8b3f3a, { flatShading: true }), stone = lam(0x8f8f8a, { flatShading: true });
    trunkMat = lam(0x5b4636);

    /* house */
    box(685, 99, 250, stucco, 777.5, 0, -25);
    box(196, 99, 30, stucco, 990, 0, 101);
    var r1 = gable(262, 52, 697, stucco, roof); r1.rotation.y = Math.PI / 2; r1.position.set(429, 99, -19); add(r1);
    var a = [0.9646, 0.2638], n = [-0.2638, 0.9646], A = [1064, 220], wr = -Math.atan2(a[1], a[0]);
    box(360, 99, 170, stucco, A[0] + a[0] * 180 - n[0] * 95, 0, A[1] + a[1] * 180 - n[1] * 95, wr);
    var r2 = gable(196, 46, 372, stucco, roof); r2.rotation.y = Math.atan2(a[0], a[1]);
    r2.position.set(A[0] - a[0] * 6 - n[0] * 95, 99, A[1] - a[1] * 6 - n[1] * 95); add(r2);
    [[500, 40, 36, 42], [548, 3, 30, 76], [640, 3, 30, 76], [684, 40, 24, 42], [762, 3, 62, 76], [846, 3, 62, 76]].forEach(function (w) { win(w[0], w[1], 100.6, w[2], w[3], 0, frame, glass); });
    win(960, 3, 116.6, 68, 76, 0, frame, glass); win(1052, 40, 116.6, 34, 42, 0, frame, glass);
    [[50, 3, 60, 76], [130, 40, 34, 42], [250, 40, 30, 42]].forEach(function (w) {
      win(A[0] + a[0] * w[0] - n[0] * 9.4, w[1], A[1] + a[1] * w[0] - n[1] * 9.4, w[2], w[3], wr, frame, glass);
    });

    /* pergola */
    [495, 603, 710].forEach(function (px) { box(7, 99, 7, white, px, 0, 244); box(7, 99, 7, white, px, 0, 104); });
    box(232, 11, 6, white, 602, 99, 244); box(232, 11, 6, white, 602, 99, 104);
    for (var rx = 496; rx <= 710; rx += 15.3) box(3.5, 9, 170, white, rx, 108, 172);
    for (var rz = 98; rz <= 252; rz += 11) box(226, 2.4, 3.2, white, 602, 117, rz);
    /* covered patio with the peaked roof */
    [[718, 245], [726, 245], [880, 245], [888, 245], [718, 104], [888, 104]].forEach(function (p) { box(6.5, 94, 6.5, white, p[0], 0, p[1]); });
    var r3 = gable(196, 44, 158, white, roof); r3.position.set(803, 96, 96); add(r3);
    box(184, 2.4, 150, white, 803, 93.6, 175); box(178, 8, 6, white, 803, 86, 247);
    /* dining patio cover */
    box(232, 9, 138, white, 1005, 93, 181);
    [897, 1005, 1113].forEach(function (px) { box(6.5, 93, 6.5, white, px, 0, 244); });

    /* furniture */
    var sofa = new T.Group(); sofa.position.set(585, 0, 150); scene.add(sofa);
    box(124, 6, 38, wood, 0, 4, 0, 0, sofa); box(120, 10, 34, cream, 0, 10, 1, 0, sofa); box(120, 18, 9, cream, 0, 20, -13, 0, sofa);
    box(38, 6, 44, wood, -43, 4, 40, 0, sofa); box(34, 10, 40, cream, -43, 10, 40, 0, sofa);
    [[-30, 0xb98f6c], [-8, 0xa7754f], [20, 0xc7a98a], [42, 0x9c6f4e]].forEach(function (c) { box(15, 13, 6, lam(c[1]), c[0], 21, -7, 0, sofa); });
    var ct = cyl(20, 20, 3, dark, 612, 13, 204, 20); ct.scale.x = 1.5; [[-16, -8], [16, -8], [0, 10]].forEach(function (l) { box(4, 13, 4, wood, 612 + l[0], 0, 204 + l[1]); });
    lounge(668, 182, 610, 215, cream, wood, 30); lounge(700, 198, 630, 225, cream, wood, 30);
    lounge(765, 150, 765, 400, grey, dark, 30); lounge(838, 150, 838, 400, grey, dark, 30); cyl(8, 9, 16, wood, 801, 0, 152, 10);
    cyl(24, 24, 3, cream, 1000, 30, 180, 24); cyl(7, 11, 30, cream, 1000, 0, 180, 12);
    for (var ci = 0; ci < 6; ci++) {
      var ca = ci / 6 * 6.283 + 0.4, cx = 1000 + Math.cos(ca) * 39, cz = 180 + Math.sin(ca) * 39, cg = new T.Group();
      cg.position.set(cx, 0, cz); cg.rotation.y = Math.atan2(1000 - cx, 180 - cz); scene.add(cg);
      box(17, 3, 17, dark, 0, 16, 0, 0, cg); box(17, 19, 3, dark, 0, 18, -8, 0, cg);
      [[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(function (l) { box(1.6, 16, 1.6, dark, l[0], 0, l[1], 0, cg); });
    }

    /* fire pit */
    cyl(20, 10, 17, concrete, 1186, 0, 554, 28); cyl(16, 16, 1.2, dark, 1186, 16.4, 554, 24);
    [[0, 0, 7, 0xff9a2e], [3, 2, 5, 0xffc34d], [-3, -2, 5.5, 0xff7a1a]].forEach(function (f) {
      var m = new T.Mesh(new T.ConeGeometry(f[2] * 0.55, f[2] * 2, 6), new T.MeshBasicMaterial({ color: f[3] }));
      m.position.set(1186 + f[0], 17 + f[2], 554 + f[1]); scene.add(m); flames.push(m);
    });
    CHAIRS.forEach(function (p) { lounge(p[0], p[1], 1186, 554, grey, wood); });
    tree(1284, 618, 26, 92, olive);

    /* raised garden beds */
    [[255, 345, 0], [328, 345, 0], [408, 345, 0], [340, 445, 1]].forEach(function (b) {
      var m = cyl(15, 15, 30, metal, b[0], 0, b[1], 20); m.scale.set(b[2] ? 3 : 1, 1, b[2] ? 1 : 3);
      var s = cyl(13.5, 13.5, 1, soil, b[0], 29.6, b[1], 20); s.scale.set(b[2] ? 3.2 : 1, 1, b[2] ? 1 : 3.2); s.castShadow = false;
      for (var k = -1; k <= 1; k++) {
        var px = b[0] + (b[2] ? k * 28 : 0), pz = b[1] + (b[2] ? 0 : k * 28);
        blob(px + (rnd() - 0.5) * 6, 36, pz + (rnd() - 0.5) * 6, 10, leafy[(k + 1) % 3], null, 0.7);
        blob(px + (rnd() - 0.5) * 12, 39, pz + (rnd() - 0.5) * 12, 3, lam(k ? 0xe07b2e : 0x8b3f3a), null, 1);
      }
    });

    /* the long wall, the steps and the little lights */
    wallSeg(WALL[0], WALL[1], 8, -90, 29, wallW); wallSeg(WALL[1], WALL[2], 8, -90, 29, wallW);
    var glow = new T.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: 0.55, side: T.DoubleSide });
    function lights(a, b, every) {
      var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = -Math.atan2(dz, dx);
      for (var s = every / 2; s < L; s += every) [1, -1].forEach(function (side) {
        var x = a[0] + ux * s - uz * side * 4.5, z = a[1] + uz * s + ux * side * 4.5;
        box(6, 1.6, 2.4, dark, x, 19, z, ry).castShadow = false;
        var g = new T.Mesh(new T.PlaneGeometry(7, 7), glow); g.position.set(x - uz * side * 0.4, 15.2, z + ux * side * 0.4); g.rotation.y = ry; scene.add(g);
      });
    }
    lights(WALL[0], WALL[1], 96); lights(WALL[1], WALL[2], 96);
    for (var k = 0; k < 10; k++) {
      var sp = stairPoint((k + 0.5) / 10), sl = Math.hypot(sp.dx, sp.dz), ux = sp.dx / sl, uz = sp.dz / sl, ry = -Math.atan2(sp.dz, sp.dx);
      var hy = hAt(sp.x, sp.z);
      box(23, 4, 46, concrete, sp.x, hy - 2.5, sp.z, ry);
      [1, -1].forEach(function (side) { box(23, 70, 6, wallW, sp.x - uz * side * 27, hy - 44, sp.z + ux * side * 27, ry); });
    }

    /* shed */
    var sg = new T.Group(); sg.position.set(SHED_C[0], 0, SHED_C[1]); sg.rotation.y = -Math.atan2(SHED_AX[1], SHED_AX[0]); scene.add(sg);
    var shedW = lam(0xcdb596), shedR = lam(0x6f6259), trim = lam(0x9b9288);
    box(SHED_L, 80, SHED_D, shedW, 0, 0, 0, 0, sg);
    var r4 = gable(SHED_D + 12, 30, SHED_L + 12, shedW, shedR); r4.rotation.y = Math.PI / 2; r4.position.set(-(SHED_L + 12) / 2, 80, 0); add(r4, sg);
    box(46, 70, 1.6, trim, 0, 2, SHED_D / 2 + 0.6, 0, sg); box(21, 66, 2.2, shedW, -11, 4, SHED_D / 2 + 0.8, 0, sg); box(21, 66, 2.2, shedW, 11, 4, SHED_D / 2 + 0.8, 0, sg);
    [-40, 40].forEach(function (wx) { box(18, 24, 1.6, trim, wx, 38, SHED_D / 2 + 0.6, 0, sg); box(13, 19, 2.2, lam(0x33415a), wx, 40.5, SHED_D / 2 + 0.8, 0, sg); });

    /* fences and the gate */
    var cl = document.createElement("canvas"); cl.width = cl.height = 64; var cx2 = cl.getContext("2d");
    cx2.strokeStyle = "#26282a"; cx2.lineWidth = 5; cx2.beginPath();
    cx2.moveTo(-8, -8); cx2.lineTo(72, 72); cx2.moveTo(72, -8); cx2.lineTo(-8, 72); cx2.moveTo(-8, 56); cx2.lineTo(8, 72); cx2.moveTo(56, -8); cx2.lineTo(72, 8); cx2.moveTo(56, 72); cx2.lineTo(72, 56); cx2.moveTo(-8, 8); cx2.lineTo(8, -8); cx2.stroke();
    var clT = new T.CanvasTexture(cl); clT.wrapS = clT.wrapT = T.RepeatWrapping; clT.colorSpace = T.SRGBColorSpace;
    var link = new T.MeshBasicMaterial({ map: clT, transparent: true, alphaTest: 0.25, side: T.DoubleSide });
    var post = lam(0x77797a);
    fence([[208, 270], [150, 410], [367, 537]], 55, link, post, 76, 9);
    fence([[150, 410], [40, 665]], 55, link, post, 90, 9);
    fence([[357, 550], [250, 750]], 55, link, post, 76, 9);
    fence([[0, 667], [1280, 1215]], 55, link, post, 90, 9);
    fence([[1299, 1147], [1390, 664], [1400, 600]], 55, link, post, 90, 9);
    var vinyl = new T.MeshLambertMaterial({ color: 0xd6d8d8, side: T.DoubleSide }), vpost = lam(0xe9e9e6);
    fence([[322, 0], [208, 270]], 62, vinyl, vpost, 66, 100);
    fence([[1297, 315], [1370, 324]], 56, new T.MeshLambertMaterial({ color: 0xf3f3f0, side: T.DoubleSide }), vpost, 37, 100);

    /* planting */
    TREES.forEach(function (t, i) { tree(t[0], t[1], t[2], t[3], t[2] > 60 ? leafy : (i % 3 === 2 ? leafy : greens)); });
    [[142, 743, 42], [258, 788, 40], [1152, 1073, 42], [1030, 840, 16], [1015, 982, 14], [330, 745, 13], [395, 640, 11]].forEach(function (r) { rock(r[0], r[1], r[2], stone); });
    [[600, 735], [735, 748], [880, 940], [1000, 1005], [1232, 882], [480, 762], [1085, 990]].forEach(function (p) { shrub(p[0], p[1], 17, pink); });
    [[1085, 885], [1040, 880], [1245, 866], [500, 745], [330, 720], [990, 845], [960, 722], [620, 760], [1205, 868]].forEach(function (p) { spikes(p[0], p[1], 18, plum, 9, 7); });
    [[1010, 842], [1040, 858], [866, 750], [318, 700], [1130, 1040], [700, 760]].forEach(function (p) { spikes(p[0], p[1], 15, grass, 9, 6); });
    var snake = lam(0x3f7a3c, { flatShading: true });
    [[1070, 621], [1122, 624], [1176, 628], [1232, 632], [1175, 452], [1215, 478], [1258, 503], [1298, 527], [915, 305], [895, 312], [700, 570], [712, 585]].forEach(function (p) {
      spikes(p[0], p[1], 24, snake, 7, 5); blob(p[0] + 8, hAt(p[0], p[1]) + 4, p[1] + 3, 6, redleaf, null, 0.6);
    });
    shrub(930, 300, 9, plum); shrub(688, 578, 9, plum);

    /* gold markers where the designer's views were taken */
    WT.STOPS.forEach(function (s, i) {
      var c = document.createElement("canvas"); c.width = c.height = 128; var g = c.getContext("2d");
      g.fillStyle = "rgba(255,255,255,.96)"; g.beginPath(); g.arc(64, 64, 60, 0, 6.3); g.fill();
      g.fillStyle = "#BDA572"; g.beginPath(); g.arc(64, 64, 52, 0, 6.3); g.fill();
      g.fillStyle = "#1F1F1F"; g.font = "600 62px Inter, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), 64, 68);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      var sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
      var at = standAt(i);
      sp.scale.set(26, 26, 1); sp.userData = { i: i, y: hAt(at[0], at[1]) + 84 };
      sp.position.set(at[0], sp.userData.y, at[1]); sp.renderOrder = 5; scene.add(sp); markers.push(sp);
    });

    ring = new T.Mesh(new T.RingGeometry(9, 13, 40), new T.MeshBasicMaterial({ color: 0xE9C766, transparent: true, opacity: 0.95, side: T.DoubleSide, depthTest: false }));
    ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 4; scene.add(ring);
    ray = new T.Raycaster(); v2 = new T.Vector2();
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    built = true;
  }

  /* ---------- moving ---------- */
  function fwd() { return { x: -Math.sin(yaw), z: -Math.cos(yaw) }; }
  function lookYaw(fx, fz, tx, tz) { return Math.atan2(-(tx - fx), -(tz - fz)); }
  function pull(tx, tz) {
    /* step the target back toward where you stand until it is somewhere you can be */
    for (var i = 0; i <= 40; i++) {
      var k = i / 40, x = tx + (pos.x - tx) * k, z = tz + (pos.z - tz) * k;
      if (free(x, z)) return { x: x, z: z };
    }
    return null;
  }
  function reach(a, b) {
    /* walk from a toward b and return the last clear point */
    var L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 5)), last = a;
    for (var i = 1; i <= n; i++) { var p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; if (!free(p[0], p[1])) return { p: last, hit: true }; last = p; }
    return { p: b, hit: false };
  }
  function moveTo(tx, tz, face) {
    var d = pull(tx, tz); if (!d) return false;
    var way = [], up0 = isUpper(pos.x, pos.z), up1 = isUpper(d.x, d.z);
    var onStair0 = stair(pos.x, pos.z).lat < 30, onStair1 = stair(d.x, d.z).lat < 30;
    if (up0 !== up1 && !onStair0 && !onStair1) { if (up0) way.push(STAIR_TOP, STAIR_MID, STAIR_BOT); else way.push(STAIR_BOT, STAIR_MID, STAIR_TOP); }
    way.push([d.x, d.z]);
    var pts = [[pos.x, pos.z]];
    for (var w = 0; w < way.length; w++) { var r = reach(pts[pts.length - 1], way[w]); pts.push(r.p); if (r.hit) { face = null; break; } }
    d = { x: pts[pts.length - 1][0], z: pts[pts.length - 1][1] };
    var len = 0, segs = [];
    for (var i = 0; i < pts.length - 1; i++) { var l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(l); len += l; }
    if (len < 4) { if (face != null) turnTo = face; return true; }
    glide = { pts: pts, segs: segs, len: len, t: 0, dur: Math.max(0.7, Math.min(4.2, len / 330)), face: face };
    ring.position.set(d.x, hAt(d.x, d.z) + 1.5, d.z); ring.visible = true; ring.userData.hold = true;
    hideHint();
    return true;
  }
  function groundAt(cx, cy) {
    var r = canvas.getBoundingClientRect();
    v2.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camera);
    var m = ray.intersectObjects(markers, false);
    if (m.length) return { marker: m[0].object.userData.i };
    var g = ray.intersectObject(ground, false);
    if (g.length && g[0].distance < 2600) return { x: g[0].point.x, z: g[0].point.z };
    return null;
  }
  function standAt(i) { var s = WT.STOPS[i]; return STAND[i] || [s.x, s.y]; }
  function goStop(i) {
    var s = WT.STOPS[i], p = standAt(i);
    moveTo(p[0], p[1], lookYaw(p[0], p[1], s.tx, s.ty));
  }
  function step(dt) {
    if (glide) {
      glide.t += dt / glide.dur;
      var k = Math.min(1, glide.t), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, s = e * glide.len, i = 0;
      while (i < glide.segs.length - 1 && s > glide.segs[i]) { s -= glide.segs[i]; i++; }
      var a = glide.pts[i], b = glide.pts[i + 1], f = glide.segs[i] ? Math.min(1, s / glide.segs[i]) : 1;
      pos.x = a[0] + (b[0] - a[0]) * f; pos.z = a[1] + (b[1] - a[1]) * f;
      pitch += (-0.03 - pitch) * Math.min(1, dt * 1.5);
      if (glide.pts.length > 2 && glide.face == null && k < 0.9) { var want = lookYaw(a[0], a[1], b[0], b[1]); yaw += angDiff(want, yaw) * Math.min(1, dt * 3); }
      if (k >= 1) { if (glide.face != null) turnTo = glide.face; glide = null; ring.userData.hold = false; ring.visible = false; }
    }
    if (turnTo != null) {
      var d = angDiff(turnTo, yaw); yaw += d * Math.min(1, dt * 4);
      if (Math.abs(d) < 0.01) turnTo = null;
    }
    var mv = (keys.up ? 1 : 0) - (keys.down ? 1 : 0), st = (keys.sr ? 1 : 0) - (keys.sl ? 1 : 0), tr = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
    if (tr) { yaw += tr * 1.7 * dt; turnTo = null; }
    if (mv || st) {
      if (glide) { glide = null; ring.visible = false; ring.userData.hold = false; }
      turnTo = null; hideHint();
      var f2 = fwd(), sp = (keys.fast ? 230 : 125) * dt;
      var nx = pos.x + (f2.x * mv - f2.z * st) * sp, nz = pos.z + (f2.z * mv + f2.x * st) * sp;
      if (free(nx, nz)) { pos.x = nx; pos.z = nz; }
      else if (free(nx, pos.z)) pos.x = nx;
      else if (free(pos.x, nz)) pos.z = nz;
    }
    var ty = hAt(pos.x, pos.z) + EYE;
    camY += (ty - camY) * Math.min(1, dt * 9);
    camera.position.set(pos.x, camY, pos.z);
    camera.rotation.set(pitch, yaw, 0);
  }
  function angDiff(a, b) { var d = (a - b) % 6.283185307; if (d > Math.PI) d -= 6.283185307; if (d < -Math.PI) d += 6.283185307; return d; }

  /* ---------- heads-up display ---------- */
  var mapC, mapX, hintShown = true;
  function hideHint() { if (hintShown) { hintShown = false; $("whint").classList.add("gone"); } }
  function areaName() {
    if (stair(pos.x, pos.z).lat < 30 && !inPoly(pos.x, pos.z, UPPER)) return "Steps";
    if (!isUpper(pos.x, pos.z)) return "Lower garden";
    var best = "The yard", bd = 150;
    WT.LABELS.forEach(function (l) { if (l[0] === "Lower garden path" || l[0] === "Steps") return; var d = Math.hypot(l[1] - pos.x, l[2] - pos.z); if (d < bd) { bd = d; best = l[0]; } });
    return best;
  }
  function hud(now) {
    var a = areaName(); if ($("warea").textContent !== a) $("warea").textContent = a;
    var best = -1, bd = 62;
    WT.STOPS.forEach(function (s, i) { var p = standAt(i), d = Math.hypot(p[0] - pos.x, p[1] - pos.z); if (d < bd) { bd = d; best = i; } });
    if (best !== nearStop) {
      nearStop = best;
      var card = $("wcard");
      if (best < 0) card.hidden = true;
      else { card.hidden = false; $("wcardn").textContent = best + 1; $("wcardt").textContent = WT.STOPS[best].title; }
    }
    markers.forEach(function (m, i) { m.position.y = m.userData.y + Math.sin(now / 600 + i) * 3; m.material.opacity = i === nearStop ? 0.35 : 0.95; });
    flames.forEach(function (f, i) { var s = 0.85 + 0.25 * Math.sin(now / 90 + i * 2.1) + 0.1 * Math.sin(now / 37 + i); f.scale.set(1, s, 1); });
    if (ring.visible && ring.userData.hold) { var p = 1 + 0.12 * Math.sin(now / 120); ring.scale.set(p, p, 1); }
    /* little map */
    var w = mapC.clientWidth, h = mapC.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (mapC.width !== Math.round(w * dpr)) { mapC.width = Math.round(w * dpr); mapC.height = Math.round(h * dpr); }
    mapX.setTransform(dpr, 0, 0, dpr, 0, 0); mapX.clearRect(0, 0, w, h);
    var mx = pos.x / W * w, mz = pos.z / H * h, f = fwd(), ang = Math.atan2(f.z, f.x);
    mapX.fillStyle = "rgba(245,207,99,.75)"; mapX.beginPath(); mapX.moveTo(mx, mz); mapX.arc(mx, mz, w * 0.2, ang - 0.5, ang + 0.5); mapX.closePath(); mapX.fill();
    mapX.fillStyle = "#BDA572"; mapX.strokeStyle = "#fff"; mapX.lineWidth = 2; mapX.beginPath(); mapX.arc(mx, mz, 5, 0, 6.3); mapX.fill(); mapX.stroke();
  }
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.1, (now - lastT) / 1000 || 0.016); lastT = now;
    step(dt); hud(now);
    renderer.render(scene, camera);
  }
  function resize() {
    if (!renderer) return;
    var w = el.clientWidth, h = el.clientHeight;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 78 : 66; camera.updateProjectionMatrix();
  }

  /* ---------- input ---------- */
  function bind() {
    var down = null, lastTap = null;
    canvas.addEventListener("pointerdown", function (e) {
      if (down) return;
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    canvas.addEventListener("pointermove", function (e) {
      if (down && e.pointerId === down.id) {
        var dx = e.clientX - down.x, dy = e.clientY - down.y; down.x = e.clientX; down.y = e.clientY;
        if (Math.hypot(e.clientX - down.sx, e.clientY - down.sy) > 7) down.moved = true;
        if (down.moved) {
          var k = 0.0042 * (camera.fov / 66);
          yaw += dx * k; pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * k)); turnTo = null;
          if (!ring.userData.hold) ring.visible = false;
        }
      } else if (!down && e.pointerType === "mouse" && !glide) {
        var g = groundAt(e.clientX, e.clientY);
        canvas.style.cursor = g && g.marker != null ? "pointer" : "grab";
        if (g && g.x != null && free(g.x, g.z)) { ring.position.set(g.x, hAt(g.x, g.z) + 1.5, g.z); ring.scale.set(1, 1, 1); ring.visible = true; }
        else ring.visible = false;
      }
    });
    function up(e) {
      if (!down || e.pointerId !== down.id) return;
      var d = down, now = performance.now(); down = null;
      if (d.moved || now - d.t > 450) return;
      var g = groundAt(e.clientX, e.clientY);
      if (g && g.marker != null) { goStop(g.marker); lastTap = null; return; }
      if (lastTap && now - lastTap.t < 420 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 44) {
        lastTap = null;
        if (g && g.x != null) moveTo(g.x, g.z);
      } else {
        lastTap = { t: now, x: e.clientX, y: e.clientY };
        if (g && g.x != null && e.pointerType !== "mouse" && !glide) { var p = pull(g.x, g.z); if (p) { ring.position.set(p.x, hAt(p.x, p.z) + 1.5, p.z); ring.scale.set(1, 1, 1); ring.visible = true; } }
      }
    }
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", function () { down = null; });
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      var f = fwd(), s = -Math.sign(e.deltaY) * 26, nx = pos.x + f.x * s, nz = pos.z + f.z * s;
      if (free(nx, nz)) { glide = null; pos.x = nx; pos.z = nz; hideHint(); }
    }, { passive: false });

    var KEY = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", ArrowRight: "right", KeyA: "sl", KeyD: "sr", KeyQ: "left", KeyE: "right", ShiftLeft: "fast", ShiftRight: "fast" };
    window.addEventListener("keydown", function (e) {
      if (!running) return;
      if (e.key === "Escape" && !$("wshot").hidden) { $("wshot").hidden = true; return; }
      var k = KEY[e.code]; if (!k) return;
      keys[k] = true; if (k !== "fast") e.preventDefault();
    });
    window.addEventListener("keyup", function (e) { var k = KEY[e.code]; if (k) keys[k] = false; });
    window.addEventListener("blur", function () { keys = {}; });
    [].forEach.call(document.querySelectorAll(".w-pad button"), function (b) {
      var k = b.getAttribute("data-k");
      var on = function (e) { e.preventDefault(); keys[k] = true; }, off = function () { keys[k] = false; };
      b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
      b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    });
    $("wmap").addEventListener("click", function (e) {
      var r = this.getBoundingClientRect();
      moveTo((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H);
    });
    $("wview").addEventListener("click", function () {
      if (nearStop < 0) return;
      $("wshotimg").src = WT.src(nearStop); $("wshotimg").alt = WT.STOPS[nearStop].title;
      $("wshott").textContent = WT.STOPS[nearStop].title; $("wshot").hidden = false;
    });
    $("wshotx").addEventListener("click", function () { $("wshot").hidden = true; });
    $("wexit").addEventListener("click", close);
    $("wstart").addEventListener("click", function () { $("wintro").hidden = true; });
    var fsb = $("wfs"), req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) fsb.hidden = true;
    fsb.addEventListener("click", function () {
      var cur = document.fullscreenElement || document.webkitFullscreenElement;
      if (cur) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { try { var p = req.call(el); if (p && p.catch) p.catch(function () {}); } catch (err) {} }
    });
    function fsLabel() { fsb.textContent = (document.fullscreenElement || document.webkitFullscreenElement) ? "Exit full screen" : "Full screen"; setTimeout(resize, 60); }
    document.addEventListener("fullscreenchange", fsLabel); document.addEventListener("webkitfullscreenchange", fsLabel);
    window.addEventListener("resize", resize);
  }

  /* ---------- open and close ---------- */
  function open(startStop) {
    T = window.THREE; WT = window.WT;
    el = $("walk"); canvas = $("wcanvas");
    el.hidden = false; document.body.classList.add("walking");
    coarse = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
    $("whintt").textContent = coarse
      ? "Double tap the ground to walk there. Drag to look around."
      : "Double click the ground to walk there. Drag to look around. Arrow keys walk and turn.";
    $("wintrot").textContent = coarse
      ? "Drag to look around. Double tap any spot on the ground and you will walk over to it. The arrows in the corner step and turn. Tap a gold number to stand where the designer's view was drawn."
      : "Drag to look around. Double click any spot on the ground and you will walk over to it. The arrow keys walk and turn. Click a gold number to stand where the designer's view was drawn.";
    if (built) { start(startStop); return; }
    $("wload").hidden = false;
    var img = new Image();
    img.onload = function () {
      try {
        renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
        build(img);
        mapC = $("wmapc"); mapX = mapC.getContext("2d");
        bind();
      } catch (err) {
        $("wload").textContent = "This device cannot show the 3D walk. The guided tour still works.";
        if (window.console) console.error(err);
        setTimeout(close, 2600); return;
      }
      $("wload").hidden = true; start(startStop);
    };
    img.onerror = function () { $("wload").textContent = "The plan did not load. Please try again."; setTimeout(close, 2200); };
    img.src = WT.planSrc;
  }
  function start(startStop) {
    var si = startStop != null && startStop >= 0 ? startStop : 0, s = WT.STOPS[si], at = standAt(si), p = { x: at[0], z: at[1] };
    if (!free(p.x, p.z)) { p = { x: 560, z: 470 }; }
    pos.x = p.x; pos.z = p.z; yaw = lookYaw(p.x, p.z, s.tx, s.ty); pitch = -0.04; camY = hAt(pos.x, pos.z) + EYE;
    glide = null; turnTo = null; keys = {}; nearStop = -2;
    $("wload").hidden = true; $("wintro").hidden = false; $("wshot").hidden = true;
    hintShown = true; $("whint").classList.remove("gone");
    resize(); running = true; lastT = performance.now(); raf = requestAnimationFrame(frame);
  }
  function close() {
    running = false; cancelAnimationFrame(raf);
    var cur = document.fullscreenElement || document.webkitFullscreenElement;
    if (cur) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (err) {} }
    $("walk").hidden = true; document.body.classList.remove("walking");
  }

  window.WalkMode = { open: open, close: close, _debug: function () { return { pos: pos, yaw: yaw, pitch: pitch, free: free, hAt: hAt, moveTo: moveTo, goStop: goStop, glide: function () { return glide; }, set: function (x, z, y, p) { pos.x = x; pos.z = z; yaw = y; if (p != null) pitch = p; glide = null; } }; } };
})();
