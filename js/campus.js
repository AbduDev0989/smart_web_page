/*
 * Smart maktabi — 3D bino dvigateli (v2).
 * 4 qavatli bino maktabning qavat rejalari asosida quriladi; fasad binoning suratiga o'xshatilgan.
 * Mebel va jihozlar shartli. Bitta fayl ikkala muhitda ishlaydi:
 *   - oddiy sahifa: window.createCampus({ THREE, OrbitControls, ... })
 *   - Next.js:      import createCampus from './campus'
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.createCampus = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  /* Qavat rejalari: har bir qavat 400×400 px kvadrat (rejadagi o'lchov), xona = [tur, x, y, w, h] */
  var PLAN = [
    { n: 1, rooms: [['it', 3, 2, 88, 157, 's'], ['english', 92, 2, 87, 157, 's'], ['mother', 182, 2, 89, 157, 's'], ['reception', 311, 2, 87, 157, 's'], ['sat', 3, 197, 88, 137, 'n'], ['math', 92, 197, 86, 137, 'n'], ['english', 179, 197, 87, 137, 'n']], stairs: [[273, 2, 35, 80]] },
    { n: 2, rooms: [['lecture', 2, 2, 99, 184, 's'], ['english', 103, 2, 95, 184, 's'], ['english', 223, 2, 86, 182, 's'], ['math', 309, 2, 87, 182, 's'], ['mother', 2, 219, 96, 178, 'n'], ['english', 101, 219, 97, 178, 'n'], ['lecture', 223, 219, 86, 175, 'n'], ['english', 310, 219, 86, 175, 'n']], stairs: [[200, 310, 23, 87]] },
    { n: 3, rooms: [['lecture', 3, 2, 89, 177, 's'], ['english', 93, 2, 88, 177, 's'], ['gym', 227, 2, 171, 345, 'w'], ['mother', 3, 222, 88, 175, 'n'], ['english', 93, 222, 88, 175, 'n']], stairs: [[191, 304, 28, 93]] },
    { n: 4, rooms: [['cowork', 4, 3, 197, 193, 'e'], ['cowork', 2, 196, 198, 199, 'e'], ['cowork', 201, 3, 195, 388, 'w']], stairs: [[369, 313, 25, 82]] }
  ];
  var TYPES = {
    it: { n: 'IT xonasi', c: '#4263EB', k: 'tec', d: "Kompyuter savodxonligi, dasturlash va robototexnika darslari.", f: ['Kompyuterlar', 'Dasturlash asoslari', 'Robototexnika'] },
    english: { n: 'Ingliz tili xonasi', c: '#DCEBFF', k: 'abc', d: "Ingliz tili va ingliz tilida o'tiladigan asosiy fanlar uchun sinfxona.", f: ['Ingliz tilidagi darslar', 'Kichik guruhlar', 'IELTS tayyorgarligi'] },
    mother: { n: 'Ona tili xonasi', c: '#C7F2DF', k: 'lib', d: "Ona tili va adabiyot darslari o'tiladigan sinfxona.", f: ['Ona tili', 'Adabiyot', "Nutq va yozuv ko'nikmalari"] },
    sat: { n: 'SAT xonasi', c: '#FFE1D0', k: 'ielts', d: "AQSh universitetlariga kirish imtihoni SAT'ga tayyorgarlik xonasi.", f: ['SAT matematika', 'SAT reading va writing', 'Sinov imtihonlari'] },
    math: { n: 'Matematika xonasi', c: '#FFD9A8', k: 'calc', d: "Matematika va mental arifmetika darslari uchun sinfxona.", f: ['Matematika', 'Mental arifmetika', 'Mantiqiy masalalar'] },
    lecture: { n: "Ma'ruza xonasi", c: '#E3D5FF', k: 'cls', d: "Katta guruhlar uchun ma'ruza, taqdimot va seminarlar xonasi.", f: ["Ma'ruzalar", 'Taqdimotlar', 'Seminarlar'] },
    reception: { n: 'Qabulxona', c: '#E8EEFF', k: 'caf', d: "Ota-onalar va mehmonlarni kutib olish, qabul va maslahat joyi.", f: ["Qabul bo'yicha maslahat", 'Hujjatlarni topshirish', 'Mehmonlar uchun kutish joyi'] },
    gym: { n: 'Sport zali', c: '#FF965C', k: 'spt', d: "Gimnastika, karate va jamoaviy o'yinlar uchun katta zal.", f: ['Gimnastika', 'Karate', "Jamoaviy o'yinlar"] },
    cowork: { n: 'Kovorking', c: '#C7F2DF', k: 'brain', d: "O'quvchilar mustaqil ishlashi, loyihalar va guruh ishlari uchun ochiq maydon.", f: ['Mustaqil ishlash', 'Guruh loyihalari', 'Dam olish zonasi'] }
  };

  function rooms() {
    var out = [];
    PLAN.forEach(function (fl) {
      var cnt = {};
      fl.rooms.forEach(function (r, i) {
        var t = TYPES[r[0]]; cnt[r[0]] = (cnt[r[0]] || 0) + 1;
        out.push({ id: 'f' + fl.n + '-' + i, no: String(fl.n * 100 + i + 1), floor: fl.n, type: r[0], n: t.n, c: t.c, k: t.k, d: t.d, f: t.f, px: r.slice(1, 5), door: r[5] });
      });
    });
    return out;
  }

  function createCampus(o) {
    var THREE = o.THREE, OrbitControls = o.OrbitControls, canvas = o.canvas, container = o.container;
    var RM = !!o.reducedMotion;
    var mobile = (container.clientWidth || innerWidth) < 700;
    var REV = parseInt(THREE.REVISION, 10), LK = REV >= 155 ? Math.PI : 1;
    var cb = { select: o.onSelect || function () {}, tour: o.onTour || function () {}, ready: o.onReady || function () {}, floor: o.onFloor || function () {} };
    var R = o.rooms || rooms();

    /* ---------- renderer ---------- */
    var ren = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
    ren.shadowMap.enabled = !mobile; ren.shadowMap.type = THREE.PCFSoftShadowMap;
    ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.0;
    if ('outputColorSpace' in ren) ren.outputColorSpace = THREE.SRGBColorSpace; else ren.outputEncoding = THREE.sRGBEncoding;
    var srgb = function (t) { if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding; return t; };
    var scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xdcebff, 110, 240);
    var cam = new THREE.PerspectiveCamera(36, 1, 0.1, 500);

    try {
      var pm = new THREE.PMREMGenerator(ren), es = new THREE.Scene(), g0 = new THREE.SphereGeometry(50, 32, 16), cols = [], top = new THREE.Color(0xdcebff), bot = new THREE.Color(0x7fd3ac), pos = g0.attributes.position;
      for (var i = 0; i < pos.count; i++) { var k = (pos.getY(i) / 50 + 1) / 2, c = bot.clone().lerp(top, k); cols.push(c.r, c.g, c.b); }
      g0.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      es.add(new THREE.Mesh(g0, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      var lamp = new THREE.Mesh(new THREE.BoxGeometry(30, 2, 30), new THREE.MeshBasicMaterial({ color: 0xffffff })); lamp.position.y = 40; es.add(lamp);
      scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose();
    } catch (e) { /* ixtiyoriy */ }

    var hemi = new THREE.HemisphereLight(0xdfe9ff, 0x7fd3ac, 0.45 * LK); scene.add(hemi);
    var sun = new THREE.DirectionalLight(0xfff1dd, 1.45 * LK);
    sun.position.set(26, 44, 30); sun.castShadow = true;
    sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun);

    /* ---------- textures ---------- */
    var maxAniso = ren.capabilities.getMaxAnisotropy();
    function tex(w, h, draw, rx, ry) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = srgb(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = Math.min(8, maxAniso); return t; }
    var T = {
      wood: function (rx, ry, tint) { return tex(256, 256, function (g, w, h) { var p = tint || ['#c99a6b', '#bf8f5f', '#d2a476', '#c4935f']; for (var i = 0; i < 8; i++) { g.fillStyle = p[i % 4]; g.fillRect(0, i * h / 8, w, h / 8); g.fillStyle = '#00000014'; g.fillRect(0, i * h / 8, w, 2); g.fillRect((i * 97) % w, i * h / 8, 2, h / 8); } }, rx, ry); },
      tile: function (rx, ry, a, b) { return tex(128, 128, function (g, w, h) { g.fillStyle = a || '#eef2f8'; g.fillRect(0, 0, w, h); g.fillStyle = b || '#e2e8f1'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.strokeStyle = '#cdd5e1'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, rx, ry); },
      carpet: function (rx, ry, base) { return tex(128, 128, function (g, w, h) { g.fillStyle = base || '#2b3f73'; g.fillRect(0, 0, w, h); g.globalAlpha = .12; for (var i = 0; i < 900; i++) { g.fillStyle = Math.random() > .5 ? '#fff' : '#000'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, rx, ry); },
      grass: function () { return tex(256, 256, function (g, w, h) { g.fillStyle = '#8fd9b3'; g.fillRect(0, 0, w, h); for (var i = 0; i < 2500; i++) { g.fillStyle = ['#7fd0a8', '#9fe3c4', '#86d6ad', '#a8e6c9'][i % 4]; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); } }, 34, 34); },
      court: function () { return tex(512, 1024, function (g, w, h) { g.fillStyle = '#e9824a'; g.fillRect(0, 0, w, h); g.globalAlpha = .1; for (var i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(0, i * h / 40, w, h / 80); } g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(30, 30, w - 60, h - 60); g.beginPath(); g.moveTo(30, h / 2); g.lineTo(w - 30, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2, 30, 130, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(w / 2, h - 30, 130, Math.PI, 0); g.stroke(); }); },
      board: function (t1) { return tex(512, 256, function (g, w, h) { g.fillStyle = '#16324f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a4a'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.fillStyle = '#ffffffe6'; g.font = 'bold 44px sans-serif'; g.fillText(t1, 34, 80); g.font = '30px sans-serif'; g.fillStyle = '#C7F2DF'; g.fillText('a² + b² = c²', 34, 150); g.fillStyle = '#FF965C'; g.fillText('Think · Create · Grow', 34, 210); }); },
      code: function () { return tex(256, 160, function (g, w, h) { g.fillStyle = '#0b1428'; g.fillRect(0, 0, w, h); var c = ['#4263EB', '#C7F2DF', '#FF965C', '#DCEBFF']; for (var i = 0; i < 11; i++) { var x = 12 + (i % 3) * 14; while (x < w - 30) { var l = 12 + Math.random() * 46; g.fillStyle = c[(Math.random() * 4) | 0]; g.fillRect(x, 12 + i * 13, l, 6); x += l + 8; if (Math.random() > .7) break; } } }); },
      label: function (txt) { return tex(512, 96, function (g, w, h) { g.fillStyle = '#101C35d9'; g.font = '700 46px "Plus Jakarta Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt.toUpperCase(), w / 2, h / 2); }); },
      sign: function () { return tex(1024, 160, function (g, w, h) { g.clearRect(0, 0, w, h); g.font = '800 118px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e0245e'; g.shadowColor = '#ff6b9a'; g.shadowBlur = 12; g.fillText('SMART MAKTABI', w / 2, h / 2 + 6); }); },
      slats: function () { return tex(256, 256, function (g, w, h) { g.fillStyle = '#7a4a30'; g.fillRect(0, 0, w, h); for (var i = 0; i < 16; i++) { g.fillStyle = ['#a8704c', '#96603f', '#b07a54'][i % 3]; g.fillRect(i * 16 + 2, 0, 11, h); } }, 1, 3); }
    };

    /* ---------- helpers ---------- */
    var MC = {}, allStd = [];
    function mat(c, extra) { var key = c + JSON.stringify(extra || {}); if (!MC[key]) { MC[key] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: 0 }, extra)); } return MC[key]; }
    function add(mesh, g, x, y, z, cast) { mesh.position.set(x || 0, y || 0, z || 0); mesh.castShadow = cast !== false; mesh.receiveShadow = true; (g || scene).add(mesh); return mesh; }
    function box(w, h, d, m, g, x, y, z, cast) { return add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m), g, x, (y || 0) + h / 2, z, cast); }
    function cyl(r1, r2, h, m, g, x, y, z, seg) { return add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 18), typeof m === 'string' ? mat(m) : m), g, x, (y || 0) + h / 2, z); }
    function sph(r, m, g, x, y, z, seg) { return add(new THREE.Mesh(new THREE.SphereGeometry(r, seg || 16, seg || 16), typeof m === 'string' ? mat(m) : m), g, x, y, z); }
    var glass = new THREE.MeshPhysicalMaterial({ color: 0xbcd8ee, roughness: .08, metalness: .1, transparent: true, opacity: .55, emissive: 0xffd58a, emissiveIntensity: 0 });
    var archMat = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: .6 });
    var C = { navy: '#101C35', blue: '#4263EB', sky: '#DCEBFF', mint: '#C7F2DF', orange: '#FF965C', wall: '#f4f5f8', facade: '#1f4a8e', ground: '#15233f', pil: '#f2f4f7', frame: '#ffffff' };

    /* ---------- dimensions ---------- */
    var S = 20 / 400, BW = 20, H = 3.4, NF = PLAN.length, BASE = .4;
    var toX = function (px) { return (px - 200) * S; }, toZ = function (py) { return (py - 200) * S; };
    var floorY = function (f) { return BASE + (f - 1) * H; };

    /* ---------- ground & surroundings ---------- */
    var ground = new THREE.Mesh(new THREE.CircleGeometry(140, 64), new THREE.MeshStandardMaterial({ map: T.grass(), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    var paving = new THREE.MeshStandardMaterial({ map: T.tile(10, 3, '#ece7df', '#e1dbd1'), roughness: .9 });
    box(BW + 8, .06, 10, paving, scene, 0, 0, BW / 2 + 5, false);
    var road = new THREE.MeshStandardMaterial({ color: 0x4a5160, roughness: .95 });
    box(120, .04, 8, road, scene, 0, 0, BW / 2 + 15, false);
    box(BW + 1.2, BASE, BW + 1.2, '#d9dde5', scene, 0, 0, 0, false);
    function tree(x, z, s) { var g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); cyl(.18 * s, .26 * s, 2.4 * s, '#7a5a3c', g, 0, 0, 0, 8); [[0, 3.2, 0, 1.7], [.7, 2.8, .3, 1.15], [-.6, 2.9, -.3, 1.25]].forEach(function (a) { add(new THREE.Mesh(new THREE.IcosahedronGeometry(a[3] * s, 1), mat(['#3fbf8a', '#4fcb93', '#36b07e'][(Math.random() * 3) | 0], { flatShading: true })), g, a[0] * s, a[1] * s, a[2] * s); }); }
    [[-17, 8, 1.2], [17, 7, 1.1], [-18, -6, 1.3], [18, -8, 1], [-14, -18, 1.2], [12, -19, 1.1], [-26, 14, 1], [26, 12, 1.2], [0, -22, 1.1], [-24, -16, .9], [25, -16, 1]].forEach(function (a) { tree(a[0], a[1], a[2]); });
    /* fence + gate in front */
    var fence = new THREE.Group(); scene.add(fence);
    for (var fx = -15; fx <= 15; fx += 1.2) { if (Math.abs(fx) < 3) continue; cyl(.04, .04, 1.6, '#c9ced8', fence, fx, 0, BW / 2 + 9.6, 6); }
    box(12.5, .08, .08, '#c9ced8', fence, -9.2, 1.5, BW / 2 + 9.6); box(12.5, .08, .08, '#c9ced8', fence, 9.2, 1.5, BW / 2 + 9.6);
    var lamps = [];
    [[-6, BW / 2 + 9], [6, BW / 2 + 9], [-12, BW / 2 + 3], [12, BW / 2 + 3]].forEach(function (p) { cyl(.06, .08, 3.6, '#3b4660', scene, p[0], 0, p[1], 8); lamps.push(sph(.22, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd58a, emissiveIntensity: 0 }), scene, p[0], 3.75, p[1], 12)); });

    /* ---------- building ---------- */
    var floors = []; // { g, outerFull, outerLow, inner, slab, lights }
    var winMats = [];
    function windowAt(g, x, y, z, w, h, axis, arch) {
      var fr = mat(C.frame), dz = .16;
      var gl = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? w : .06, h, axis === 'x' ? .06 : w), glass);
      if (axis === 'x') { gl.position.set(x, y + h / 2, z + Math.sign(z) * dz); box(w + .18, .1, .25, fr, g, x, y - .1, z + Math.sign(z) * dz); box(w + .18, .1, .25, fr, g, x, y + h, z + Math.sign(z) * dz); box(.1, h, .25, fr, g, x - w / 2, y, z + Math.sign(z) * dz); box(.1, h, .25, fr, g, x + w / 2, y, z + Math.sign(z) * dz); }
      else { gl.position.set(x + Math.sign(x) * dz, y + h / 2, z); box(.25, .1, w + .18, fr, g, x + Math.sign(x) * dz, y - .1, z); box(.25, .1, w + .18, fr, g, x + Math.sign(x) * dz, y + h, z); box(.25, h, .1, fr, g, x + Math.sign(x) * dz, y, z - w / 2); box(.25, h, .1, fr, g, x + Math.sign(x) * dz, y, z + w / 2); }
      g.add(gl);
      if (arch) { var a = new THREE.Mesh(new THREE.CircleGeometry(w / 2 + .09, 20, 0, Math.PI), archMat); if (axis === 'x') a.position.set(x, y + h, z + Math.sign(z) * (dz + .14)); else { a.rotation.y = Math.PI / 2; a.position.set(x + Math.sign(x) * (dz + .14), y + h, z); } g.add(a); }
    }
    function facade(f, g, full) {
      var y0 = floorY(f), h = full ? H : 1.05, col = f === 1 ? C.ground : C.facade, half = BW / 2, t = .3;
      var wm = mat(col, { roughness: .85, envMapIntensity: .3 });
      box(BW + t, h, t, wm, g, 0, y0, half); box(BW + t, h, t, wm, g, 0, y0, -half); box(t, h, BW, wm, g, half, y0, 0); box(t, h, BW, wm, g, -half, y0, 0);
      if (!full) { box(BW + t + .1, .12, t + .1, mat(C.pil), g, 0, y0 + h, half); box(BW + t + .1, .12, t + .1, mat(C.pil), g, 0, y0 + h, -half); box(t + .1, .12, BW, mat(C.pil), g, half, y0 + h, 0); box(t + .1, .12, BW, mat(C.pil), g, -half, y0 + h, 0); return; }
      /* white pilasters */
      [-half, -5.2, 5.2, half].forEach(function (x) { if (f > 1) box(.9, H, .5, mat(C.pil), g, x, y0, half + .05); });
      [-half, half].forEach(function (x) { box(.9, H, .5, mat(C.pil), g, x, y0, -half - .05); });
      /* windows: front (z+) and back, sides */
      var arch = f === NF, wy = y0 + .9, wh = 1.6;
      [-8.2, -6.6, -3.4, 3.4, 6.6, 8.2].forEach(function (x, i) { if (f === 1 && Math.abs(x) < 4) return; if (i === 1 || i === 4) return; windowAt(g, x, wy, half, 1.1, wh, 'x', arch); });
      [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].forEach(function (x) { windowAt(g, x, wy, -half, 1.1, wh, 'x', arch); });
      [-7.5, -4, -.5, 3, 6.5].forEach(function (z) { windowAt(g, half, wy, z, 1.1, wh, 'z', arch); windowAt(g, -half, wy, z, 1.1, wh, 'z', arch); });
      /* central wooden strip with big glass (floors 2-4) */
      if (f > 1) {
        var sl = new THREE.Mesh(new THREE.BoxGeometry(4.6, H, .3), new THREE.MeshStandardMaterial({ map: T.slats(), roughness: .7 })); sl.position.set(0, y0 + H / 2, half + .12); sl.castShadow = true; g.add(sl);
        if (f < NF) { box(3, .12, .35, mat(C.facade), g, 0, y0 + .5, half + .2); var big = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.3, .08), glass); big.position.set(0, y0 + 1.75, half + .3); g.add(big); box(2.9, 2.6, .1, mat(C.facade), g, 0, y0 + .45, half + .25).scale.set(1, 1, .5); }
        else windowAt(g, 0, wy, half + .2, 1.2, wh, 'x', true);
      } else {
        /* entrance: glass doors + canopy */
        var door = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, .08), glass); door.position.set(0, y0 + 1.25, half + .2); g.add(door);
        box(.12, 2.5, .2, mat(C.frame), g, 0, y0, half + .22);
        box(6, .25, 2.6, mat(C.ground), g, 0, y0 + 2.75, half + 1.3); box(.25, 2.75, .25, mat(C.ground), g, -2.8, y0, half + 2.4); box(.25, 2.75, .25, mat(C.ground), g, 2.8, y0, half + 2.4);
        box(6.2, .3, 3, '#cfd5df', scene, 0, 0, half + 1.4, false);
      }
    }
    function roof(g) {
      var y = floorY(NF) + H;
      box(BW + .6, .35, BW + .6, mat(C.facade), g, 0, y, 0);
      box(BW + .9, .5, .35, mat(C.pil), g, 0, y + .2, BW / 2 + .3); box(BW + .9, .5, .35, mat(C.pil), g, 0, y + .2, -BW / 2 - .3); box(.35, .5, BW + .6, mat(C.pil), g, BW / 2 + .3, y + .2, 0); box(.35, .5, BW + .6, mat(C.pil), g, -BW / 2 - .3, y + .2, 0);
      var s = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.03), new THREE.MeshStandardMaterial({ map: T.sign(), transparent: true, emissive: 0xe0245e, emissiveIntensity: 0, emissiveMap: null, depthWrite: false }));
      s.position.set(0, y + 1.75, BW / 2 + .2); g.add(s); signMat = s.material;
      for (var i = -5; i <= 5; i += 2.5) box(.06, 1, .06, '#9aa3b2', g, i, y + .7, BW / 2 + .15);
    }
    var signMat = null;

    /* furniture */
    function desk(g, x, z, rot, w) { var d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = rot; g.add(d); w = w || .9; box(w, .05, .5, '#ffffff', d, 0, .7, 0); [[-w / 2 + .05, -.2], [w / 2 - .05, -.2], [-w / 2 + .05, .2], [w / 2 - .05, .2]].forEach(function (a) { box(.035, .7, .035, '#8d97ab', d, a[0], 0, a[1]); }); var ch = new THREE.Group(); ch.position.set(0, 0, .45); d.add(ch); box(.4, .05, .38, C.blue, ch, 0, .42, 0); box(.4, .4, .05, C.blue, ch, 0, .47, .18); return d; }
    function plant(g, x, z, s) { s = s || 1; cyl(.2 * s, .15 * s, .38 * s, '#d9cbb8', g, x, 0, z); sph(.38 * s, mat('#3fbf8a'), g, x, .7 * s, z, 10); sph(.27 * s, mat('#56cf98'), g, x + .14 * s, .95 * s, z + .1 * s, 10); }
    function sofa(g, x, z, rot, col) { var s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = rot; g.add(s); box(1.8, .42, .8, col, s, 0, 0, 0); box(1.8, .5, .2, col, s, 0, .42, -.3); box(.2, .3, .8, col, s, -.8, .42, 0); box(.2, .3, .8, col, s, .8, .42, 0); }

    var allRoomFloors = [], hl = {}, anim = [], texts = [];
    function furnish(r, g, w, d, door) {
      /* door side: 'n' 's' 'e' 'w' — board on opposite wall */
      var face = { n: 0, s: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 }[door];
      var inner = new THREE.Group(); inner.rotation.y = face; g.add(inner);
      var W = (door === 'e' || door === 'w') ? d : w, D = (door === 'e' || door === 'w') ? w : d; // local: board at -D/2, door at +D/2
      var t = r.type;
      if (t === 'english' || t === 'mother' || t === 'math' || t === 'sat') {
        var bd = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.6, W - .8), 1.3), new THREE.MeshStandardMaterial({ map: T.board({ english: 'Hello, Smart!', mother: 'Ona tili', math: 'x² − 5x + 6 = 0', sat: 'SAT · 1600' }[t]), roughness: .6 }));
        bd.position.set(0, 1.55, -D / 2 + .16); inner.add(bd);
        box(1, .75, .55, C.orange, inner, -W / 2 + .9, 0, -D / 2 + .9);
        var cols = Math.max(2, Math.min(3, Math.floor((W - .6) / 1.25))), rows = Math.max(2, Math.min(4, Math.floor((D - 1.8) / 1.15)));
        for (var a = 0; a < cols; a++) for (var b = 0; b < rows; b++) desk(inner, -(cols - 1) * .62 + a * 1.25, -D / 2 + 1.9 + b * 1.15, 0, .85);
      } else if (t === 'lecture') {
        var sc = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdcebff, emissiveIntensity: .4 })); sc.position.set(0, 1.7, -D / 2 + .16); inner.add(sc);
        for (var rr = 0; rr < 3; rr++) { box(W - 1, .1, .45, '#8a6a4a', inner, 0, .7 + rr * .05, -D / 2 + 1.6 + rr * 1.0); for (var s2 = 0; s2 < 4; s2++) { box(.42, .45, .4, C.navy, inner, -(W - 1.6) / 2 + s2 * (W - 1.6) / 3, 0, -D / 2 + 2.05 + rr * 1.0); } }
        box(.8, 1.05, .5, '#e9edf3', inner, W / 2 - .8, 0, -D / 2 + .8);
      } else if (t === 'it') {
        for (var k1 = 0; k1 < 2; k1++) for (var k2 = 0; k2 < 2; k2++) { var x = -W / 4 + k1 * W / 2, z = -D / 2 + 1.2 + k2 * 1.6; box(1.6, .05, .7, '#ffffff', inner, x, .72, z); box(.05, .72, .6, '#8d97ab', inner, x - .75, 0, z); box(.05, .72, .6, '#8d97ab', inner, x + .75, 0, z);
          [-.4, .4].forEach(function (dx) { var m = new THREE.Mesh(new THREE.BoxGeometry(.6, .36, .03), new THREE.MeshStandardMaterial({ color: 0xffffff, map: T.code(), emissive: 0xffffff, emissiveMap: T.code(), emissiveIntensity: .55 })); m.position.set(x + dx, 1.05, z - .2); m.castShadow = true; inner.add(m); box(.05, .2, .05, '#3b4660', inner, x + dx, .76, z - .2); }); }
        var rb = new THREE.Group(); rb.userData.keep = true; rb.position.set(W / 2 - .7, 0, D / 2 - 1); inner.add(rb); box(.45, .45, .35, '#f7f8fb', rb, 0, .12, 0); box(.35, .26, .3, C.orange, rb, 0, .6, 0); sph(.05, mat(C.blue, { emissive: C.blue, emissiveIntensity: .8 }), rb, 0, 1.0, 0); anim.push(function (s) { rb.rotation.y = Math.sin(s * .9) * .9; });
      } else if (t === 'reception') {
        var cnt = new THREE.Group(); cnt.position.set(0, 0, -D / 2 + 1.6); inner.add(cnt);
        box(3.2, 1.05, .6, '#ffffff', cnt, 0, 0, 0); box(3.3, .06, .7, C.blue, cnt, 0, 1.05, 0); box(3.2, .18, .62, C.blue, cnt, 0, .2, .01);
        box(2.2, .8, .06, C.navy, inner, 0, 1.6, -D / 2 + .17);
        var lg = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .5), new THREE.MeshStandardMaterial({ map: tex(512, 128, function (g2, w2, h2) { g2.fillStyle = '#101C35'; g2.fillRect(0, 0, w2, h2); g2.fillStyle = '#fff'; g2.font = '800 72px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('SMART', w2 / 2, h2 / 2 + 4); }) })); lg.position.set(0, 2.0, -D / 2 + .21); inner.add(lg);
        sofa(inner, -W / 2 + 1.1, D / 2 - 1.4, Math.PI / 2, C.mint); sofa(inner, W / 2 - 1.1, D / 2 - 1.4, -Math.PI / 2, C.mint);
        cyl(.45, .45, .4, '#ffffff', inner, 0, 0, D / 2 - 1.4, 16); plant(inner, -W / 2 + .6, -D / 2 + .6, 1.1); plant(inner, W / 2 - .6, -D / 2 + .6, 1.1);
      } else if (t === 'gym') {
        var court = new THREE.Mesh(new THREE.PlaneGeometry(W - .6, D - .6), new THREE.MeshStandardMaterial({ map: T.court(), roughness: .5 })); court.rotation.x = -Math.PI / 2; court.position.y = .06; court.receiveShadow = true; inner.add(court);
        [-1, 1].forEach(function (sd) { var z = sd * (D / 2 - .7); cyl(.07, .07, 2.8, '#e6e9ef', inner, 0, 0, z, 10); box(1.3, .85, .06, '#ffffff', inner, 0, 2.6, z - sd * .1); var rim = new THREE.Mesh(new THREE.TorusGeometry(.26, .03, 8, 24), mat(C.orange)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 2.85, z - sd * .42); inner.add(rim); });
        var ball = sph(.22, mat(C.orange, { roughness: .6 }), inner, 1.2, .3, 1.5); ball.userData.keep = true; anim.push(function (s) { ball.position.y = .3 + Math.abs(Math.sin(s * 3.2)) * 1.3; });
        for (var m2 = 0; m2 < 3; m2++) box(1.2, .08, 2, C.blue, inner, -W / 2 + 1, 0, -2 + m2 * 2.3);
        box(.4, .45, 3, '#8a6a4a', inner, W / 2 - .5, 0, 0);
      } else if (t === 'cowork') {
        var big = W * D > 40;
        var tables = big ? [[0, -D / 4], [0, D / 4 - .5]] : [[0, -.3]];
        tables.forEach(function (p) { box(2.6, .06, 1.3, '#d2a476', inner, p[0], .74, p[1]); box(.08, .74, 1.1, '#3b4660', inner, p[0] - 1.1, 0, p[1]); box(.08, .74, 1.1, '#3b4660', inner, p[0] + 1.1, 0, p[1]);
          [-.8, 0, .8].forEach(function (dx) { [-.95, .95].forEach(function (dz) { cyl(.22, .22, .45, [C.blue, C.orange, C.mint][Math.abs(Math.round(dx * 2)) % 3], inner, p[0] + dx, 0, p[1] + dz, 14); }); box(.42, .02, .3, '#c9ced8', inner, p[0] + dx, .78, p[1] - .2); var lid = box(.42, .28, .02, '#3b4660', inner, p[0] + dx, .79, p[1] - .35); lid.rotation.x = -.25; }); });
        sofa(inner, -W / 2 + 1, D / 2 - 1, Math.PI / 2, C.navy); [[W / 2 - .9, D / 2 - 1.2, C.orange], [W / 2 - 1.8, D / 2 - .9, C.mint]].forEach(function (b) { var bb = sph(.5, mat(b[2]), inner, b[0], .35, b[1]); bb.scale.y = .7; });
        plant(inner, W / 2 - .6, -D / 2 + .6, 1.2); plant(inner, -W / 2 + .6, -D / 2 + .6, 1);
      }
    }

    for (var f = 1; f <= NF; f++) {
      var fg = new THREE.Group(); scene.add(fg);
      var y0 = floorY(f);
      var slab = box(BW + .3, .3, BW + .3, mat('#e7e9ef'), fg, 0, y0 - .3, 0, false);
      var hall = new THREE.Mesh(new THREE.PlaneGeometry(BW - .3, BW - .3), new THREE.MeshStandardMaterial({ map: T.tile(10, 10, '#e6eaf1', '#dbe1ea'), roughness: .45 })); hall.rotation.x = -Math.PI / 2; hall.position.y = y0 + .005; hall.receiveShadow = true; fg.add(hall);
      var outerFull = new THREE.Group(), outerLow = new THREE.Group(), inner = new THREE.Group(); fg.add(outerFull); fg.add(outerLow); fg.add(inner);
      facade(f, outerFull, true); facade(f, outerLow, false); outerLow.visible = false; inner.visible = false;
      var lights = [];
      [[-5, -5], [5, 5]].forEach(function (p) { var pl = new THREE.PointLight(0xffd9a0, 0, 16, 2); pl.position.set(p[0], y0 + 2.8, p[1]); inner.add(pl); lights.push(pl); });
      floors.push({ g: fg, outerFull: outerFull, outerLow: outerLow, inner: inner, lights: lights, y: y0 });
    }
    roof(floors[NF - 1].outerFull);

    R.forEach(function (r) {
      var fl = floors[r.floor - 1], px = r.px;
      var w = px[2] * S, d = px[3] * S, cx = toX(px[0] + px[2] / 2), cz = toZ(px[1] + px[3] / 2);
      var g = new THREE.Group(); g.position.set(cx, fl.y, cz); fl.inner.add(g);
      r._c = new THREE.Vector3(cx, fl.y, cz); r._w = w; r._d = d;
      /* door faces building centre along the dominant axis */
      var door = r.door || (Math.abs(cz) >= Math.abs(cx) ? (cz < 0 ? 's' : 'n') : (cx < 0 ? 'e' : 'w'));
      r._door = door;
      var fm;
      if (r.type === 'it') fm = new THREE.MeshStandardMaterial({ map: T.carpet(3, 3), roughness: 1 });
      else if (r.type === 'lecture' || r.type === 'cowork') fm = new THREE.MeshStandardMaterial({ map: T.wood(3, 3), roughness: .55 });
      else if (r.type === 'gym') fm = new THREE.MeshStandardMaterial({ color: 0xe9824a, roughness: .6 });
      else if (r.type === 'reception') fm = new THREE.MeshStandardMaterial({ map: T.tile(4, 4, '#ffffff', '#f1f3f7'), roughness: .3 });
      else fm = new THREE.MeshStandardMaterial({ map: T.carpet(3, 3, r.c), roughness: 1 });
      var flm = new THREE.Mesh(new THREE.BoxGeometry(w - .12, .04, d - .12), fm); flm.userData.keep = true; flm.position.y = .02; flm.receiveShadow = true; flm.userData.room = r; g.add(flm); allRoomFloors.push(flm);
      /* partition walls (low, cutaway style) with door gap */
      var wh = 1.25, wt = .12, wm = mat(C.wall), acc = mat(r.c === '#FFFFFF' ? C.blue : r.c);
      function wall(len, horiz, x, z, gap) {
        if (!gap) { box(horiz ? len : wt, wh, horiz ? wt : len, wm, g, x, 0, z); box(horiz ? len : wt + .01, .06, horiz ? wt + .01 : len, acc, g, x, wh, z); return; }
        var seg = (len - 1.1) / 2; [-1, 1].forEach(function (sd) { var off = sd * (seg / 2 + .55); box(horiz ? seg : wt, wh, horiz ? wt : seg, wm, g, horiz ? x + off : x, 0, horiz ? z : z + off); box(horiz ? seg : wt + .01, .06, horiz ? wt + .01 : seg, acc, g, horiz ? x + off : x, wh, horiz ? z : z + off); });
      }
      wall(w, true, 0, -d / 2, door === 'n'); wall(w, true, 0, d / 2, door === 's'); wall(d, false, -w / 2, 0, door === 'w'); wall(d, false, w / 2, 0, door === 'e');
      /* label */
      var lb = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - .4, 4.2), .62), new THREE.MeshBasicMaterial({ map: T.label(r.n), transparent: true, depthWrite: false })); texts.push({ mat: lb.material, label: r.n });
      lb.rotation.x = -Math.PI / 2; lb.position.set(0, .06, ({ n: -1, s: 1 }[door] || 0) * (d / 2 - .55)); if (door === 'e' || door === 'w') { lb.rotation.z = 0; lb.position.set(0, .06, d / 2 - .5); } g.add(lb);
      /* hover/select frame */
      var fr = new THREE.Group(); fr.visible = false; fr.userData.keep = true; g.add(fr); var fmm = new THREE.MeshBasicMaterial({ color: 0x4263eb });
      [[w - .1, .1, 0, -d / 2 + .05], [w - .1, .1, 0, d / 2 - .05], [.1, d - .1, -w / 2 + .05, 0], [.1, d - .1, w / 2 - .05, 0]].forEach(function (a) { var m = new THREE.Mesh(new THREE.BoxGeometry(a[0], .05, a[1]), fmm); m.position.set(a[2], .07, a[3]); fr.add(m); });
      hl[r.id] = fr;
      furnish(r, g, w, d, door);
    });
    /* hall details per floor (px coordinates of the open areas) */
    function hallAt(f, px, py) { var g = new THREE.Group(); g.position.set(toX(px), floors[f - 1].y, toZ(py)); floors[f - 1].inner.add(g); return g; }
    function shelf(g, w, h) {
      var wd = '#8a6a4a', bc = ['#4263EB', '#FF965C', '#C7F2DF', '#101C35', '#e0245e', '#DCEBFF', '#f2c14e'];
      box(w, h, .04, wd, g, 0, 0, -.17); box(.04, h, .38, wd, g, -w / 2, 0, 0); box(.04, h, .38, wd, g, w / 2, 0, 0); box(w, .04, .38, wd, g, 0, h - .04, 0);
      var n = Math.max(2, Math.round(h / .42));
      for (var s = 0; s < n; s++) { var y = .04 + s * (h - .08) / n; box(w - .06, .03, .34, '#a8804f', g, 0, y, .01); var x = -w / 2 + .06, i = s * 3 + Math.round(w * 10); while (x < w / 2 - .16) { var bw = .05 + ((i * 37) % 5) * .012, bh = .16 + ((i * 53) % 4) * .035; box(bw, Math.min(bh, (h - .08) / n - .06), .24, bc[i % bc.length], g, x + bw / 2, y + .03, .02); x += bw + .01; i++; if (i % 9 === 0) x += .12; } }
    }
    function portraitTex(bg, coat, hair) { return tex(128, 160, function (g, w, h) { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = coat; g.beginPath(); g.ellipse(w / 2, h + 8, 52, 60, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w / 2 - 12, h - 52); g.lineTo(w / 2 + 12, h - 52); g.lineTo(w / 2, h - 30); g.fill(); g.fillStyle = '#e8c4a0'; g.beginPath(); g.arc(w / 2, 66, 26, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(w / 2, 60, 27, Math.PI, 0); g.fill(); }); }
    var gold = mat('#d4a62a', { metalness: .7, roughness: .3 });
    function standTex(t1, lines, col) { return tex(256, 340, function (g, w, h) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 86); g.fillStyle = '#101C35'; g.font = '800 36px sans-serif'; g.textAlign = 'center'; g.fillText(t1, w / 2, 56); g.font = '600 22px sans-serif'; g.fillStyle = '#4a5672'; lines.forEach(function (s, i) { g.fillText(s, w / 2, 140 + i * 42); }); g.fillStyle = col; g.fillRect(40, h - 44, w - 80, 10); }); }
    function stand(px, py, rot, t1, lines, col) { var g = hallAt(1, px, py); g.rotation.y = rot; [-.42, .42].forEach(function (x) { box(.05, 1.7, .05, '#3b4660', g, x, 0, 0); box(.3, .04, .4, '#3b4660', g, x, 0, 0); }); box(.96, 1.24, .04, '#ffffff', g, 0, .42, 0); var sp = new THREE.Mesh(new THREE.PlaneGeometry(.88, 1.16), new THREE.MeshStandardMaterial({ map: standTex(t1, lines, col), roughness: .6 })); sp.position.set(0, 1.04, .025); g.add(sp); texts.push({ mat: sp.material, stand: [t1, lines, col] }); }

    /* stairs from the floor plans: steps rise toward the arrow (north) */
    PLAN.forEach(function (fl) { (fl.stairs || []).forEach(function (st) {
      var w = st[2] * S, d = st[3] * S, g = hallAt(fl.n, st[0] + st[2] / 2, st[1] + st[3] / 2), n = 10, sd = d / n;
      box(w, .02, d, '#cfd5df', g, 0, 0, 0, false);
      for (var i = 0; i < n; i++) box(w - .1, .17 * (i + 1), sd, '#b8c1cf', g, 0, 0, d / 2 - sd / 2 - i * sd);
      [-w / 2 + .03, w / 2 - .03].forEach(function (x) { box(.04, .9, .04, '#6b7486', g, x, .17 * n, -d / 2 + .05); box(.04, .9, .04, '#6b7486', g, x, .17, d / 2 - .1); var rail = box(.04, .04, Math.hypot(d, .17 * n), '#6b7486', g, x, .9 + .17 * n / 2, 0); rail.rotation.x = Math.atan2(.17 * n, d); });
    }); });

    /* ---------- floor 1: school lobby decor ---------- */
    var F1 = function (px, py, rot) { var g = hallAt(1, px, py); g.rotation.y = rot || 0; return g; };
    /* entrance rug */
    (function () { var g = F1(200, 372); box(3.2, .02, 2.2, C.navy, g, 0, 0, 0, false); box(2.9, .025, 1.9, C.mint, g, 0, 0, 0, false); })();
    /* Uzbekistan flag on a stand */
    (function () { var g = F1(388, 172); cyl(.25, .3, .08, '#3b4660', g, 0, 0, 0, 16); cyl(.025, .025, 2.4, '#d4a62a', g, 0, 0, 0, 8); sph(.05, gold, g, 0, 2.43, 0, 8);
      var fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8, map: tex(220, 110, function (c, w, h) { c.fillStyle = '#0099b5'; c.fillRect(0, 0, w, h / 3); c.fillStyle = '#fff'; c.fillRect(0, h / 3, w, h / 3); c.fillStyle = '#1eb53a'; c.fillRect(0, 2 * h / 3, w, h / 3); c.fillStyle = '#ce1126'; c.fillRect(0, h / 3 - 2, w, 3); c.fillRect(0, 2 * h / 3 - 1, w, 3); c.fillStyle = '#fff'; c.beginPath(); c.arc(22, 18, 11, 0, 7); c.fill(); c.fillStyle = '#0099b5'; c.beginPath(); c.arc(26, 18, 10, 0, 7); c.fill(); c.fillStyle = '#fff'; for (var i = 0; i < 12; i++) c.fillRect(38 + (i % 5) * 9, 8 + Math.floor(i / 5) * 9, 4, 4); }) }));
      fl.position.set(.57, 2.05, 0); g.add(fl); })();
    /* Smart wall with the school slogan */
    (function () { var g = F1(394, 235, -Math.PI / 2); [-1.1, 1.1].forEach(function (x) { box(.08, 1.9, .08, '#3b4660', g, x, 0, 0); });
      var pn = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.25, .06), new THREE.MeshStandardMaterial({ roughness: .5, map: tex(512, 268, function (c, w, h) { c.fillStyle = '#101C35'; c.fillRect(0, 0, w, h); c.fillStyle = '#4263EB'; c.fillRect(0, h - 26, w, 26); c.textAlign = 'center'; c.fillStyle = '#e0245e'; c.font = '800 64px Georgia,serif'; c.fillText('SMART', w / 2, 92); c.fillStyle = '#fff'; c.font = '700 34px sans-serif'; c.fillText('MAKTABI', w / 2, 140); c.fillStyle = '#FF965C'; c.font = '800 30px sans-serif'; c.fillText('DREAM BIG — TAKE A RISK', w / 2, 200); }) }));
      pn.position.set(0, 1.25, .02); pn.castShadow = true; g.add(pn); })();
    /* lounge: two sofas and a coffee table */
    sofa(F1(332, 232), 0, 0, 0, C.navy); sofa(F1(332, 292), 0, 0, Math.PI, C.navy);
    (function () { var g = F1(332, 262); cyl(.45, .45, .05, '#ffffff', g, 0, .4, 0, 18); cyl(.05, .05, .4, '#8d97ab', g, 0, 0, 0, 8); box(.3, .02, .22, C.orange, g, -.1, .45, 0); box(.24, .03, .18, C.blue, g, .14, .45, .05); })();
    /* trophy cabinet */
    (function () { var g = F1(392, 330, -Math.PI / 2), wm = '#ffffff';
      box(1.6, .5, .4, wm, g, 0, 0, 0); box(1.6, .04, .4, wm, g, 0, 1.5, 0); box(.04, 1, .4, wm, g, -.78, .5, 0); box(.04, 1, .4, wm, g, .78, .5, 0); box(1.56, 1, .03, '#e9edf3', g, 0, .5, -.18); box(1.52, .03, .34, '#e9edf3', g, 0, 1, 0);
      var gl = new THREE.Mesh(new THREE.BoxGeometry(1.52, .98, .02), glass); gl.position.set(0, 1.0, .19); g.add(gl);
      [-.5, 0, .5].forEach(function (x, i) { cyl(.07, .05, .1, gold, g, x, .5, 0, 12); cyl(.02, .02, .1, gold, g, x, .6, 0, 8); cyl(.11, .06, .16, gold, g, x, .7, 0, 14); if (i !== 1) { cyl(.05, .04, .08, gold, g, x, 1.03, 0, 10); sph(.07, gold, g, x, 1.17, 0, 10); } });
      box(.3, .22, .03, C.blue, g, 0, 1.03, -.1); })();
    /* information stands facing the entrance */
    stand(288, 356, 0, 'QABUL', ['2026–2027', '1–11 sinflar', 'ochiq'], C.orange);
    stand(326, 356, 0, 'YUTUQLAR', ['IELTS 8.0', "7-sinf o'quvchisi", 'Dubay sayohati'], C.mint);
    stand(364, 356, 0, 'IELTS', ['IDP · British', 'Council', 'imtihonlari'], C.sky);
    /* water cooler */
    (function () { var g = F1(392, 200, -Math.PI / 2); box(.38, 1, .38, '#e9edf3', g, 0, 0, 0); cyl(.15, .15, .4, new THREE.MeshPhysicalMaterial({ color: 0x9fd0ff, transparent: true, opacity: .6, roughness: .05 }), g, 0, 1, 0, 14); box(.1, .06, .06, C.blue, g, 0, .78, .2); })();
    /* corridor: portraits, notice boards, timetable, kids' artwork on the room walls */
    [[20, '#DCEBFF', '#101C35', '#3b2a20'], [72, '#C7F2DF', '#4263EB', '#1c1c1c'], [160, '#FFE1D0', '#2b3f73', '#5a3b28'], [250, '#E3D5FF', '#101C35', '#8a8f99']].forEach(function (p) {
      var g = F1(p[0], 160.2); box(.74, .9, .05, gold, g, 0, .3, 0);
      var pm = new THREE.Mesh(new THREE.PlaneGeometry(.6, .76), new THREE.MeshStandardMaterial({ map: portraitTex(p[1], p[2], p[3]), roughness: .7 })); pm.position.set(0, .75, .03); g.add(pm);
    });
    function board(px, py, rot, w, draw) { var g = F1(px, py, rot); box(w + .08, .86, .04, '#8a6a4a', g, 0, .3, 0); var b = new THREE.Mesh(new THREE.PlaneGeometry(w, .78), new THREE.MeshStandardMaterial({ roughness: .8, map: tex(Math.round(w * 200), 156, draw) })); b.position.set(0, .73, .025); g.add(b); }
    var pins = function (c, w, h) { c.fillStyle = '#c99a6b'; c.fillRect(0, 0, w, h); [['#fff', 10, 12, 60, 70], ['#FFE1D0', 80, 20, 54, 60], ['#C7F2DF', 146, 10, 62, 80], ['#DCEBFF', 30, 90, 70, 56], ['#fff', 118, 98, 80, 50]].forEach(function (n) { if (n[1] + n[3] > w) return; c.fillStyle = n[0]; c.fillRect(n[1], n[2], n[3], n[4]); c.fillStyle = '#9aa3b2'; for (var k = 0; k < 4; k++) c.fillRect(n[1] + 6, n[2] + 12 + k * 10, n[3] - 12, 3); c.fillStyle = '#e0245e'; c.beginPath(); c.arc(n[1] + n[3] / 2, n[2] + 4, 3, 0, 7); c.fill(); }); };
    board(110, 160.2, 0, 1.0, pins); board(200, 160.2, 0, 1.0, pins);
    board(90, 196, Math.PI, 1.2, function (c, w, h) { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#4263EB'; c.fillRect(0, 0, w, 26); for (var r = 0; r < 5; r++) for (var q = 0; q < 5; q++) { c.fillStyle = ['#DCEBFF', '#C7F2DF', '#FFE1D0', '#E3D5FF'][(r + q) % 4]; c.fillRect(8 + q * (w - 16) / 5, 32 + r * 24, (w - 16) / 5 - 4, 20); } });
    board(180, 196, Math.PI, 1.0, function (c, w, h) { c.fillStyle = '#f7f8fb'; c.fillRect(0, 0, w, h); [['#FF965C', 10, 10], ['#4263EB', 74, 14], ['#3fbf8a', 140, 8], ['#e0245e', 20, 84], ['#f2c14e', 90, 80], ['#4263EB', 150, 86]].forEach(function (a) { if (a[1] + 50 > w) return; c.fillStyle = '#fff'; c.fillRect(a[1], a[2], 50, 62); c.fillStyle = a[0]; c.beginPath(); c.arc(a[1] + 25, a[2] + 26, 14, 0, 7); c.fill(); c.fillRect(a[1] + 8, a[2] + 46, 34, 8); }); });
    /* reading corner with bookshelves */
    [[8, 350], [8, 385]].forEach(function (p) { shelf(F1(p[0], p[1], Math.PI / 2), 1.5, 1.0); });
    (function () { var g = F1(48, 366); cyl(.45, .45, .05, '#ffffff', g, 0, .45, 0, 18); cyl(.05, .05, .45, '#8d97ab', g, 0, 0, 0, 8); box(.3, .03, .22, C.orange, g, -.1, .5, .05); box(.26, .03, .2, C.blue, g, .15, .5, -.1);
      [[-.85, 0, C.mint], [.85, 0, C.orange], [0, .85, C.sky]].forEach(function (b) { var p = sph(.36, mat(b[2]), g, b[0], .26, b[1]); p.scale.y = .7; }); })();
    /* student lockers along the front wall */
    (function () { var g = F1(112, 393, Math.PI); for (var i = 0; i < 7; i++) { var x = -1.35 + i * .45; box(.43, 1.0, .4, ['#4263EB', '#FF965C', '#C7F2DF', '#DCEBFF'][i % 4], g, x, 0, 0); box(.04, .12, .02, '#3b4660', g, x + .12, .55, .21); box(.3, .03, .02, '#101C35', g, x, .85, .21); } })();
    /* globe on a stand */
    (function () { var g = F1(165, 360); cyl(.18, .22, .06, '#3b4660', g, 0, 0, 0, 14); cyl(.03, .03, .8, '#d4a62a', g, 0, 0, 0, 8);
      var gb = new THREE.Mesh(new THREE.SphereGeometry(.26, 24, 18), new THREE.MeshStandardMaterial({ roughness: .5, map: tex(256, 128, function (c, w, h) { c.fillStyle = '#4a90d9'; c.fillRect(0, 0, w, h); c.fillStyle = '#5cbf6a'; [[40, 40, 30, 22], [70, 80, 18, 26], [130, 36, 42, 20], [150, 70, 20, 16], [200, 82, 26, 14]].forEach(function (a) { c.beginPath(); c.ellipse(a[0], a[1], a[2], a[3], .3, 0, 7); c.fill(); }); }) }));
      gb.position.set(0, 1.08, 0); gb.rotation.z = .4; gb.castShadow = true; g.add(gb); var ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .012, 6, 32), gold); ring.position.set(0, 1.08, 0); ring.rotation.y = Math.PI / 2; g.add(ring); })();
    /* bench and plants */
    (function () { var g = F1(240, 362); box(1.6, .08, .45, '#8a6a4a', g, 0, .42, 0); box(.08, .42, .4, '#3b4660', g, -.7, 0, 0); box(.08, .42, .4, '#3b4660', g, .7, 0, 0); })();
    [[1, 275, 172], [1, 392, 392], [1, 272, 392], [1, 262, 340], [1, 8, 172]].forEach(function (p) { plant(hallAt(p[0], p[1], p[2]), 0, 0, 1.1); });

    /* upper floors: plants at the corridor ends */
    [[2, 12, 202], [2, 388, 202], [2, 210, 12], [3, 12, 200], [3, 204, 12]].forEach(function (p) { plant(hallAt(p[0], p[1], p[2]), 0, 0, 1.1); });

    /* merge static meshes per material: far fewer draw calls */
    function merge(group) {
      group.updateMatrixWorld(true);
      var inv = new THREE.Matrix4().copy(group.matrixWorld).invert ? new THREE.Matrix4().copy(group.matrixWorld).invert() : new THREE.Matrix4().getInverse(group.matrixWorld);
      var buckets = {}, victims = [];
      (function walk(o) { o.children.slice().forEach(function (c) { if (c.userData.keep || c.isLight) return; if (c.isMesh && !c.isInstancedMesh && !Array.isArray(c.material)) { var m = new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld); var g = c.geometry.clone(); g.applyMatrix4(m); var k = c.material.uuid; (buckets[k] = buckets[k] || { mat: c.material, geos: [], cast: false }).geos.push(g); buckets[k].cast = buckets[k].cast || c.castShadow; victims.push(c); } walk(c); }); })(group);
      victims.forEach(function (c) { c.parent.remove(c); c.geometry.dispose(); });
      Object.keys(buckets).forEach(function (k) {
        var b = buckets[k], n = 0, ni = 0;
        b.geos.forEach(function (g) { n += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
        var P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), I = new Uint32Array(ni), o = 0, oi = 0;
        b.geos.forEach(function (g) { var c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); if (g.attributes.normal) N.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2);
          if (g.index) { for (var i = 0; i < g.index.count; i++) I[oi + i] = g.index.array[i] + o; oi += g.index.count; } else { for (var j = 0; j < c; j++) I[oi + j] = o + j; oi += c; } o += c; g.dispose(); });
        var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setIndex(new THREE.BufferAttribute(I, 1));
        var mesh = new THREE.Mesh(geo, b.mat); mesh.castShadow = b.cast; mesh.receiveShadow = true; group.add(mesh);
      });
    }
    floors.forEach(function (fl) { merge(fl.outerFull); merge(fl.outerLow); merge(fl.inner); });

    /* image-based light strength (dimmed at night) */
    var stdMats = [];
    scene.traverse(function (ob) { if (ob.material) [].concat(ob.material).forEach(function (m) { if (m.isMeshStandardMaterial && stdMats.indexOf(m) < 0) { m.envMapIntensity = .55; stdMats.push(m); } }); });

    /* ---------- view state ---------- */
    var curFloor = 0, cur = null, hover = null;
    function applyFloor(n) {
      curFloor = n;
      floors.forEach(function (fl, i) {
        var k = i + 1;
        fl.g.visible = n === 0 || k <= n;
        fl.outerFull.visible = n === 0 || k < n;
        fl.outerLow.visible = n !== 0 && k === n;
        fl.inner.visible = n !== 0 && k === n;
      });
      applyNight(night);
      cb.floor(n);
    }
    function setHL() { R.forEach(function (r) { var on = r === cur || r === hover; hl[r.id].visible = on; hl[r.id].children.forEach(function (m) { m.material.color.set(r === cur ? 0xff965c : 0x4263eb); }); }); }

    /* ---------- camera ---------- */
    var homeP = mobile ? new THREE.Vector3(34, 34, 48) : new THREE.Vector3(30, 22, 38), homeT = new THREE.Vector3(0, 7, 0);
    cam.position.copy(RM ? homeP : new THREE.Vector3(60, 60, 95)); cam.lookAt(homeT);
    var ctl = OrbitControls ? new OrbitControls(cam, canvas) : null;
    if (ctl) { ctl.enableDamping = true; ctl.dampingFactor = .07; ctl.minDistance = 5; ctl.maxDistance = 95; ctl.maxPolarAngle = 1.45; ctl.screenSpacePanning = false; ctl.autoRotateSpeed = .45; ctl.target.copy(homeT); }
    var fly = null;
    function ez(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function flyTo(p, t, d) { fly = { p0: cam.position.clone(), t0: (ctl ? ctl.target : homeT).clone(), p1: p.clone(), t1: t.clone(), s: performance.now(), d: RM ? 1 : (d || 1400) }; }
    function floorView(n) { var y = floorY(n); return mobile ? { p: new THREE.Vector3(2, y + 34, 20), t: new THREE.Vector3(0, y, -1) } : { p: new THREE.Vector3(6, y + 26, 21), t: new THREE.Vector3(0, y, .8) }; }
    function roomView(r) { var k = Math.max(1, Math.sqrt(r._w * r._d) / 4.3 * .75); var dir = new THREE.Vector3(r._c.x * .15 + 2.5, 0, r._c.z * .15 + 6).normalize(); return { p: new THREE.Vector3(r._c.x + dir.x * 5.5 * k, r._c.y + (mobile ? 11 : 8) * k, r._c.z + dir.z * 5.5 * k + (mobile ? 3 : 0)), t: new THREE.Vector3(r._c.x, r._c.y + .5, r._c.z) }; }
    function setFloor(n, quiet) { if (n !== curFloor) applyFloor(n); cur = null; setHL(); if (ctl) ctl.autoRotate = n === 0 && !RM && !tour.on; var v = n ? floorView(n) : { p: homeP, t: homeT }; flyTo(v.p, v.t); if (!quiet) cb.select(null); }
    function go(id) {
      var r = null; for (var i = 0; i < R.length; i++) if (R[i].id === id) r = R[i];
      if (!r) return setFloor(curFloor);
      if (r.floor !== curFloor) applyFloor(r.floor);
      cur = r; setHL(); if (ctl) ctl.autoRotate = false;
      var v = roomView(r); flyTo(v.p, v.t); cb.select(r);
    }

    /* ---------- tour: every room, floor by floor ---------- */
    var tour = { on: false, i: -1, t0: 0, dwell: 5200 };
    function tourStep(i) { tour.i = (i + R.length) % R.length; tour.t0 = performance.now(); go(R[tour.i].id); cb.tour({ on: true, i: tour.i, n: R.length }); }
    function startTour() { tour.on = true; tourStep(cur ? R.indexOf(cur) : 0); }
    function stopTour() { tour.on = false; cb.tour({ on: false, i: tour.i, n: R.length }); }

    /* ---------- day / night ---------- */
    var night = 0, nightTarget = 0;
    function applyNight(k) {
      hemi.intensity = (0.45 - .37 * k) * LK; sun.intensity = (1.45 - 1.35 * k) * LK;
      hemi.color.set(0xdfe9ff).lerp(new THREE.Color(0x3a4f8a), k);
      stdMats.forEach(function (m) { m.envMapIntensity = .55 * (1 - .88 * k); });
      floors.forEach(function (fl, i) { fl.lights.forEach(function (l) { l.intensity = (curFloor === i + 1 ? (mobile ? 2.2 : 3.2) : 0) * k * LK; }); });
      glass.emissiveIntensity = .85 * k; lamps.forEach(function (l) { l.material.emissiveIntensity = 2 * k; });
      if (signMat) { signMat.emissiveIntensity = 1.2 * k; }
      scene.fog.color.set(0xdcebff).lerp(new THREE.Color(0x14213f), k);
      ren.toneMappingExposure = 1.0 + .15 * k;
    }

    /* ---------- picking ---------- */
    var ray = new THREE.Raycaster(), pt = new THREE.Vector2(), facadeHits = [];
    floors.forEach(function (fl, i) { fl.outerFull.traverse(function (m) { if (m.isMesh) { m.userData.floor = i + 1; facadeHits.push(m); } }); });
    function pick(e) {
      var rc = canvas.getBoundingClientRect(); pt.set((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1); ray.setFromCamera(pt, cam);
      if (curFloor) { var h = ray.intersectObjects(allRoomFloors.filter(function (m) { return m.userData.room.floor === curFloor; }))[0]; return h ? { room: h.object.userData.room } : null; }
      var h2 = ray.intersectObjects(facadeHits)[0]; return h2 ? { floor: h2.object.userData.floor } : null;
    }
    var down = null, lastMove = 0;
    function onDown(e) { down = [e.clientX, e.clientY]; if (tour.on) stopTour(); }
    function onUp(e) { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; down = null; var p = pick(e); if (!p) return; if (p.room) go(p.room.id); else if (p.floor) setFloor(p.floor); }
    function onMove(e) { var n = performance.now(); if (n - lastMove < 60 || e.pointerType === 'touch') return; lastMove = n; var p = pick(e); var r = p && p.room ? p.room : null; if (r !== hover) { hover = r; setHL(); } canvas.style.cursor = p ? 'pointer' : 'grab'; }
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointermove', onMove);
    if (ctl) ctl.addEventListener('start', function () { ctl.autoRotate = false; });

    /* ---------- loop ---------- */
    function size() { var w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    var ro = new ResizeObserver(size); ro.observe(container); size();
    var vis = true, io = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }); io.observe(container);
    var v = new THREE.Vector3(), raf = 0, first = true, t0 = performance.now(), last = t0;
    function loop(t) {
      raf = requestAnimationFrame(loop); if (!vis) return;
      var s = (t - t0) / 1000, dt = Math.min(.25, (t - last) / 1000); last = t;
      if (fly) { var k = Math.min(1, (t - fly.s) / fly.d), e = ez(k); cam.position.lerpVectors(fly.p0, fly.p1, e); if (ctl) ctl.target.lerpVectors(fly.t0, fly.t1, e); else cam.lookAt(fly.t1); if (k >= 1) fly = null; }
      if (ctl) ctl.update(); else if (!fly) cam.lookAt(homeT);
      if (tour.on && !fly && t - tour.t0 > tour.dwell) tourStep(tour.i + 1);
      if (tour.on) cb.tour({ on: true, i: tour.i, n: R.length, p: Math.min(1, (t - tour.t0) / tour.dwell) });
      if (Math.abs(night - nightTarget) > .001) { night += (nightTarget - night) * (RM ? 1 : Math.min(1, dt * 2.2)); if (Math.abs(night - nightTarget) < .01) night = nightTarget; applyNight(night); }
      if (!RM && curFloor) anim.forEach(function (a) { a(s); });
      if (o.hotspots) { var w = container.clientWidth, h = container.clientHeight; R.forEach(function (r) { if (!r._el) return; var show = curFloor === r.floor && (!cur || cur === r); if (show) { v.set(r._c.x, r._c.y + 2.2, r._c.z).project(cam); show = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; r._el.style.transform = 'translate(' + ((v.x + 1) / 2 * w).toFixed(1) + 'px,' + ((1 - v.y) / 2 * h).toFixed(1) + 'px) translate(-50%,-50%)'; } r._el.style.opacity = show ? 1 : 0; r._el.style.pointerEvents = show ? 'auto' : 'none'; }); }
      ren.render(scene, cam);
      if (first) { first = false; cb.ready(); if (!RM) { flyTo(homeP, homeT, 2600); setTimeout(function () { if (ctl && !curFloor && !tour.on) ctl.autoRotate = true; }, 2700); } }
    }
    applyFloor(0);
    raf = requestAnimationFrame(loop);
    if (o.hotspots) R.forEach(function (r) { var el = o.hotspots(r); if (el) { el.style.position = 'absolute'; el.style.left = '0'; el.style.top = '0'; el.style.opacity = 0; el.addEventListener('click', function () { if (tour.on) stopTour(); go(r.id); }); r._el = el; } });

    return {
      rooms: R, floors: NF,
      go: function (id) { if (tour.on) stopTour(); go(id); },
      setFloor: function (n) { if (tour.on) stopTour(); setFloor(n); },
      reset: function () { if (tour.on) stopTour(); setFloor(curFloor); },
      tour: { start: startTour, stop: stopTour, next: function () { tourStep(tour.i + 1); }, prev: function () { tourStep(tour.i - 1); }, get on() { return tour.on; } },
      setNight: function (on) { nightTarget = on ? 1 : 0; },
      /* re-draw text painted into the scene (floor labels, stands) in another language */
      relabel: function (fn) { texts.forEach(function (x) { var old = x.mat.map; x.mat.map = x.label ? T.label(fn(x.label)) : standTex(fn(x.stand[0]), x.stand[1].map(fn), x.stand[2]); x.mat.needsUpdate = true; if (old) old.dispose(); }); },
      zoom: function (f) { if (!ctl) return; var d = cam.position.clone().sub(ctl.target).multiplyScalar(f), L = d.length(); if (L < ctl.minDistance || L > ctl.maxDistance) return; flyTo(ctl.target.clone().add(d), ctl.target.clone(), 450); },
      dispose: function () { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointermove', onMove); if (ctl) ctl.dispose(); ren.dispose(); }
    };
  }
  createCampus.rooms = rooms;
  createCampus.plan = PLAN;
  createCampus.types = TYPES;
  return createCampus;
});
