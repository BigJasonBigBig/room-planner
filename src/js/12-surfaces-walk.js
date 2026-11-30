/* ================= Stage C：地磚、牆面下段、碰撞、點選資訊、剖切 ================= */
const fxOf = () => {
  const o = Object.assign({ tile: 60, grout: '#b8b5af', fimg: null, wh: 0, wc: '#b89c7a', wm: 'wood' }, S.fx || {});
  if (isMark(o.fimg)) o.fimg = null;
  return o;
};
function tileTex(gc) {
  const k = 'tile_' + gc;
  if (TX[k]) return TX[k];
  const [c, x] = cv(1024);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const L = 232 + ((i * 7 + j * 13) % 10);
      x.fillStyle = `rgb(${L},${L},${L})`;
      x.fillRect(i * 512, j * 512, 512, 512);
    }
  veins(x, 1024, 14, 0.05);
  x.fillStyle = gc;
  for (const p of [0, 512]) {
    x.fillRect(p - 3, 0, 6, 1024);
    x.fillRect(0, p - 3, 1024, 6);
  }
  x.fillRect(1021, 0, 3, 1024);
  x.fillRect(0, 1021, 1024, 3);
  noise(x, 1024, 5);
  return (TX[k] = tex(c));
}
function imgTex(src) {
  const k = 'img_' + src.length + '_' + src.slice(-40);
  if (TX[k]) return TX[k];
  const [c, x] = cv(1024);
  x.fillStyle = '#ddd';
  x.fillRect(0, 0, 1024, 1024);
  const t = (TX[k] = tex(c)),
    im = new Image();
  im.onload = () => {
    x.drawImage(im, 0, 0, 1024, 1024);
    t.needsUpdate = true;
    need = true;
  };
  im.src = src;
  return t;
}
function wainPieces() {
  const fx = fxOf();
  return fx.wh > 0 ? fx : null;
}
/* walk collision boxes (3D centred coords) */
function colBoxes() {
  const W = S.room.w,
    D = S.room.d,
    H = S.room.h,
    B = [];
  S.walls.forEach(w => {
    const r = wrect(w),
      hz = isH(w);
    wallPieces(w, H).forEach(([a, b, lo]) => {
      if (lo > 120) return;
      if (hz) B.push([a - W / 2, r.y1 - D / 2, b - W / 2, r.y2 - D / 2]);
      else B.push([r.x1 - W / 2, a - D / 2, r.x2 - W / 2, b - D / 2]);
    });
  });
  S.items.forEach(it => {
    if (MOUNT(it.type) !== 'f' || isOpen(it.type) || isRug(it.type) || it.h < 40) return;
    const f = fp(it);
    B.push([it.x - f.w / 2 - W / 2, it.y - f.d / 2 - D / 2, it.x + f.w / 2 - W / 2, it.y + f.d / 2 - D / 2]);
  });
  return B;
}
const RAD = 22,
  hitSet = (B, x, z) =>
    B.map((b, i) => (x > b[0] - RAD && x < b[2] + RAD && z > b[1] - RAD && z < b[3] + RAD ? i : -1)).filter(
      i => i >= 0
    ),
  hitAt = (B, x, z) => hitSet(B, x, z).length > 0;
function walkFree() {
  const B = colBoxes(),
    W = S.room.w,
    D = S.room.d;
  if (!walkCol || !hitAt(B, walk.x, walk.z)) return;
  for (let r = 20; r < Math.max(W, D); r += 20)
    for (let a = 0; a < 16; a++) {
      const x = clamp(walk.x + Math.sin((a * Math.PI) / 8) * r, -W / 2 + 25, W / 2 - 25),
        z = clamp(walk.z + Math.cos((a * Math.PI) / 8) * r, -D / 2 + 25, D / 2 - 25);
      if (!hitAt(B, x, z)) {
        walk.x = x;
        walk.z = z;
        return;
      }
    }
}
function walkTo(nx, nz) {
  const W = S.room.w,
    D = S.room.d,
    cl = (v, L) => clamp(v, -L / 2 + 25, L / 2 - 25);
  nx = cl(nx, W);
  nz = cl(nz, D);
  if (!walkCol) {
    walk.x = nx;
    walk.z = nz;
    return;
  }
  const B = colBoxes(),
    old = hitSet(B, walk.x, walk.z),
    ok = (x, z) => hitSet(B, x, z).every(i => old.includes(i));
  if (ok(nx, nz)) {
    walk.x = nx;
    walk.z = nz;
  } else if (Math.abs(nx - walk.x) > 1 && ok(nx, walk.z)) walk.x = nx;
  else if (Math.abs(nz - walk.z) > 1 && ok(walk.x, nz)) walk.z = nz;
  else {
    const n = Date.now();
    if (n - (walkTo.t || 0) > 1500) {
      walkTo.t = n;
      toast('前面有東西擋住了');
    }
  }
}
let walkCol = true,
  clipOn = false,
  clipH = 130;
function applyClip() {
  if (!R) return;
  const on = clipOn && mode !== 'walk';
  R.re.clippingPlanes = on ? [new T3.Plane(new T3.Vector3(0, -1, 0), clipH)] : [];
  $('b3c').classList.toggle('on', clipOn);
  $('clipBox').hidden = !on;
  need = true;
}
/* click in 3D → info card */
function pick3d(e) {
  if (!R) return;
  const r = R.re.domElement.getBoundingClientRect(),
    v = new T3.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1),
    rc = new T3.Raycaster();
  rc.setFromCamera(v, R.cam);
  const vis = o => {
    for (let p = o; p; p = p.parent) if (!p.visible) return false;
    return true;
  };
  const ch = clipOn && mode !== 'walk';
  const hits = rc
    .intersectObjects([R.g, R.cg], true)
    .filter(h => vis(h.object) && !h.object.userData.edge && !h.object.isLineSegments && (!ch || h.point.y <= clipH));
  for (const h of hits) {
    let o = h.object,
      iid = null,
      kind = null;
    for (let p = o; p; p = p.parent) {
      if (p.userData.iid != null) {
        iid = p.userData.iid;
        break;
      }
      if (p.userData.kind && !kind) kind = p.userData.kind;
    }
    if (iid != null) {
      const it = S.items.find(i => i.id === iid);
      if (it) {
        info3(e, it);
        return;
      }
    }
    if (kind) {
      info3(e, null, kind);
      return;
    }
  }
  $('info3').hidden = true;
}
function info3(e, it, kind) {
  const el = $('info3'),
    r = $('vw3').getBoundingClientRect();
  let h;
  if (it) {
    const c = CAT[it.type],
      gn = (GROUPS.find(g => g[0] === c.g) || ['', ''])[1];
    sel = it.id;
    selW = null;
    props();
    h = `<b>${esc(it.name)}</b><small>${gn}</small><div>寬 ${it.w} × 深 ${it.d} × 高 ${it.h} cm</div><div><i style="background:${it.color}"></i>${esc(it.note || defNote(it) || '—')}</div><div>NT$ ${(+it.price || 0).toLocaleString()}</div><div class="row"><button data-i3="edit">在平面圖編輯</button><button data-i3="x">關閉</button></div>`;
  } else {
    const k = kind === 'pwall' ? 'pwall' : kind,
      [n, note] = surfNote(k === 'pwall' ? 'pwall' : k);
    const fx = fxOf();
    h = `<b>${n}</b><div>${esc(note)}</div>${k === 'floor' && S.floor === 'tile' ? `<div>磚 ${fx.tile}×${fx.tile} cm · 填縫 <i style="background:${fx.grout}"></i></div>` : ''}${(k === 'wall' || k === 'pwall') && fx.wh > 0 ? `<div>下段 ${fx.wh} cm <i style="background:${fx.wc}"></i>${fx.wm === 'wood' ? '木作' : fx.wm === 'tile' ? '壁磚' : '油漆'}</div>` : ''}<div class="row"><button data-i3="x">關閉</button></div>`;
  }
  el.innerHTML = h;
  el.hidden = false;
  const x = clamp(e.clientX - r.left + 12, 6, r.width - 250),
    y = clamp(e.clientY - r.top + 12, 6, r.height - 170);
  el.style.left = x + 'px';
  el.style.top = y + 'px';
}
