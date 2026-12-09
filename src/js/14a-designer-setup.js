/* ================= 幫我設計：基本設定（大門、門窗、固定用途分區） ================= */
const ZT = {
  living: ['客廳', '#2453c9'],
  bed: ['臥室', '#8e5bd6'],
  kid: ['兒童房', '#e08a2c'],
  study: ['書房／工作區', '#1f8f7a'],
  dining: ['餐廳', '#c9900e'],
  kitchen: ['廚房', '#d2553b'],
  bath: ['衛浴', '#2f9bd6'],
  entry: ['玄關', '#7a6a58'],
  balcony: ['陽台', '#3aa17e'],
  keep: ['留白／走道', '#8c8c8c']
};
const MK = {
  main: ['大門', 'door', 100],
  door: ['門', 'door', 90],
  win: ['窗戶', 'window', 150],
  winL: ['落地窗', 'windowL', 240],
  bal: ['陽台門', 'balcony', 240]
};
const ZORDER = ['balcony', 'bath', 'kitchen', 'bed', 'kid', 'study', 'dining', 'living', 'entry'];
let dsTool = 'sel',
  dsZT = 'bed',
  dsSel = null,
  dsDrag = null;
const dsZones = () => (S.ds && Array.isArray(S.ds.zones) ? S.ds.zones : []);
const zRect = z => [
  clamp(Math.min(z.x1, z.x2), 0, S.room.w),
  clamp(Math.min(z.y1, z.y2), 0, S.room.d),
  clamp(Math.max(z.x1, z.x2), 0, S.room.w),
  clamp(Math.max(z.y1, z.y2), 0, S.room.d)
];
/* which outer wall an opening sits on (null = not on the outer wall) */
function perimSide(it) {
  if (!isOpen(it.type) || it.wid) return null;
  const W = S.room.w,
    D = S.room.d,
    c = [
      [it.y, 'T'],
      [D - it.y, 'B'],
      [it.x, 'L'],
      [W - it.x, 'R']
    ].sort((a, b) => a[0] - b[0])[0];
  return c[0] < 30 ? c[1] : null;
}
const isDoorish = t => isDoorL(t) || ['door2', 'hidDoor', 'slide'].includes(t);
function entDoor() {
  const ds = S.items.filter(i => perimSide(i) && isDoorish(i.type));
  return ds.find(i => i.main) || ds[0] || null;
}
/* put an opening on one outer wall at position pos (cm along that wall) */
function placeOnSide(it, sd, pos) {
  const W = S.room.w,
    D = S.room.d,
    hz = sd === 'T' || sd === 'B',
    L = hz ? W : D,
    p = clamp(Math.round(pos / 5) * 5, it.w / 2, L - it.w / 2);
  it.rot = { T: 0, B: 180, L: 270, R: 90 }[sd];
  if (hz) {
    it.x = p;
    it.y = sd === 'T' ? it.d / 2 : D - it.d / 2;
  } else {
    it.y = p;
    it.x = sd === 'L' ? it.d / 2 : W - it.d / 2;
  }
  it.wid = null;
}
function dsMapPt(e) {
  const svg = $('dsMap'),
    pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const q = pt.matrixTransform(svg.getScreenCTM().inverse());
  return [q.x, q.y];
}
function nearSide(x, y) {
  const W = S.room.w,
    D = S.room.d,
    c = [
      [Math.abs(y), 'T', x],
      [Math.abs(D - y), 'B', x],
      [Math.abs(x), 'L', y],
      [Math.abs(W - x), 'R', y]
    ].sort((a, b) => a[0] - b[0])[0];
  return { d: c[0], sd: c[1], pos: c[2] };
}
function dsSetupDraw() {
  const box = $('dsMapBox');
  if (!box) return;
  const W = S.room.w,
    D = S.room.d,
    fs = Math.max(W, D) / 40,
    pad = fs * 3.2;
  let o = `<svg id="dsMap" viewBox="${-pad} ${-pad} ${W + 2 * pad} ${D + 2 * pad}" preserveAspectRatio="xMidYMid meet">`;
  o += `<rect x="0" y="0" width="${W}" height="${D}" fill="#fbfaf7"/>`;
  for (let x = 100; x < W; x += 100)
    o += `<line x1="${x}" y1="0" x2="${x}" y2="${D}" stroke="#000" stroke-opacity=".06" stroke-width="${fs * 0.06}"/>`;
  for (let y = 100; y < D; y += 100)
    o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#000" stroke-opacity=".06" stroke-width="${fs * 0.06}"/>`;
  dsZones().forEach((z, i) => {
    const r = zRect(z),
      [n, c] = ZT[z.t] || ZT.keep,
      on = dsSel && dsSel.z === i;
    o += `<g data-z="${i}" style="cursor:move"><rect x="${r[0]}" y="${r[1]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" fill="${c}" fill-opacity="${on ? 0.3 : 0.17}" stroke="${c}" stroke-width="${fs * (on ? 0.32 : 0.16)}" stroke-dasharray="${z.t === 'keep' ? fs * 0.6 + ' ' + fs * 0.4 : 'none'}"/><text x="${(r[0] + r[2]) / 2}" y="${(r[1] + r[3]) / 2}" font-size="${fs * 1.15}" font-weight="700" fill="${c}" text-anchor="middle" dominant-baseline="middle" pointer-events="none">${n}</text><text x="${(r[0] + r[2]) / 2}" y="${(r[1] + r[3]) / 2 + fs * 1.4}" font-size="${fs * 0.8}" fill="${c}" text-anchor="middle" dominant-baseline="middle" pointer-events="none">${Math.round(r[2] - r[0])}×${Math.round(r[3] - r[1])}</text></g>`;
  });
  S.walls.forEach(w => {
    const r = wrect(w);
    o += `<rect x="${r.x1}" y="${r.y1}" width="${r.x2 - r.x1}" height="${r.y2 - r.y1}" fill="#2a2925" opacity=".75"/>`;
  });
  o += `<rect x="0" y="0" width="${W}" height="${D}" fill="none" stroke="#2a2925" stroke-width="${fs * 0.55}"/>`;
  S.items.forEach(it => {
    const sd = perimSide(it);
    if (!sd) return;
    const hz = sd === 'T' || sd === 'B',
      a = (hz ? it.x : it.y) - it.w / 2,
      b = a + it.w,
      main = isDoorish(it.type) && it === entDoor(),
      col = isDoorish(it.type) ? (main ? '#d2553b' : '#a0612b') : '#4aa3e8',
      on = dsSel && dsSel.o === it.id,
      t = fs * (on ? 1.25 : 0.95),
      off = sd === 'T' || sd === 'L' ? 0 : hz ? D : W;
    const seg = hz
      ? `x="${a}" y="${off - t / 2}" width="${b - a}" height="${t}"`
      : `x="${off - t / 2}" y="${a}" width="${t}" height="${b - a}"`;
    const lab = main ? '大門' : CAT[it.type].n.replace('＋窗簾', ''),
      lx = hz ? (a + b) / 2 : sd === 'L' ? -fs * 1.6 : W + fs * 1.6,
      ly = hz ? (sd === 'T' ? -fs * 1.5 : D + fs * 1.9) : (a + b) / 2;
    o += `<g data-o="${it.id}" style="cursor:grab"><rect ${seg} rx="${fs * 0.2}" fill="${col}" stroke="${on ? '#111' : 'none'}" stroke-width="${fs * 0.15}"/><rect ${hz ? `x="${a}" y="${off - fs * 2}" width="${b - a}" height="${fs * 4}"` : `x="${off - fs * 2}" y="${a}" width="${fs * 4}" height="${b - a}"`} fill="transparent"/><text x="${lx}" y="${ly}" font-size="${fs * (main ? 1.05 : 0.85)}" font-weight="${main ? 700 : 500}" fill="${col}" text-anchor="middle" dominant-baseline="middle" ${!hz ? `transform="rotate(${sd === 'L' ? -90 : 90} ${lx} ${ly})"` : ''}>${lab}</text></g>`;
  });
  S.items.forEach(it => {
    if (!isOpen(it.type) || !it.wid) return;
    const w = S.walls.find(q => q.id === it.wid);
    if (!w) return;
    const r = wrect(w),
      hz = isH(w),
      on = dsSel && dsSel.o === it.id,
      col = isDoorish(it.type) ? '#a0612b' : '#4aa3e8',
      t = fs * (on ? 1.25 : 0.95),
      cy = (r.y1 + r.y2) / 2,
      cx = (r.x1 + r.x2) / 2,
      seg = hz
        ? `x="${it.x - it.w / 2}" y="${cy - t / 2}" width="${it.w}" height="${t}"`
        : `x="${cx - t / 2}" y="${it.y - it.w / 2}" width="${t}" height="${it.w}"`,
      hit = hz
        ? `x="${it.x - it.w / 2}" y="${cy - fs * 2}" width="${it.w}" height="${fs * 4}"`
        : `x="${cx - fs * 2}" y="${it.y - it.w / 2}" width="${fs * 4}" height="${it.w}"`,
      lx = hz ? it.x : cx + fs * 1.6,
      ly = hz ? cy - fs * 1.5 : it.y;
    o += `<g data-o="${it.id}" style="cursor:grab"><rect ${seg} rx="${fs * 0.2}" fill="${col}" stroke="${on ? '#111' : 'none'}" stroke-width="${fs * 0.15}"/><rect ${hit} fill="transparent"/><text x="${lx}" y="${ly}" font-size="${fs * 0.85}" fill="${col}" text-anchor="middle" dominant-baseline="middle" ${!hz ? `transform="rotate(90 ${lx} ${ly})"` : ''}>${esc(CAT[it.type].n.replace('＋窗簾', ''))}</text></g>`;
  });
  if (dsDrag && dsDrag.zone) {
    const r = dsDrag.zone,
      c = ZT[dsZT][1];
    o += `<rect x="${Math.min(r[0], r[2])}" y="${Math.min(r[1], r[3])}" width="${Math.abs(r[2] - r[0])}" height="${Math.abs(r[3] - r[1])}" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="${fs * 0.2}" stroke-dasharray="${fs * 0.5} ${fs * 0.3}"/>`;
  }
  o += '</svg>';
  box.innerHTML = o;
  dsSelPanel();
  dsTypeSync();
  $('dsMapTip').textContent =
    dsTool === 'sel'
      ? '點選門窗或分區可以調整、拖曳移動；拖曳門窗可以沿著牆換位置，拉到別的牆也可以'
      : dsTool === 'zone'
        ? `在平面上拖曳拉出「${ZT[dsZT][0]}」的範圍`
        : `點一下外牆或隔間牆放「${MK[dsTool][0]}」（點靠近牆的地方）`;
}
function dsTypeSync() {
  const hasZ = dsZones().length > 0,
    t = $('dsType');
  if (!t) return;
  $('dsTypeL').textContent = hasZ ? '分區以外的空間做成' : '空間用途';
  if (!t.dataset.touched && t.querySelector('[value=none]')) {
    if (hasZ) t.value = 'none';
    else if (t.value === 'none')
      t.value = (S.room.w * S.room.d) / 1e4 >= 35 ? 'home' : (S.room.w * S.room.d) / 1e4 >= 24 ? 'ld' : 'living';
  }
}
function dsSelPanel() {
  const el = $('dsSelBox');
  let h = '';
  if (dsSel && dsSel.o != null) {
    const it = S.items.find(i => i.id === dsSel.o);
    if (it)
      h = `<b>${isDoorish(it.type) && it === entDoor() ? '大門' : esc(CAT[it.type].n)}</b><label>寬 cm<input type="number" id="dsSW" min="40" max="600" step="10" value="${it.w}"></label>${isDoorish(it.type) && it !== entDoor() && !it.wid ? '<button data-ds="main">設為大門</button>' : ''}${it.wid ? '<span class="tip">在隔間牆上</span>' : ''}<button data-ds="del">刪除</button>`;
  } else if (dsSel && dsSel.z != null && dsZones()[dsSel.z]) {
    const z = dsZones()[dsSel.z];
    h = `<b>分區</b><label>用途<select id="dsSZ">${Object.entries(ZT)
      .map(([k, v]) => `<option value="${k}"${k === z.t ? ' selected' : ''}>${v[0]}</option>`)
      .join('')}</select></label><button data-ds="zdel">刪除分區</button>`;
  }
  el.innerHTML = h || '<span class="tip">還沒有選取東西</span>';
}
function dsTools() {
  $('dsToolBar').innerHTML =
    `<button data-dt="sel" class="${dsTool === 'sel' ? 'on' : ''}">↖ 選取</button>` +
    Object.entries(MK)
      .map(
        ([k, v]) =>
          `<button data-dt="${k}" class="${dsTool === k ? 'on' : ''}">${k === 'main' ? '🚪' : k === 'door' ? '🚪' : '🪟'} ${v[0]}</button>`
      )
      .join('') +
    `<button data-dt="zone" class="${dsTool === 'zone' ? 'on' : ''}">▭ 畫分區</button><select id="dsZTsel">${Object.entries(
      ZT
    )
      .map(([k, v]) => `<option value="${k}"${k === dsZT ? ' selected' : ''}>${v[0]}</option>`)
      .join('')}</select>`;
}
function nearPart(x, y) {
  let best = null;
  S.walls.forEach(w => {
    const r = wrect(w),
      d = Math.hypot(Math.max(r.x1 - x, 0, x - r.x2), Math.max(r.y1 - y, 0, y - r.y2));
    if (!best || d < best.d) best = { w, d };
  });
  return best;
}
function dsAddOpening(kind, sd, pos, pt) {
  const [n, type, w] = MK[kind];
  commit();
  const it = mk(type, 0, 0, 0, S.style);
  it.w = w;
  if (kind === 'main') {
    S.items.forEach(i => delete i.main);
    it.main = true;
    it.name = '大門';
  }
  if (pt) {
    snapWall(it, pt[0], pt[1]);
    if (!it.wid) {
      toast('這道隔間牆太短，放不下這個寬度');
      hist.pop();
      return;
    }
  } else placeOnSide(it, sd, pos);
  S.items.push(it);
  dsSel = { o: it.id };
  all();
  dsSetupDraw();
  toast(pt ? `已在隔間牆加上${n}，牆會自動開洞` : `已在${SN[sd]}加上${n}`);
}
function dsSetupInit() {
  dsTools();
  dsSetupDraw();
  const map = $('dsMapBox');
  map.onpointerdown = e => {
    if (!$('dsMap')) return;
    const [x, y] = dsMapPt(e),
      og = e.target.closest('[data-o]'),
      zg = e.target.closest('[data-z]');
    e.preventDefault();
    if (dsTool === 'sel' && og) {
      const it = S.items.find(i => i.id === +og.dataset.o);
      dsSel = { o: it.id };
      commit();
      dsDrag = { o: it, moved: false };
      map.setPointerCapture(e.pointerId);
      dsSetupDraw();
      return;
    }
    if (dsTool === 'sel' && zg) {
      const i = +zg.dataset.z,
        z = dsZones()[i];
      dsSel = { z: i };
      dsDrag = { z, x0: x, y0: y, r0: [z.x1, z.y1, z.x2, z.y2] };
      map.setPointerCapture(e.pointerId);
      dsSetupDraw();
      return;
    }
    if (MK[dsTool]) {
      const n = nearSide(x, y),
        pw = nearPart(x, y),
        lim = Math.max(S.room.w, S.room.d) * 0.12;
      if (pw && pw.d <= n.d && pw.d < lim) {
        if (dsTool === 'main') {
          toast('大門要放在外牆；隔間牆上請用「門」');
          return;
        }
        dsAddOpening(dsTool, null, null, [x, y]);
        return;
      }
      if (n.d > lim) {
        toast('請點靠近牆的地方（外牆或隔間牆都可以）');
        return;
      }
      dsAddOpening(dsTool, n.sd, n.pos);
      return;
    }
    if (dsTool === 'zone') {
      const s = v => Math.round(v / 10) * 10;
      dsDrag = {
        zone: [s(clamp(x, 0, S.room.w)), s(clamp(y, 0, S.room.d)), s(clamp(x, 0, S.room.w)), s(clamp(y, 0, S.room.d))]
      };
      map.setPointerCapture(e.pointerId);
      return;
    }
    dsSel = null;
    dsSetupDraw();
  };
  map.onpointermove = e => {
    if (!dsDrag || !$('dsMap')) return;
    const [x, y] = dsMapPt(e),
      s = v => Math.round(v / 10) * 10;
    if (dsDrag.zone) {
      dsDrag.zone[2] = s(clamp(x, 0, S.room.w));
      dsDrag.zone[3] = s(clamp(y, 0, S.room.d));
      dsSetupDraw();
    } else if (dsDrag.o) {
      const n = nearSide(x, y),
        pw = nearPart(x, y);
      if (pw && pw.d < n.d && !dsDrag.o.main) snapWall(dsDrag.o, x, y);
      else placeOnSide(dsDrag.o, n.sd, n.pos);
      dsDrag.moved = true;
      dsSetupDraw();
    } else if (dsDrag.z) {
      const dx = s(x - dsDrag.x0),
        dy = s(y - dsDrag.y0),
        r = dsDrag.r0,
        W = S.room.w,
        D = S.room.d,
        mnx = Math.min(r[0], r[2]),
        mxx = Math.max(r[0], r[2]),
        mny = Math.min(r[1], r[3]),
        mxy = Math.max(r[1], r[3]),
        ddx = clamp(dx, -mnx, W - mxx),
        ddy = clamp(dy, -mny, D - mxy);
      Object.assign(dsDrag.z, { x1: r[0] + ddx, y1: r[1] + ddy, x2: r[2] + ddx, y2: r[3] + ddy });
      dsSetupDraw();
    }
  };
  map.onpointerup = () => {
    if (!dsDrag) return;
    if (dsDrag.zone) {
      const r = dsDrag.zone,
        w = Math.abs(r[2] - r[0]),
        h = Math.abs(r[3] - r[1]);
      if (w >= 60 && h >= 60) {
        S.ds = S.ds || {};
        S.ds.zones = dsZones();
        S.ds.auto = false;
        S.ds.zones.push({
          t: dsZT,
          x1: Math.min(r[0], r[2]),
          y1: Math.min(r[1], r[3]),
          x2: Math.max(r[0], r[2]),
          y2: Math.max(r[1], r[3])
        });
        dsSel = { z: S.ds.zones.length - 1 };
        save();
      } else toast('分區太小了，拖大一點（至少 60×60 cm）');
    } else if (dsDrag.o) {
      if (!dsDrag.moved) hist.pop();
      all();
    } else if (dsDrag.z) save();
    dsDrag = null;
    dsSetupDraw();
  };
  $('dsToolBar').onclick = e => {
    const b = e.target.closest('[data-dt]');
    if (!b) return;
    dsTool = b.dataset.dt;
    dsTools();
    dsSetupDraw();
  };
  $('dsToolBar').onchange = e => {
    if (e.target.id === 'dsZTsel') {
      dsZT = e.target.value;
      dsTool = 'zone';
      dsTools();
      dsSetupDraw();
    }
  };
  $('dsSelBox').onclick = e => {
    const b = e.target.closest('[data-ds]');
    if (!b || !dsSel) return;
    if (b.dataset.ds === 'del' || b.dataset.ds === 'main') {
      const it = S.items.find(i => i.id === dsSel.o);
      if (!it) return;
      commit();
      if (b.dataset.ds === 'del') {
        S.items = S.items.filter(i => i !== it);
        dsSel = null;
      } else {
        S.items.forEach(i => delete i.main);
        it.main = true;
      }
      all();
    } else if (b.dataset.ds === 'zdel') {
      dsZones().splice(dsSel.z, 1);
      dsSel = null;
      save();
    }
    dsSetupDraw();
  };
  $('dsSelBox').onchange = e => {
    if (e.target.id === 'dsSW') {
      const it = S.items.find(i => i.id === dsSel.o);
      if (!it) return;
      commit();
      it.w = clamp(+e.target.value || it.w, 40, 600);
      if (it.wid) snapWall(it, it.x, it.y);
      else placeOnSide(it, perimSide(it) || 'T', perimSide(it) === 'L' || perimSide(it) === 'R' ? it.y : it.x);
      all();
      dsSetupDraw();
    } else if (e.target.id === 'dsSZ') {
      dsZones()[dsSel.z].t = e.target.value;
      S.ds.auto = false;
      save();
      dsSetupDraw();
    }
  };
  $('dsZClear').onclick = () => {
    if (!dsZones().length) return;
    S.ds.zones = [];
    dsSel = null;
    save();
    dsSetupDraw();
  };
}

/* ---- planning inside the zones ---- */
function virtSides(r, P) {
  const W = S.room.w,
    D = S.room.d,
    walls = [...S.walls.map(w => wrect(w)).map(q => [q.x1, q.y1, q.x2, q.y2]), ...P.walls.map(w => dsWallRect(w))];
  const edge = {
    T: [r[0], r[1] - 8, r[2], r[1] + 8],
    B: [r[0], r[3] - 8, r[2], r[3] + 8],
    L: [r[0] - 8, r[1], r[0] + 8, r[3]],
    R: [r[2] - 8, r[1], r[2] + 8, r[3]]
  };
  const onRoom = { T: r[1] < 15, B: r[3] > D - 15, L: r[0] < 15, R: r[2] > W - 15 };
  return ['T', 'B', 'L', 'R'].filter(sd => {
    if (onRoom[sd]) return false;
    const e = edge[sd],
      len = sd === 'T' || sd === 'B' ? r[2] - r[0] : r[3] - r[1];
    const cov = walls.reduce((s, q) => {
      if (!dsOv(e, q, 0)) return s;
      return (
        s +
        (sd === 'T' || sd === 'B'
          ? Math.min(e[2], q[2]) - Math.max(e[0], q[0])
          : Math.min(e[3], q[3]) - Math.max(e[1], q[1]))
      );
    }, 0);
    return cov < len * 0.7;
  });
}
const dsWallRect = w => {
  const t = w.t || 12,
    hz = Math.abs(w.y1 - w.y2) < Math.abs(w.x1 - w.x2);
  return hz
    ? [Math.min(w.x1, w.x2), w.y1 - t / 2, Math.max(w.x1, w.x2), w.y1 + t / 2]
    : [w.x1 - t / 2, Math.min(w.y1, w.y2), w.x1 + t / 2, Math.max(w.y1, w.y2)];
};
/* walls + a door around an enclosed zone (bedroom, bath, study) */
function dsZoneWalls(P, z) {
  const r = z.r,
    t = 12,
    vs = virtSides(r, P);
  if (!vs.length) return;
  const ent = entDoor(),
    made = [];
  vs.forEach(sd => {
    const hz = sd === 'T' || sd === 'B',
      c = sd === 'T' ? r[1] : sd === 'B' ? r[3] : sd === 'L' ? r[0] : r[2],
      w = hz ? { x1: r[0], y1: c, x2: r[2], y2: c, t, h: 0 } : { x1: c, y1: r[1], x2: c, y2: r[3], t, h: 0 };
    const dup = P.walls.find(q => {
      const qh = Math.abs(q.y1 - q.y2) < Math.abs(q.x1 - q.x2);
      return qh === hz && Math.abs((hz ? q.y1 : q.x1) - c) < 15 && dsOv(dsWallRect(q), dsWallRect(w), -20);
    });
    if (dup) {
      if (hz) {
        dup.x1 = Math.min(dup.x1, dup.x2, w.x1);
        dup.x2 = Math.max(dup.x1, dup.x2, w.x2);
      } else {
        dup.y1 = Math.min(dup.y1, dup.y2, w.y1);
        dup.y2 = Math.max(dup.y1, dup.y2, w.y2);
      }
      P.rects.push(dsWallRect(w));
      made.push([sd, w]);
      return;
    }
    P.walls.push(w);
    P.rects.push(dsWallRect(w));
    made.push([sd, w]);
  });
  if (!made.length) return;
  /* door: on a new wall whose outside is open space (not another enclosed room), as close to the entrance as possible */
  const dw = z.t === 'bath' ? 80 : 90,
    W = S.room.w,
    D = S.room.d,
    encl = (P.encl || []).filter(q => q !== z.r),
    ex = ent ? [ent.x, ent.y] : [W / 2, D / 2];
  let best = null;
  made.forEach(([sd, w]) => {
    const hz = sd === 'T' || sd === 'B',
      a0 = hz ? w.x1 : w.y1,
      a1 = hz ? w.x2 : w.y2,
      out = { T: [0, -1], B: [0, 1], L: [-1, 0], R: [1, 0] }[sd];
    for (let p = a0 + 10 + dw / 2; p <= a1 - 10 - dw / 2; p += 10) {
      const x = hz ? p : w.x1,
        y = hz ? w.y1 : p,
        o0 = t / 2 + 2,
        band = hz
          ? [
              p - dw / 2,
              Math.min(y + out[1] * o0, y + out[1] * 90),
              p + dw / 2,
              Math.max(y + out[1] * o0, y + out[1] * 90)
            ]
          : [
              Math.min(x + out[0] * o0, x + out[0] * 90),
              p - dw / 2,
              Math.max(x + out[0] * o0, x + out[0] * 90),
              p + dw / 2
            ];
      if (band[0] < 0 || band[1] < 0 || band[2] > W || band[3] > D) continue;
      if (encl.some(q => dsOv(band, q, 1)) || P.rects.some(q => dsOv(band, q, 1))) continue;
      const c = Math.hypot(x - ex[0], y - ex[1]);
      if (!best || c < best.c) best = { c, sd, w, x, y };
    }
  });
  if (best) {
    const into = { T: [0, 1], B: [0, -1], L: [1, 0], R: [-1, 0] }[best.sd],
      dd = {
        type: z.t === 'bath' ? 'slide' : 'door',
        x: best.x,
        y: best.y,
        rot: rotOf(-into[0], -into[1]),
        w: dw,
        d: t + 2,
        pri: 1,
        wall: true
      };
    P.out.push(dd);
    dsOpening(P, { ...dd, id: -1, h: 210, elev: 0, wid: 1 });
    P.notes.push(`${ZT[z.t][0]}四周加隔間牆，門開在${SN[best.sd]}、朝向走道${ent ? '靠大門那側' : ''}`);
  } else P.notes.push(`${ZT[z.t][0]}找不到能開門又不擋路的位置，請手動加門`);
  z.inner = [
    r[0] + (vs.includes('L') ? t / 2 : 0),
    r[1] + (vs.includes('T') ? t / 2 : 0),
    r[2] - (vs.includes('R') ? t / 2 : 0),
    r[3] - (vs.includes('B') ? t / 2 : 0)
  ];
}
function dsKitchen(P, o) {
  const sides = ['T', 'B', 'L', 'R']
    .filter(s => !(P.virt || []).includes(s))
    .map(sd => ({ sd, f: sideFree(P, sd, 160, 90).len }))
    .sort((a, b) => b.f - a.f)
    .map(q => q.sd);
  let k = sides.length
    ? dsWall(P, 'kitchen', sides, { cl: 100 }) || dsWall(P, 'kitchen', sides, { cl: 90, w: 180 })
    : null;
  if (k) P.notes.push(`流理台靠${SN[k.side]}，前方留 100 cm 工作走道`);
  else {
    /* no free solid wall (windows / doors): open kitchen with the counter along the open edge, like a bar facing the living room */
    const all4 = ['T', 'B', 'L', 'R'];
    k =
      dsWall(P, 'kitchen', all4, { cl: 100, virtOK: true }) ||
      dsWall(P, 'kitchen', all4, { cl: 90, w: 180, virtOK: true });
    if (!k) return;
    P.notes.push(`牆面被窗和門佔掉了，改成開放式廚房：流理台沿著${SN[k.side]}當吧台`);
  }
  const hz = k.side === 'T' || k.side === 'B',
    al = hz ? k.x : k.y;
  for (const sg of [1, -1])
    if (dsWall(P, o.tier >= 3 ? 'fridge2' : 'fridge', [k.side], { at: al + sg * (k.w / 2 + 45), cl: 90 })) break;
  const [hx, hy] = ahead(k, -k.d / 2);
  dsPush(P, 'hood', hx, hy, k.rot, { pri: 2 });
  if (o.tier >= 2) {
    const [ux, uy] = along({ ...k, x: hx, y: hy }, k.w / 2 - 60);
    dsPush(P, 'upper', ux, uy, k.rot, { pri: 3 });
  }
  const z = P.z;
  if (o.tier >= 2 && Math.min(z[2] - z[0], z[3] - z[1]) >= 320) {
    const [ix, iy] = ahead(k, k.d / 2 + 105 + 45);
    if (dsAdd(P, 'island', ix, iy, k.rot, { pri: 2 })) P.notes.push('中島和流理台之間留約 105 cm');
  }
  dsCorner(P, 'trash', 3, o);
}
function dsBath(P, o) {
  const z = P.z,
    sides = ['T', 'B', 'L', 'R'].filter(s => !(P.virt || []).includes(s));
  const all4 = sides.length ? sides : ['T', 'B', 'L', 'R'];
  const big = Math.min(z[2] - z[0], z[3] - z[1]) >= 170 && Math.max(z[2] - z[0], z[3] - z[1]) >= 240;
  const wet =
    (big && o.tier >= 2 ? dsWall(P, 'tub', all4, { at: 'lo', cl: 60 }) : null) ||
    dsWall(P, 'shower', all4, { at: 'lo', cl: 60 });
  const bs = dsWall(P, 'basin', all4, { at: 'hi', cl: 70 }) || dsWall(P, 'pedsink', all4, { cl: 60 });
  if (bs) {
    const [mx, my] = ahead(bs, -bs.d / 2);
    dsPush(P, 'mirrorcab', mx, my, bs.rot, { pri: 2 });
  }
  const tl = dsWall(P, 'toilet', all4, { cl: 60 });
  if (wet || tl)
    P.notes.push(`衛浴：${wet ? CAT[wet.type].n + '放最裡面（乾濕分離）' : ''}${tl ? '，馬桶前留 60 cm' : ''}`);
  if (big) dsWall(P, 'washer', all4, { cl: 60, pri: 3 });
  const s = sideFree(P, all4[0], 20, 10);
  dsPush(
    P,
    'towel',
    all4[0] === 'L' ? z[0] : all4[0] === 'R' ? z[2] : s.mid,
    all4[0] === 'T' ? z[1] : all4[0] === 'B' ? z[3] : s.mid,
    0,
    { pri: 3 }
  );
}
function dsBalcony(P, o) {
  const sides = ['T', 'B', 'L', 'R'].filter(s => !(P.virt || []).includes(s)),
    all4 = sides.length ? sides : ['T', 'B', 'L', 'R'];
  const r =
    dsWall(P, 'dryrack', all4, { cl: 40 }) ||
    dsWall(P, 'dryrack', all4, { cl: 0 }) ||
    dsWall(P, 'dryrack', all4, { cl: 0, w: 110 });
  dsWall(P, 'washer', all4, { cl: 40, pri: 2, gap: 10 });
  dsCorner(P, 'plant', 3, o);
  P.notes.push(`陽台：${r ? '曬衣架靠' + SN[r.side] + '，' : ''}保留通道到陽台門`);
}
function dsEntry(P, o) {
  const sides = ['T', 'B', 'L', 'R'].filter(s => !(P.virt || []).includes(s));
  const sh = dsWall(P, 'shoe', sides.length ? sides : ['T', 'B', 'L', 'R'], { cl: 80 });
  if (sh) P.notes.push(`鞋櫃放${SN[sh.side]}，進門就能收鞋`);
  dsWall(P, 'benchE', sides, { cl: 60, pri: 2, gap: 10 });
  if (o.need.storage) dsWall(P, 'storage', sides, { cl: 70, pri: 2 });
  else dsCorner(P, 'coat', 3, o);
}
/* no 玄關 zone: still put a shoe cabinet just inside the main door */
function dsEntryAuto(P, o) {
  const d = entDoor();
  if (!d || dsZones().some(z => z.t === 'entry')) return;
  const W = S.room.w,
    D = S.room.d,
    sd = perimSide(d),
    R = 260,
    z0 = P.z,
    r =
      sd === 'T'
        ? [d.x - R, 0, d.x + R, R]
        : sd === 'B'
          ? [d.x - R, D - R, d.x + R, D]
          : sd === 'L'
            ? [0, d.y - R, R, d.y + R]
            : [W - R, d.y - R, W, d.y + R];
  P.z = [clamp(r[0], 0, W), clamp(r[1], 0, D), clamp(r[2], 0, W), clamp(r[3], 0, D)];
  const sh = dsWall(P, 'shoe', [sd, ...PERP[sd]], { cl: 80, at: sd === 'T' || sd === 'B' ? d.x : d.y, pri: 1 });
  if (sh) P.notes.push(`大門在${SN[sd]}，進門旁放鞋櫃，門前留約 1.2 m 玄關`);
  P.z = z0;
}
function dsZonePlan(P, o, zones) {
  const zs = (zones || dsZones())
    .map(z => ({ ...z, r: zRect(z) }))
    .filter(z => z.r[2] - z.r[0] >= 60 && z.r[3] - z.r[1] >= 60);
  if (!zs.length) return null;
  zs.filter(z => z.t === 'keep').forEach(z => P.keepout.push(z.r));
  const EN = ['bed', 'kid', 'study', 'bath'];
  P.encl = o.walls ? zs.filter(z => EN.includes(z.t)).map(z => z.r) : [];
  if (o.walls) zs.filter(z => EN.includes(z.t)).forEach(z => dsZoneWalls(P, z));
  const fn = {
    living: dsLiving,
    bed: (p, q) => dsBedroom(p, q, false),
    kid: (p, q) => dsBedroom(p, q, true),
    study: dsStudy,
    dining: dsDining,
    kitchen: dsKitchen,
    bath: dsBath,
    entry: dsEntry,
    balcony: dsBalcony
  };
  zs.filter(z => fn[z.t])
    .sort((a, b) => ZORDER.indexOf(a.t) - ZORDER.indexOf(b.t))
    .forEach(z => {
      P.z = z.inner || z.r;
      P.virt = virtSides(z.r, P);
      fn[z.t](P, Object.assign({}, o, { no: P.virt }));
    });
  P.virt = null;
  P.notes.unshift(`${zones ? '自動分區（由公到私）' : '依照你的分區'}：${zs.map(z => ZT[z.t][0]).join('、')}`);
  return zs;
}
/* 給 Claude 的指令：基本設定 */
function dsSetupText() {
  const ed = entDoor(),
    zs = dsZones().map(z => ({ ...z, r: zRect(z) })),
    wins = S.items.filter(i => perimSide(i) && !isDoorish(i.type));
  let t = '';
  if (ed)
    t += `大門：在${SN[perimSide(ed)]}，中心 (${ed.x},${ed.y})，寬 ${ed.w} cm；大門內側要留約 120 cm 玄關，鞋櫃放門邊\n`;
  if (wins.length)
    t += `窗戶在：${wins.map(i => SN[perimSide(i)] + '（' + i.name + '，中心 ' + i.x + ',' + i.y + '）').join('、')}\n`;
  if (zs.length)
    t +=
      '使用者指定的分區（家具必須放在對應的區域裡，用途不能改）：\n' +
      zs
        .map(
          z =>
            `- ${ZT[z.t][0]}：x ${z.r[0]}～${z.r[2]}、y ${z.r[1]}～${z.r[3]}${z.t === 'keep' ? '（保持淨空，不放家具）' : ''}`
        )
        .join('\n') +
      '\n';
  return t;
}

/* ---- 整間住宅：依大門位置自動分區（玄關→客廳→餐廚→衛浴走道→臥室） ---- */
function entAlong() {
  const W = S.room.w,
    D = S.room.d,
    long = W >= D,
    L = long ? W : D,
    ed = entDoor();
  return { long, L, Sd: long ? D : W, eu: ed ? (long ? ed.x : ed.y) : 0, ev: ed ? (long ? ed.y : ed.x) : 0, ed };
}
/* partition walls that cut a shallow strip off one end (balcony, laundry) */
function endStrips() {
  const { long, L, Sd } = entAlong(),
    res = [];
  S.walls.forEach(w => {
    const r = wrect(w),
      across = long
        ? r.x2 - r.x1 < r.y2 - r.y1 && r.y1 < 25 && r.y2 > Sd - 25
        : r.y2 - r.y1 < r.x2 - r.x1 && r.x1 < 25 && r.x2 > Sd - 25;
    if (!across) return;
    const c = long ? (r.x1 + r.x2) / 2 : (r.y1 + r.y2) / 2;
    if (c < 260) res.push({ lo: true, c, w, t: w.t || 12 });
    else if (L - c < 260) res.push({ lo: false, c, w, t: w.t || 12 });
  });
  return res;
}
function dsHomeZones(o, vi) {
  const { long, L: Lt, Sd, eu: euT } = entAlong(),
    strips = endStrips(),
    lo = strips.filter(q => q.lo).sort((a, b) => b.c - a.c)[0],
    hi = strips.filter(q => !q.lo).sort((a, b) => a.c - b.c)[0],
    A0 = lo ? lo.c + lo.t / 2 : 0,
    B0 = hi ? hi.c - hi.t / 2 : Lt,
    L = B0 - A0,
    eu = euT - A0,
    flip = eu > L / 2,
    R = (u0, v0, u1, v1, t) => {
      const a0 = flip ? [L - u1, L - u0] : [u0, u1],
        a = [a0[0] + A0, a0[1] + A0];
      return long ? { t, x1: a[0], y1: v0, x2: a[1], y2: v1 } : { t, x1: v0, y1: a[0], x2: v1, y2: a[1] };
    },
    raw = (u0, u1, t) => (long ? { t, x1: u0, y1: 0, x2: u1, y2: Sd } : { t, x1: 0, y1: u0, x2: Sd, y2: u1 });
  const extra = [];
  if (lo) extra.push(raw(0, lo.c - lo.t / 2, 'balcony'));
  if (hi) extra.push(raw(hi.c + hi.t / 2, Lt, 'balcony'));
  /* a door at the far end (balcony door in the partition, or on the outer end wall): keep a hall beside the bedroom to reach it */
  const farExit = S.items.find(i => {
    if (!isOpen(i.type) || CAT[i.type].s === 'window') return false;
    const ut = long ? i.x : i.y,
      u = flip ? L - (ut - A0) : ut - A0,
      onStrip = (lo && i.wid === lo.w.id) || (hi && i.wid === hi.w.id),
      onEnd = perimSide(i) && perimSide(i) === (long ? (flip ? 'L' : 'R') : flip ? 'T' : 'B');
    return (onStrip || onEnd) && u > L - 40;
  });
  /* windows decide which long side keeps the light for living / bedrooms; wet areas go on the other side */
  const wins = S.items.filter(i => perimSide(i) && !isDoorish(i.type)),
    sideA = long ? 'T' : 'L',
    nA = wins.filter(i => perimSide(i) === sideA).length,
    nB = wins.filter(i => perimSide(i) === (long ? 'B' : 'R')).length;
  let wetLow = nA <= nB;
  if (vi === 1) wetLow = !wetLow;
  const ed = entDoor(),
    dside = ed ? perimSide(ed) : null,
    eU = flip ? L - eu : eu,
    nb = (o.need.kids || o.ppl >= 3) && Sd >= 560 ? 2 : 1,
    study = nb === 1 && o.need.work && Sd >= 560,
    twoPriv = (nb === 2 || study) && !farExit;
  const narrow = Sd < 360;
  let Lpv = narrow
    ? 320
    : twoPriv
      ? clamp(Math.round((L * (vi === 2 ? 0.38 : 0.34)) / 10) * 10, 300, 460)
      : clamp(Math.round((L * (vi === 2 ? 0.42 : 0.38)) / 10) * 10, 300, 480);
  if (L - Lpv < (twoPriv ? 520 : 420)) Lpv = Math.max(twoPriv ? 280 : 260, L - (twoPriv ? 520 : 420));
  const Lpu = L - Lpv,
    zs = [];
  /* bath band: right before the private end; with two private rooms a full-width hall (100 cm) is kept in front of them */
  const hasBath = L >= 760 && Sd >= 280 && o.bath !== false,
    cw = twoPriv ? 100 : 0,
    bw = 220,
    bv = Math.min(240, Sd - 140),
    bu0 = Lpu - cw - bw;
  /* main door on a long wall right where the bath would be: put the wet side on the opposite wall so the door never opens into it */
  if (hasBath && dside && (long ? ['T', 'B'] : ['L', 'R']).includes(dside) && eU > bu0 - 70 && eU < Lpu + 70)
    wetLow = dside === (long ? 'B' : 'R');
  /* private end */
  let hallLow = !wetLow,
    hallV = null;
  if (farExit) {
    const ev = long ? farExit.y : farExit.x,
      hw = Math.max(95, farExit.w + 15),
      atLow = ev < Sd / 2,
      hv = atLow
        ? [0, clamp(ev + farExit.w / 2 + 10, hw, Sd - 200)]
        : [clamp(ev - farExit.w / 2 - 10, 200, Sd - hw), Sd];
    hallLow = atLow;
    hallV = atLow ? hv[1] : hv[0];
    zs.push(R(Lpu, hv[0], L, hv[1], 'keep'));
    zs.push(atLow ? R(Lpu, hv[1], L, Sd, 'bed') : R(Lpu, 0, L, hv[0], 'bed'));
  } else if (nb === 2) {
    zs.push(
      R(Lpu, 0, L, Math.round(Sd / 2), wetLow ? 'kid' : 'bed'),
      R(Lpu, Math.round(Sd / 2), L, Sd, wetLow ? 'bed' : 'kid')
    );
  } else if (study) {
    const c = Math.round(Sd * 0.6);
    zs.push(
      wetLow ? R(Lpu, Sd - c, L, Sd, 'bed') : R(Lpu, 0, L, c, 'bed'),
      wetLow ? R(Lpu, 0, L, Sd - c, 'study') : R(Lpu, c, L, Sd, 'study')
    );
  } else zs.push(R(Lpu, 0, L, Sd, 'bed'));
  let pubEnd = Lpu;
  if (hasBath && narrow) {
    /* narrow unit: the bath takes the width minus a 100 cm hall, which continues to the bedroom / balcony */
    const hv0 = hallV != null ? hallV : hallLow ? 100 : Sd - 100;
    /* keep the bath's front wall off any window on the long walls (grow the bath up to 300 cm instead) */
    const wu = wins
      .filter(i => perimSide(i) && (long ? ['T', 'B'] : ['L', 'R']).includes(perimSide(i)))
      .map(i => {
        const ut = (long ? i.x : i.y) - A0,
          u = flip ? L - ut : ut;
        return [u - i.w / 2 - 12, u + i.w / 2 + 12];
      });
    let b0 = bu0;
    for (let k = 0; k < 4; k++) {
      const hit = wu.find(q => b0 > q[0] && b0 < q[1]);
      if (!hit) break;
      b0 = Lpu - hit[0] <= 300 ? hit[0] : b0;
      if (b0 === bu0 || wu.find(q => b0 > q[0] && b0 < q[1]) === hit) break;
    }
    zs.push(hallLow ? R(b0, hv0, Lpu, Sd, 'bath') : R(b0, 0, Lpu, hv0, 'bath'));
    zs.push(hallLow ? R(b0, 0, Lpu, hv0, 'keep') : R(b0, hv0, Lpu, Sd, 'keep'));
    pubEnd = b0;
  } else if (hasBath) {
    if (cw) zs.push(R(Lpu - cw, 0, Lpu, Sd, 'keep'));
    zs.push(wetLow ? R(bu0, 0, bu0 + bw, bv, 'bath') : R(bu0, Sd - bv, bu0 + bw, Sd, 'bath'));
    /* with a full hall in front of the bedrooms, the space beside the bath can be the kitchen */
    const kt = cw && Sd - bv >= 300 && Lpu - cw - bw < 620 ? 'kitchen' : 'keep';
    zs.push(wetLow ? R(bu0, bv, bu0 + bw, Sd, kt) : R(bu0, 0, bu0 + bw, Sd - bv, kt));
    pubEnd = bu0;
  } else if (twoPriv) {
    zs.push(R(Lpu - 100, 0, Lpu, Sd, 'keep'));
    pubEnd = Lpu - 100;
  }
  /* dining + kitchen next, living at the entrance */
  if (pubEnd >= 560) {
    const du = clamp(Math.round((pubEnd * 0.4) / 10) * 10, 250, 380),
      d0 = pubEnd - du;
    if (Sd >= 460) {
      const kv = 220;
      zs.push(wetLow ? R(d0, 0, pubEnd, kv, 'kitchen') : R(d0, Sd - kv, pubEnd, Sd, 'kitchen'));
      zs.push(wetLow ? R(d0, kv, pubEnd, Sd, 'dining') : R(d0, 0, pubEnd, Sd - kv, 'dining'));
    } else zs.push(R(d0, 0, pubEnd, Sd, Sd < 360 ? 'kitchen' : 'dining'));
    zs.push(R(0, 0, d0, Sd, 'living'));
  } else if (narrow && pubEnd >= 400 && o.kitchen !== false) {
    zs.push(R(pubEnd - 200, 0, pubEnd, Sd, 'kitchen'));
    zs.push(R(0, 0, pubEnd - 200, Sd, 'living'));
  } else zs.push(R(0, 0, pubEnd, Sd, 'living'));
  return [...extra, ...zs].map(z => ({
    ...z,
    x1: Math.round(z.x1),
    y1: Math.round(z.y1),
    x2: Math.round(z.x2),
    y2: Math.round(z.y2)
  }));
}
/* where the main door looks straight into the room (until the first wall) */
function entViewBand(walls) {
  const ed = entDoor();
  if (!ed) return null;
  const f = fr_(ed),
    W = S.room.w,
    D = S.room.d,
    hz = !f[0];
  let L = Math.max(W, D);
  walls.forEach(r => {
    const band = hz
      ? [ed.x - ed.w / 2, Math.min(ed.y, ed.y + f[1] * L), ed.x + ed.w / 2, Math.max(ed.y, ed.y + f[1] * L)]
      : [Math.min(ed.x, ed.x + f[0] * L), ed.y - ed.w / 2, Math.max(ed.x, ed.x + f[0] * L), ed.y + ed.w / 2];
    if (!dsOv(band, r, 0)) return;
    const d = f[0] > 0 ? r[0] - ed.x : f[0] < 0 ? ed.x - r[2] : f[1] > 0 ? r[1] - ed.y : ed.y - r[3];
    if (d > 15) L = Math.min(L, d);
  });
  const m = 60;
  return hz
    ? [ed.x - ed.w / 2 - m, Math.min(ed.y, ed.y + f[1] * L), ed.x + ed.w / 2 + m, Math.max(ed.y, ed.y + f[1] * L)]
    : [Math.min(ed.x, ed.x + f[0] * L), ed.y - ed.w / 2 - m, Math.max(ed.x, ed.x + f[0] * L), ed.y + ed.w / 2 + m];
}
