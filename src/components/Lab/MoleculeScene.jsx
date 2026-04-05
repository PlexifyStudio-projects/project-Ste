import { useRef, useEffect } from 'react';

/* ═══════════════════════════════════════════════════════════════
   Stripe-style globe – high-detail continent dots
   Canvas 2D · epicenter: Colombia / Venezuela
   ═══════════════════════════════════════════════════════════════ */

const GLOBE_R_RATIO = 0.4;
const DOT_COUNT = 8000;    // heavily reduced for performance
const MASK_W    = 540;
const MASK_H    = 270;
const INIT_RY   = 3.4;
const AUTO_SPIN = 0.003;

/* ─── High-detail continent outlines [longitude, latitude] ──── */
const LAND = [
  /* ═══ NORTH AMERICA (main body) ═══ */
  [
    [-168,66],[-165,64],[-162,62],[-160,60],[-158,59],[-155,59],[-153,60],
    [-150,61],[-148,61],[-145,60],[-142,60],[-140,60],[-138,58],[-136,57],
    [-134,56],[-132,54],[-130,52],[-128,50],[-127,49],[-126,48],[-125,47],
    [-124,46],[-123,44],[-122,42],[-121,40],[-120,38],[-119,36],[-118,34],
    [-117,33],[-116,32],[-115,30],[-113,28],[-112,26],[-110,24],[-107,22],
    [-105,20],[-103,19],[-100,18],[-97,17],[-95,16],[-93,16],[-91,15],
    [-89,14],[-87,14],[-85,13],[-84,11],[-83,10],[-82,9],[-80,8],
    [-78,8],[-77,9],[-76,9],[-75,10],[-76,11],[-78,12],[-80,14],[-82,16],
    [-83,18],[-85,20],[-87,21],[-88,22],[-90,22],[-90,24],[-92,26],
    [-94,28],[-96,28],[-97,27],[-97,26],[-95,26],[-93,28],[-91,29],
    [-89,29],[-88,30],[-87,30],[-85,30],[-84,30],[-82,28],[-81,26],
    [-80,25],[-80,27],[-82,28],[-82,30],[-81,31],[-80,32],[-78,34],
    [-76,36],[-75,38],[-74,40],[-72,41],[-71,42],[-70,43],[-68,44],
    [-67,45],[-66,45],[-65,47],[-62,46],[-60,47],[-57,47],[-56,48],
    [-55,50],[-56,52],[-58,53],[-60,54],[-62,56],[-64,58],[-66,60],
    [-70,62],[-74,63],[-78,64],[-80,66],[-83,67],[-86,68],[-90,70],
    [-95,72],[-100,73],[-108,73],[-115,73],[-125,72],[-130,71],[-138,70],
    [-145,70],[-150,70],[-155,71],[-160,68],[-165,67],[-168,66],
  ],
  // Cuba
  [[-85,22],[-83,23],[-82,23],[-80,23],[-78,22],[-77,21],[-76,20],[-75,20],[-76,19],[-78,19],[-80,20],[-82,21],[-84,22],[-85,22]],
  // Hispaniola
  [[-74,20],[-73,20],[-71,19],[-70,19],[-69,18],[-70,18],[-72,18],[-73,19],[-74,20]],
  // Jamaica
  [[-78,18],[-77,18.5],[-76,18],[-77,17.5],[-78,18]],
  // Puerto Rico
  [[-67,18.5],[-66,18.5],[-65,18],[-66,17.5],[-67,18.5]],

  /* ═══ SOUTH AMERICA ═══ */
  [
    [-77,8],[-75,8],[-73,10],[-72,12],[-71,12],[-70,12],[-69,11],[-68,11],
    [-67,11],[-66,11],[-65,10],[-63,10],[-62,11],[-60,8],[-58,7],[-56,6],
    [-54,5],[-52,4],[-50,2],[-48,0],[-46,-1],[-44,-2],[-42,-3],[-40,-4],
    [-38,-5],[-36,-6],[-35,-7],[-35,-9],[-35,-11],[-36,-13],[-37,-14],
    [-38,-15],[-39,-17],[-40,-20],[-41,-22],[-43,-23],[-45,-24],[-47,-26],
    [-48,-28],[-50,-30],[-51,-32],[-53,-33],[-55,-34],[-57,-36],[-58,-38],
    [-60,-39],[-62,-40],[-64,-42],[-65,-43],[-66,-45],[-68,-47],[-69,-49],
    [-70,-51],[-72,-53],[-74,-52],[-75,-50],[-74,-48],[-73,-45],[-73,-42],
    [-72,-40],[-72,-38],[-72,-35],[-71,-32],[-71,-30],[-70,-28],[-70,-25],
    [-71,-22],[-72,-19],[-74,-16],[-75,-15],[-76,-13],[-77,-12],[-78,-10],
    [-79,-8],[-80,-5],[-80,-3],[-80,0],[-79,2],[-78,4],[-77,6],[-77,8],
  ],
  // Trinidad & Tobago
  [[-62,10],[-61,11],[-60,10.5],[-61,10],[-62,10]],
  // Galapagos
  [[-91,-1],[-90,0],[-89,0],[-90,-1],[-91,-1]],
  // Falklands
  [[-60,-51],[-59,-51],[-58,-52],[-59,-52],[-60,-51]],

  /* ═══ AFRICA ═══ */
  [
    [-17,21],[-15,24],[-13,28],[-10,32],[-8,34],[-5,35],[-3,36],[-1,35],
    [1,36],[3,37],[5,37],[7,37],[9,37],[10,37],[11,37],[11,34],[12,33],
    [13,33],[15,32],[18,33],[20,33],[23,32],[25,32],[28,31],[30,31],
    [32,31],[33,30],[35,28],[36,27],[37,25],[38,23],[39,21],[41,18],
    [43,15],[45,13],[48,12],[50,11],[51,11],[49,9],[48,7],[46,5],[44,2],
    [42,0],[41,-2],[40,-5],[40,-8],[39,-10],[38,-12],[37,-14],[36,-17],
    [35,-20],[33,-22],[31,-25],[30,-27],[29,-30],[28,-32],[30,-34],
    [27,-34],[25,-34],[23,-33],[20,-33],[18,-33],[17,-32],[15,-28],
    [14,-23],[13,-18],[12,-14],[12,-10],[11,-6],[10,-3],[9,0],[7,2],
    [5,4],[3,5],[1,6],[-1,6],[-3,5],[-5,5],[-7,5],[-8,6],[-10,7],
    [-12,8],[-14,10],[-16,11],[-17,13],[-17,15],[-16,16],[-16,18],[-17,21],
  ],
  // Madagascar
  [[44,-12],[45,-14],[47,-16],[48,-19],[49,-22],[49,-24],[48,-26],[46,-25],[44,-23],[43,-20],[44,-16],[44,-12]],

  /* ═══ EUROPE ═══ */
  // Iberian Peninsula
  [[-10,36],[-8,37],[-6,36],[-5,36],[-2,36],[0,38],[-1,40],[-2,42],[-4,43],[-7,44],[-9,43],[-10,40],[-10,38],[-10,36]],
  // France → Central Europe → Balkans → Italy
  [
    [0,38],[1,40],[2,42],[3,44],[5,46],[3,47],[1,48],[0,49],[-2,49],
    [-4,48],[-5,48],[-3,49],[-1,50],[1,51],[3,51],[4,52],[6,53],[8,54],
    [9,55],[11,55],[13,55],[14,54],[16,54],[17,55],[19,54],[21,54],
    [23,54],[24,55],[26,55],[28,55],[30,55],[30,53],[28,51],[26,49],
    [24,47],[23,45],[22,44],[21,42],[20,40],[19,39],[18,38],[16,38],
    [15,39],[14,40],[13,42],[12,44],[11,44],[10,44],[8,44],[6,44],
    [5,44],[3,44],[1,42],[0,40],[0,38],
  ],
  // Italy boot
  [[9,44],[10,44],[11,43],[12,42],[13,41],[14,40],[15,39],[16,38],[17,38],[16,40],[15,41],[14,42],[13,43],[12,44],[10,45],[9,44]],
  // Sicily
  [[13,37],[14,38],[16,38],[15,37],[13,37]],
  // Greece
  [[20,40],[22,40],[24,38],[25,37],[26,38],[27,40],[26,42],[24,42],[22,42],[20,40]],
  // Crete
  [[24,35],[25,35],[26,35],[25,35.5],[24,35]],
  // Scandinavia
  [[5,58],[7,58],[8,59],[10,60],[11,62],[13,64],[15,66],[17,68],[19,70],[21,70],[24,71],[27,71],[30,70],[31,69],[30,67],[28,65],[26,63],[24,62],[22,60],[20,58],[18,57],[15,56],[12,56],[10,57],[8,57],[5,58]],
  // Finland
  [[24,60],[26,61],[28,62],[29,64],[30,66],[28,68],[26,66],[25,64],[24,62],[24,60]],
  // UK
  [[-6,50],[-5,50],[-3,50],[-2,51],[-1,52],[0,53],[-1,54],[-2,55],[-3,56],[-4,57],[-5,58],[-6,58],[-7,57],[-6,56],[-5,55],[-5,54],[-5,53],[-5,52],[-6,50]],
  // Ireland
  [[-10,51],[-9,52],[-8,53],[-7,54],[-8,55],[-10,54],[-10,53],[-10,51]],
  // Iceland
  [[-24,64],[-22,65],[-20,66],[-18,66],[-15,65],[-14,64],[-16,63],[-18,63],[-20,63],[-22,63],[-24,64]],
  // Sardinia + Corsica
  [[9,39],[9,40],[10,41],[10,42],[9,42],[8,41],[8,40],[9,39]],

  /* ═══ ASIA ═══ */
  // Turkey → Central Asia → China → coast
  [
    [28,37],[30,37],[32,37],[34,37],[36,37],[38,38],[40,39],[42,40],
    [44,40],[46,40],[48,39],[50,40],[52,42],[55,42],[58,42],[60,42],
    [63,43],[65,44],[68,45],[70,46],[73,46],[75,47],[78,48],[80,48],
    [82,49],[85,50],[88,48],[90,48],[93,47],[95,46],[98,45],[100,44],
    [103,43],[105,42],[108,40],[110,40],[112,38],[115,36],[118,34],
    [120,33],[122,31],[121,28],[120,26],[118,24],[116,22],[114,20],
    [112,18],[110,16],[108,15],[106,14],[105,12],[104,10],[103,8],
    [102,6],[100,4],[100,6],[98,8],[97,10],[98,13],[98,16],[100,18],
    [100,20],[98,20],[96,20],[94,22],[92,22],[90,22],[88,22],[87,24],
    [86,26],[88,27],[90,26],[92,24],[90,28],[88,28],[85,28],[82,28],
    [80,28],[78,28],[76,28],[74,28],[72,26],[70,25],[68,24],[65,25],
    [62,26],[60,27],[58,26],[56,27],[54,26],[52,26],[50,28],[48,30],
    [46,32],[44,34],[42,36],[40,38],[38,38],[36,37],[34,37],[32,37],
    [30,37],[28,37],
  ],
  // Russia / Siberia
  [
    [28,55],[30,56],[32,57],[35,58],[38,59],[40,60],[42,62],[45,64],
    [48,66],[50,68],[52,68],[55,68],[58,67],[60,66],[62,64],[64,62],
    [65,60],[67,58],[68,56],[70,55],[72,56],[74,58],[76,60],[78,62],
    [80,64],[82,66],[85,68],[88,70],[90,72],[95,73],[100,73],[105,73],
    [110,73],[115,73],[120,72],[125,72],[130,72],[135,70],[140,68],
    [145,66],[150,64],[155,62],[158,60],[160,58],[163,60],[166,62],
    [170,64],[175,66],[180,66],[180,73],[175,72],[170,72],[165,71],
    [160,70],[155,70],[150,71],[145,72],[140,73],[135,73],[130,74],
    [125,74],[120,74],[115,74],[110,74],[105,74],[100,74],[95,74],
    [90,73],[85,72],[80,72],[75,71],[70,70],[65,69],[60,68],[55,69],
    [50,69],[45,68],[40,66],[35,63],[30,60],[28,58],[28,55],
  ],
  // Arabian Peninsula
  [
    [35,28],[36,26],[38,24],[40,22],[42,18],[44,15],[46,14],[48,16],
    [50,18],[52,20],[54,22],[55,22],[56,24],[55,26],[52,26],[50,27],
    [48,29],[46,30],[44,32],[42,34],[40,35],[38,34],[36,32],[35,30],[35,28],
  ],
  // India
  [
    [68,24],[70,22],[72,20],[73,18],[74,16],[75,14],[76,12],[77,10],
    [78,8],[79,8],[80,10],[81,12],[82,14],[84,16],[86,18],[88,22],
    [88,24],[86,26],[84,28],[82,28],[80,28],[78,28],[76,28],[74,26],
    [72,25],[70,24],[68,24],
  ],
  // Sri Lanka
  [[80,6],[81,7.5],[82,8],[82,7],[81,6],[80,6]],
  // SE Asia mainland
  [
    [92,22],[94,20],[96,18],[97,16],[98,14],[99,12],[100,10],[101,8],
    [102,6],[103,4],[104,2],[104,4],[106,6],[106,8],[106,10],[108,12],
    [108,14],[106,16],[104,18],[102,18],[100,18],[98,20],[96,20],[94,22],[92,22],
  ],
  // Malay Peninsula
  [[100,8],[101,6],[102,4],[103,2],[104,1.5],[103.5,2],[102,4],[101,6],[100,8]],
  // Sumatra
  [[95,5],[97,4],[99,2],[101,0],[103,-2],[105,-4],[106,-6],[104,-6],[102,-4],[100,-2],[98,0],[96,2],[95,5]],
  // Java
  [[106,-6],[108,-7],[110,-7],[112,-8],[114,-8],[114,-7],[112,-7],[110,-6],[108,-6],[106,-6]],
  // Borneo
  [[109,1],[111,2],[113,3],[115,4],[117,5],[119,4],[119,2],[118,0],[117,-2],[115,-3],[113,-3],[111,-2],[110,-1],[109,1]],
  // Sulawesi
  [[120,-1],[121,0],[122,1],[123,0],[124,-1],[123,-3],[122,-4],[121,-5],[120,-4],[120,-2],[120,-1]],
  // Philippines
  [[118,7],[119,9],[120,11],[121,13],[122,15],[124,18],[125,17],[124,14],[123,12],[122,10],[121,8],[120,6],[118,7]],
  // Japan - Honshu
  [[130,31],[131,33],[132,34],[134,35],[136,36],[138,37],[140,38],[141,40],[142,42],[143,43],[145,44],[145,43],[144,41],[142,40],[140,38],[139,36],[137,35],[135,34],[133,33],[131,31],[130,31]],
  // Japan - Hokkaido
  [[140,42],[142,43],[144,44],[145,45],[145,44],[143,43],[141,42],[140,42]],
  // Japan - Kyushu
  [[130,31],[131,32],[132,33],[131,33],[130,32],[130,31]],
  // Taiwan
  [[120,22],[121,23],[122,25],[122,24],[121,22],[120,22]],
  // Korea
  [[126,34],[127,35],[128,37],[129,38],[130,38],[129,37],[128,36],[127,35],[126,34]],

  /* ═══ AUSTRALIA + OCEANIA ═══ */
  [
    [115,-12],[117,-13],[119,-14],[122,-14],[125,-14],[128,-13],[130,-12],
    [132,-12],[135,-12],[136,-13],[138,-15],[140,-17],[142,-15],[144,-14],
    [145,-16],[147,-19],[149,-21],[150,-23],[152,-25],[153,-27],[153,-29],
    [152,-32],[150,-34],[148,-37],[146,-38],[144,-38],[142,-37],[140,-36],
    [138,-35],[136,-34],[134,-33],[132,-32],[130,-32],[128,-33],[126,-34],
    [124,-34],[121,-34],[119,-34],[117,-33],[115,-32],[114,-30],[113,-28],
    [113,-25],[114,-23],[115,-22],[116,-20],[118,-18],[119,-16],[117,-15],
    [115,-14],[115,-12],
  ],
  // Tasmania
  [[145,-40],[146,-41],[148,-42],[148,-43],[146,-43],[145,-42],[145,-40]],
  // NZ North
  [[173,-36],[174,-37],[176,-38],[177,-39],[176,-40],[175,-39],[174,-38],[173,-36]],
  // NZ South
  [[167,-44],[169,-44],[171,-45],[172,-46],[171,-47],[169,-46],[168,-45],[167,-44]],
  // Papua New Guinea
  [[141,-2],[143,-3],[145,-4],[147,-5],[149,-6],[151,-6],[153,-5],[152,-4],[150,-3],[148,-2],[146,-1],[143,-1],[141,-2]],

  /* ═══ GREENLAND + ARCTIC ═══ */
  [
    [-55,60],[-52,60],[-50,61],[-48,63],[-45,65],[-42,67],[-38,69],
    [-35,70],[-30,72],[-25,74],[-22,76],[-20,78],[-22,80],[-28,81],
    [-35,82],[-42,82],[-48,81],[-52,79],[-55,77],[-57,75],[-56,72],
    [-53,70],[-50,68],[-50,65],[-52,63],[-55,60],
  ],
  // Svalbard
  [[12,77],[15,78],[18,79],[20,79],[20,78],[17,77],[14,76],[12,77]],
  // Novaya Zemlya
  [[50,72],[52,74],[54,76],[56,76],[55,74],[53,72],[50,72]],
];

/* ─── Build land mask on offscreen canvas ────────────────────── */
function buildLandMask() {
  const c = document.createElement('canvas');
  c.width = MASK_W; c.height = MASK_H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, MASK_W, MASK_H);
  ctx.fillStyle = '#fff';
  for (const poly of LAND) {
    ctx.beginPath();
    poly.forEach(([lng, lat], i) => {
      const x = ((lng + 180) / 360) * MASK_W;
      const y = ((90 - lat) / 180) * MASK_H;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  }
  return ctx.getImageData(0, 0, MASK_W, MASK_H).data;
}

/* ─── Generate dots only on land — pre-compute colors ────────── */
let _dots = null;
function getDots() {
  if (_dots) return _dots;
  const mask = buildLandMask();
  const G = (1 + Math.sqrt(5)) / 2;
  // Use flat Float32Array for cache-friendly access: [x, y, z, size, r, g, b] per dot
  const arr = [];
  const N = DOT_COUNT * 6;
  for (let i = 0; i < N && arr.length / 7 < DOT_COUNT; i++) {
    const v = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - v * v);
    const th = (2 * Math.PI * i) / G;
    const px = Math.cos(th) * r;
    const pz = Math.sin(th) * r;
    const lat = Math.asin(v) * (180 / Math.PI);
    const lng = Math.atan2(pz, px) * (180 / Math.PI);
    const mx = Math.floor(((lng + 180) / 360) * MASK_W) % MASK_W;
    const my = Math.min(MASK_H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * MASK_H)));
    if (mask[(my * MASK_W + mx) * 4] > 128) {
      // Pre-compute gradient color based on sphere position
      const gt = (px + v + 2) / 4;
      let cr, cg, cb;
      if (gt < 0.35) {
        const tt = gt / 0.35;
        cr = 80 + tt * 100; cg = 30 + tt * 15; cb = 215 - tt * 25;
      } else if (gt < 0.65) {
        const tt = (gt - 0.35) / 0.3;
        cr = 180 + tt * 55; cg = 45 + tt * 20; cb = 190 - tt * 90;
      } else {
        const tt = (gt - 0.65) / 0.35;
        cr = 235 + tt * 15; cg = 65 + tt * 45; cb = 100 - tt * 25;
      }
      arr.push(px, v, pz, 0.5 + Math.random() * 1.2, cr | 0, cg | 0, cb | 0);
    }
  }
  _dots = new Float32Array(arr);
  return _dots;
}

/* ─── City endpoints for arcs ────────────────────────────────── */
function ll(lat, lng) {
  const la = (lat * Math.PI) / 180;
  const lo = (lng * Math.PI) / 180;
  return {
    x: Math.cos(la) * Math.cos(lo),
    y: Math.sin(la),
    z: Math.cos(la) * Math.sin(lo),
    name: '',
  };
}
function city(lat, lng, name) {
  const c = ll(lat, lng);
  c.name = name;
  return c;
}

const CITIES = [
  city(4.7, -74, 'Bogotá'),        // 0
  city(10.5, -66.9, 'Caracas'),     // 1
  city(6.2, -75.6, 'Medellín'),     // 2
  city(25.8, -80.2, 'Miami'),       // 3
  city(40.7, -74, 'New York'),      // 4
  city(51.5, -0.1, 'London'),       // 5
  city(48.9, 2.35, 'París'),        // 6
  city(25.3, 55.3, 'Dubai'),        // 7
  city(35.7, 139.7, 'Tokyo'),       // 8
  city(-33.9, 151.2, 'Sydney'),     // 9
  city(-23.5, -46.6, 'São Paulo'),  // 10
  city(19.4, -99.1, 'CDMX'),       // 11
  city(-12, -77, 'Lima'),           // 12
  city(-34.6, -58.4, 'Buenos Aires'), // 13
  city(1.4, 103.8, 'Singapore'),    // 14
];

const ARC_PAIRS = [
  [0, 1],   // Bogotá → Caracas
  [0, 2],   // Bogotá → Medellín
  [0, 3],   // Bogotá → Miami
  [3, 4],   // Miami → New York
  [4, 5],   // New York → London
  [5, 6],   // London → París
  [6, 7],   // París → Dubai
  [7, 14],  // Dubai → Singapore
  [14, 8],  // Singapore → Tokyo
  [8, 9],   // Tokyo → Sydney
  [0, 10],  // Bogotá → São Paulo
  [0, 11],  // Bogotá → CDMX
  [0, 12],  // Bogotá → Lima
  [10, 13], // São Paulo → Buenos Aires
];

/* ─── Rotation helpers ───────────────────────────────────────── */
function rotY(x, y, z, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
}
function rotX(x, y, z, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
}

/* ═══════════════════════════════════════════════════════════════ */
export default function MoleculeScene() {
  const ref = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const cvs = ref.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const dots = getDots();
    let raf;
    let t = 0;
    let visible = false;

    /* ── Resize: adapts to container, skips if hidden ── */
    const resize = () => {
      const rect = cvs.parentElement.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const d = window.devicePixelRatio || 1;
      cvs.width = rect.width * d;
      cvs.height = rect.height * d;
      cvs.style.width = rect.width + 'px';
      cvs.style.height = rect.height + 'px';
    };
    resize();
    window.addEventListener('resize', resize);

    /* ── Visibility: pause when offscreen ── */
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) resize(); // re-measure on become visible
      },
      { threshold: 0.05 },
    );
    io.observe(cvs.parentElement);

    /* ── ResizeObserver for Lab visibility changes ── */
    const ro = new ResizeObserver(() => resize());
    ro.observe(cvs.parentElement);

    const onMouse = (e) => {
      const rect = cvs.getBoundingClientRect();
      if (rect.width < 10) return;
      mouse.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouse);

    /* ── main render loop (optimized: fillRect, pre-computed colors) */
    let lastFrame = 0;
    const FRAME_MS = 33; // cap at ~30fps

    function frame(now) {
      raf = requestAnimationFrame(frame);

      // Throttle to 30fps
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;

      t += AUTO_SPIN;
      const dpr = window.devicePixelRatio || 1;
      const w = cvs.width / dpr;
      const h = cvs.height / dpr;
      if (w < 10 || h < 10 || !visible) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const R = Math.min(w, h) * GLOBE_R_RATIO;
      const cx = w * 0.48;
      const cy = h * 0.48;
      const ry = INIT_RY + t + mouse.current.x * 0.25;
      const rx = 0.35 + mouse.current.y * 0.1;

      // Pre-compute rotation sin/cos (avoid recalculating per dot)
      const cosRy = Math.cos(ry), sinRy = Math.sin(ry);
      const cosRx = Math.cos(rx), sinRx = Math.sin(rx);

      /* ── continent dots (flat array, fillRect for speed) ── */
      const len = dots.length;
      for (let i = 0; i < len; i += 7) {
        const dx = dots[i], dy = dots[i + 1], dz = dots[i + 2];

        // Inline rotY
        let px = dx * cosRy + dz * sinRy;
        const py = dy;
        let pz = -dx * sinRy + dz * cosRy;

        // Inline rotX
        const py2 = py * cosRx - pz * sinRx;
        pz = py * sinRx + pz * cosRx;

        if (pz < -0.1) continue;

        const edge = 1 - pz * pz; // skip sqrt, use squared
        const alpha = (0.15 + 0.65 * edge) * (1 - pz * 0.4);
        if (alpha < 0.03) continue;

        const sx = cx + px * R;
        const sy = cy - py2 * R;
        const sz = dots[i + 3] * (0.4 + edge * 0.5);

        // Use fillRect for tiny dots (much faster than arc)
        ctx.fillStyle = `rgba(${dots[i + 4]},${dots[i + 5]},${dots[i + 6]},${alpha < 1 ? alpha : 1})`;
        if (sz < 1.2) {
          ctx.fillRect(sx, sy, sz, sz);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, sz, 0, 6.283);
          ctx.fill();
        }
      }

      /* ── arcs (simplified: single stroke, no glow) ── */
      for (let ai = 0; ai < ARC_PAIRS.length; ai++) {
        const [a, b] = ARC_PAIRS[ai];
        const cA = CITIES[a], cB = CITIES[b];

        let ax = cA.x * cosRy + cA.z * sinRy, ay = cA.y, az = -cA.x * sinRy + cA.z * cosRy;
        const ay2 = ay * cosRx - az * sinRx; az = ay * sinRx + az * cosRx;
        let bx = cB.x * cosRy + cB.z * sinRy, by = cB.y, bz = -cB.x * sinRy + cB.z * cosRy;
        const by2 = by * cosRx - bz * sinRx; bz = by * sinRx + bz * cosRx;

        if (az < -0.2 && bz < -0.2) continue;

        const sax = cx + ax * R, say = cy - ay2 * R;
        const sbx = cx + bx * R, sby = cy - by2 * R;

        const mx = (ax + bx) / 2, my = (ay2 + by2) / 2, mz = (az + bz) / 2;
        const dist = Math.hypot(ax - bx, ay2 - by2, az - bz);
        const norm = Math.hypot(mx, my, mz) || 1;
        const lift = R * (1 + dist * 0.4);
        const cpx = cx + (mx / norm) * lift;
        const cpy = cy - (my / norm) * lift;

        const arcA = Math.min(0.4, Math.max(0.04, (az + bz) * 0.2 + 0.18));

        ctx.beginPath();
        ctx.moveTo(sax, say);
        ctx.quadraticCurveTo(cpx, cpy, sbx, sby);
        ctx.strokeStyle = `rgba(180,70,170,${arcA})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Traveling dot
        const prog = (t * 1.2 + ai * 0.28) % 1;
        const tp = 1 - prog;
        const tdx = tp * tp * sax + 2 * tp * prog * cpx + prog * prog * sbx;
        const tdy = tp * tp * say + 2 * tp * prog * cpy + prog * prog * sby;
        ctx.beginPath();
        ctx.arc(tdx, tdy, 2, 0, 6.283);
        ctx.fillStyle = `rgba(200,60,160,${Math.min(0.8, arcA * 2)})`;
        ctx.fill();
      }

      /* ── city dots + names ── */
      ctx.font = '500 10px Inter,system-ui,sans-serif';
      ctx.textAlign = 'left';
      for (let ci = 0; ci < CITIES.length; ci++) {
        const c = CITIES[ci];
        let px = c.x * cosRy + c.z * sinRy;
        const py = c.y;
        let pz = -c.x * sinRy + c.z * cosRy;
        const py2 = py * cosRx - pz * sinRx;
        pz = py * sinRx + pz * cosRx;

        if (pz < 0.05) continue;

        const sx = cx + px * R;
        const sy = cy - py2 * R;
        const a = Math.min(0.9, pz + 0.3);

        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, 6.283);
        ctx.fillStyle = `rgba(200,60,160,${a * 0.5})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(sx, sy, 1.5, 0, 6.283);
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.fill();

        if (pz > 0.3) {
          ctx.fillStyle = `rgba(90,60,120,${a * 0.7})`;
          ctx.fillText(c.name, sx + 8, sy + 3);
        }
      }
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouse);
    };
  }, []);

  return (
    <div className="lab__molecule">
      <canvas ref={ref} className="lab__globe-canvas" />
      <div className="lab__globe-labels">
        <div className="lab__globe-label" style={{ top: '15%', right: '10%' }}>
          <div className="lab__globe-label-icon" style={{ background: '#B45309' }}>
            <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
              <path d="M10 3v2a4 4 0 004 4h2M14 21v-2a4 4 0 00-4-4H8" stroke="#fff" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="lab__globe-label-amount">3.2K</span>
          <span className="lab__globe-label-unit">genomas</span>
        </div>
        <div className="lab__globe-label lab__globe-label--2" style={{ bottom: '28%', right: '5%' }}>
          <div className="lab__globe-label-icon" style={{ background: '#8855cc' }}>
            <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
              <circle cx="12" cy="12" r="8" stroke="#fff" strokeWidth="1.5" />
              <path d="M12 8v4M12 16h.01" stroke="#fff" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="lab__globe-label-amount">847</span>
          <span className="lab__globe-label-unit">muestras</span>
        </div>
        <div className="lab__globe-label lab__globe-label--3" style={{ top: '40%', left: '5%' }}>
          <div className="lab__globe-label-icon" style={{ background: '#e8446d' }}>
            <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
              <path d="M12 2L12 8M8 8h8v4a4 4 0 01-4 4 4 4 0 01-4-4V8z" stroke="#fff" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="lab__globe-label-amount">42</span>
          <span className="lab__globe-label-unit">papers</span>
        </div>
      </div>
    </div>
  );
}
