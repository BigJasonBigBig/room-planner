const KEY = 'room-planner-v1',
  $ = id => document.getElementById(id);
const mq = matchMedia('(max-width:760px)'),
  coarse = matchMedia('(pointer:coarse)');
let S,
  sel = null,
  selW = null,
  mode2 = 'sel',
  wuid = 1,
  tab = '2d',
  hist = [],
  uid = 1,
  showC = true,
  showD = true,
  vz = 1,
  vcx = 0,
  vcy = 0;
function mk(type, x, y, rot, st) {
  const c = CAT[type];
  return {
    id: uid++,
    type,
    name: c.n,
    x,
    y,
    w: c.w,
    d: c.d,
    h: c.s === 'pillar' && S ? S.room.h : c.h,
    rot: rot || 0,
    color: colorOf(c.k, st || (S && S.style) || 'nordic'),
    price: c.p,
    elev: c.e || 0
  };
}
function sample() {
  uid = 1;
  wuid = 1;
  const st = 'nordic',
    m = (t, x, y, r) => mk(t, x, y, r, st);
  return {
    room: { w: 600, d: 450, h: 270 },
    style: st,
    floor: 'oak',
    wall: STYLES[st].wall,
    ceil: { type: 'cove', color: '#fafaf8' },
    prices: { floor: 3800, ceil: 5200, wall: 3000, paint: 900, misc: 10 },
    notes: {},
    views: [],
    walls: [],
    items: [
      m('rug', 190, 290),
      m('sofa', 190, 405, 180),
      m('coffee', 190, 290),
      m('tv', 190, 25),
      m('arm', 345, 290, 270),
      m('dining', 470, 250),
      m('chair', 440, 185),
      m('chair', 500, 185),
      m('chair', 440, 315, 180),
      m('chair', 500, 315, 180),
      m('shelf', 583, 70, 90),
      m('plant', 35, 35),
      m('lamp', 30, 415),
      m('window', 5, 230, 270),
      m('door', 596, 385, 90),
      m('art', 190, 448, 180),
      m('ac', 420, 12.5, 0),
      m('pendant', 470, 250),
      m('down', 110, 190),
      m('down', 270, 190),
      m('down', 110, 370),
      m('down', 270, 370)
    ]
  };
}
function migrate(o) {
  libFromProj(o);
  o.ceil = o.ceil || { type: 'flat', color: '#fafaf8' };
  o.prices = Object.assign({ floor: 3800, ceil: 3800, wall: 3000, paint: 900, misc: 10 }, o.prices || {});
  o.walls = Array.isArray(o.walls) ? o.walls : [];
  o.notes = o.notes || {};
  o.views = Array.isArray(o.views) ? o.views : [];
  o.items = (o.items || []).filter(i => CAT[i.type]);
  o.items.forEach(i => {
    if (i.elev == null) i.elev = CAT[i.type].e || 0;
  });
  return o;
}
function load() {
  try {
    const j = localStorage.getItem(KEY);
    if (j) {
      const o = migrate(JSON.parse(j));
      if (o.room) {
        uid = Math.max(0, ...o.items.map(i => i.id)) + 1;
        wuid = Math.max(0, ...o.walls.map(w => w.id)) + 1;
        return o;
      }
    }
  } catch (e) {}
  return sample();
}
/* 大型資料（平面圖底圖、DXF 線條、地板圖片）：復原歷史只存參照，自動存檔放 IndexedDB */
const HV = [
    ['under', 'src'],
    ['dxf', 'lines'],
    ['fx', 'fimg']
  ],
  HEAVY = new Map(),
  hvSaved = {};
let heavyN = 0,
  redoS = [],
  quotaT = 0,
  hvFail = false;
const isMark = v => typeof v === 'string' && v.startsWith('@@');
function heavyRef(v) {
  for (const [k, x] of HEAVY) if (x === v) return k;
  const k = '@@H' + ++heavyN;
  HEAVY.set(k, v);
  return k;
}
function snapStr() {
  return JSON.stringify(S, function (k, v) {
    for (const [o, f] of HV) if (k === f && S[o] && this === S[o] && v && !isMark(v)) return heavyRef(v);
    return v;
  });
}
function unsnap(j) {
  const o = JSON.parse(j);
  for (const [a, f] of HV) if (o[a] && isMark(o[a][f]) && HEAVY.has(o[a][f])) o[a][f] = HEAVY.get(o[a][f]);
  return o;
}
function pruneHeavy() {
  const live = new Set();
  [...hist, ...redoS].forEach(j => {
    const m = j.match(/@@H\d+/g);
    m && m.forEach(k => live.add(k));
  });
  for (const k of [...HEAVY.keys()]) if (!live.has(k)) HEAVY.delete(k);
}
function save() {
  let j;
  try {
    j = JSON.stringify(S, function (k, v) {
      for (const [o, f] of HV)
        if (k === f && S[o] && this === S[o] && v && !isMark(v)) {
          if (hvFail) return v;
          if (hvSaved[o] !== v) {
            hvSaved[o] = v;
            idbPut('heavy:' + o, v).catch(() => {
              hvFail = true;
              save();
            });
          }
          return '@@IDB:' + o;
        }
      return v;
    });
  } catch (e) {
    return;
  }
  try {
    localStorage.setItem(KEY, j);
  } catch (e) {
    const n = Date.now();
    if (n - quotaT > 20000) {
      quotaT = n;
      toast('⚠ 瀏覽器儲存空間不足，這次的修改沒有自動存好；請到「匯出／匯入」下載專案檔備份');
    }
  }
}
async function heavyIn() {
  let got = 0;
  for (const [o, f] of HV) {
    const v = S[o] && S[o][f];
    if (isMark(v) && v.startsWith('@@IDB')) {
      try {
        const x = await idbGet('heavy:' + o);
        if (x) {
          S[o][f] = x;
          hvSaved[o] = x;
          got++;
        } else delete S[o][f];
      } catch (e) {}
    }
  }
  if (got) {
    backKey = '';
    all();
  }
}
function commit() {
  hist.push(snapStr());
  if (hist.length > 100) hist.shift();
  redoS = [];
  if (hist.length % 20 === 0) pruneHeavy();
}
function afterRestore() {
  if (!S.items.some(i => i.id === sel)) sel = null;
  if (!S.walls.some(w => w.id === selW)) selW = null;
  backKey = '';
  all();
}
function undo() {
  if (!hist.length) {
    toast('沒有可復原的步驟');
    return;
  }
  redoS.push(snapStr());
  S = unsnap(hist.pop());
  afterRestore();
}
function redo() {
  if (!redoS.length) {
    toast('沒有可重做的步驟');
    return;
  }
  hist.push(snapStr());
  S = unsnap(redoS.pop());
  afterRestore();
}
let tt;
function toast(m) {
  const t = $('toast');
  t.textContent = m;
  t.classList.add('show');
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove('show'), 1900);
}
const cur = () => S.items.find(i => i.id === sel);
const fp = it => {
  const r = ((it.rot || 0) * Math.PI) / 180,
    c = Math.abs(Math.cos(r)),
    s = Math.abs(Math.sin(r));
  return { w: Math.round((it.w * c + it.d * s) * 10) / 10, d: Math.round((it.w * s + it.d * c) * 10) / 10 };
};
const nrot = a => (Math.round((((a % 360) + 360) % 360) * 10) / 10) % 360;
function corners(x, y, w, d, rot) {
  const r = (rot * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r);
  return [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2]
  ].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
}
function sat(P, Q) {
  for (const R of [P, Q])
    for (let i = 0; i < 4; i++) {
      const [a, b] = R[i],
        [c, d] = R[(i + 1) % 4],
        nx = b - d,
        ny = c - a,
        l = Math.hypot(nx, ny) || 1;
      let p1 = 1e9,
        p2 = -1e9,
        q1 = 1e9,
        q2 = -1e9;
      for (const [x, y] of P) {
        const v = (x * nx + y * ny) / l;
        p1 = Math.min(p1, v);
        p2 = Math.max(p2, v);
      }
      for (const [x, y] of Q) {
        const v = (x * nx + y * ny) / l;
        q1 = Math.min(q1, v);
        q2 = Math.max(q2, v);
      }
      if (p2 <= q1 + 0.5 || q2 <= p1 + 0.5) return false;
    }
  return true;
}
const money = n => 'NT$ ' + Math.round(n).toLocaleString('zh-TW');
function lum(h) {
  const n = parseInt(h.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}
function shade(h, a) {
  const n = parseInt(h.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v * (1 + a))));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* ---------- partition walls ---------- */
const isH = w => w.y1 === w.y2;
const wlen = w => Math.abs(w.x2 - w.x1) + Math.abs(w.y2 - w.y1);
const curW = () => S.walls.find(w => w.id === selW);
function wrect(w) {
  const t = w.t / 2;
  return isH(w)
    ? { x1: Math.min(w.x1, w.x2), x2: Math.max(w.x1, w.x2), y1: w.y1 - t, y2: w.y1 + t }
    : { x1: w.x1 - t, x2: w.x1 + t, y1: Math.min(w.y1, w.y2), y2: Math.max(w.y1, w.y2) };
}
function normW(w) {
  if (w.x1 > w.x2) [w.x1, w.x2] = [w.x2, w.x1];
  if (w.y1 > w.y2) [w.y1, w.y2] = [w.y2, w.y1];
  const W = S.room.w,
    D = S.room.d;
  w.x1 = clamp(w.x1, 0, W);
  w.x2 = clamp(w.x2, 0, W);
  w.y1 = clamp(w.y1, 0, D);
  w.y2 = clamp(w.y2, 0, D);
}
function openings(w) {
  const hz = isH(w);
  return S.items
    .filter(i => i.wid === w.id && isOpen(i.type))
    .map(i => {
      const c = hz ? i.x : i.y,
        fr = isDoorL(i.type) ? 6 : 0;
      return { a: c - i.w / 2 - fr, b: c + i.w / 2 + fr, lo: +i.elev || 0, hi: (+i.elev || 0) + i.h + fr };
    })
    .sort((p, q) => p.a - q.a);
}
function wallPieces(w, H) {
  const r = wrect(w),
    hz = isH(w),
    s0 = hz ? r.x1 : r.y1,
    s1 = hz ? r.x2 : r.y2,
    hh = w.h || H,
    P = [];
  let c = s0;
  for (const o of openings(w)) {
    const a = clamp(o.a, s0, s1),
      b = clamp(o.b, s0, s1);
    if (b <= a) continue;
    const a2 = Math.max(a, c);
    if (a > c) P.push([c, a, 0, hh]);
    if (o.lo > 0 && b > a2) P.push([a2, b, 0, Math.min(o.lo, hh)]);
    if (o.hi < hh && b > a2) P.push([a2, b, o.hi, hh]);
    c = Math.max(c, b);
  }
  if (c < s1) P.push([c, s1, 0, hh]);
  return P;
}
function snapWall(it, px, py) {
  const W = S.room.w,
    D = S.room.d,
    sn = v => Math.round(v / 5) * 5,
    emb = isOpen(it.type),
    d0 = CAT[it.type].d,
    C = [];
  const per = (dist, f) =>
    C.push({
      dist,
      f: () => {
        it.wid = null;
        if (emb) it.d = d0;
        f();
      }
    });
  per(py, () => {
    it.rot = 0;
    it.y = it.d / 2;
    it.x = clamp(sn(px), it.w / 2, W - it.w / 2);
  });
  per(D - py, () => {
    it.rot = 180;
    it.y = D - it.d / 2;
    it.x = clamp(sn(px), it.w / 2, W - it.w / 2);
  });
  per(px, () => {
    it.rot = 270;
    it.x = it.d / 2;
    it.y = clamp(sn(py), it.w / 2, D - it.w / 2);
  });
  per(W - px, () => {
    it.rot = 90;
    it.x = W - it.d / 2;
    it.y = clamp(sn(py), it.w / 2, D - it.w / 2);
  });
  S.walls.forEach(w => {
    const r = wrect(w);
    if (wlen(w) < it.w + 2) return;
    const dd = emb ? w.t + (isDoorL(it.type) ? 2 : 0) : it.d;
    if (isH(w)) {
      if (px < r.x1 - 10 || px > r.x2 + 10) return;
      const up = py < w.y1;
      C.push({
        dist: Math.abs(py - w.y1),
        f: () => {
          it.wid = w.id;
          it.d = dd;
          it.x = clamp(sn(px), r.x1 + it.w / 2, r.x2 - it.w / 2);
          it.rot = up ? 180 : 0;
          it.y = emb ? w.y1 : up ? r.y1 - it.d / 2 : r.y2 + it.d / 2;
        }
      });
    } else {
      if (py < r.y1 - 10 || py > r.y2 + 10) return;
      const lf = px < w.x1;
      C.push({
        dist: Math.abs(px - w.x1),
        f: () => {
          it.wid = w.id;
          it.d = dd;
          it.y = clamp(sn(py), r.y1 + it.w / 2, r.y2 - it.w / 2);
          it.rot = lf ? 90 : 270;
          it.x = emb ? w.x1 : lf ? r.x1 - it.d / 2 : r.x2 + it.d / 2;
        }
      });
    }
  });
  C.sort((a, b) => a.dist - b.dist)[0].f();
}
function resnap(it) {
  if (MOUNT(it.type) !== 'w') return;
  const f = [
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 0]
  ][(it.rot / 90) | 0] || [0, 1];
  snapWall(it, it.x + f[0] * 2, it.y + f[1] * 2);
}
function magnet(it, x, y) {
  const f = fp(it),
    mg = 12,
    xs = [0, S.room.w],
    ys = [0, S.room.d];
  S.walls.forEach(w => {
    const r = wrect(w);
    if (isH(w)) {
      if (x + f.w / 2 > r.x1 && x - f.w / 2 < r.x2) ys.push(r.y1, r.y2);
    } else if (y + f.d / 2 > r.y1 && y - f.d / 2 < r.y2) xs.push(r.x1, r.x2);
  });
  for (const L of xs) {
    if (Math.abs(x - f.w / 2 - L) < mg) {
      x = L + f.w / 2;
      break;
    }
    if (Math.abs(x + f.w / 2 - L) < mg) {
      x = L - f.w / 2;
      break;
    }
  }
  for (const L of ys) {
    if (Math.abs(y - f.d / 2 - L) < mg) {
      y = L + f.d / 2;
      break;
    }
    if (Math.abs(y + f.d / 2 - L) < mg) {
      y = L - f.d / 2;
      break;
    }
  }
  return [x, y];
}
function snapPt(p, ex) {
  const W = S.room.w,
    D = S.room.d,
    g = 14 / Math.sqrt(vz);
  let x = Math.round(p.x / 5) * 5,
    y = Math.round(p.y / 5) * 5;
  const xs = [0, W],
    ys = [0, D];
  S.walls.forEach(w => {
    if (w.id === ex) return;
    xs.push(w.x1, w.x2);
    ys.push(w.y1, w.y2);
  });
  let bx = g,
    by = g;
  for (const v of xs)
    if (Math.abs(p.x - v) < bx) {
      bx = Math.abs(p.x - v);
      x = v;
    }
  for (const v of ys)
    if (Math.abs(p.y - v) < by) {
      by = Math.abs(p.y - v);
      y = v;
    }
  return { x: clamp(x, 0, W), y: clamp(y, 0, D) };
}
function perpGaps(g, ex) {
  const t = (g.t || 12) / 2,
    hz = g.y1 === g.y2,
    W = S.room.w,
    D = S.room.d;
  if (hz) {
    const m = (g.x1 + g.x2) / 2,
      y = g.y1;
    let a = 0,
      b = D;
    S.walls.forEach(w => {
      if (w.id === ex || !isH(w)) return;
      const r = wrect(w);
      if (r.x1 <= m && m <= r.x2) {
        if (w.y1 < y) a = Math.max(a, r.y2);
        else if (w.y1 > y) b = Math.min(b, r.y1);
      }
    });
    return { hz, m, a, b, f1: y - t, f2: y + t };
  }
  const m = (g.y1 + g.y2) / 2,
    x = g.x1;
  let a = 0,
    b = W;
  S.walls.forEach(w => {
    if (w.id === ex || isH(w)) return;
    const r = wrect(w);
    if (r.y1 <= m && m <= r.y2) {
      if (w.x1 < x) a = Math.max(a, r.x2);
      else if (w.x1 > x) b = Math.min(b, r.x1);
    }
  });
  return { hz, m, a, b, f1: x - t, f2: x + t };
}
/* auto partition wall for doors/windows dropped mid-room */
function wallDist(px, py) {
  let d = Math.min(px, py, S.room.w - px, S.room.d - py);
  S.walls.forEach(w => {
    const r = wrect(w);
    if (isH(w)) {
      if (px >= r.x1 - 5 && px <= r.x2 + 5) d = Math.min(d, Math.abs(py - w.y1));
    } else if (py >= r.y1 - 5 && py <= r.y2 + 5) d = Math.min(d, Math.abs(px - w.x1));
  });
  return d;
}
function autoSeg(it, px, py) {
  if (!isOpen(it.type) || wallDist(px, py) <= 50) return null;
  const W = S.room.w,
    D = S.room.d,
    sn = v => Math.round(v / 5) * 5,
    x = sn(px),
    y = sn(py),
    C = [];
  {
    let a = 0,
      b = W;
    S.walls
      .filter(w => !isH(w) && w.y1 <= y && y <= w.y2)
      .forEach(w => {
        if (w.x1 < x) a = Math.max(a, w.x1);
        else b = Math.min(b, w.x1);
      });
    C.push({ x1: a, y1: y, x2: b, y2: y, L: b - a });
  }
  {
    let a = 0,
      b = D;
    S.walls
      .filter(w => isH(w) && w.x1 <= x && x <= w.x2)
      .forEach(w => {
        if (w.y1 < y) a = Math.max(a, w.y1);
        else b = Math.min(b, w.y1);
      });
    C.push({ x1: x, y1: a, x2: x, y2: b, L: b - a });
  }
  const ok = C.filter(c => c.L >= it.w + 2).sort((p, q) => p.L - q.L);
  return ok[0] || null;
}
function autoWall(it, px, py) {
  const g = autoSeg(it, px, py);
  if (!g) return false;
  const w = { id: wuid++, x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2, t: 12, h: 0 };
  normW(w);
  S.walls.push(w);
  snapWall(it, isH(w) ? px : w.x1, isH(w) ? w.y1 : py);
  toast(`已自動建立一道 ${wlen(w)} cm 的牆，並把「${it.name}」裝上去（不要可按復原）`);
  return true;
}
function problems() {
  const bad = new Set(),
    W = S.room.w,
    D = S.room.d,
    wr = S.walls.map(w => {
      const r = wrect(w);
      return corners((r.x1 + r.x2) / 2, (r.y1 + r.y2) / 2, r.x2 - r.x1, r.y2 - r.y1, 0);
    });
  const b = S.items.map(it => {
    const f = fp(it);
    return {
      id: it.id,
      skip: isRug(it.type) || MOUNT(it.type) !== 'f',
      P: corners(it.x, it.y, it.w, it.d, it.rot || 0),
      x1: it.x - f.w / 2,
      x2: it.x + f.w / 2,
      y1: it.y - f.d / 2,
      y2: it.y + f.d / 2
    };
  });
  b.forEach(a => {
    if (a.x1 < -0.5 || a.y1 < -0.5 || a.x2 > W + 0.5 || a.y2 > D + 0.5) bad.add(a.id);
    if (!a.skip && wr.some(Q => sat(a.P, Q))) bad.add(a.id);
  });
  for (let i = 0; i < b.length; i++)
    for (let j = i + 1; j < b.length; j++) {
      const a = b[i],
        c = b[j];
      if (a.skip || c.skip) continue;
      if (a.x1 < c.x2 - 0.5 && c.x1 < a.x2 - 0.5 && a.y1 < c.y2 - 0.5 && c.y1 < a.y2 - 0.5 && sat(a.P, c.P)) {
        bad.add(a.id);
        bad.add(c.id);
      }
    }
  return bad;
}
