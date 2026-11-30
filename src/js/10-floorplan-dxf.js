/* ================= floor plan underlay / DXF ================= */
let backKey = '',
  calPts = [],
  calHover = null,
  dxfPathCache = { k: '', d: '' };
function planBackKey(W, D, fl) {
  const u = S.under,
    x = S.dxf,
    fx = fxOf();
  return [
    W,
    D,
    fl,
    S.floor,
    fx.tile,
    fx.fimg ? fx.fimg.length : 0,
    u ? [u.x, u.y, u.w, u.h, u.op, u.hide, u.src.length].join() : '',
    x ? [x.ox, x.oy, x.s, x.hide, x.lines.length].join() : ''
  ].join('|');
}
function dxfPath() {
  const x = S.dxf;
  if (!Array.isArray(x.lines)) return '';
  const k = x.lines.length + ':' + x.lines[0];
  if (dxfPathCache.k !== k) {
    let d = '';
    for (const l of x.lines) d += `M${l[0].toFixed(1)} ${l[1].toFixed(1)}L${l[2].toFixed(1)} ${l[3].toFixed(1)}`;
    dxfPathCache = { k, d };
  }
  return dxfPathCache.d;
}
function planBack(W, D, fl) {
  const fx = fxOf();
  let o =
    S.floor === 'img' && fx.fimg
      ? `<defs><pattern id="fimgP" width="${fx.tile}" height="${fx.tile}" patternUnits="userSpaceOnUse"><image href="${fx.fimg}" width="${fx.tile}" height="${fx.tile}" preserveAspectRatio="none"/></pattern></defs><rect x="0" y="0" width="${W}" height="${D}" fill="url(#fimgP)" opacity=".45"/>`
      : `<rect x="0" y="0" width="${W}" height="${D}" fill="${fl}" fill-opacity=".3"/>`;
  const u = S.under,
    x = S.dxf;
  if (u && !u.hide && !isMark(u.src))
    o += `<image href="${u.src}" x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" opacity="${u.op}" preserveAspectRatio="none" pointer-events="none"/>`;
  if (x && !x.hide)
    o += `<g transform="translate(${x.ox} ${x.oy}) scale(${x.s})" pointer-events="none"><path d="${dxfPath()}" fill="none" stroke="#5b7fa6" stroke-opacity=".85" stroke-width="1" vector-effect="non-scaling-stroke"/></g>`;
  return o;
}
function calSvg(fs) {
  if (mode2 !== 'cal' || !calPts.length) return '';
  const a = calPts[0],
    b = calPts[1] || calHover;
  let o = `<circle cx="${a.x}" cy="${a.y}" r="${fs * 0.35}" fill="#d23b32"/>`;
  if (b)
    o += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d23b32" stroke-width="${fs * 0.12}" stroke-dasharray="${fs * 0.4} ${fs * 0.25}"/><circle cx="${b.x}" cy="${b.y}" r="${fs * 0.35}" fill="#d23b32"/>`;
  return `<g pointer-events="none">${o}</g>`;
}
/* apply a point transform to underlay + dxf (f maps {x,y}->{x,y}; uniform scale/translate) */
function planXform(f, keepScale) {
  const u = S.under,
    x = S.dxf;
  if (u) {
    const a = f({ x: u.x, y: u.y }),
      b = f({ x: u.x + u.w, y: u.y + u.h });
    u.x = a.x;
    u.y = a.y;
    u.w = b.x - a.x;
    u.h = b.y - a.y;
  }
  if (x) {
    const a = f({ x: x.ox, y: x.oy }),
      b = f({ x: x.ox + x.s, y: x.oy });
    x.ox = a.x;
    x.oy = a.y;
    x.s = b.x - a.x;
  }
}
function planBounds() {
  let x1 = 1e9,
    y1 = 1e9,
    x2 = -1e9,
    y2 = -1e9;
  const u = S.under,
    x = S.dxf;
  if (u) {
    x1 = Math.min(x1, u.x);
    y1 = Math.min(y1, u.y);
    x2 = Math.max(x2, u.x + u.w);
    y2 = Math.max(y2, u.y + u.h);
  }
  if (x) {
    const b = x.b;
    x1 = Math.min(x1, x.ox + b[0] * x.s);
    y1 = Math.min(y1, x.oy + b[1] * x.s);
    x2 = Math.max(x2, x.ox + b[2] * x.s);
    y2 = Math.max(y2, x.oy + b[3] * x.s);
  }
  return x1 < x2 ? [x1, y1, x2, y2] : null;
}
function fitRoomToPlan() {
  const b = planBounds();
  if (!b) return;
  const dx = -b[0],
    dy = -b[1];
  planXform(q => ({ x: q.x + dx, y: q.y + dy }));
  S.items.forEach(i => {
    i.x += dx;
    i.y += dy;
  });
  S.walls.forEach(w => {
    w.x1 += dx;
    w.x2 += dx;
    w.y1 += dy;
    w.y2 += dy;
  });
  S.room.w = clamp(Math.ceil((b[2] - b[0]) / 5) * 5, 150, 8000);
  S.room.d = clamp(Math.ceil((b[3] - b[1]) / 5) * 5, 150, 8000);
  S.walls.forEach(normW);
  fitView();
}
function openCal() {
  const d = $('calDlg');
  $('calLen').value = '';
  try {
    d.showModal();
  } catch (e) {
    d.setAttribute('open', '');
  }
  setTimeout(() => $('calLen').focus(), 50);
}
$('calCancel').onclick = () => {
  $('calDlg').close();
  setTool('sel');
};
$('calOk').onclick = () => {
  const v = (+$('calLen').value || 0) * +$('calUnit').value;
  if (v <= 0) {
    toast('請輸入實際長度');
    return;
  }
  const [a, b] = calPts,
    dist = Math.hypot(b.x - a.x, b.y - a.y);
  if (dist < 1) {
    toast('兩點太近了');
    return;
  }
  commit();
  const f = v / dist;
  planXform(q => ({ x: a.x + (q.x - a.x) * f, y: a.y + (q.y - a.y) * f }));
  if ($('calFit').checked) fitRoomToPlan();
  $('calDlg').close();
  setTool('sel');
  backKey = '';
  all();
  toast(`比例已校正（×${f.toFixed(3)}）`);
};
$('calLen').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('calOk').click();
});
/* --- file import --- */
$('bPlan').onclick = () => {
  if (S.under || S.dxf) {
    if (mq.matches) openSheet('room');
    else $('planBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('平面圖設定在「房間」裡');
  } else $('planFile').click();
};
$('planFile').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const n = f.name.toLowerCase();
  try {
    if (n.endsWith('.dxf')) importDXF(await f.text(), f.name);
    else if (n.endsWith('.pdf')) await importPDF(f);
    else await importImage(f);
  } catch (err) {
    console.error(err);
    toast('讀取失敗：' + (err.message || err));
  }
});
function loadImg(src) {
  return new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('圖片無法讀取'));
    i.src = src;
  });
}
function shrink(img, max) {
  const k = Math.min(1, max / Math.max(img.width, img.height)),
    c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
function setUnder(canvas, name) {
  commit();
  const w = S.room.w,
    h = (w * canvas.height) / canvas.width;
  S.under = { src: canvas.toDataURL('image/jpeg', 0.82), x: 0, y: 0, w, h, op: 0.55, name };
  backKey = '';
  all();
  setTool('cal');
  toast('已放上平面圖。請點圖上一段已知長度的兩端來校正比例');
}
async function importImage(f) {
  const url = await new Promise(ok => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.readAsDataURL(f);
  });
  setUnder(shrink(await loadImg(url), 1800), f.name);
}
const SCR = {};
function loadScript(src) {
  return (
    SCR[src] ||
    (SCR[src] = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = ok;
      s.onerror = () => {
        delete SCR[src];
        no(new Error('無法載入 ' + src.split('/').pop() + '，請確認網路'));
      };
      document.head.appendChild(s);
    }))
  );
}
async function importPDF(f) {
  toast('正在讀取 PDF…');
  if (!window.pdfjsLib) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise,
    pg = await pdf.getPage(1),
    v0 = pg.getViewport({ scale: 1 }),
    sc = Math.min(4, 2000 / Math.max(v0.width, v0.height)),
    v = pg.getViewport({ scale: sc });
  const c = document.createElement('canvas');
  c.width = v.width;
  c.height = v.height;
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  await pg.render({ canvasContext: x, viewport: v }).promise;
  setUnder(c, f.name);
}
/* --- DXF parser (LINE / LWPOLYLINE / POLYLINE / ARC / CIRCLE / INSERT) --- */
function parseDXF(txt) {
  const L = txt.split(/\r\n|\r|\n/),
    P = [];
  for (let i = 0; i + 1 < L.length; i += 2) P.push([parseInt(L[i]), L[i + 1].trim()]);
  let ins = 0,
    sec = '',
    cur = null;
  const blocks = {},
    ents = [];
  let blk = null;
  for (let i = 0; i < P.length; i++) {
    const [c, v] = P[i];
    if (c === 9 && v === '$INSUNITS') {
      ins = parseInt(P[i + 1][1]);
      continue;
    }
    if (c === 0) {
      if (cur) {
        (blk ? blk.ents : ents).push(cur);
        cur = null;
      }
      if (v === 'SECTION') {
        sec = P[i + 1] && P[i + 1][1];
        continue;
      }
      if (v === 'ENDSEC') {
        sec = '';
        continue;
      }
      if (sec === 'BLOCKS' && v === 'BLOCK') {
        blk = { name: '', bx: 0, by: 0, ents: [] };
        cur = null;
        let j = i + 1;
        for (; j < P.length && P[j][0] !== 0; j++) {
          if (P[j][0] === 2) blk.name = P[j][1];
          if (P[j][0] === 10) blk.bx = +P[j][1];
          if (P[j][0] === 20) blk.by = +P[j][1];
        }
        i = j - 1;
        continue;
      }
      if (v === 'ENDBLK') {
        if (blk) blocks[blk.name] = blk;
        blk = null;
        continue;
      }
      if (sec === 'ENTITIES' || (sec === 'BLOCKS' && blk)) cur = { t: v, c: [] };
      continue;
    }
    if (cur) cur.c.push([c, v]);
  }
  if (cur) (blk ? blk.ents : ents).push(cur);
  return { ins, blocks, ents };
}
function dxfSegs(d) {
  const out = [],
    arc = (cx, cy, r, a0, a1, m) => {
      if (a1 <= a0) a1 += 360;
      const n = Math.max(6, Math.ceil((a1 - a0) / 12));
      let px, py;
      for (let k = 0; k <= n; k++) {
        const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180,
          x = cx + r * Math.cos(a),
          y = cy + r * Math.sin(a);
        if (k) push(px, py, x, y, m);
        px = x;
        py = y;
      }
    };
  function push(x1, y1, x2, y2, m) {
    const a = m(x1, y1),
      b = m(x2, y2);
    out.push([a[0], a[1], b[0], b[1]]);
  }
  function walk(list, m, depth) {
    let poly = null;
    for (const e of list) {
      const g = k => {
          const f = e.c.find(q => q[0] === k);
          return f ? +f[1] : 0;
        },
        all = k => e.c.filter(q => q[0] === k).map(q => +q[1]);
      switch (e.t) {
        case 'LINE':
          push(g(10), g(20), g(11), g(21), m);
          break;
        case 'LWPOLYLINE': {
          const xs = all(10),
            ys = all(20),
            cl = g(70) & 1;
          for (let k = 1; k < xs.length; k++) push(xs[k - 1], ys[k - 1], xs[k], ys[k], m);
          if (cl && xs.length > 2) push(xs[xs.length - 1], ys[ys.length - 1], xs[0], ys[0], m);
          break;
        }
        case 'POLYLINE':
          poly = { pts: [], cl: g(70) & 1 };
          break;
        case 'VERTEX':
          if (poly) poly.pts.push([g(10), g(20)]);
          break;
        case 'SEQEND':
          if (poly) {
            const q = poly.pts;
            for (let k = 1; k < q.length; k++) push(q[k - 1][0], q[k - 1][1], q[k][0], q[k][1], m);
            if (poly.cl && q.length > 2) push(q[q.length - 1][0], q[q.length - 1][1], q[0][0], q[0][1], m);
          }
          poly = null;
          break;
        case 'ARC':
          arc(g(10), g(20), g(40), g(50), g(51), m);
          break;
        case 'CIRCLE':
          arc(g(10), g(20), g(40), 0, 360, m);
          break;
        case 'INSERT': {
          if (depth > 3) break;
          const b = d.blocks[e.c.find(q => q[0] === 2)?.[1]];
          if (!b) break;
          const sx = e.c.some(q => q[0] === 41) ? g(41) : 1,
            sy = e.c.some(q => q[0] === 42) ? g(42) : 1,
            r = (g(50) * Math.PI) / 180,
            co = Math.cos(r),
            si = Math.sin(r),
            ix = g(10),
            iy = g(20);
          walk(
            b.ents,
            (x, y) => {
              const lx = (x - b.bx) * sx,
                ly = (y - b.by) * sy;
              return m(ix + lx * co - ly * si, iy + lx * si + ly * co);
            },
            depth + 1
          );
          break;
        }
      }
    }
  }
  walk(d.ents, (x, y) => [x, y], 0);
  return out;
}
const UNIT_CM = { 1: 2.54, 2: 30.48, 4: 0.1, 5: 1, 6: 100 };
function wallSpacing(segs) {
  const H = [];
  for (const l of segs) {
    const dx = l[2] - l[0],
      dy = l[3] - l[1],
      len = Math.hypot(dx, dy);
    if (len > 0 && Math.abs(dy) <= len * 0.02)
      H.push([(l[1] + l[3]) / 2, Math.min(l[0], l[2]), Math.max(l[0], l[2]), len]);
  }
  H.sort((a, b) => a[0] - b[0]);
  const hist = new Map();
  for (let i = 0; i < H.length; i++)
    for (let j = i + 1; j < H.length && j < i + 40; j++) {
      const t = H[j][0] - H[i][0];
      if (t <= 0) continue;
      const ov = Math.min(H[i][2], H[j][2]) - Math.max(H[i][1], H[j][1]);
      if (ov < Math.max(H[i][3], H[j][3]) * 0.3) continue;
      const k = +t.toPrecision(2);
      hist.set(k, (hist.get(k) || 0) + ov);
      break;
    }
  let best = 0,
    bk = 0;
  hist.forEach((v, k) => {
    if (v > best) {
      best = v;
      bk = k;
    }
  });
  return bk;
}
function guessUnit(ins, span, segs) {
  const ok = (f, lo, hi) => {
      const v = span * f;
      return v > (lo || 150) && v < (hi || 20000);
    },
    sp = segs ? wallSpacing(segs) : 0;
  if (sp) {
    const c = [UNIT_CM[ins], 1, 0.1, 100, 2.54].filter(Boolean).find(f => sp * f >= 6 && sp * f <= 45 && ok(f));
    if (c) return c;
  }
  if (UNIT_CM[ins] && ok(UNIT_CM[ins], 150, 6000)) return UNIT_CM[ins];
  for (const f of [0.1, 1, 100, 2.54]) if (ok(f, 150, 6000)) return f;
  return 1;
}
function importDXF(txt, name) {
  const d = parseDXF(txt);
  let segs = dxfSegs(d).filter(l => isFinite(l[0]) && isFinite(l[3]) && (l[0] !== l[2] || l[1] !== l[3]));
  if (!segs.length) {
    toast('這個 DXF 裡找不到線條（只支援 LINE／POLYLINE／ARC／CIRCLE／圖塊）');
    return;
  }
  if (segs.length > 40000) segs = segs.slice(0, 40000);
  let x1 = 1e18,
    y1 = 1e18,
    x2 = -1e18,
    y2 = -1e18;
  for (const l of segs) {
    x1 = Math.min(x1, l[0], l[2]);
    x2 = Math.max(x2, l[0], l[2]);
    y1 = Math.min(y1, l[1], l[3]);
    y2 = Math.max(y2, l[1], l[3]);
  }
  const u = guessUnit(d.ins, Math.max(x2 - x1, y2 - y1), segs);
  const lines = segs.map(l => [l[0] - x1, y2 - l[1], l[2] - x1, y2 - l[3]]);
  commit();
  S.dxf = { lines, b: [0, 0, x2 - x1, y2 - y1], ox: 0, oy: 0, s: u, unit: u, name, ins: d.ins, tmin: 8, tmax: 40 };
  fitRoomToPlan();
  backKey = '';
  all();
  const n = detectWallsFromDXF(true);
  all();
  toast(
    `已匯入 ${name}：${lines.length} 條線，單位判斷為 ${{ 0.1: 'mm', 1: 'cm', 100: 'm', 2.54: 'inch' }[u] || 'cm'}${n ? `，自動辨識出 ${n} 道牆` : ''}`
  );
}
/* --- double-line wall detection (orthogonal) --- */
function detectWallsFromDXF(silent) {
  const x = S.dxf;
  if (!x) return 0;
  if (!Array.isArray(x.lines)) {
    toast('DXF 線條還在讀取中，請稍候再試');
    return 0;
  }
  const tmin = x.tmin || 8,
    tmax = x.tmax || 40,
    Hs = [],
    Vs = [];
  for (const l of x.lines) {
    const a = [x.ox + l[0] * x.s, x.oy + l[1] * x.s, x.ox + l[2] * x.s, x.oy + l[3] * x.s],
      dx = a[2] - a[0],
      dy = a[3] - a[1],
      len = Math.hypot(dx, dy);
    if (len < 15) continue;
    if (Math.abs(dy) <= len * 0.02)
      Hs.push({ c: (a[1] + a[3]) / 2, a: Math.min(a[0], a[2]), b: Math.max(a[0], a[2]), used: [] });
    else if (Math.abs(dx) <= len * 0.02)
      Vs.push({ c: (a[0] + a[2]) / 2, a: Math.min(a[1], a[3]), b: Math.max(a[1], a[3]), used: [] });
  }
  const free = (ln, a, b) => {
    let segs = [[a, b]];
    for (const [u0, u1] of ln.used)
      segs = segs.flatMap(([p, q]) =>
        u1 <= p || u0 >= q
          ? [[p, q]]
          : [
              [p, Math.min(q, u0)],
              [Math.max(p, u1), q]
            ].filter(([m, n]) => n - m > 1)
      );
    return segs;
  };
  const pair = L => {
    L.sort((p, q) => p.c - q.c);
    const out = [];
    for (let i = 0; i < L.length; i++) {
      const cand = [];
      for (let j = i + 1; j < L.length && L[j].c - L[i].c <= tmax; j++) {
        const t = L[j].c - L[i].c;
        if (t >= tmin) cand.push(j);
      }
      for (const j of cand) {
        const A = L[i],
          B = L[j],
          a = Math.max(A.a, B.a),
          b = Math.min(A.b, B.b);
        if (b - a < 25) continue;
        for (const [p, q] of free(A, a, b))
          for (const [m, n] of free(B, p, q)) {
            if (n - m < 25) continue;
            out.push({ c: (A.c + B.c) / 2, t: B.c - A.c, a: m, b: n });
            A.used.push([m, n]);
            B.used.push([m, n]);
          }
      }
    }
    out.sort((p, q) => p.c - q.c || p.a - q.a);
    const mg = [];
    for (const w of out) {
      const l = mg[mg.length - 1];
      if (l && Math.abs(l.c - w.c) < 1.5 && Math.abs(l.t - w.t) < 2 && w.a <= l.b + 3) l.b = Math.max(l.b, w.b);
      else mg.push({ ...w });
    }
    return mg;
  };
  const H = pair(Hs),
    V = pair(Vs);
  /* extend ends into perpendicular walls so corners and T-junctions close */
  const ext = (A, B) => {
    for (const w of A)
      for (const end of ['a', 'b']) {
        const e = w[end];
        let best = null;
        for (const v of B) {
          if (w.c < v.a - w.t - 2 || w.c > v.b + w.t + 2) continue;
          const d = Math.abs(v.c - e);
          if (d <= v.t / 2 + w.t + 6 && (!best || d < best.d)) best = { d, v };
        }
        if (best) {
          const v = best.v;
          w[end] = end === 'a' ? Math.min(e, v.c - v.t / 2) : Math.max(e, v.c + v.t / 2);
        }
      }
  };
  ext(H, V);
  ext(V, H);
  if (!H.length && !V.length) {
    if (!silent) toast(`找不到雙線牆（牆厚範圍 ${tmin}～${tmax} cm），可以調整範圍再試`);
    return 0;
  }
  if (!silent) commit();
  const r = v => Math.round(v * 2) / 2;
  H.forEach(w =>
    S.walls.push({
      id: wuid++,
      x1: r(w.a),
      y1: r(w.c),
      x2: r(w.b),
      y2: r(w.c),
      t: Math.max(4, Math.round(w.t)),
      h: 0,
      src: 'dxf'
    })
  );
  V.forEach(w =>
    S.walls.push({
      id: wuid++,
      x1: r(w.c),
      y1: r(w.a),
      x2: r(w.c),
      y2: r(w.b),
      t: Math.max(4, Math.round(w.t)),
      h: 0,
      src: 'dxf'
    })
  );
  S.walls.forEach(normW);
  S.walls = S.walls.filter(w => wlen(w) >= 10);
  if (!silent) {
    all();
    toast(`辨識出 ${H.length + V.length} 道牆`);
  }
  return H.length + V.length;
}
/* --- plan panel UI --- */
function planUI() {
  const el = $('planBox');
  if (!el) return;
  const u = S.under,
    x = S.dxf,
    b = (id, t, on) => `<button data-pl="${id}" class="${on ? 'on' : ''}">${t}</button>`;
  let h = `<div class="row">${b('import', u || x ? '換一張平面圖' : '匯入平面圖（圖片／PDF／DXF）')}</div>`;
  if (u || x)
    h += `<div class="row" style="margin-top:6px">${b('cal', '校正比例', mode2 === 'cal')}${b('mvu', '移動', mode2 === 'mvu')}${b('fit', '房間＝圖面範圍')}</div>`;
  if (u)
    h += `<label class="f">圖片透明度<input type="range" data-pl="op" min="0.1" max="1" step="0.05" value="${u.op}"></label><div class="row">${b('uhide', u.hide ? '顯示圖片' : '隱藏圖片')}${b('udel', '移除圖片')}</div>`;
  if (x) {
    const un = { 0.1: 'mm', 1: 'cm', 100: 'm', 2.54: 'inch' };
    h += `<p class="tip">DXF：${esc(x.name || '')} · ${x.lines.length} 條線</p>
    <label class="f">圖面單位<select data-pl="unit">${[
      [0.1, '公釐 mm'],
      [1, '公分 cm'],
      [100, '公尺 m'],
      [2.54, '英吋 inch']
    ]
      .map(([v, t]) => `<option value="${v}" ${Math.abs(x.unit - v) < 1e-9 ? 'selected' : ''}>${t}</option>`)
      .join('')}</select></label>
    <div class="row"><label>牆厚最小 cm<input type="number" data-pl="tmin" value="${x.tmin || 8}" min="2" max="100"></label><label>牆厚最大 cm<input type="number" data-pl="tmax" value="${x.tmax || 40}" min="5" max="120"></label></div>
    <div class="row" style="margin-top:6px">${b('detect', '自動辨識牆')}${b('dxfwalls', '清除辨識的牆')}</div><div class="row" style="margin-top:6px">${b('xhide', x.hide ? '顯示參考線' : '隱藏參考線')}${b('xdel', '移除 DXF')}</div>`;
  }
  if (!u && !x)
    h += `<p class="tip">放上房子的平面圖（建商圖、拍照、PDF、DXF 都可以），校正比例後直接在上面描牆、擺家具。DXF 會自動辨識雙線牆。</p>`;
  el.innerHTML = h;
}
$('planBox').addEventListener('click', e => {
  const a = e.target.closest('[data-pl]')?.dataset.pl;
  if (!a || ['op', 'unit', 'tmin', 'tmax'].includes(a)) return;
  if (a === 'import') {
    $('planFile').click();
    return;
  }
  if (a === 'cal') {
    setTool(mode2 === 'cal' ? 'sel' : 'cal');
    if (mq.matches) openSheet(null);
    return;
  }
  if (a === 'mvu') {
    setTool(mode2 === 'mvu' ? 'sel' : 'mvu');
    if (mq.matches) openSheet(null);
    return;
  }
  commit();
  if (a === 'fit') fitRoomToPlan();
  if (a === 'uhide') S.under.hide = !S.under.hide;
  if (a === 'udel') S.under = null;
  if (a === 'xhide') S.dxf.hide = !S.dxf.hide;
  if (a === 'xdel') S.dxf = null;
  if (a === 'detect') {
    hist.pop();
    detectWallsFromDXF(false);
    return;
  }
  if (a === 'dxfwalls') {
    const n = S.walls.filter(w => w.src === 'dxf').length;
    S.walls = S.walls.filter(w => w.src !== 'dxf');
    toast(`已清除 ${n} 道辨識出的牆`);
  }
  backKey = '';
  all();
});
$('planBox').addEventListener('input', e => {
  if (e.target.dataset.pl === 'op' && S.under) {
    S.under.op = +e.target.value;
    backKey = '';
    draw2d();
  }
});
$('planBox').addEventListener('change', e => {
  const a = e.target.dataset.pl,
    x = S.dxf;
  if (a === 'op') {
    save();
    return;
  }
  if (!x) return;
  commit();
  if (a === 'unit') {
    const nu = +e.target.value,
      f = nu / x.unit;
    x.s *= f;
    x.unit = nu;
    fitRoomToPlan();
  }
  if (a === 'tmin') x.tmin = clamp(+e.target.value || 8, 2, 100);
  if (a === 'tmax') x.tmax = clamp(+e.target.value || 40, 5, 120);
  backKey = '';
  all();
});
/* --- project file & DXF export --- */
function download(name, data, type) {
  try {
    const b = data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' }),
      u = URL.createObjectURL(b),
      a = document.createElement('a');
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(u);
      a.remove();
    }, 2000);
    toast('已下載 ' + name);
  } catch (e) {
    toast('這個環境不能下載檔案，請用 GitHub 網址版本');
  }
}
$('ioSave').onclick = async () =>
  download(
    `居家空間規劃_${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(await projOut()),
    'application/json'
  );
$('ioGlb').onclick = () => {
  $('dlg').close();
  exportGLB();
};
$('ioOpen').onclick = () => $('projFile').click();
$('projFile').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const o = migrate(await projIn(JSON.parse(await f.text())));
    if (!o.room) throw 0;
    commit();
    S = o;
    uid = Math.max(0, ...S.items.map(i => i.id || 0)) + 1;
    wuid = Math.max(0, ...S.walls.map(w => w.id || 0)) + 1;
    sel = null;
    selW = null;
    fitView();
    backKey = '';
    drawCat();
    all();
    $('dlg').close();
    toast('已開啟 ' + f.name);
  } catch (err) {
    toast('這個檔案不是居家空間規劃的專案檔');
  }
});
const dxfStr = t =>
  String(t).replace(/[^\x20-\x7e]/g, c => '\\U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'));
function exportDXF() {
  const D = S.room.d,
    o = [
      '0',
      'SECTION',
      '2',
      'HEADER',
      '9',
      '$ACADVER',
      '1',
      'AC1009',
      '9',
      '$INSUNITS',
      '70',
      '5',
      '0',
      'ENDSEC',
      '0',
      'SECTION',
      '2',
      'ENTITIES'
    ],
    f = v => (+v).toFixed(2);
  const line = (x1, y1, x2, y2, ly) =>
    o.push('0', 'LINE', '8', ly, '10', f(x1), '20', f(D - y1), '30', '0', '11', f(x2), '21', f(D - y2), '31', '0');
  const poly = (pts, ly) =>
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      line(p[0], p[1], q[0], q[1], ly);
    });
  const text = (x, y, h, t, ly) =>
    o.push(
      '0',
      'TEXT',
      '8',
      ly,
      '10',
      f(x),
      '20',
      f(D - y),
      '30',
      '0',
      '40',
      f(h),
      '1',
      dxfStr(t),
      '72',
      '1',
      '11',
      f(x),
      '21',
      f(D - y),
      '31',
      '0'
    );
  poly(
    [
      [0, 0],
      [S.room.w, 0],
      [S.room.w, D],
      [0, D]
    ],
    'ROOM'
  );
  S.walls.forEach(w => {
    const r = wrect(w),
      hz = isH(w);
    wallPieces(w, S.room.h)
      .filter(p => p[2] === 0)
      .forEach(([a, b]) =>
        poly(
          hz
            ? [
                [a, r.y1],
                [b, r.y1],
                [b, r.y2],
                [a, r.y2]
              ]
            : [
                [r.x1, a],
                [r.x2, a],
                [r.x2, b],
                [r.x1, b]
              ],
          'WALL'
        )
      );
  });
  S.items.forEach(it => {
    const ly = MOUNT(it.type) === 'c' ? 'CEILING' : isOpen(it.type) ? 'OPENING' : 'FURNITURE';
    poly(corners(it.x, it.y, it.w, it.d, it.rot || 0), ly);
    text(it.x, it.y, Math.max(6, Math.min(14, Math.min(it.w, it.d) / 5)), it.name, 'TEXT');
  });
  o.push('0', 'ENDSEC', '0', 'EOF');
  download('居家空間規劃.dxf', o.join('\r\n'), 'application/dxf');
}
$('ioDxf').onclick = exportDXF;
