/* Walk mode: a 3D model of the yard, built from the plan and dressed with real photo textures and plant cut-outs, that you can move around in.
   It is lit for the hour just after sunset, to match the real-life views: a warm low sun, a sunset sky, glowing windows, wall lights and firelight.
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
  var el, canvas, renderer, scene, camera, ground, ring, markers = [], flames = [], fireL = null, fireHalo = null;
  var built = false, running = false, raf = 0, lastT = 0;
  var pos = { x: 560, z: 470 }, yaw = 0, pitch = -0.04, camY = EYE;
  var keys = {}, glide = null, turnTo = null, nearStop = -1, coarse = false;
  var ray, v2;

  /* ---------- pictures ---------- */
  var TX = {}, ENV = null, ANISO = 4, skyG = null;
  var FILES = ["mask-a.png", "mask-b.png", "tx-grass.jpg", "tx-pebble.jpg", "tx-dg.jpg", "tx-mulch.jpg", "tx-concrete.jpg", "tx-gravel.jpg", "tx-stucco.jpg", "tx-shingle.jpg",
    "pl-citrus.webp", "pl-shade.webp", "pl-olive.webp", "pl-snake.webp", "pl-grass.webp", "pl-veg.webp", "pl-fringe.webp", "pl-fountain.webp", "pl-brom.webp", "sky-dusk.jpg"];
  function asset(n) {
    if (WT.assets && WT.assets[n]) return WT.assets[n];
    var base = WT.base || (/^data:/.test(WT.planSrc) ? "img/" : WT.planSrc.replace(/[^\/]*$/, ""));
    return base + n;
  }
  function loadAll(done, fail) {
    var L = new T.TextureLoader(), left = FILES.length, bad = false;
    FILES.forEach(function (n) {
      L.load(asset(n), function (t) { TX[n.replace(/\.\w+$/, "")] = t; if (!--left && !bad) done(); }, undefined, function () { if (!bad) { bad = true; fail(); } });
    });
  }
  /* a photo texture that repeats every `tile` plan units */
  function tiled(name, tile, rot) {
    var t = TX[name].clone(); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
    t.repeat.set(1 / tile, 1 / tile); if (rot) t.rotation = rot; t.anisotropy = ANISO; t.needsUpdate = true; return t;
  }
  function tex(name, tile, color, rot) { return new T.MeshLambertMaterial({ map: tiled(name, tile, rot), color: color == null ? 0xffffff : color }); }
  function drawn(w, h, tile, paint, tileV) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / tile, 1 / (tileV || tile)); t.anisotropy = ANISO; return t;
  }

  /* ---------- building blocks ---------- */
  function lam(color, opt) { var o = { color: color }; if (opt) for (var k in opt) o[k] = opt[k]; return new T.MeshLambertMaterial(o); }
  function add(mesh, parent, noShadow) {
    if (!noShadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    (parent || scene).add(mesh); return mesh;
  }
  /* a box whose picture is measured in plan units, so a texture keeps its real size on any box */
  function box(w, h, d, mat, x, y0, z, ry, parent) {
    var g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (var i = 0; i < 24; i++) uv.setXY(i, uv.getX(i) * s[i >> 2][0], uv.getY(i) * s[i >> 2][1]);
    var m = new T.Mesh(g, mat);
    m.position.set(x, y0 + h / 2, z); if (ry) m.rotation.y = ry;
    return add(m, parent);
  }
  /* a box with soft, rounded edges, for cushions */
  function rbox(w, h, d, r, mat, x, y0, z, ry, parent) {
    var b = Math.min(r, h / 2 - 0.05), hw = w / 2 - b, hd = d / 2 - b, cr = Math.max(0.05, Math.min(r, hw, hd)), s = new T.Shape();
    s.moveTo(-hw + cr, -hd); s.lineTo(hw - cr, -hd); s.quadraticCurveTo(hw, -hd, hw, -hd + cr); s.lineTo(hw, hd - cr); s.quadraticCurveTo(hw, hd, hw - cr, hd);
    s.lineTo(-hw + cr, hd); s.quadraticCurveTo(-hw, hd, -hw, hd - cr); s.lineTo(-hw, -hd + cr); s.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
    var g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 4 });
    g.rotateX(-Math.PI / 2);
    var m = new T.Mesh(g, mat); m.position.set(x, y0 + b, z); if (ry) m.rotation.y = ry;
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
  function fence(pts, hgt, mat, postMat, step, tile, tileV) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step));
      for (var k = 0; k < n; k++) {
        var p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
        var q = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n];
        var yp = hAt(p[0], p[1]) - 2, yq = hAt(q[0], q[1]) - 2;
        quad(p, q, yp, yq, hgt, mat, Math.round((L / n) / tile), hgt / (tileV || tile));
        cyl(1.4, 1.4, hgt + 4, postMat, p[0], yp, p[1], 6);
      }
      cyl(1.4, 1.4, hgt + 4, postMat, b[0], hAt(b[0], b[1]) - 2, b[1], 6);
    }
  }

  /* ---------- plants: real cut-out photos on crossed panels ---------- */
  var batches = {};
  function plant(kind, x, z, h, y0, planes, far, wide) {
    var t = TX["pl-" + kind], w = h * t.image.width / t.image.height * (wide || 1), key = kind + (far ? "-far" : "");
    var b = batches[key] || (batches[key] = { kind: kind, far: !!far, p: [], u: [], n: [], e: [], i: [] });
    var y = y0 != null ? y0 : hAt(x, z) - 1.5, a0 = rnd() * 3.1416, n = planes || 2;
    for (var k = 0; k < n; k++) {
      var a = a0 + k * Math.PI / n, cx = Math.cos(a) * w / 2, cz = Math.sin(a) * w / 2, base = b.p.length / 3, fl = rnd() < 0.5;
      b.p.push(x - cx, y, z - cz, x + cx, y, z + cz, x + cx, y + h, z + cz, x - cx, y + h, z - cz);
      b.u.push(fl ? 1 : 0, 0, fl ? 0 : 1, 0, fl ? 0 : 1, 1, fl ? 1 : 0, 1);
      b.n.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
      var ex = -Math.sin(a), ez = Math.cos(a); b.e.push(ex, 0, ez, ex, 0, ez, ex, 0, ez, ex, 0, ez);
      /* both faces, so each side is lit the same way */
      b.i.push(base, base + 1, base + 2, base, base + 2, base + 3, base, base + 2, base + 1, base, base + 3, base + 2);
    }
  }
  function flushPlants() {
    Object.keys(batches).forEach(function (k) {
      var b = batches[k], g = new T.BufferGeometry(), t = TX["pl-" + b.kind];
      g.setAttribute("position", new T.Float32BufferAttribute(b.p, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(b.u, 2));
      g.setAttribute("normal", new T.Float32BufferAttribute(b.n, 3));
      g.setAttribute("pn", new T.Float32BufferAttribute(b.e, 3));
      g.setIndex(b.i);
      t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true;
      var pmat = new T.MeshLambertMaterial({ map: t, alphaTest: 0.5, color: b.far ? 0xd3d8cc : 0xffffff });
      /* a panel seen edge-on would show as a thin line, so it fades out as it turns side-on to you */
      pmat.onBeforeCompile = function (s) {
        s.vertexShader = "attribute vec3 pn;\nvarying float vEdge;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vec3 wpE = ( modelMatrix * vec4( position, 1.0 ) ).xyz;\n vEdge = abs( dot( normalize( cameraPosition.xz - wpE.xz ), normalize( pn.xz ) ) );");
        s.fragmentShader = "varying float vEdge;\n" + s.fragmentShader.replace("#include <alphatest_fragment>", "diffuseColor.a *= smoothstep( 0.08, 0.34, vEdge );\n#include <alphatest_fragment>");
      };
      var m = new T.Mesh(g, pmat);
      m.castShadow = !b.far; m.receiveShadow = false; scene.add(m);
    });
    batches = {};
  }
  function rock(x, z, r, mat) {
    var g = new T.SphereGeometry(r, 14, 10), p = g.attributes.position, a = rnd() * 6, b = rnd() * 6, c = rnd() * 6;
    for (var i = 0; i < p.count; i++) {
      var px = p.getX(i) / r, py = p.getY(i) / r, pz = p.getZ(i) / r;
      var f = 1 + 0.16 * Math.sin(px * 3.1 + a) * Math.cos(py * 2.7 + b) + 0.1 * Math.sin(pz * 5.3 + c) + 0.06 * Math.sin(px * 9 + py * 7 + c);
      p.setXYZ(i, px * r * f * 1.15, py * r * f * 0.62, pz * r * f * 0.9);
    }
    g.computeVertexNormals();
    var m = new T.Mesh(g, mat); m.position.set(x, hAt(x, z) + r * 0.25, z); m.rotation.y = rnd() * 3; add(m);
  }
  /* A lounge chair that faces the point (fx, fz) */
  function lounge(x, z, fx, fz, cushion, frame, size) {
    var s = size || 34, g = new T.Group();
    g.position.set(x, hAt(x, z), z); g.rotation.y = Math.atan2(fx - x, fz - z); scene.add(g);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (l) { box(2.6, 8, 2.6, frame, l[0] * (s / 2 - 2), 0, l[1] * (s / 2 - 2), 0, g); });
    box(s, 3, s, frame, 0, 7, 0, 0, g);
    rbox(s - 5, 8, s - 6, 3, cushion, 0, 10, 2, 0, g);
    rbox(s - 5, 22, 7, 3, cushion, 0, 13, -s / 2 + 5, 0, g).rotation.x = -0.2;
    box(2.6, 9, s - 2, frame, -s / 2 + 1.3, 10, 0, 0, g); box(2.6, 9, s - 2, frame, s / 2 - 1.3, 10, 0, 0, g);
    return g;
  }
  function win(x, y0, z, w, h, ry, frame, glass) {
    var g = new T.Group(); g.position.set(x, y0, z); if (ry) g.rotation.y = ry; scene.add(g);
    box(w + 7, h + 7, 2.4, frame, 0, -3.5, 0, 0, g);
    box(w, h, 3.2, glass, 0, 0, 0, 0, g).castShadow = false;
    var nv = w > 50 ? 3 : (w > 28 ? 2 : 1), nh = h > 60 ? 3 : 1, i;
    for (i = 1; i <= nv; i++) box(1.1, h, 3.8, frame, -w / 2 + w * i / (nv + 1), 0, 0, 0, g).castShadow = false;
    for (i = 1; i <= nh; i++) box(w, 1.1, 3.8, frame, 0, h * i / (nh + 1) - 0.55, 0, 0, g).castShadow = false;
  }

  /* soft pools of warm light: flat pictures of a glow, all drawn together in one go */
  var GL = { p: [], u: [], c: [], i: [] };
  var UV_FULL = [0, 0, 1, 0, 1, 1, 0, 1], UV_HALF = [0, 0.5, 1, 0.5, 1, 0, 0, 0];
  function glowQuad(a, b, c, d, uv, k) {
    var base = GL.p.length / 3;
    [a, b, c, d].forEach(function (q) { GL.p.push(q[0], q[1], q[2]); GL.c.push(k, k * 0.74, k * 0.42); });
    Array.prototype.push.apply(GL.u, uv);
    GL.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  /* a glow lying flat on the ground */
  function glowFloor(x, z, r, k, y) {
    var y0 = y != null ? y : hAt(x, z) + 0.9;
    glowQuad([x - r, y0, z - r], [x + r, y0, z - r], [x + r, y0, z + r], [x - r, y0, z + r], UV_FULL, k);
  }
  /* a glow on an upright face: (x, z) is its middle, (ux, uz) runs along the face */
  function glowFace(x, y, z, ux, uz, hw, hh, k, half) {
    if (half) glowQuad([x - ux * hw, y, z - uz * hw], [x + ux * hw, y, z + uz * hw], [x + ux * hw, y - hh, z + uz * hw], [x - ux * hw, y - hh, z - uz * hw], UV_HALF, k);
    else glowQuad([x - ux * hw, y - hh, z - uz * hw], [x + ux * hw, y - hh, z + uz * hw], [x + ux * hw, y + hh, z + uz * hw], [x - ux * hw, y + hh, z - uz * hw], UV_FULL, k);
  }
  function glowTex() {
    var c = document.createElement("canvas"); c.width = c.height = 128; var g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.16, "rgba(255,255,255,.62)"); r.addColorStop(0.45, "rgba(255,255,255,.2)"); r.addColorStop(0.75, "rgba(255,255,255,.05)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function flushGlow(tex) {
    var g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(GL.p, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(GL.u, 2));
    g.setAttribute("color", new T.Float32BufferAttribute(GL.c, 3));
    g.setIndex(GL.i);
    var m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }));
    m.renderOrder = 2; scene.add(m);
    GL = { p: [], u: [], c: [], i: [] };
  }

  var TREES = [
    [165, 628, 100, 300], [1254, 1044, 78, 250],
    [324, 565, 34, 105], [412, 684, 36, 110], [690, 715, 38, 118], [545, 815, 36, 108], [640, 855, 34, 104], [800, 830, 36, 112],
    [941, 783, 40, 124], [907, 925, 36, 110], [1066, 973, 38, 118], [1180, 880, 36, 112], [1333, 810, 30, 100], [1338, 880, 30, 104],
    [1106, 1061, 34, 104], [1163, 1112, 32, 98]
  ];
  var CHAIRS = [[1160, 506], [1231, 528], [1137, 585], [1211, 599]];

  /* the ground shader: reads two mask pictures that say what each spot is made of, and blends real photos of each material */
  var GROUND_GLSL = [
    "#ifdef USE_MAP",
    "  vec3 ma = texture2D( map, vMapUv ).rgb;",
    "  vec3 mb = texture2D( tMaskB, vMapUv ).rgb;",
    "  vec2 wu = vMapUv * vec2( 1400.0, 1271.0 );",
    "  float macro = texture2D( tNoise, wu / 900.0 ).r * 0.6 + texture2D( tNoise, wu / 230.0 + 0.37 ).r * 0.4;",
    "  vec3 cG = texture2D( tGrass, wu / 50.0 ).rgb;",
    "  vec3 cP = texture2D( tPebble, wu / 38.0 ).rgb;",
    "  vec3 cD = texture2D( tDg, wu / 48.0 ).rgb;",
    "  vec3 cM = texture2D( tMulch, wu / 42.0 ).rgb;",
    "  vec3 cC = texture2D( tConc, wu / 72.0 ).rgb;",
    "  vec3 cE = texture2D( tGravel, wu / 24.0 ).rgb;",
    "  float tot = ma.r + ma.g + ma.b + mb.r + mb.g + mb.b;",
    "  vec3 inside = ( cG * ma.r + cP * ma.g + cD * ma.b + cM * mb.r + cC * mb.g + cE * mb.b ) / max( tot, 0.001 );",
    "  vec3 outside = mix( cD * vec3( 0.6, 0.6, 0.52 ), cG * 0.85, smoothstep( 0.42, 0.62, macro ) );",
    "  vec3 gcol = mix( outside, inside, clamp( tot, 0.0, 1.0 ) );",
    "  gcol *= 0.84 + 0.32 * macro;",
    "  diffuseColor.rgb *= gcol;",
    "#endif"
  ].join("\n");

  function build() {
    scene = new T.Scene();
    ANISO = Math.min(coarse ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
    /* the open sky above the photo takes its colour from the top edge of the photo, then deepens overhead */
    var skyImg = TX["sky-dusk"].image, sc2 = document.createElement("canvas"); sc2.width = 16; sc2.height = 16;
    var sx2 = sc2.getContext("2d"), top = [200, 170, 190];
    try { sx2.drawImage(skyImg, 0, 0, skyImg.width, Math.max(1, skyImg.height * 0.02), 0, 0, 16, 16); var sd = sx2.getImageData(0, 0, 16, 16).data; top = [0, 0, 0]; for (var q = 0; q < sd.length; q += 4) { top[0] += sd[q] / 256; top[1] += sd[q + 1] / 256; top[2] += sd[q + 2] / 256; } } catch (err) {}
    var SKY_TOP = new T.Color().setRGB(top[0] / 255, top[1] / 255, top[2] / 255, T.SRGBColorSpace);
    var SKY_HIGH = new T.Color().setRGB(top[0] / 255 * 0.5 + 0.13, top[1] / 255 * 0.5 + 0.15, top[2] / 255 * 0.5 + 0.24, T.SRGBColorSpace);
    scene.background = SKY_TOP.clone();
    scene.fog = new T.Fog(0xedc2a2, 2600, 13000);

    camera = new T.PerspectiveCamera(68, 1, 2, 9000);
    camera.rotation.order = "YXZ";
    /* the hour just after sunset: soft peach light from the whole sky, and a low warm sun from the south west */
    scene.add(new T.HemisphereLight(0xffd3b4, 0x8d7460, 1.6));
    var sun = new T.DirectionalLight(0xffae72, 2.5);
    sun.position.set(-700, 470, 1500); sun.target.position.set(720, 0, 560); scene.add(sun.target);
    sun.castShadow = true;
    var sm = coarse ? 2048 : 4096; sun.shadow.mapSize.set(sm, sm);
    var sc = sun.shadow.camera; sc.left = -950; sc.right = 950; sc.top = 950; sc.bottom = -950; sc.near = 200; sc.far = 3200;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 2.2;
    scene.add(sun);

    /* what shiny things reflect: a sunset sky over warm ground */
    var ec = document.createElement("canvas"); ec.width = 256; ec.height = 128;
    var ex = ec.getContext("2d"), eg = ex.createLinearGradient(0, 0, 0, 128);
    eg.addColorStop(0, "#6f7fae"); eg.addColorStop(0.3, "#e9a98f"); eg.addColorStop(0.495, "#ffd9a0"); eg.addColorStop(0.52, "#8a7462"); eg.addColorStop(1, "#5d5046");
    ex.fillStyle = eg; ex.fillRect(0, 0, 256, 128);
    var et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping; et.colorSpace = T.SRGBColorSpace;
    var pm = new T.PMREMGenerator(renderer); ENV = pm.fromEquirectangular(et).texture; pm.dispose(); et.dispose();

    /* the sky and the neighborhood on the horizon: a photo wrapped around you, with open sky above it */
    var R = 6400, st = TX["sky-dusk"]; st.colorSpace = T.SRGBColorSpace; st.wrapS = T.MirroredRepeatWrapping; st.repeat.set(4, 1); st.anisotropy = ANISO; st.needsUpdate = true;
    var ch = 2 * Math.PI * R / 4 / (st.image.width / st.image.height);
    skyG = new T.Group(); scene.add(skyG);
    var dg = new T.SphereGeometry(R * 1.04, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2 + 0.25), dp = dg.attributes.position, dc = [], tc = new T.Color();
    for (var di = 0; di < dp.count; di++) {
      var el2 = Math.asin(Math.max(-1, Math.min(1, dp.getY(di) / (R * 1.04))));
      tc.copy(SKY_TOP).lerp(SKY_HIGH, sstep(0.6, 1.5, el2)); dc.push(tc.r, tc.g, tc.b);
    }
    dg.setAttribute("color", new T.Float32BufferAttribute(dc, 3));
    var dome = new T.Mesh(dg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false }));
    dome.renderOrder = -3; dome.frustumCulled = false; skyG.add(dome);
    var band = new T.Mesh(new T.CylinderGeometry(R, R, ch, 72, 1, true), new T.MeshBasicMaterial({ map: st, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false }));
    band.position.y = ch * 0.4; band.renderOrder = -2; band.frustumCulled = false; skyG.add(band);

    /* ground, shaped so the lower garden sits below the wall */
    var gx = 140, gz = 127, geo = new T.PlaneGeometry(W, H, gx, gz);
    geo.rotateX(-Math.PI / 2); geo.translate(W / 2, 0, H / 2);
    var pa = geo.attributes.position;
    for (var i = 0; i < pa.count; i++) pa.setY(i, hAt(pa.getX(i), pa.getZ(i)));
    geo.computeVertexNormals();
    ["mask-a", "mask-b"].forEach(function (n) { var m = TX[n]; m.generateMipmaps = false; m.minFilter = T.LinearFilter; m.needsUpdate = true; });
    function raw(name) { var t = TX[name]; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.anisotropy = ANISO; t.needsUpdate = true; return { value: t }; }
    var nc = document.createElement("canvas"); nc.width = nc.height = 64; var nx2 = nc.getContext("2d"), nd = nx2.createImageData(64, 64);
    for (var ni = 0; ni < nd.data.length; ni += 4) { var nv = Math.floor(rnd() * 255); nd.data[ni] = nd.data[ni + 1] = nd.data[ni + 2] = nv; nd.data[ni + 3] = 255; }
    nx2.putImageData(nd, 0, 0);
    var noiseT = new T.CanvasTexture(nc); noiseT.wrapS = noiseT.wrapT = T.RepeatWrapping;
    var GU = { tMaskB: { value: TX["mask-b"] }, tNoise: { value: noiseT }, tGrass: raw("tx-grass"), tPebble: raw("tx-pebble"), tDg: raw("tx-dg"), tMulch: raw("tx-mulch"), tConc: raw("tx-concrete"), tGravel: raw("tx-gravel") };
    var gm = new T.MeshLambertMaterial({ map: TX["mask-a"] });
    gm.onBeforeCompile = function (s) {
      for (var k in GU) s.uniforms[k] = GU[k];
      s.fragmentShader = "uniform sampler2D tMaskB, tNoise, tGrass, tPebble, tDg, tMulch, tConc, tGravel;\n" + s.fragmentShader.replace("#include <map_fragment>", GROUND_GLSL);
    };
    ground = new T.Mesh(geo, gm);
    ground.receiveShadow = true; scene.add(ground);
    var farT = tiled("tx-dg", 1); farT.repeat.set(190, 190);
    var far = new T.Mesh(new T.CircleGeometry(8000, 40), new T.MeshLambertMaterial({ map: farT, color: 0x8f9272 }));
    far.rotation.x = -Math.PI / 2; far.position.set(700, -78.5, 600); scene.add(far);

    /* materials */
    var stucco = tex("tx-stucco", 64, 0xd9cbb5), roof = tex("tx-shingle", 50, 0xd6cec8, Math.PI / 2);
    var white = lam(0xf6f4ee), wallW = tex("tx-stucco", 64, 0xf8f5ee), frame = lam(0xf8f7f3);
    var glass = new T.MeshStandardMaterial({ color: 0x9fb4c2, metalness: 1, roughness: 0.06, envMap: ENV, envMapIntensity: 1.25 });
    /* house windows with the lights on inside */
    var litT = drawn(64, 128, 46, function (c, w, h) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffe7ae"); g.addColorStop(0.55, "#ffc766"); g.addColorStop(1, "#f29a3a");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      var v = c.createLinearGradient(0, 0, w, 0); v.addColorStop(0, "rgba(190,96,30,.32)"); v.addColorStop(0.22, "rgba(190,96,30,0)"); v.addColorStop(0.78, "rgba(190,96,30,0)"); v.addColorStop(1, "rgba(190,96,30,.32)");
      c.fillStyle = v; c.fillRect(0, 0, w, h);
    }, 84);
    var lit = new T.MeshBasicMaterial({ map: litT, toneMapped: false });
    var GLOW = glowTex();
    var woodT = drawn(256, 256, 44, function (c, w, h) {
      c.fillStyle = "#a8845a"; c.fillRect(0, 0, w, h);
      for (var k = 0; k < 420; k++) { var y = rnd() * h, l = 30 + rnd() * 200, x = rnd() * w - 40; c.fillStyle = rnd() < 0.5 ? "rgba(70,45,22,.10)" : "rgba(235,205,160,.10)"; c.fillRect(x, y, l, 1 + rnd() * 1.6); }
      c.fillStyle = "rgba(40,26,14,.55)"; for (var p = 0; p < 4; p++) c.fillRect(0, p * 64, w, 1.6);
    });
    var wood = new T.MeshLambertMaterial({ map: woodT });
    var cream = lam(0xefe8d9), grey = lam(0xb9b6ae), dark = lam(0x35332f), soil = lam(0x4a3a2e);
    var concrete = tex("tx-concrete", 60, 0xdedcd6), stone = tex("tx-concrete", 34, 0xb3aa9c);
    var metalT = drawn(64, 8, 1, function (c, w, h) { for (var x = 0; x < w; x++) { var v = Math.round(206 + 44 * Math.sin(x / 16 * 6.2832)); c.fillStyle = "rgb(" + v + "," + v + "," + (v + 4) + ")"; c.fillRect(x, 0, 1, h); } });
    metalT.repeat.set(19, 1);
    var metal = new T.MeshStandardMaterial({ map: metalT, color: 0xffffff, metalness: 0.5, roughness: 0.5, envMap: ENV, envMapIntensity: 1.2 });
    var metalTop = new T.MeshStandardMaterial({ color: 0xc9ced2, metalness: 0.5, roughness: 0.5, envMap: ENV, envMapIntensity: 1.2 });

    /* house */
    box(685, 99, 250, stucco, 777.5, 0, -25);
    box(196, 99, 30, stucco, 990, 0, 101);
    var r1 = gable(262, 52, 697, stucco, roof); r1.rotation.y = Math.PI / 2; r1.position.set(429, 99, -19); add(r1);
    var a = [0.9646, 0.2638], n = [-0.2638, 0.9646], A = [1064, 220], wr = -Math.atan2(a[1], a[0]);
    box(360, 99, 170, stucco, A[0] + a[0] * 180 - n[0] * 95, 0, A[1] + a[1] * 180 - n[1] * 95, wr);
    var r2 = gable(196, 46, 372, stucco, roof); r2.rotation.y = Math.atan2(a[0], a[1]);
    r2.position.set(A[0] - a[0] * 6 - n[0] * 95, 99, A[1] - a[1] * 6 - n[1] * 95); add(r2);
    [[500, 40, 36, 42], [548, 3, 30, 76], [640, 3, 30, 76], [684, 40, 24, 42], [762, 3, 62, 76], [846, 3, 62, 76]].forEach(function (w) { win(w[0], w[1], 100.6, w[2], w[3], 0, frame, lit); glowFloor(w[0], 100.6 + 34, 46 + w[2] * 0.5, w[1] < 10 ? 0.5 : 0.22, 0.8); });
    win(960, 3, 116.6, 68, 76, 0, frame, lit); win(1052, 40, 116.6, 34, 42, 0, frame, lit); glowFloor(960, 152, 80, 0.5, 0.8);
    [[50, 3, 60, 76], [130, 40, 34, 42], [250, 40, 30, 42]].forEach(function (w) {
      win(A[0] + a[0] * w[0] - n[0] * 9.4, w[1], A[1] + a[1] * w[0] - n[1] * 9.4, w[2], w[3], wr, frame, lit);
      glowFloor(A[0] + a[0] * w[0] + n[0] * 24, A[1] + a[1] * w[0] + n[1] * 24, 44 + w[2] * 0.5, w[1] < 10 ? 0.45 : 0.2, 0.8);
    });
    /* wall lamps beside the doors, each with a halo on the stucco */
    var lampM = new T.MeshBasicMaterial({ color: 0xfff0c8, toneMapped: false });
    function sconce(x, z, ux, uz, nx, nz) {
      box(4, 9, 3.4, dark, x + nx * 1.7, 58, z + nz * 1.7, -Math.atan2(uz, ux)).castShadow = false;
      box(3, 5, 3.8, lampM, x + nx * 1.9, 56.5, z + nz * 1.9, -Math.atan2(uz, ux)).castShadow = false;
      glowFace(x + nx * 0.8, 58, z + nz * 0.8, ux, uz, 40, 40, 0.95);
    }
    [594, 715, 804].forEach(function (sx) { sconce(sx, 100, 1, 0, 0, 1); });
    sconce(912, 116, 1, 0, 0, 1); sconce(1020, 116, 1, 0, 0, 1);
    [92, 192, 300].forEach(function (d) { sconce(A[0] + a[0] * d - n[0] * 10, A[1] + a[1] * d - n[1] * 10, a[0], a[1], n[0], n[1]); });
    /* the lamps that light the patios */
    [[602, 86, 168, 15000], [803, 82, 172, 15000], [1005, 82, 184, 15000]].forEach(function (l) {
      var pl = new T.PointLight(0xffb062, l[3], 420, 2); pl.position.set(l[0], l[1], l[2]); scene.add(pl);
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

    /* lounge furniture */
    var sofa = new T.Group(); sofa.position.set(585, 0, 150); scene.add(sofa);
    box(124, 5, 38, wood, 0, 4, 0, 0, sofa);
    [[-56, -15], [56, -15], [-56, 15], [56, 15]].forEach(function (l) { box(4, 4, 4, wood, l[0], 0, l[1], 0, sofa); });
    [-38, 0, 38].forEach(function (cx) { rbox(37, 9, 30, 3, cream, cx, 9, 3, 0, sofa); rbox(37, 17, 9, 3.5, cream, cx, 15, -13, 0, sofa).rotation.x = -0.14; });
    rbox(7, 15, 36, 3, cream, -60.5, 9, 0, 0, sofa); rbox(7, 15, 36, 3, cream, 60.5, 9, 0, 0, sofa);
    box(38, 5, 44, wood, -43, 4, 40, 0, sofa); rbox(36, 9, 42, 3, cream, -43, 9, 40, 0, sofa);
    [[-34, 0xb5623d, 0.18], [-13, 0xcfae8a, -0.14], [17, 0x9a5a3c, 0.1], [40, 0xd9c7a8, -0.2]].forEach(function (c) {
      var p = rbox(14, 13, 5.5, 2.6, lam(c[1]), c[0], 18, -6, 0, sofa); p.rotation.x = -0.28; p.rotation.z = c[2];
    });
    var ct = cyl(20, 20, 3, dark, 612, 13, 204, 32); ct.scale.x = 1.5; [[-16, -8], [16, -8], [0, 10]].forEach(function (l) { box(4, 13, 4, wood, 612 + l[0], 0, 204 + l[1]); });
    lounge(668, 182, 610, 215, cream, wood, 30); lounge(700, 198, 630, 225, cream, wood, 30);
    lounge(765, 150, 765, 400, grey, dark, 30); lounge(838, 150, 838, 400, grey, dark, 30); cyl(8, 9, 16, wood, 801, 0, 152, 20);
    /* dining table and chairs */
    cyl(25, 25, 2.6, cream, 1000, 30, 180, 40); cyl(6, 6, 26, cream, 1000, 4, 180, 16); cyl(15, 17, 4, cream, 1000, 0, 180, 24);
    for (var ci = 0; ci < 6; ci++) {
      var ca = ci / 6 * 6.283 + 0.4, cx = 1000 + Math.cos(ca) * 40, cz = 180 + Math.sin(ca) * 40, cg = new T.Group();
      cg.position.set(cx, 0, cz); cg.rotation.y = Math.atan2(1000 - cx, 180 - cz); scene.add(cg);
      rbox(18, 3.4, 18, 1.4, dark, 0, 15.6, 0, 0, cg); rbox(18, 20, 3, 1.3, dark, 0, 18, -8.5, 0, cg).rotation.x = -0.12;
      [[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(function (l) { box(1.6, 16, 1.6, dark, l[0], 0, l[1], 0, cg); });
    }

    /* fire pit */
    var bowl = new T.Mesh(new T.LatheGeometry([new T.Vector2(0.1, 0), new T.Vector2(11, 0), new T.Vector2(19.5, 13), new T.Vector2(21, 17.5), new T.Vector2(18.6, 17.5), new T.Vector2(17.5, 15.4), new T.Vector2(0.1, 15.4)], 40), tex("tx-concrete", 0.5, 0xcfcdc8));
    bowl.position.set(1186, 0, 554); add(bowl);
    cyl(17.4, 17.4, 0.6, tex("tx-gravel", 0.2, 0x55524f), 1186, 15.2, 554, 32).castShadow = false;
    var fc = document.createElement("canvas"); fc.width = 64; fc.height = 128; var fx2 = fc.getContext("2d"), fg = fx2.createRadialGradient(32, 96, 2, 32, 84, 62);
    fg.addColorStop(0, "rgba(255,246,205,1)"); fg.addColorStop(0.22, "rgba(255,196,80,.92)"); fg.addColorStop(0.58, "rgba(255,112,22,.42)"); fg.addColorStop(1, "rgba(255,80,0,0)");
    fx2.fillStyle = fg; fx2.beginPath(); fx2.moveTo(32, 2); fx2.bezierCurveTo(60, 60, 62, 102, 32, 126); fx2.bezierCurveTo(2, 102, 4, 60, 32, 2); fx2.fill();
    var flT = new T.CanvasTexture(fc); flT.colorSpace = T.SRGBColorSpace;
    [[0, 0, 13, 25], [5, 3, 9, 16], [-5, -2, 10, 19], [1, -5, 8, 14], [-2, 5, 8, 13]].forEach(function (f) {
      var m = new T.Sprite(new T.SpriteMaterial({ map: flT, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true, fog: false }));
      m.center.set(0.5, 0.06); m.position.set(1186 + f[0], 15.4, 554 + f[1]); m.scale.set(f[2], f[3], 1); m.userData = { w: f[2], h: f[3] }; scene.add(m); flames.push(m);
    });
    CHAIRS.forEach(function (p) { lounge(p[0], p[1], 1186, 554, grey, wood); });
    fireL = new T.PointLight(0xff8436, 9000, 330, 2); fireL.position.set(1186, 34, 554); scene.add(fireL);
    fireHalo = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: 0xff9a4a, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true, fog: false, opacity: 0.7 }));
    fireHalo.position.set(1186, 28, 554); fireHalo.scale.set(120, 120, 1); scene.add(fireHalo);
    glowFloor(1186, 554, 95, 0.5);

    /* raised garden beds */
    [[255, 345, 0], [328, 345, 0], [408, 345, 0], [340, 445, 1]].forEach(function (b) {
      var m = cyl(15, 15, 30, [metal, metalTop, metalTop], b[0], 0, b[1], 40); m.scale.set(b[2] ? 3 : 1, 1, b[2] ? 1 : 3);
      var rim = cyl(15.6, 15.6, 1.4, metalTop, b[0], 29.4, b[1], 40); rim.scale.set(b[2] ? 2.94 : 1, 1, b[2] ? 1 : 2.94);
      var s = cyl(14, 14, 1, soil, b[0], 28.6, b[1], 24); s.scale.set(b[2] ? 3.1 : 1, 1, b[2] ? 1 : 3.1); s.castShadow = false;
      for (var k = -1; k <= 1; k++) plant("veg", b[0] + (b[2] ? k * 27 : 0) + (rnd() - 0.5) * 4, b[1] + (b[2] ? 0 : k * 27) + (rnd() - 0.5) * 4, 19 + rnd() * 5, 28, 2, false, 0.82);
    });

    /* the long wall, the steps and the little lights */
    wallSeg(WALL[0], WALL[1], 8, -90, 29, wallW); wallSeg(WALL[1], WALL[2], 8, -90, 29, wallW);
    wallSeg(WALL[0], WALL[1], 11, 29, 31.4, concrete); wallSeg(WALL[1], WALL[2], 11, 29, 31.4, concrete);
    var bulb = new T.MeshBasicMaterial({ color: 0xfff1cc, toneMapped: false });
    function lights(a, b, every) {
      var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = -Math.atan2(dz, dx);
      for (var s = every / 2; s < L; s += every) [1, -1].forEach(function (side) {
        var x = a[0] + ux * s - uz * side * 4.5, z = a[1] + uz * s + ux * side * 4.5;
        box(6, 1.6, 2.4, dark, x, 19, z, ry).castShadow = false;
        box(4.6, 0.5, 1.8, bulb, x, 18.5, z, ry).castShadow = false;
        /* light washing down the wall, and a pool of it on the ground below */
        glowFace(x - uz * side * 0.1, 19.4, z + ux * side * 0.1, ux, uz, 21, 38, 1.0, true);
        var gx2 = x - uz * side * 15, gz2 = z + ux * side * 15;
        glowFloor(gx2, gz2, 27, 0.5);
      });
    }
    lights(WALL[0], WALL[1], 96); lights(WALL[1], WALL[2], 96);
    for (var k = 0; k < 10; k++) {
      var sp = stairPoint((k + 0.5) / 10), sl = Math.hypot(sp.dx, sp.dz), ux = sp.dx / sl, uz = sp.dz / sl, ry = -Math.atan2(sp.dz, sp.dx);
      var hy = hAt(sp.x, sp.z);
      box(23, 4, 46, concrete, sp.x, hy - 2.5, sp.z, ry);
      [1, -1].forEach(function (side) { box(23, 70, 6, wallW, sp.x - uz * side * 27, hy - 44, sp.z + ux * side * 27, ry); });
    }

    /* shed: board and batten siding */
    var sg = new T.Group(); sg.position.set(SHED_C[0], 0, SHED_C[1]); sg.rotation.y = -Math.atan2(SHED_AX[1], SHED_AX[0]); scene.add(sg);
    var sidingT = drawn(64, 64, 12, function (c, w, h) {
      c.fillStyle = "#cfb894"; c.fillRect(0, 0, w, h); c.fillStyle = "#dcc7a5"; c.fillRect(26, 0, 12, h);
      c.fillStyle = "rgba(60,45,30,.45)"; c.fillRect(25, 0, 1.4, h); c.fillRect(38, 0, 1.4, h);
    });
    var shedW = new T.MeshLambertMaterial({ map: sidingT }), shedR = tex("tx-shingle", 50, new T.Color().setRGB(0.66, 0.84, 1.08), Math.PI / 2), trim = lam(0xa39a90);
    box(SHED_L, 80, SHED_D, shedW, 0, 0, 0, 0, sg);
    var r4 = gable(SHED_D + 12, 30, SHED_L + 12, shedW, shedR); r4.rotation.y = Math.PI / 2; r4.position.set(-(SHED_L + 12) / 2, 80, 0); add(r4, sg);
    box(46, 70, 1.6, trim, 0, 2, SHED_D / 2 + 0.6, 0, sg); box(21, 66, 2.2, shedW, -11, 4, SHED_D / 2 + 0.8, 0, sg); box(21, 66, 2.2, shedW, 11, 4, SHED_D / 2 + 0.8, 0, sg);
    [-40, 40].forEach(function (wx) { box(18, 24, 1.6, trim, wx, 38, SHED_D / 2 + 0.6, 0, sg); box(13, 19, 2.2, glass, wx, 40.5, SHED_D / 2 + 0.8, 0, sg); });

    /* fences and the gate */
    var clT = drawn(64, 64, 1, function (c) {
      c.strokeStyle = "#3a3d40"; c.lineWidth = 4; c.beginPath();
      c.moveTo(-8, -8); c.lineTo(72, 72); c.moveTo(72, -8); c.lineTo(-8, 72); c.moveTo(-8, 56); c.lineTo(8, 72); c.moveTo(56, -8); c.lineTo(72, 8); c.moveTo(56, 72); c.lineTo(72, 56); c.moveTo(-8, 8); c.lineTo(8, -8); c.stroke();
    });
    clT.repeat.set(1, 1);
    var link = new T.MeshBasicMaterial({ map: clT, transparent: true, alphaTest: 0.25, side: T.DoubleSide });
    var post = lam(0x77797a);
    fence([[208, 270], [150, 410], [367, 537]], 55, link, post, 76, 9);
    fence([[150, 410], [40, 665]], 55, link, post, 90, 9);
    fence([[357, 550], [250, 750]], 55, link, post, 76, 9);
    fence([[0, 667], [1280, 1215]], 55, link, post, 90, 9);
    fence([[1299, 1147], [1390, 664], [1400, 600]], 55, link, post, 90, 9);
    var pkT = drawn(96, 256, 1, function (c, w, h) {
      c.clearRect(0, 0, w, h);
      for (var p = 0; p < 3; p++) {
        var x = p * 32 + 5; c.fillStyle = "#e3e5e4"; c.beginPath(); c.moveTo(x, h); c.lineTo(x, 22); c.lineTo(x + 11, 4); c.lineTo(x + 22, 22); c.lineTo(x + 22, h); c.closePath(); c.fill();
        c.fillStyle = "rgba(120,125,128,.35)"; c.fillRect(x + 19, 22, 3, h);
      }
      c.fillStyle = "#d4d7d6"; c.fillRect(0, 62, w, 16); c.fillRect(0, 206, w, 16);
    });
    pkT.wrapT = T.ClampToEdgeWrapping; pkT.repeat.set(1, 1);
    var picket = new T.MeshLambertMaterial({ map: pkT, alphaTest: 0.5, side: T.DoubleSide }), vpost = lam(0xe9e9e6);
    fence([[322, 0], [208, 270]], 62, picket, vpost, 66, 13, 62);
    fence([[1297, 315], [1370, 324]], 56, picket, vpost, 37, 13, 56);

    /* planting */
    TREES.forEach(function (t) {
      if (t[2] > 60) plant("shade", t[0], t[1], t[3] * 1.2, null, 3, false, 0.62);
      else plant("citrus", t[0], t[1], t[3] * (0.9 + rnd() * 0.18), null, 3);
    });
    plant("olive", 1284, 618, 104, null, 3);
    [[142, 743, 42], [258, 788, 40], [1152, 1073, 42], [1030, 840, 16], [1015, 982, 14], [330, 745, 13], [395, 640, 11]].forEach(function (r) { rock(r[0], r[1], r[2], stone); });
    [[600, 735], [735, 748], [880, 940], [1000, 1005], [1232, 882], [480, 762], [1085, 990]].forEach(function (p) { plant("fringe", p[0], p[1], 30 + rnd() * 8); });
    [[1085, 885], [1040, 880], [1245, 866], [500, 745], [330, 720], [990, 845], [960, 722], [620, 760], [1205, 868]].forEach(function (p) { plant("fountain", p[0], p[1], 34 + rnd() * 8); });
    [[1010, 842], [1040, 858], [866, 750], [318, 700], [1130, 1040], [700, 760]].forEach(function (p) { plant("grass", p[0], p[1], 21 + rnd() * 5); });
    [[1070, 621], [1122, 624], [1176, 628], [1232, 632], [1175, 452], [1215, 478], [1258, 503], [1298, 527], [915, 305], [895, 312], [700, 570], [712, 585]].forEach(function (p) {
      plant("snake", p[0], p[1], 27 + rnd() * 6); plant("brom", p[0] + 9, p[1] + 4, 10 + rnd() * 3);
    });
    plant("fringe", 930, 300, 20); plant("fringe", 688, 578, 20);

    /* the neighborhood past the fences: trees and a few rooftops */
    [[-70, 300, "citrus", 130], [-120, 470, "shade", 230], [-60, 610, "olive", 120], [-150, 760, "citrus", 140], [60, 800, "shade", 210], [230, 900, "citrus", 135], [420, 970, "olive", 125],
     [600, 1080, "shade", 240], [800, 1150, "citrus", 140], [960, 1230, "olive", 130], [1130, 1290, "shade", 220], [1330, 1330, "citrus", 140], [1440, 1100, "olive", 130], [1500, 900, "shade", 230],
     [1490, 700, "citrus", 135], [1530, 480, "olive", 125], [1490, 300, "shade", 200], [-230, 120, "shade", 220], [330, 1140, "shade", 200], [1700, 1250, "shade", 240], [1455, 390, "shade", 270], [1475, 560, "citrus", 210], [1445, 660, "shade", 280], [1570, 210, "shade", 290], [1490, 90, "olive", 220], [-70, 140, "shade", 230], [1620, 760, "citrus", 220], [-250, 620, "shade", 260]].forEach(function (t) {
      plant(t[2], t[0], t[1], t[3] * (0.9 + rnd() * 0.25), (t[0] < 0 || t[0] > W || t[1] > H) ? -82 : hAt(t[0], t[1]) - 6, 2, true, t[2] === "shade" ? 0.8 : 1);
    });
    var nStucco = [tex("tx-stucco", 64, 0xd8cdb8), tex("tx-stucco", 64, 0xcbb59b), tex("tx-stucco", 64, 0xe2ded2)];
    [[240, 1200, 380, 240, -0.404, -80, 0], [840, 1490, 420, 250, -0.404, -80, 1], [1740, 900, 260, 400, 0.18, -70, 2], [1770, 330, 280, 380, 0, -40, 0], [-340, 430, 260, 400, 0.3, -74, 1], [-360, 960, 380, 260, -0.2, -80, 2]].forEach(function (h) {
      var g = new T.Group(); g.position.set(h[0], h[5], h[1]); g.rotation.y = h[4]; scene.add(g);
      box(h[2], 100, h[3], nStucco[h[6]], 0, 0, 0, 0, g).castShadow = false;
      var r = gable(h[3] + 26, 50, h[2] + 26, nStucco[h[6]], roof); r.rotation.y = Math.PI / 2; r.position.set(-(h[2] + 26) / 2, 100, 0); g.add(r);
    });
    flushPlants();
    flushGlow(GLOW);

    /* gold markers where the designer's views were taken */
    WT.STOPS.forEach(function (s, i) {
      var c = document.createElement("canvas"); c.width = c.height = 128; var g = c.getContext("2d");
      g.fillStyle = "rgba(255,255,255,.96)"; g.beginPath(); g.arc(64, 64, 60, 0, 6.3); g.fill();
      g.fillStyle = "#BDA572"; g.beginPath(); g.arc(64, 64, 52, 0, 6.3); g.fill();
      g.fillStyle = "#1F1F1F"; g.font = "600 62px Inter, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), 64, 68);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      var sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false }));
      var at = standAt(i);
      sp.scale.set(26, 26, 1); sp.userData = { i: i, y: hAt(at[0], at[1]) + 84 };
      sp.position.set(at[0], sp.userData.y, at[1]); sp.renderOrder = 5; scene.add(sp); markers.push(sp);
    });

    ring = new T.Mesh(new T.RingGeometry(9, 13, 40), new T.MeshBasicMaterial({ color: 0xE9C766, transparent: true, opacity: 0.95, side: T.DoubleSide, depthTest: false, toneMapped: false }));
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
    markers.forEach(function (m, i) { m.position.y = m.userData.y + Math.sin(now / 600 + i) * 3; m.material.opacity = (i === nearStop ? 0.35 : 0.95) * Math.max(0.1, Math.min(1, (Math.hypot(m.position.x - pos.x, m.position.z - pos.z) - 50) / 110)); });
    if (fireL) { var fk = 0.86 + 0.1 * Math.sin(now / 83) + 0.06 * Math.sin(now / 31 + 1.7); fireL.intensity = 9000 * fk; fireHalo.material.opacity = 0.62 * fk; }
    flames.forEach(function (f, i) { var s = 0.85 + 0.25 * Math.sin(now / 90 + i * 2.1) + 0.1 * Math.sin(now / 37 + i); f.scale.set(f.userData.w * (1.12 - 0.12 * s), f.userData.h * s, 1); });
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
    if (skyG) skyG.position.set(camera.position.x, 0, camera.position.z);
    renderer.render(scene, camera);
  }
  function resize() {
    if (!renderer) return;
    var w = el.clientWidth, h = el.clientHeight;
    renderer.setPixelRatio(Math.min(coarse ? 1.5 : 2, window.devicePixelRatio || 1));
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
    loadAll(function () {
      try {
        renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
        renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
        build();
        mapC = $("wmapc"); mapX = mapC.getContext("2d");
        bind();
      } catch (err) {
        $("wload").textContent = "This device cannot show the 3D walk. The guided tour still works.";
        if (window.console) console.error(err);
        setTimeout(close, 2600); return;
      }
      $("wload").hidden = true; start(startStop);
    }, function () { $("wload").textContent = "The yard did not load. Please try again."; setTimeout(close, 2200); });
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

  window.WalkMode = { open: open, close: close, _debug: function () { return { scene: scene, renderer: renderer, camera: camera, pos: pos, yaw: yaw, pitch: pitch, free: free, hAt: hAt, moveTo: moveTo, goStop: goStop, glide: function () { return glide; }, set: function (x, z, y, p) { pos.x = x; pos.z = z; yaw = y; if (p != null) pitch = p; glide = null; } }; } };
})();
