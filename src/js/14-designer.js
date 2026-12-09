/* ================= ✨ 幫我設計：一鍵自動配置 ＋ 請 Claude 設計 ================= */
const DS_T = {
  living: '客廳',
  bed: '主臥室',
  kid: '兒童房／次臥',
  study: '書房',
  dining: '餐廳',
  home: '整間住宅（依大門自動分區）',
  ld: '客餐廳（一廳兩用）',
  suite: '套房（臥室＋起居區）',
  none: '不放東西（只依照分區）'
};
const DS_NEED = [
  ['work', '在家工作'],
  ['storage', '大量收納'],
  ['kids', '有小孩'],
  ['kids2', '兩個小孩'],
  ['pet', '養寵物'],
  ['guest', '常請客'],
  ['minimal', '喜歡留白']
];
const DS_KW = {
  鋼琴: 'piano',
  跑步機: 'treadmill',
  魚缸: 'aquarium',
  貓: 'cattree',
  狗: 'petbed',
  梳妝: 'vanity',
  穿衣鏡: 'mirror',
  酒櫃: 'wine',
  展示: 'display',
  喇叭: 'speaker',
  音響: 'speaker',
  懶骨頭: 'beanbag',
  瑜珈: 'yoga',
  吊扇: 'fan',
  書櫃: 'shelf',
  鞋櫃: 'shoe',
  清淨機: 'purifier',
  除濕: 'dehum',
  貴妃: 'chaise',
  吧台: 'bar',
  閱讀: 'accent',
  掛畫: 'art'
};
const DS_KEEP = t => isOpen(t) || ['pillar', 'beam'].includes(CAT[t].s);
const FDIR = { 0: [0, 1], 90: [-1, 0], 180: [0, -1], 270: [1, 0] },
  rotOf = (fx, fy) => (fx > 0.5 ? 270 : fx < -0.5 ? 90 : fy < -0.5 ? 180 : 0);
const dsOv = (a, b, m) => a[0] < b[2] - m && b[0] < a[2] - m && a[1] < b[3] - m && b[1] < a[3] - m;
function dsRect(x, y, w, d, rot) {
  const s = rot % 180 ? [d, w] : [w, d];
  return [x - s[0] / 2, y - s[1] / 2, x + s[0] / 2, y + s[1] / 2];
}
/* obstacles from the current plan */
function dsBase(keepFurn) {
  const P = {
    rects: [],
    keepout: [],
    low: [],
    placed: [],
    out: [],
    walls: [],
    notes: [],
    win: new Set(),
    z: [0, 0, S.room.w, S.room.d]
  };
  S.walls.forEach(w => {
    const r = wrect(w);
    P.rects.push([r.x1, r.y1, r.x2, r.y2]);
  });
  S.items.forEach(it => {
    const c = CAT[it.type],
      f = fp(it);
    if (c.s === 'beam' || MOUNT(it.type) === 'c') return;
    if (c.s === 'pillar' || (keepFurn && !DS_KEEP(it.type) && MOUNT(it.type) === 'f' && !isRug(it.type))) {
      P.rects.push([it.x - f.w / 2, it.y - f.d / 2, it.x + f.w / 2, it.y + f.d / 2]);
      return;
    }
    if (!isOpen(it.type)) return;
    dsOpening(P, it);
  });
  return P;
}
function dsOpening(P, it) {
  const c = CAT[it.type],
    el = +it.elev || 0,
    fr = FDIR[(((Math.round((it.rot || 0) / 90) * 90) % 360) + 360) % 360] || [0, 1],
    hz = !fr[0];
  const zone = (dep, sign) => {
    const cx = it.x + fr[0] * sign * (it.d / 2 + dep / 2),
      cy = it.y + fr[1] * sign * (it.d / 2 + dep / 2);
    return hz
      ? [cx - it.w / 2 - 10, cy - dep / 2, cx + it.w / 2 + 10, cy + dep / 2]
      : [cx - dep / 2, cy - it.w / 2 - 10, cx + dep / 2, cy + it.w / 2 + 10];
  };
  const sides = it.wid ? [1, -1] : [1];
  if (c.s === 'window' && el >= 50) {
    sides.forEach(sg => P.low.push([zone(45, sg), el - 5]));
    P.win.add(it.id);
    return;
  }
  let dep = isSwing(it.type) ? it.w + 15 : c.s === 'door2' ? it.w / 2 + 15 : c.s === 'slide' ? 50 : 95;
  if (it.main || (typeof entDoor === 'function' && it.id != null && it.id >= 0 && entDoor() === it))
    dep = Math.max(dep, 125);
  sides.forEach(sg => P.keepout.push(zone(dep, sg)));
  if (['balcony', 'fold', 'window'].includes(c.s)) P.win.add(it.id);
}
function dsOK(P, r, h, o = {}) {
  const z = P.z;
  if (r[0] < z[0] - 0.5 || r[1] < z[1] - 0.5 || r[2] > z[2] + 0.5 || r[3] > z[3] + 0.5) return false;
  if (P.rects.some(b => dsOv(r, b, 0.5))) return false;
  if (!o.rug && P.keepout.some(b => dsOv(r, b, 0.5))) return false;
  if (P.low.some(([b, mh]) => h > mh && dsOv(r, b, 0.5))) return false;
  if (P.placed.some(p => p.it !== o.ign && (o.rug ? p.rug && !p.wallI : !p.rug) && dsOv(r, p.r, 0.5))) return false;
  if (o.clear && (P.rects.some(b => dsOv(o.clear, b, 0.5)) || P.placed.some(p => !p.rug && dsOv(o.clear, p.r, 0.5))))
    return false;
  if (!o.rug && P.placed.some(p => p.cl && p.it !== o.ign && dsOv(r, p.cl, 0.5))) return false;
  return true;
}
function dsPush(P, type, x, y, rot, o = {}) {
  const c = CAT[type],
    w = o.w || c.w,
    d = o.d || c.d,
    m = MOUNT(type),
    r = dsRect(x, y, w, d, rot),
    rug = isRug(type) || m !== 'f';
  const it = {
    type,
    x: Math.round(x),
    y: Math.round(y),
    rot: ((rot % 360) + 360) % 360,
    w,
    d,
    pri: o.pri || 1,
    wall: m === 'w'
  };
  P.placed.push({ r, rug, wallI: m !== 'f', cl: o.keep || null, it });
  P.out.push(it);
  return it;
}
function dsAdd(P, type, x, y, rot, o = {}) {
  const c = CAT[type],
    r = dsRect(x, y, o.w || c.w, o.d || c.d, rot);
  if (
    o.gap &&
    P.placed.some(p => !p.rug && p.it !== o.ign && !(o.gapOK || []).includes(p.it.type) && gapR(r, p.r) < o.gap)
  )
    return null;
  if (MOUNT(type) === 'f' && !dsOK(P, r, c.h, { rug: isRug(type), ign: o.ign })) return null;
  return dsPush(P, type, x, y, rot, o);
}
const dsFront = (r, sd, dep) =>
  sd === 'T'
    ? [r[0], r[3], r[2], r[3] + dep]
    : sd === 'B'
      ? [r[0], r[1] - dep, r[2], r[1]]
      : sd === 'L'
        ? [r[2], r[1], r[2] + dep, r[3]]
        : [r[0] - dep, r[1], r[0], r[3]];
/* put a piece with its back on one side of the zone; scans every 5 cm */
function dsWall(P, type, sides, o = {}) {
  const c = CAT[type],
    w = o.w || c.w,
    d = o.d || c.d,
    z = P.z;
  let best = null;
  sides.forEach((sd, si) => {
    if (o.no && o.no.includes(sd)) return;
    if (P.virt && P.virt.includes(sd) && !o.virtOK) return;
    const rot = { T: 0, B: 180, L: 270, R: 90 }[sd],
      hz = sd === 'T' || sd === 'B',
      a0 = hz ? z[0] : z[1],
      a1 = hz ? z[2] : z[3],
      off = o.off || 0;
    const pos = hz
        ? sd === 'T'
          ? z[1] + off + d / 2
          : z[3] - off - d / 2
        : sd === 'L'
          ? z[0] + off + d / 2
          : z[2] - off - d / 2,
      pref = o.at === 'lo' ? a0 : o.at === 'hi' ? a1 : o.at != null ? o.at : (a0 + a1) / 2;
    for (let a = a0 + w / 2; a <= a1 - w / 2 + 0.1; a += 5) {
      const x = hz ? a : pos,
        y = hz ? pos : a,
        r = dsRect(x, y, w, d, rot),
        clear = o.cl ? dsFront(r, sd, o.cl) : null;
      if (!dsOK(P, r, c.h, { rug: isRug(type), clear })) continue;
      if (o.gap && P.placed.some(p => !p.rug && gapR(r, p.r) < o.gap && gapR(r, p.r) > 0.5)) continue;
      const sc = Math.abs(a - pref) + si * (o.sideW || 5000) + (o.cost ? o.cost(r) : 0);
      if (!best || sc < best.sc) best = { sc, x, y, rot, sd, r };
    }
  });
  if (!best) return null;
  const it = dsPush(P, type, best.x, best.y, best.rot, { ...o, keep: o.cl ? dsFront(best.r, best.sd, o.cl) : null });
  it.side = best.sd;
  return it;
}
function sideFree(P, sd, dep, h) {
  const z = P.z,
    hz = sd === 'T' || sd === 'B',
    a0 = hz ? z[0] : z[1],
    a1 = hz ? z[2] : z[3];
  let run = 0,
    best = 0,
    bm = (a0 + a1) / 2,
    st = a0;
  for (let a = a0; a < a1; a += 10) {
    const b = Math.min(a1, a + 10),
      r = hz
        ? sd === 'T'
          ? [a, z[1], b, z[1] + dep]
          : [a, z[3] - dep, b, z[3]]
        : sd === 'L'
          ? [z[0], a, z[0] + dep, b]
          : [z[2] - dep, a, z[2], b];
    if (dsOK(P, r, h, {})) {
      if (!run) st = a;
      run += b - a;
      if (run > best) {
        best = run;
        bm = st + run / 2;
      }
    } else run = 0;
  }
  return { len: best, mid: bm };
}
const OPP = { T: 'B', B: 'T', L: 'R', R: 'L' },
  PERP = { T: ['L', 'R'], B: ['L', 'R'], L: ['T', 'B'], R: ['T', 'B'] };
function dsCorner(P, type, pri, o = {}) {
  const c = CAT[type],
    z = P.z,
    g = 4,
    C = [
      [z[0] + g + c.w / 2, z[1] + g + c.d / 2],
      [z[2] - g - c.w / 2, z[1] + g + c.d / 2],
      [z[0] + g + c.w / 2, z[3] - g - c.d / 2],
      [z[2] - g - c.w / 2, z[3] - g - c.d / 2]
    ];
  const order = o.rng
    ? C.map(p => [o.rng(), p])
        .sort((a, b) => a[0] - b[0])
        .map(q => q[1])
    : C;
  for (const [x, y] of order) {
    const r = dsRect(x, y, c.w, c.d, 0);
    if (!isRug(type) && P.placed.some(p => !p.rug && gapR(r, p.r) < 45)) continue;
    const it = dsAdd(P, type, x, y, 0, { pri });
    if (it) return it;
  }
  return null;
}
const along = (it, k) => {
    const f = FDIR[it.rot],
      rt = [-f[1], f[0]];
    return [it.x + rt[0] * k, it.y + rt[1] * k];
  },
  ahead = (it, k) => {
    const f = FDIR[it.rot];
    return [it.x + f[0] * k, it.y + f[1] * k];
  };
/* ---- room recipes ---- */
function dsLiving(P, o) {
  const z = P.z,
    zw = z[2] - z[0],
    zd = z[3] - z[1];
  const ed = entDoor(),
    entSide = ed ? perimSide(ed) : null;
  const pr = [
    ['T', 'B'],
    ['B', 'T'],
    ['L', 'R'],
    ['R', 'L']
  ]
    .filter(([tv, so]) => !(o.no || []).includes(tv))
    .map(([tv, so]) => {
      const dist = tv === 'T' || tv === 'B' ? zd : zw,
        f1 = sideFree(P, so, 95, 85),
        f2 = sideFree(P, tv, 50, 60);
      return {
        tv,
        so,
        dist,
        s:
          Math.min(f1.len, 260) +
          Math.min(f2.len, 200) * 0.6 +
          (dist >= 300 && dist <= 520 ? 120 : dist >= 260 ? 40 : -300) +
          (entSide && so === entSide ? -150 : 0) +
          o.rng() * o.var
      };
    })
    .sort((a, b) => b.s - a.s);
  if (o.pick && pr.length > 1 && pr[1].s > 0) pr.unshift(pr.splice(1, 1)[0]);
  for (const q of pr) {
    const f1 = sideFree(P, q.so, 95, 85).len,
      o0 = Math.max(0, q.dist - 45 - 45 - 360),
      off = o0 < 90 ? 0 : o0;
    const kinds = (o.tier >= 3 && f1 >= 300 && q.dist >= 380 && !o.need.minimal ? ['sofaL'] : []).concat(
      f1 >= 230 ? ['sofa', 'sofa2'] : ['sofa2', 'arm']
    );
    let sofa = null;
    for (const k of kinds) {
      sofa = dsWall(P, k, [q.so], { off, cl: 0, virtOK: true });
      if (sofa) break;
    }
    if (!sofa) continue;
    const sAl = q.so === 'T' || q.so === 'B' ? sofa.x : sofa.y,
      tv = dsWall(P, 'tv', [q.tv], { at: sAl }) || dsWall(P, 'tvwall', [q.tv], { at: sAl });
    P.notes.push(
      `沙發靠${SN[q.so]}、電視在${SN[q.tv]}，觀看距離約 ${Math.round((q.dist - off - sofa.d / 2 - 45) / 10) / 10} m`
    );
    const sd = sofa.type === 'sofaL' ? 120 : CAT[sofa.type].d;
    let [cx, cy] = ahead(sofa, sd / 2 + 40 + 30);
    if (sofa.type === 'sofaL') {
      [cx, cy] = ahead(sofa, sofa.d / 2 + 40 + 30);
    }
    dsAdd(P, 'rug', ...ahead(sofa, sofa.d / 2 + 75), sofa.rot, {
      pri: 3,
      w: Math.min(300, Math.round((sofa.w + 50) / 10) * 10),
      d: 160
    }) || dsAdd(P, 'rug', ...ahead(sofa, sofa.d / 2 + 75), sofa.rot, { pri: 3 });
    const tt = q.dist - off >= 330 ? dsAdd(P, 'coffee', cx, cy, sofa.rot, { pri: 2 }) : null;
    const ends = [1, -1].map(sg => along(sofa, sg * (sofa.w / 2 + 28)));
    const e1 = dsAdd(P, 'side', ...ends[0], sofa.rot, { pri: 3 });
    dsAdd(P, 'lamp', ...(e1 ? ends[1] : ends[0]), sofa.rot, { pri: 3 });
    if (tt && !o.need.minimal) {
      for (const sg of [1, -1]) {
        const [ax, ay] = along(tt, sg * (tt.w / 2 + 40 + 42)),
          f = FDIR[tt.rot],
          rt = [-f[1], f[0]];
        if (
          dsAdd(P, o.tier >= 2 ? 'accent' : 'arm', ax, ay, rotOf(-rt[0] * sg, -rt[1] * sg), {
            pri: 2,
            gap: 45,
            gapOK: [...SOFA, 'coffee', 'side', 'lamp']
          })
        )
          break;
      }
    }
    if (sofa.type !== 'sofaL' && off === 0) {
      const [wx, wy] = ahead(sofa, -sofa.d / 2);
      dsPush(P, 'art', wx, wy, sofa.rot, { pri: 3 });
    }
    if (o.need.storage) ['shelf', 'shelf'].forEach(k => dsWall(P, k, PERP[q.so], { cl: 70, pri: 2, gap: 45 }));
    else if (o.tier >= 2 && !o.need.minimal) dsWall(P, 'display', PERP[q.so], { cl: 70, pri: 3, gap: 45 });
    break;
  }
  dsPush(
    P,
    o.tier >= 3 && o.style === 'american' ? 'chandelier' : 'ceilLight',
    (z[0] + z[2]) / 2,
    (z[1] + z[3]) / 2,
    0,
    { pri: 1 }
  );
  dsCorner(P, 'plantL', 3, o);
}
function dsBedroom(P, o, kid) {
  const z = P.z,
    zw = z[2] - z[0],
    zd = z[3] - z[1],
    mn = Math.min(zw, zd);
  const bt = kid ? (o.need.kids2 ? 'bunk' : 'bedS') : mn >= 340 && o.tier >= 2 ? 'bedK' : mn >= 280 ? 'bed' : 'bedS',
    bc = CAT[bt];
  const sides = ['T', 'B', 'L', 'R']
    .map(sd => {
      const f = sideFree(P, sd, bc.d + 60, 110);
      return { sd, s: Math.min(f.len, bc.w + 120) + o.rng() * o.var, ok: f.len >= bc.w + 60 };
    })
    .sort((a, b) => b.s - a.s);
  if (o.pick && sides[1] && sides[1].ok) sides.unshift(sides.splice(1, 1)[0]);
  const sides2 = sides.map(q => q.sd);
  const vb = entViewBand([...S.walls.map(w => wrect(w)).map(q => [q.x1, q.y1, q.x2, q.y2]), ...P.rects]),
    ed = entDoor(),
    dbands = [...P.out.filter(i => i.type === 'door'), ...S.items.filter(i => isDoorish(i.type))].flatMap(i => {
      const f = fr_(i),
        dirs = i.wall || i.wid ? [f, [-f[0], -f[1]]] : [f];
      return dirs.map(d =>
        !d[0]
          ? [i.x - i.w / 2 - 20, Math.min(i.y, i.y + d[1] * 420), i.x + i.w / 2 + 20, Math.max(i.y, i.y + d[1] * 420)]
          : [Math.min(i.x, i.x + d[0] * 420), i.y - i.w / 2 - 20, Math.max(i.x, i.x + d[0] * 420), i.y + i.w / 2 + 20]
      );
    }),
    zr = P.z,
    bcost = r =>
      (vb && dsOv(r, vb, 0) ? 4000 : 0) +
      dbands.filter(b => dsOv(b, zr, 0)).reduce((s, b) => s + (dsOv(r, b, 0) ? 1500 : 0), 0) -
      (ed ? Math.hypot((r[0] + r[2]) / 2 - ed.x, (r[1] + r[3]) / 2 - ed.y) * 1.2 : 0);
  /* narrow room: a single bed goes into a corner so one side keeps a real walkway; pick the end away from the room's door */
  const across = sd => (sd === 'T' || sd === 'B' ? zw : zd),
    narrowBed = !kid && CAT[bt].w < 140 && across(sides2[0]) - CAT[bt].w < 130;
  let at;
  if (narrowBed) {
    const dr = [...P.out, ...S.items].find(
        i =>
          isDoorish(i.type) &&
          dsOv([i.x - 5, i.y - 5, i.x + 5, i.y + 5], [z[0] - 15, z[1] - 15, z[2] + 15, z[3] + 15], 0)
      ),
      hz = sides2[0] === 'T' || sides2[0] === 'B';
    at = dr ? ((hz ? dr.x : dr.y) > (hz ? (z[0] + z[2]) / 2 : (z[1] + z[3]) / 2) ? 'lo' : 'hi') : 'lo';
  }
  let bed =
    dsWall(P, bt, sides2, { cl: 60, sideW: 300, cost: bcost, at }) ||
    dsWall(P, 'bedS', sides2, { cl: 50, sideW: 300, cost: bcost });
  if (!bed) return;
  P.notes.push(`床頭靠${SN[bed.side]}，床尾留 60 cm 以上走道`);
  const back = ahead(bed, -bed.d / 2);
  if (!kid || bt !== 'bunk')
    [1, -1].forEach(sg => {
      const f = FDIR[bed.rot],
        rt = [-f[1], f[0]],
        nd = CAT.night;
      dsAdd(
        P,
        'night',
        back[0] + (f[0] * nd.d) / 2 + rt[0] * sg * (bed.w / 2 + 3 + nd.w / 2),
        back[1] + (f[1] * nd.d) / 2 + rt[1] * sg * (bed.w / 2 + 3 + nd.w / 2),
        bed.rot,
        { pri: 2 }
      );
    });
  const rest = [OPP[bed.side], ...PERP[bed.side]],
    wt = kid ? 'wardS' : o.need.storage && o.tier >= 2 ? 'hidWard' : 'ward';
  const wd =
    dsWall(P, wt, PERP[bed.side].concat(OPP[bed.side]), { cl: 90, pri: 1 }) ||
    dsWall(P, 'wardS', rest, { cl: 80, pri: 1 });
  if (wd) P.notes.push(`${CAT[wd.type].n}放${SN[wd.side]}，前方留 90 cm 開門空間`);
  if (o.need.storage && !kid) dsWall(P, 'wardS', rest, { cl: 80, pri: 2 });
  const winSide = dsWinSide(P);
  const ds =
    kid || o.need.work
      ? [kid ? 'kdesk' : 'desk', kid ? 'kchair' : 'office']
      : o.tier >= 2
        ? ['vanity', 'stool']
        : ['dresser'];
  const dk = dsWall(P, ds[0], winSide ? [winSide, ...rest] : rest, { cl: kid ? 70 : 85, pri: 2 });
  if (dk && ds[1]) {
    const [x, y] = ahead(dk, dk.d / 2 + CAT[ds[1]].d / 2 + 2);
    dsAdd(P, ds[1], x, y, (dk.rot + 180) % 360, { pri: 2, ign: dk });
  }
  if (kid) {
    dsWall(P, 'toybox', rest, { cl: 50, pri: 3 });
    dsWall(P, 'shelfL', rest, { cl: 60, pri: 3 });
    dsAdd(P, 'rugR', ...ahead(bed, bed.d / 2 + 90), 0, { pri: 3 });
  } else {
    dsAdd(P, 'rug', ...ahead(bed, bed.d * 0.15), bed.rot, { pri: 3 });
    if (o.tier >= 2 && !o.need.minimal) dsAdd(P, 'benchB', ...ahead(bed, bed.d / 2 + 24), bed.rot, { pri: 3 });
    const [wx, wy] = ahead(bed, -bed.d / 2);
    if (bt !== 'bunk') dsPush(P, 'art', wx, wy, bed.rot, { pri: 3 });
  }
  dsPush(P, 'ceilLight', (z[0] + z[2]) / 2, (z[1] + z[3]) / 2, 0, { pri: 1 });
  if (!o.need.minimal) dsCorner(P, 'plant', 3, o);
}
function dsWinSide(P) {
  const z = P.z;
  for (const it of S.items)
    if (P.win.has(it.id)) {
      const t = [
        [Math.abs(it.y - z[1]), 'T'],
        [Math.abs(it.y - z[3]), 'B'],
        [Math.abs(it.x - z[0]), 'L'],
        [Math.abs(it.x - z[2]), 'R']
      ].sort((a, b) => a[0] - b[0])[0];
      if (t[0] < 30) return t[1];
    }
  return null;
}
function dsStudy(P, o) {
  const z = P.z,
    ws = dsWinSide(P),
    sides = ['T', 'B', 'L', 'R'].sort((a, b) => (b === ws) - (a === ws) + ((o.rng() - 0.5) * o.var) / 200);
  const dt = o.tier >= 3 ? 'standing' : 'desk';
  const dk = dsWall(P, dt, sides, { cl: 90 }) || dsWall(P, 'desk', sides, { cl: 85 });
  if (dk) {
    const [x, y] = dk.type === 'deskL' ? ahead(dk, -dk.d / 2 + 60 + 33) : ahead(dk, dk.d / 2 + 33);
    dsAdd(P, o.tier >= 2 && o.need.work ? 'gaming' : 'office', x, y, (dk.rot + 180) % 360, { pri: 1, ign: dk });
    P.notes.push(`書桌靠${SN[dk.side]}${dk.side === ws ? '，面向窗戶採光好' : ''}`);
  }
  const rest = ['T', 'B', 'L', 'R'].filter(s => !dk || s !== dk.side);
  for (let i = 0; i < (o.need.storage ? 3 : 2); i++) dsWall(P, 'shelf', rest, { cl: 70, pri: i ? 2 : 1 });
  dsWall(P, 'filecab', rest, { cl: 60, pri: 3 });
  const ac = dsCorner(P, 'accent', 2, o);
  if (ac) {
    const [x, y] = [ac.x + (ac.x < (z[0] + z[2]) / 2 ? 50 : -50), ac.y];
    dsAdd(P, 'lamp', x, y, 0, { pri: 3 });
  }
  dsPush(P, 'ceilLight', (z[0] + z[2]) / 2, (z[1] + z[3]) / 2, 0, { pri: 1 });
  dsCorner(P, 'plant', 3, o);
}
function dsDining(P, o) {
  const z = P.z,
    zw = z[2] - z[0],
    zd = z[3] - z[1],
    n = clamp(o.ppl || 4, 2, 8),
    t = n > 4 || o.need.guest ? 'dining6' : n <= 2 ? 'diningR' : 'dining',
    rot = zw >= zd ? 0 : 90,
    cx = (z[0] + z[2]) / 2,
    cy = (z[1] + z[3]) / 2;
  let tb = null,
    clU = 0;
  for (const cl of [180, 150, 120])
    for (let r = 0; r < 200 && !tb; r += 20)
      for (const [dx, dy] of [
        [0, 0],
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r]
      ]) {
        const c = CAT[t],
          rr = dsRect(cx + dx, cy + dy, c.w + cl, c.d + cl, rot);
        if (dsOK(P, rr, 10, {})) {
          tb = dsPush(P, t, cx + dx, cy + dy, rot);
          clU = cl / 2;
          break;
        }
      }
  if (!tb) tb = dsAdd(P, 'diningR', cx, cy, 0);
  if (!tb) return;
  const c = CAT[tb.type];
  if (tb.type === 'diningR') {
    [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0]
    ]
      .slice(0, Math.max(2, Math.min(4, n)))
      .forEach(([fx, fy]) =>
        dsAdd(P, 'chair', tb.x + fx * (c.w / 2 + 26), tb.y + fy * (c.d / 2 + 26), rotOf(-fx, -fy), { pri: 1, ign: tb })
      );
  } else {
    const per = tb.type === 'dining6' ? 3 : 2;
    for (const sg of [1, -1])
      for (let i = 0; i < per; i++) {
        const k = (i - (per - 1) / 2) * (c.w / per),
          [ax, ay] = along(tb, k),
          f = FDIR[tb.rot];
        dsAdd(
          P,
          'chair',
          ax + f[0] * sg * (c.d / 2 + 26),
          ay + f[1] * sg * (c.d / 2 + 26),
          rotOf(-f[0] * sg, -f[1] * sg),
          { pri: 1, ign: tb }
        );
      }
  }
  P.notes.push(`${c.n}放中間，四周留 ${clU || 60} cm 拉椅子和走動`);
  dsPush(P, 'pendant', tb.x, tb.y, 0, { pri: 1 });
  dsWall(P, 'sideboard', ['T', 'B', 'L', 'R'], { cl: 80, pri: 2 });
  if (o.tier >= 3) dsWall(P, 'wine', ['T', 'B', 'L', 'R'], { cl: 70, pri: 3 });
  dsCorner(P, 'plant', 3, o);
}
const SN = { T: '上方牆', B: '下方牆', L: '左側牆', R: '右側牆' };
function dsExtras(P, o) {
  if (['living', 'ld', 'suite'].includes(o.type) || dsZones().some(z => z.t === 'living')) dsEntryAuto(P, o);
  const t = o.idea || '';
  for (const k in DS_KW)
    if (t.includes(k)) {
      const ty = DS_KW[k];
      if (CAT[ty].m === 'w') {
        const s = sideFree(P, 'T', 30, 10);
        dsPush(P, ty, s.mid, P.z[1], 0, { pri: 2 });
      } else if (!dsWall(P, ty, ['T', 'B', 'L', 'R'], { cl: 60, pri: 2 })) dsCorner(P, ty, 2, o);
    }
  if (o.need.pet) {
    dsCorner(P, 'cattree', 2, o);
    dsCorner(P, 'petbed', 3, o);
  }
}
/* ---- one full plan ---- */
function dsPlan(o, vi, sub = 0) {
  const rng = rng0(o.seed + vi * 7919 + sub * 104729),
    P = dsBase(o.keep),
    W = S.room.w,
    D = S.room.d,
    area = (W * D) / 1e4,
    ping = area / 3.3058;
  o = Object.assign({}, o, {
    rng,
    var: sub ? 40 + sub * 50 : [0, 90, 180][vi] || 60,
    pick: (vi + sub + (o.round || 0)) % 2 === 1
  });
  const st =
      o.style ||
      [o.need.kids ? 'nordic' : o.need.work ? 'modern' : 'nordic', 'muji', 'american', 'modern', 'industrial'][
        (vi + (o.round || 0) * 3) % 5
      ],
    tier = o.budget ? (o.budget / ping < 20000 ? 1 : o.budget / ping < 45000 ? 2 : 3) : 2;
  o.style = st;
  o.tier = tier;
  const long = W >= D,
    L = long ? W : D;
  let split = null;
  const autoZ = o.type === 'home' && !dsZones().length ? dsHomeZones(o, (vi + (o.round || 1) - 1) % 3) : null;
  const zs = dsZonePlan(P, o, autoZ);
  const ea = entAlong(),
    entHigh = ea.ed && ea.eu > ea.L / 2;
  if (zs) {
    P.z = [0, 0, W, D];
    zs.filter(z => z.t !== 'keep').forEach(z => P.rects.push(z.r));
    const rest =
      {
        home: [],
        living: [dsLiving],
        ld: [dsLiving, dsDining],
        suite: [dsLiving],
        bed: [(p, q) => dsBedroom(p, q, false)],
        kid: [(p, q) => dsBedroom(p, q, true)],
        study: [dsStudy],
        dining: [dsDining]
      }[o.type] || [];
    rest.forEach(fn => {
      P.z = [0, 0, W, D];
      fn(P, o);
    });
  } else if (o.type === 'ld' || o.type === 'suite') {
    const fr =
      o.type === 'suite'
        ? clamp(Math.round((L * (vi === 1 ? 0.45 : 0.5)) / 5) * 5, 300, L - 260)
        : Math.round((L * (vi === 2 ? 0.55 : 0.6)) / 5) * 5;
    split = fr;
    if (o.type === 'suite' && o.walls && area >= 15 && L >= 520) {
      const t = 12,
        w = long ? { x1: fr, y1: 0, x2: fr, y2: D, t, h: 0 } : { x1: 0, y1: fr, x2: W, y2: fr, t, h: 0 };
      P.walls.push(w);
      P.rects.push(long ? [fr - t / 2, 0, fr + t / 2, D] : [0, fr - t / 2, W, fr + t / 2]);
      const nearLow = ea.ed ? ea.ev < (long ? D : W) / 2 : false,
        dp = long
          ? { type: 'door', x: fr, y: nearLow ? 70 : D - 70, rot: entHigh ? 90 : 270 }
          : { type: 'door', x: nearLow ? 70 : W - 70, y: fr, rot: entHigh ? 180 : 0 };
      const dd = Object.assign({ w: 90, d: t + 2, pri: 1, wall: true }, dp);
      P.out.push(dd);
      dsOpening(P, { ...dd, id: -1, h: 210, elev: 0, wid: 1 });
      P.notes.push('加一道隔間牆把臥室分出來，門開在牆的一端');
    }
  }
  const zA =
      split == null
        ? [0, 0, W, D]
        : long
          ? [0, 0, split - (P.walls.length ? 6 : 0), D]
          : [0, 0, W, split - (P.walls.length ? 6 : 0)],
    zB =
      split == null
        ? null
        : long
          ? [split + (P.walls.length ? 6 : 0), 0, W, D]
          : [0, split + (P.walls.length ? 6 : 0), W, D];
  const run = (fn, z, extra) => {
    P.z = z;
    fn(P, Object.assign({}, o, extra || {}));
  };
  if (zs);
  else if (o.type === 'living') run(dsLiving, zA);
  else if (o.type === 'bed') run((p, q) => dsBedroom(p, q, false), zA);
  else if (o.type === 'kid') run((p, q) => dsBedroom(p, q, true), zA);
  else if (o.type === 'study') run(dsStudy, zA);
  else if (o.type === 'dining') run(dsDining, zA);
  else if (o.type === 'ld') {
    /* living at the entrance end, dining further in */
    if (entHigh) {
      run(dsLiving, zB, { no: [long ? 'L' : 'T'] });
      run(dsDining, zA);
    } else {
      run(dsLiving, zA, { no: [long ? 'R' : 'B'] });
      run(dsDining, zB);
    }
  } else if (o.type === 'suite') {
    /* bedroom at the end away from the entrance */
    if (entHigh) {
      run((p, q) => dsBedroom(p, q, false), zA);
      run(o.need.work ? dsStudy : dsLiving, zB, { no: [long ? 'L' : 'T'] });
    } else {
      run((p, q) => dsBedroom(p, q, false), zB);
      run(o.need.work ? dsStudy : dsLiving, zA, { no: [long ? 'R' : 'B'] });
    }
  }
  P.z = [0, 0, W, D];
  if (o.type !== 'dining' && o.type !== 'none') dsExtras(P, o);
  const plan = {
    zones: autoZ,
    style: st,
    wall: STYLES[st].wall,
    floor: tier === 1 ? 'oak' : STYLES[st].floor,
    ceil: tier === 1 ? 'flat' : tier >= 3 && ['modern', 'american'].includes(st) ? 'cove' : STYLES[st].ceil,
    fx:
      st === 'american' && tier >= 2
        ? { wh: 90, wc: '#e9e4da', wm: 'paint' }
        : st === 'muji' && tier >= 2 && o.type !== 'kid'
          ? { wh: 0 }
          : { wh: 0 },
    walls: P.walls,
    items: P.out,
    notes: P.notes
  };
  dsBudget(plan, o.budget, ping);
  return plan;
}
function rng0(s) {
  let a = s >>> 0 || 1;
  return () => {
    a ^= a << 13;
    a ^= a >>> 17;
    a ^= a << 5;
    return ((a >>> 0) % 100000) / 100000;
  };
}
function dsCost(p, ping) {
  const r = S.room,
    P = S.prices,
    keep = S.items
      .filter(i => DS_KEEP(i.type) || ($('dsKeep') && $('dsKeep').checked))
      .reduce((s, i) => s + (+i.price || 0), 0);
  const fu = keep + p.items.reduce((s, i) => s + (i.price != null ? +i.price : CAT[i.type] ? CAT[i.type].p : 0), 0),
    fl = FLOORS[p.floor].p * ping,
    ce = p.ceil === 'none' ? 0 : CEIL[p.ceil].p * ping;
  const pw =
      [
        ...S.walls.map(w => wlen(w) * (w.h || r.h)),
        ...(p.walls || []).map(w => Math.hypot(w.x2 - w.x1, w.y2 - w.y1) * (w.h || r.h))
      ].reduce((a, b) => a + b, 0) /
      1e4 /
      3.3058,
    wc = pw * P.wall,
    pa = ((2 * (r.w + r.d) * r.h) / 1e4 / 3.3058 + 2 * pw) * P.paint;
  const sub = fu + fl + ce + wc + pa,
    misc = (sub * P.misc) / 100;
  return { fu, mat: fl + ce + wc + pa, paint: pa, misc, all: sub + misc };
}
function dsBudget(p, bud, ping) {
  p.cost = dsCost(p, ping);
  if (!bud) return;
  const cut = [];
  const swap = [
    ['ceil', 'cove', 'flat'],
    ['floor', 'wood', 'oak'],
    ['floor', 'epoxy', 'oak'],
    ['floor', 'tile', 'oak']
  ];
  for (const [k, a, b] of swap)
    if (p.cost.all > bud && p[k] === a) {
      p[k] = b;
      cut.push(k === 'ceil' ? '天花改平頂' : '地板改超耐磨');
      p.cost = dsCost(p, ping);
    }
  const dn = {
    sofaL: 'sofa',
    bedK: 'bed',
    hidWard: 'ward',
    dining6: 'dining',
    standing: 'desk',
    deskL: 'desk',
    chandelier: 'ceilLight',
    accent: 'arm'
  };
  p.items.forEach(i => {
    if (p.cost.all > bud && dn[i.type]) {
      const t = dn[i.type];
      if (CAT[t].w <= i.w + 1 && CAT[t].d <= i.d + 1) {
        cut.push(CAT[i.type].n + '→' + CAT[t].n);
        i.type = t;
        i.w = CAT[t].w;
        i.d = CAT[t].d;
        p.cost = dsCost(p, ping);
      }
    }
  });
  for (const pr of [3, 2]) {
    const c = p.items.filter(i => i.pri === pr).sort((a, b) => CAT[b.type].p - CAT[a.type].p);
    for (const i of c) {
      if (p.cost.all <= bud) break;
      p.items.splice(p.items.indexOf(i), 1);
      cut.push('拿掉' + CAT[i.type].n);
      p.cost = dsCost(p, ping);
    }
  }
  if (cut.length) p.notes.push('為了預算：' + cut.slice(0, 6).join('、') + (cut.length > 6 ? '…' : ''));
  p.over = p.cost.all > bud;
}
/* ---- preview & apply ---- */
function dsSvg(p) {
  const W = S.room.w,
    D = S.room.d,
    fs = Math.max(W, D) / 60,
    pad = fs * 2;
  let o = `<svg viewBox="${-pad} ${-pad} ${W + 2 * pad} ${D + 2 * pad}" preserveAspectRatio="xMidYMid meet"><rect width="${W}" height="${D}" fill="${FLOORS[p.floor].c}" fill-opacity=".35" stroke="#2a2925" stroke-width="${fs * 0.7}"/>`;
  const wall = w => {
    const t = w.t || 12,
      hz = Math.abs(w.y1 - w.y2) < 1;
    return `<rect x="${Math.min(w.x1, w.x2) - (hz ? 0 : t / 2)}" y="${Math.min(w.y1, w.y2) - (hz ? t / 2 : 0)}" width="${hz ? Math.abs(w.x2 - w.x1) : t}" height="${hz ? t : Math.abs(w.y2 - w.y1)}" fill="#2a2925"/>`;
  };
  (p.zones || []).forEach(z => {
    const r = zRect(z),
      [n, c] = ZT[z.t] || ZT.keep;
    o += `<rect x="${r[0]}" y="${r[1]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-opacity=".6" stroke-width="${fs * 0.25}" stroke-dasharray="${fs} ${fs * 0.6}"/><text x="${r[0] + fs}" y="${r[1] + fs * 2.2}" font-size="${fs * 1.6}" fill="${c}" font-weight="700">${n}</text>`;
  });
  S.walls.forEach(w => (o += wall(w)));
  (p.walls || []).forEach(w => (o += wall(w)));
  const keep = S.items.filter(i => DS_KEEP(i.type) || ($('dsKeep').checked && MOUNT(i.type) !== 'c')),
    all = [
      ...keep.map(i => ({ ...i })),
      ...p.items.map((i, k) => ({
        id: 9000 + k,
        name: CAT[i.type].n,
        h: CAT[i.type].h,
        ...i,
        color: i.color || colorOf(CAT[i.type].k, p.style)
      }))
    ];
  all
    .sort((a, b) => isRug(b.type) - isRug(a.type) || (MOUNT(a.type) === 'c') - (MOUNT(b.type) === 'c'))
    .forEach(it => {
      if (MOUNT(it.type) === 'c' && CAT[it.type].s !== 'pendant') return;
      o += `<g transform="translate(${it.x} ${it.y}) rotate(${it.rot || 0})">${sym({ ...it, color: it.color }, lum(it.color) > 0.55 ? '#2a2925' : '#fff', fs, null, fs * 0.08, false)}</g>`;
    });
  return o + '</svg>';
}
let dsPlans = [];
function dsShow(plans, src) {
  dsPlans = plans;
  const W = S.room.w,
    D = S.room.d,
    ping = (W * D) / 1e4 / 3.3058,
    bud = +$('dsBud').value || 0;
  $('dsRes').innerHTML =
    (src === 'auto'
      ? `<div class="dsResBar"><span>都不滿意？</span><button data-dsx="again">🔄 換一批方案</button><button data-dsx="reset">🧹 清空房間重新設計</button></div>`
      : '') +
    plans
      .map((p, i) => {
        p.cost = p.cost || dsCost(p, ping);
        return `<div class="dsCard"><div class="dsPv">${dsSvg(p)}</div><div class="dsTx"><b>${src === 'ai' ? 'Claude 的方案' : '方案 ' + 'ABC'[i]}・${STYLES[p.style] ? STYLES[p.style].n : ''}</b>
    <small>${p.items.filter(x => MOUNT(x.type) === 'f').length} 件家具・${FLOORS[p.floor].n}・${CEIL[p.ceil].n}${p.walls && p.walls.length ? '・新增 ' + p.walls.length + ' 道牆' : ''}</small>
    <div class="dsCost">預估 ${money(p.cost.all)}${bud ? (p.cost.all <= bud ? ' <span class="ok">在預算內</span>' : ' <span class="bad">超出預算</span>') : ''}<small>（家具 ${money(p.cost.fu)}＋地板天花隔間油漆 ${money(p.cost.mat)}＋工資雜項 ${money(p.cost.misc)}，和右側估價同一算法）</small></div>
    ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}<ul>${(p.notes || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul>${(() => {
      if (!p.chk) {
        const w = dsWorld(p);
        w.budget = bud;
        w.cost = p.cost.all;
        p.chk = dsCheck(w);
      }
      return dsCheckHtml(p.chk, false);
    })()}<button class="pri" data-dsa="${i}">套用這個方案</button></div></div>`;
      })
      .join('');
}
/* remove what an earlier auto design added: its partition walls (and the doors in them), and optionally its furniture and auto zones */
function dsDropDesign(all) {
  const ids = new Set(S.walls.filter(w => w.src === 'ds').map(w => w.id));
  S.walls = S.walls.filter(w => !ids.has(w.id));
  S.items = S.items.filter(i => !(i.wid && ids.has(i.wid)));
  if (all) {
    S.items = S.items.filter(i => DS_KEEP(i.type));
    if (S.ds && S.ds.auto) {
      S.ds.zones = [];
      S.ds.auto = false;
    }
  }
  return ids.size;
}
function dsApply(p) {
  commit();
  if (p.zones) {
    S.ds = S.ds || {};
    S.ds.zones = p.zones.map(z => ({ ...z }));
    S.ds.auto = true;
  }
  const keep = $('dsKeep').checked;
  if (!keep || p.replaceAll) dsDropDesign(false);
  S.items = S.items.filter(i => DS_KEEP(i.type) || (keep && !p.replaceAll));
  if (p.style && STYLES[p.style]) {
    S.style = p.style;
  }
  if (p.wall) S.wall = p.wall;
  if (p.floor && FLOORS[p.floor]) {
    S.floor = p.floor;
    S.prices.floor = FLOORS[p.floor].p;
  }
  if (p.ceil && CEIL[p.ceil]) {
    S.ceil.type = p.ceil;
    S.prices.ceil = CEIL[p.ceil].p;
  }
  if (p.fx) S.fx = Object.assign(fxOf(), p.fx);
  (p.walls || []).forEach(w => {
    const n = { id: wuid++, x1: w.x1, y1: w.y1, x2: w.x2, y2: w.y2, t: w.t || 12, h: w.h || 0, src: 'ds' };
    normW(n);
    S.walls.push(n);
  });
  S.items.forEach(i => {
    if (CAT[i.type].k === 'wallc') i.color = S.wall;
  });
  p.items.forEach(q => {
    if (!CAT[q.type]) return;
    const it = mk(q.type, q.x, q.y, q.rot || 0, S.style);
    if (q.w) it.w = q.w;
    if (q.d && !isOpen(q.type)) it.d = q.d;
    if (q.color) it.color = q.color;
    if (q.note) it.note = q.note;
    if (q.price != null) it.price = q.price;
    if (MOUNT(q.type) === 'w') snapWall(it, q.x, q.y);
    S.items.push(it);
  });
  sel = null;
  selW = null;
  $('dsDlg').close();
  setTab('2d');
  fitView();
  drawStyles();
  all();
  const bad = problems().size;
  toast('已套用設計' + (bad ? `，有 ${bad} 件需要微調（紅框）` : '') + '，不滿意可以按「復原」');
}
/* ---- ask Claude ---- */
function dsForm() {
  const need = {};
  DS_NEED.forEach(([k]) => (need[k] = $('dsN_' + k).checked));
  return {
    type: $('dsType').value,
    style: $('dsStyle').value,
    budget: +$('dsBud').value || 0,
    ppl: +$('dsPpl').value || 2,
    need,
    walls: $('dsWalls').checked,
    keep: $('dsKeep').checked,
    idea: $('dsIdea').value.trim(),
    seed: Date.now() % 100000,
    round: dsRound
  };
}
/* read room words in 「其他想法」: bed + bath / living asks for a whole home with zones */
function dsIdeaType(f) {
  const t = f.idea || '',
    bed = /床|臥室|臥房|睡/.test(t),
    bath = /浴|廁|衛/.test(t),
    liv = /客廳|沙發/.test(t),
    kit = /廚/.test(t);
  if (dsZones().length && !(S.ds && S.ds.auto)) return '';
  if (bed && (bath || liv) && f.type !== 'home') {
    f.type = 'home';
    f.walls = true;
    $('dsType').value = 'home';
    $('dsWalls').checked = true;
    const w = [bath && '浴室', bed && '臥室', liv && '客廳', kit && '廚房'].filter(Boolean).join('、');
    return `依「其他想法」要有${w}，改用「整間住宅」分區並加隔間牆`;
  }
  return '';
}
let dsRound = 0;
function dsPrompt() {
  const f = dsForm(),
    W = S.room.w,
    D = S.room.d,
    needs =
      DS_NEED.filter(([k]) => f.need[k])
        .map(n => n[1])
        .join('、') || '無特別';
  const ops =
    S.items
      .filter(i => DS_KEEP(i.type))
      .map(
        i =>
          `- ${i.name}（type ${i.type}）中心 (${i.x},${i.y}) 寬 ${i.w} 角度 ${i.rot}${i.elev ? ` 離地 ${i.elev}` : ''}${i.wid ? ' 在隔間牆上' : ''}`
      )
      .join('\n') || '- （沒有）';
  const wl =
    S.walls.map(w => `- (${w.x1},${w.y1})→(${w.x2},${w.y2}) 厚 ${w.t}${w.h ? ` 高 ${w.h}` : ''}`).join('\n') ||
    '- （沒有）';
  const kept = f.keep
    ? S.items
        .filter(i => !DS_KEEP(i.type))
        .map(i => `- ${i.name}（${i.type}）中心 (${i.x},${i.y}) ${i.w}×${i.d} 角度 ${i.rot}`)
        .join('\n')
    : '';
  const cat = Object.keys(CAT)
    .filter(k => !isOpen(k) || ['door', 'door2', 'slide', 'hdoor', 'hole'].includes(k))
    .map(k => {
      const c = CAT[k];
      return `${k}｜${c.n}｜${c.w}×${c.d}×${c.h}｜$${c.p}${c.m === 'w' ? '｜壁掛' : c.m === 'c' ? '｜天花' : ''}`;
    })
    .join('\n');
  return `你是室內設計師。請幫我規劃下面這個空間，只回傳一段 JSON（不要其他文字）。

空間用途：${DS_T[f.type]}
使用人數：${f.ppl} 人
需求：${needs}
風格：${
    f.style
      ? STYLES[f.style].n
      : '請幫我決定（可選 ' +
        Object.entries(STYLES)
          .map(([k, s]) => k + '=' + s.n)
          .join('、') +
        '）'
  }
預算：${f.budget ? '總價 NT$' + f.budget.toLocaleString() + ' 以內（含家具、地板、天花、隔間、油漆，以及 ' + S.prices.misc + '% 工資雜項）' : '不限，但要合理'}
${f.walls ? '可以新增隔間牆與門' : '不要新增隔間牆'}
其他想法：${f.idea || '無'}

房間：寬 ${W} cm（x 方向）× 深 ${D} cm（y 方向），天花高 ${S.room.h} cm。座標原點在左上角，x 向右、y 向下，單位 cm。
現有隔間牆：
${wl}
現有門窗／柱（不能動，前方要留走道，窗戶下方只能放比窗台低的家具）：
${ops}
${dsSetupText()}${kept ? '要保留的現有家具（不能重疊）：\n' + kept + '\n' : ''}
可以用的家具（type｜名稱｜寬×深×高 cm｜價格）：
${cat}

擺放規則：
- 每件家具用中心點 x、y；rot 只能是 0／90／180／270：0＝背靠上方（正面朝 +y），90＝背靠右邊，180＝背靠下方，270＝背靠左邊
- rot 是 90 或 270 時，家具在平面上佔的是 深×寬
- 壁掛物件給牆上的位置即可（程式會自動貼牆）；天花物件給正下方的位置
- 主要走道 ≥ 80 cm、門的開啟範圍要淨空、家具不能重疊也不能超出房間
- 可以用 w、d 改尺寸（例如訂製櫃）、color 指定顏色、note 寫材質說明

設計規則（請盡量遵守，這些來自設計師的公開建議）：
${DS_KB.filter(r => r.id !== 'trend' && r.id !== 'budget')
  .map(r => '- ' + r.t)
  .join('\n')}

JSON 格式：
{"style":"nordic","wall":"#f1efea","floor":"oak|wood|tile|epoxy","ceil":"flat|cove|none",
 "wainscot":{"h":0,"color":"#c9b8a0","m":"wood|paint|tile"},
 "walls":[{"x1":0,"y1":0,"x2":0,"y2":0,"t":12}],
 "items":[{"type":"sofa","x":0,"y":0,"rot":0,"w":210,"d":90,"color":"#c7c2b8","note":"貓抓布"}],
 "summary":"用 2～3 句話說明設計重點與動線",
 "notes":["每一條是一個設計理由"]}`;
}
function dsParse(txt) {
  const a = txt.indexOf('{'),
    b = txt.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('找不到 JSON');
  const o = JSON.parse(txt.slice(a, b + 1)),
    W = S.room.w,
    D = S.room.d;
  if (!Array.isArray(o.items)) throw new Error('JSON 裡沒有 items');
  let skip = 0;
  const items = o.items
    .filter(i => {
      if (!i || !CAT[i.type]) {
        skip++;
        return false;
      }
      return true;
    })
    .map(i => {
      const c = CAT[i.type],
        rot = (((Math.round((+i.rot || 0) / 90) * 90) % 360) + 360) % 360,
        w = +i.w > 0 ? +i.w : c.w,
        d = +i.d > 0 ? +i.d : c.d,
        sw = rot % 180 ? d : w,
        sd = rot % 180 ? w : d;
      return {
        type: i.type,
        x: clamp(+i.x || W / 2, sw / 2, W - sw / 2),
        y: clamp(+i.y || D / 2, sd / 2, D - sd / 2),
        rot,
        w,
        d,
        color: /^#[0-9a-f]{6}$/i.test(i.color || '') ? i.color : null,
        note: i.note ? String(i.note).slice(0, 60) : null,
        pri: 1
      };
    });
  const walls = (o.walls || [])
    .filter(w => w && [w.x1, w.y1, w.x2, w.y2].every(v => isFinite(+v)))
    .map(w => {
      let { x1, y1, x2, y2 } = w;
      x1 = +x1;
      y1 = +y1;
      x2 = +x2;
      y2 = +y2;
      if (Math.abs(x1 - x2) < Math.abs(y1 - y2)) x2 = x1;
      else y2 = y1;
      return {
        x1: clamp(x1, 0, W),
        y1: clamp(y1, 0, D),
        x2: clamp(x2, 0, W),
        y2: clamp(y2, 0, D),
        t: clamp(+w.t || 12, 6, 30)
      };
    })
    .filter(w => Math.hypot(w.x2 - w.x1, w.y2 - w.y1) >= 40);
  const wn = o.wainscot || {};
  const p = {
    style: STYLES[o.style] ? o.style : S.style,
    wall: /^#[0-9a-f]{6}$/i.test(o.wall || '') ? o.wall : null,
    floor: FLOORS[o.floor] ? o.floor : S.floor,
    ceil: CEIL[o.ceil] ? o.ceil : S.ceil.type,
    fx:
      +wn.h > 0
        ? {
            wh: clamp(+wn.h, 10, 200),
            wc: /^#[0-9a-f]{6}$/i.test(wn.color || '') ? wn.color : '#c9b8a0',
            wm: ['wood', 'paint', 'tile'].includes(wn.m) ? wn.m : 'wood'
          }
        : { wh: 0 },
    walls,
    items,
    summary: o.summary ? String(o.summary).slice(0, 300) : '',
    notes: (Array.isArray(o.notes) ? o.notes : []).slice(0, 8).map(String)
  };
  if (!p.wall) p.wall = STYLES[p.style].wall;
  if (skip) p.notes.push(`有 ${skip} 件家具的 type 不認得，已略過`);
  return p;
}

$('bDs').onclick = () => {
  if (mq.matches) openSheet(null);
  if (!$('dsType').options.length) {
    $('dsType').innerHTML = Object.entries(DS_T)
      .map(([k, v]) => `<option value="${k}">${v}</option>`)
      .join('');
    $('dsStyle').innerHTML =
      '<option value="">幫我決定（3 種風格）</option>' +
      Object.entries(STYLES)
        .map(([k, v]) => `<option value="${k}">${v.n}</option>`)
        .join('');
    $('dsNeeds').innerHTML = DS_NEED.map(
      ([k, n]) => `<label class="chip"><input type="checkbox" id="dsN_${k}">${n}</label>`
    ).join('');
    const W = S.room.w,
      D = S.room.d,
      a = (W * D) / 1e4;
    $('dsType').value = a >= 35 ? 'home' : a >= 24 ? 'ld' : a >= 13 ? 'living' : 'bed';
    if (a >= 35) $('dsWalls').checked = true;
  }
  if (!$('dsType').querySelector('[value=none]'))
    $('dsType').insertAdjacentHTML('beforeend', `<option value="none">${DS_T.none}</option>`);
  dsSetupInit();
  $('dsKb').innerHTML = kbHtml();
  $('dsRoom').textContent =
    `目前房間 ${S.room.w}×${S.room.d} cm（約 ${((S.room.w * S.room.d) / 1e4 / 3.3058).toFixed(1)} 坪）。先在①設定大門、窗戶和固定用途的區域，再到②填需求；門窗和柱子會保留。`;
  try {
    $('dsDlg').showModal();
  } catch (e) {
    $('dsDlg').setAttribute('open', '');
  }
};
$('dsAuto').onclick = () => {
  const f = dsForm();
  dsRound++;
  const ideaNote = dsIdeaType(f);
  /* plan as if the walls / zones of an earlier auto design were gone (they are replaced when a plan is applied) */
  const keepOld = f.keep,
    sv = { walls: S.walls, items: S.items, zones: S.ds && S.ds.zones, auto: S.ds && S.ds.auto };
  if (!keepOld) {
    dsDropDesign(false);
    if (S.ds && S.ds.auto) {
      S.ds.zones = [];
      S.ds.auto = false;
    }
  }
  const restore = () => {
    if (keepOld) return;
    S.walls = sv.walls;
    S.items = sv.items;
    if (S.ds) {
      S.ds.zones = sv.zones;
      S.ds.auto = sv.auto;
    }
  };
  let plans = [];
  try {
    plans = [0, 1, 2].map(i => {
      let best = null;
      for (let k = 0; k < 4; k++) {
        const p = dsPlan(f, i, k),
          w = dsWorld(p);
        w.budget = f.budget;
        w.cost = p.cost.all;
        p.chk = dsCheck(w);
        p.cand = k;
        if (!best || p.chk.score > best.chk.score + (p.items.length < best.items.length - 2 ? 3 : 0)) best = p;
      }
      best.notes.push(`從 4 個擺法裡挑出設計檢查分數最高的`);
      return best;
    });
  } catch (e) {
    console.warn(e);
    restore();
    toast('自動配置失敗：' + e.message);
    return;
  }
  if (f.style) plans.forEach((p, i) => p.notes.unshift(['標準配置', '換個擺法', '再換一種'][i]));
  if (ideaNote) plans.forEach(p => p.notes.unshift(ideaNote));
  dsShow(plans, 'auto');
  restore();
  $('dsAskBox').hidden = true;
  $('dsRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
};
$('dsAsk').onclick = () => {
  $('dsAskBox').hidden = !$('dsAskBox').hidden;
};
$('dsCopy').onclick = async () => {
  const t = dsPrompt();
  try {
    await navigator.clipboard.writeText(t);
    toast('已複製設計指令，貼給 Claude');
  } catch (e) {
    $('dsJ').value = t;
    $('dsJ').select();
    toast('請手動複製下面的文字');
  }
};
$('dsOpen').onclick = () => {
  const t = dsPrompt();
  if (t.length > 7000) {
    navigator.clipboard && navigator.clipboard.writeText(t).catch(() => {});
    toast('指令較長，已複製；在 Claude 貼上即可');
    window.open('https://claude.ai/new', '_blank');
  } else window.open('https://claude.ai/new?q=' + encodeURIComponent(t), '_blank');
};
const dsRead = () => {
  try {
    const p = dsParse($('dsJ').value);
    dsShow([p], 'ai');
  } catch (e) {
    $('dsRes').innerHTML = `<p class="warn">看不懂這段內容：${esc(e.message || 'JSON 格式錯誤')}</p>`;
  }
};
$('dsPrev').onclick = dsRead;
$('dsJ').addEventListener('paste', () => setTimeout(dsRead, 30));
$('dsRes').addEventListener('click', e => {
  const b = e.target.closest('[data-dsa]');
  if (b) dsApply(dsPlans[+b.dataset.dsa]);
  const x = e.target.closest('[data-dsx]');
  if (x && x.dataset.dsx === 'again') $('dsAuto').click();
  if (x && x.dataset.dsx === 'reset') dsReset();
});
$('dsClose').onclick = () => $('dsDlg').close();
/* clear the furniture and the walls an earlier design added, then design again from scratch */
function dsReset() {
  const nf = S.items.filter(i => !DS_KEEP(i.type)).length,
    nw = S.walls.filter(w => w.src === 'ds').length;
  if (!nf && !nw) {
    $('dsAuto').click();
    return;
  }
  commit();
  dsDropDesign(true);
  if ($('dsKeep').checked) $('dsKeep').checked = false;
  all();
  dsSetupDraw();
  $('dsAuto').click();
  toast(`已清空 ${nf} 件家具${nw ? '、' + nw + ' 道自動加的隔間牆' : ''}，重新設計；要找回原本的可以按「復原」`);
}
$('dsReset').onclick = dsReset;
$('dsChkB').onclick = () => {
  const w = dsWorld(null);
  const r = dsCheck(w);
  $('dsAskBox').hidden = true;
  $('dsRes').innerHTML =
    `<div class="dsCard dsFull"><div class="dsTx"><b>目前設計的檢查結果</b><small>依照設計規則庫逐條檢查；⚠ 和 ✕ 是建議調整的地方</small>${dsCheckHtml(r, true)}</div></div>`;
};
$('dsType').addEventListener('change', () => ($('dsType').dataset.touched = 1));
$('dsType').addEventListener('change', () => {
  if ($('dsType').value === 'home' && !$('dsWalls').dataset.touched) $('dsWalls').checked = true;
});
$('dsWalls').addEventListener('change', () => ($('dsWalls').dataset.touched = 1));
