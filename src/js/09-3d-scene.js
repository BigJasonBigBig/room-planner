function init3d() {
  if (R) return true;
  const host = $('v3');
  if (!T3) {
    host.innerHTML = '<div class="empty" style="margin:20px">3D 函式庫沒有載入成功，請重新整理頁面。</div>';
    return false;
  }
  makeTex();
  const re = new T3.WebGLRenderer({ antialias: true, alpha: true });
  re.setPixelRatio(Math.min(devicePixelRatio, 2));
  re.shadowMap.enabled = true;
  re.shadowMap.type = T3.PCFSoftShadowMap;
  re.outputEncoding = T3.sRGBEncoding;
  re.toneMapping = T3.ACESFilmicToneMapping;
  re.toneMappingExposure = 0.88;
  host.appendChild(re.domElement);
  const sc = new T3.Scene(),
    cam = new T3.PerspectiveCamera(42, 1, 5, 20000),
    g = new T3.Group(),
    cg = new T3.Group();
  const pm = new T3.PMREMGenerator(re),
    es = new T3.Scene();
  es.add(
    new T3.Mesh(
      new T3.BoxGeometry(10, 10, 10),
      new T3.MeshBasicMaterial({ color: new T3.Color(0.42, 0.4, 0.37), side: T3.BackSide })
    )
  );
  [
    [0, 4.9, 0, 6, 6, 3.2],
    [4.9, 1.2, 0, 3, 4, 2.2],
    [-4.9, 2, 1, 2.5, 3, 1.2],
    [0, 1.5, 4.9, 4, 2.5, 1.4]
  ].forEach(([x, y, z, w, h, i]) => {
    const m = new T3.Mesh(
      new T3.PlaneGeometry(w, h),
      new T3.MeshBasicMaterial({ color: new T3.Color(i, i * 0.97, i * 0.92) })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    es.add(m);
  });
  sc.environment = pm.fromScene(es, 0.04).texture;
  sc.add(new T3.HemisphereLight(0xfffaf0, 0x6b6357, 0.25));
  const dl = new T3.DirectionalLight(0xfff1dc, 1.5);
  dl.castShadow = true;
  dl.shadow.mapSize.set(2048, 2048);
  dl.shadow.bias = -0.0004;
  dl.shadow.normalBias = 0.6;
  sc.add(dl, dl.target, g, cg);
  R = { re, sc, cam, g, cg, dl, host };
  const ro = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    re.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    need = true;
  });
  ro.observe(host);
  let o = null;
  const pts = new Map();
  re.domElement.addEventListener('pointerdown', e => {
    re.domElement.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    o = { x: e.clientX, y: e.clientY, d: 0 };
  });
  re.domElement.addEventListener('pointermove', e => {
    if (!o || !pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()],
        dd = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (o.d) zoom(o.d / dd);
      o.d = dd;
      return;
    }
    const dx = e.clientX - o.x,
      dy = e.clientY - o.y;
    o.x = e.clientX;
    o.y = e.clientY;
    if (mode === 'walk') {
      walk.yaw -= dx * 0.005;
      walk.pitch = clamp(walk.pitch - dy * 0.004, -1.2, 1.2);
    } else {
      th -= dx * 0.008;
      ph = clamp(ph - dy * 0.006, 0.08, 1.5);
      if (mode === 'top') {
        mode = 'orbit';
        modeBtns();
      }
    }
    cam3();
  });
  const up = e => {
    pts.delete(e.pointerId);
    if (!pts.size) o = null;
    else if (o) o.d = 0;
  };
  re.domElement.addEventListener('pointerup', up);
  re.domElement.addEventListener('pointercancel', up);
  re.domElement.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      zoom(e.deltaY > 0 ? 1.1 : 0.9);
    },
    { passive: false }
  );
  let pk = null;
  re.domElement.addEventListener('pointerdown', e => {
    pk = { x: e.clientX, y: e.clientY, n: pts.size };
  });
  re.domElement.addEventListener('pointerup', e => {
    if (pk && pk.n <= 1 && Math.hypot(e.clientX - pk.x, e.clientY - pk.y) < 6) pick3d(e);
    else $('info3').hidden = true;
    pk = null;
  });
  (function tick() {
    if (need && tab === '3d') {
      re.render(sc, cam);
      need = false;
      schedAnno();
    }
    requestAnimationFrame(tick);
  })();
  return true;
}
function move(f) {
  walkTo(walk.x + Math.sin(walk.yaw) * f, walk.z + Math.cos(walk.yaw) * f);
  cam3();
}
function strafe(f) {
  const a = walk.yaw - Math.PI / 2;
  walkTo(walk.x + Math.sin(a) * f, walk.z + Math.cos(a) * f);
  cam3();
}
function zoom(f) {
  if (mode === 'walk') {
    move((1 - f) * 300);
    return;
  }
  const m = Math.max(S.room.w, S.room.d);
  rad = clamp(rad * f, m * 0.4, m * 4);
  cam3();
}
function cam3() {
  if (!R) return;
  const H = S.room.h,
    c = R.cam;
  if (mode === 'walk') {
    c.fov = 68;
    c.position.set(walk.x, 155, walk.z);
    c.lookAt(
      walk.x + Math.sin(walk.yaw) * Math.cos(walk.pitch),
      155 + Math.sin(walk.pitch),
      walk.z + Math.cos(walk.yaw) * Math.cos(walk.pitch)
    );
  } else {
    c.fov = 42;
    const t = new T3.Vector3(0, H * 0.22, 0);
    c.position.set(rad * Math.sin(ph) * Math.sin(th), t.y + rad * Math.cos(ph), rad * Math.sin(ph) * Math.cos(th));
    c.lookAt(t);
  }
  c.updateProjectionMatrix();
  R.re.clippingPlanes = clipOn && mode !== 'walk' ? [new T3.Plane(new T3.Vector3(0, -1, 0), clipH)] : [];
  R.cg.visible = c.position.y < H - 5 && !(clipOn && mode !== 'walk');
  R.g.children.forEach(o => {
    const n = o.userData.wn;
    if (n) o.visible = c.position.x * n[0] + c.position.z * n[1] + n[2] > 0;
  });
  need = true;
}
function modeBtns() {
  if ($('clipBox')) $('clipBox').hidden = !(clipOn && mode !== 'walk');
  ['o', 't', 'w'].forEach(k =>
    $('m3' + k).classList.toggle(
      'on',
      (mode === 'orbit' && k === 'o') || (mode === 'top' && k === 't') || (mode === 'walk' && k === 'w')
    )
  );
  $('h3').textContent = mode === 'walk' ? '拖曳環顧 · 滾輪或 W/S 前後 · A/D 左右' : '拖曳旋轉 · 滾輪縮放';
}
function setMode(m) {
  mode = m;
  const M = Math.max(S.room.w, S.room.d);
  if (m === 'top') {
    ph = 0.08;
    th = 0;
    rad = M * 1.7;
  }
  if (m === 'orbit') {
    ph = 0.95;
    th = 0.65;
    rad = M * 1.6;
  }
  if (m === 'walk') {
    walk = { x: 0, z: S.room.d / 2 - 60, yaw: Math.PI, pitch: 0.05 };
    walkFree();
  }
  if ($('info3')) $('info3').hidden = true;
  modeBtns();
  cam3();
}
$('m3o').onclick = () => setMode('orbit');
$('m3t').onclick = () => setMode('top');
$('m3w').onclick = () => setMode('walk');
$('b3c').onclick = () => {
  clipOn = !clipOn;
  if (clipOn && mode === 'walk') setMode('orbit');
  clipH = Math.min(clipH, S.room.h - 20);
  $('clipR').max = S.room.h - 10;
  $('clipR').value = clipH;
  $('clipV').textContent = clipH;
  applyClip();
  cam3();
  toast(clipOn ? '剖切：切掉 ' + clipH + ' cm 以上，看得到房間內部' : '已關閉剖切');
};
$('clipR').addEventListener('input', e => {
  clipH = +e.target.value;
  $('clipV').textContent = clipH;
  cam3();
});
$('b3k').onclick = () => {
  walkCol = !walkCol;
  $('b3k').classList.toggle('on', walkCol);
  toast(walkCol ? '漫遊碰撞：開（不會穿牆、穿家具）' : '漫遊碰撞：關（可以穿過任何東西）');
};
$('info3').addEventListener('click', e => {
  const b = e.target.closest('[data-i3]');
  if (!b) return;
  $('info3').hidden = true;
  if (b.dataset.i3 === 'edit') {
    setTab('2d');
    draw2d();
    props();
    if (mq.matches) openSheet('obj');
  }
});
$('zIn').onclick = () => zoom(0.85);
$('zOut').onclick = () => zoom(1.18);
function disposeGrp(grp) {
  const cg = new Set(Object.values(GC)),
    cm = new Set(Object.values(MC)),
    seen = new Set();
  grp.traverse(o => {
    if (o === grp) return;
    if (o.userData.edge) {
      if (o.material && !seen.has(o.material)) {
        seen.add(o.material);
        o.material.dispose();
      }
      return;
    }
    if (o.userData.shared) return;
    if (o.geometry && !cg.has(o.geometry) && !seen.has(o.geometry)) {
      seen.add(o.geometry);
      const k = 'E' + o.geometry.uuid;
      if (GC[k]) {
        GC[k].dispose();
        delete GC[k];
      }
      o.geometry.dispose();
    }
    (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(m => {
      if (!cm.has(m) && !seen.has(m)) {
        seen.add(m);
        m.dispose();
      }
    });
  });
}
function build3d() {
  if (!init3d()) return;
  const { g, cg, dl } = R,
    W = S.room.w,
    D = S.room.d,
    H = S.room.h;
  for (const grp of [g, cg]) {
    disposeGrp(grp);
    while (grp.children.length) grp.remove(grp.children[0]);
  }
  let [tk, sz, ro] = FT[S.floor],
    ft = TX[tk];
  const fx = fxOf();
  if (S.floor === 'tile') {
    ft = tileTex(fx.grout);
    sz = fx.tile * 2;
  } else if (S.floor === 'img' && fx.fimg) {
    ft = imgTex(fx.fimg);
    sz = fx.tile;
  }
  ft.repeat.set(W / sz, D / sz);
  const fl = new T3.Mesh(
    new T3.PlaneGeometry(W, D),
    new T3.MeshStandardMaterial({ color: lin(FLOORS[S.floor].c), map: ft, bumpMap: ft, bumpScale: 0.4, roughness: ro })
  );
  fl.rotation.x = -Math.PI / 2;
  fl.receiveShadow = true;
  fl.userData.kind = 'floor';
  g.add(fl);
  const wx = wainPieces(),
    wmat = wx
      ? wx.wm === 'tile'
        ? new T3.MeshStandardMaterial({ color: lin(wx.wc), map: tileTex('#d8d4cc'), roughness: 0.2 })
        : mat(wx.wc, wx.wm === 'wood' ? 'wood' : 'plain')
      : null,
    capm = wx ? mat(shade(wx.wc, -0.12), wx.wm === 'wood' ? 'wood' : 'plain') : null;
  if (wx && wx.wm === 'tile') wmat.map.repeat.set(1 / 15, 1 / 15);
  TX.wall.repeat.set(Math.max(W, D) / 150, H / 150);
  const wm = new T3.MeshStandardMaterial({ color: lin(S.wall), map: TX.wall, roughness: 0.92 }),
    bm = mat('#f6f4ef', 'plain');
  [
    [0, -D / 2, 0, W],
    [0, D / 2, Math.PI, W],
    [-W / 2, 0, Math.PI / 2, D],
    [W / 2, 0, -Math.PI / 2, D]
  ].forEach(([x, z, r, len]) => {
    const m = new T3.Mesh(new T3.PlaneGeometry(len, H), wm);
    m.position.set(x, H / 2, z);
    m.rotation.y = r;
    m.receiveShadow = true;
    m.userData.kind = 'wall';
    g.add(m);
    const sk = new T3.Mesh(new T3.PlaneGeometry(len, 9), bm);
    sk.position.set(x + Math.sin(r) * 1.2, 4.5, z + Math.cos(r) * 1.2);
    sk.rotation.y = r;
    sk.receiveShadow = true;
    g.add(sk);
    if (wx) {
      const wp = new T3.Mesh(new T3.PlaneGeometry(len, wx.wh), wmat);
      wp.position.set(x + Math.sin(r) * 0.6, wx.wh / 2, z + Math.cos(r) * 0.6);
      wp.rotation.y = r;
      wp.receiveShadow = true;
      wp.userData.kind = 'wall';
      g.add(wp);
      const cap = new T3.Mesh(rbox(len, 2.4, 2.2, 0.4), capm);
      cap.position.set(x + Math.sin(r) * 1.1, wx.wh, z + Math.cos(r) * 1.1);
      cap.rotation.y = r;
      cap.userData.kind = 'wall';
      g.add(cap);
    }
  });
  const iwm = new T3.MeshStandardMaterial({ color: lin(S.wall), roughness: 0.92 });
  S.walls.forEach(w => {
    const hz = isH(w);
    wallPieces(w, H).forEach(([a, b, lo, hi]) => {
      const L = b - a,
        hh = hi - lo;
      if (L < 0.5 || hh < 0.5) return;
      const m = new T3.Mesh(rbox(hz ? L : w.t, hh, hz ? w.t : L, 0.3), iwm);
      m.position.set(hz ? (a + b) / 2 - W / 2 : w.x1 - W / 2, (lo + hi) / 2, hz ? w.y1 - D / 2 : (a + b) / 2 - D / 2);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.kind = 'pwall';
      g.add(m);
      if (wx && lo < wx.wh) {
        const t2 = Math.min(hi, wx.wh) - lo,
          q = new T3.Mesh(rbox(hz ? L : w.t + 1.2, t2, hz ? w.t + 1.2 : L, 0.3), wmat);
        q.position.set(m.position.x, lo + t2 / 2, m.position.z);
        q.receiveShadow = true;
        q.userData.kind = 'pwall';
        g.add(q);
      }
    });
  });
  /* ceiling */
  const ct = S.ceil.type,
    cc = ct === 'none' ? '#8a8783' : S.ceil.color;
  let cm;
  if (ct === 'none') {
    TX.slab.repeat.set(W / 300, D / 300);
    cm = new T3.MeshStandardMaterial({ color: lin(cc), map: TX.slab, roughness: 0.95 });
  } else
    cm = new T3.MeshStandardMaterial({
      color: lin(cc),
      map: TX.wall,
      roughness: 0.9,
      emissive: lin('#fff1dc'),
      emissiveIntensity: ct === 'cove' ? 0.22 : 0.06
    });
  const ce = new T3.Mesh(new T3.PlaneGeometry(W, D), cm);
  ce.rotation.x = Math.PI / 2;
  ce.position.y = H;
  ce.userData.kind = 'ceil';
  cg.add(ce);
  if (ct === 'cove') {
    const bw = 45,
      bt = 18,
      rm = mat(S.ceil.color, 'plain');
    [
      [0, -D / 2 + bw / 2, W, bw],
      [0, D / 2 - bw / 2, W, bw],
      [-W / 2 + bw / 2, 0, bw, D - 2 * bw],
      [W / 2 - bw / 2, 0, bw, D - 2 * bw]
    ].forEach(([x, z, w, d]) => {
      const m = new T3.Mesh(rbox(w, bt, d, 0.6), rm);
      m.position.set(x, H - bt / 2, z);
      m.userData.kind = 'ceil';
      cg.add(m);
    });
    [
      [0, -D / 2 + bw, W - 2 * bw, 1, 0],
      [0, D / 2 - bw, W - 2 * bw, 1, 0],
      [-W / 2 + bw, 0, 1, D - 2 * bw, 1],
      [W / 2 - bw, 0, 1, D - 2 * bw, 1]
    ].forEach(([x, z, w, d]) => {
      const m = new T3.Mesh(rbox(w + 0.1, 1.2, d + 0.1, 0.3), mat('#fff3df', 'emit'));
      m.position.set(x, H - bt + 2, z);
      cg.add(m);
    });
  }
  if (ct === 'none') {
    for (let i = 1; i < 3; i++) {
      const p = new T3.Mesh(
        geo('pipe' + W, () => new T3.CylinderGeometry(4, 4, W, 16)),
        mat('#5d5b58', 'metal')
      );
      p.rotation.z = Math.PI / 2;
      p.position.set(0, H - 14 - i * 3, -D / 2 + 30 + i * 14);
      cg.add(p);
    }
  }
  /* items */
  let lights = 0;
  const elevOf = it => (MOUNT(it.type) === 'c' ? H - it.h : MOUNT(it.type) === 'w' ? it.elev : 0);
  S.items.forEach(it => {
    const sub = new T3.Group();
    parts(it).forEach(p => sub.add(mesh(p)));
    const s = CAT[it.type].s;
    const LP = {
      lamp: () => [0, it.h - 24, 0],
      cab: () => [0, it.h + 26, 0],
      pendant: () => [0, 4, 0],
      fan: () => [0, it.h - 36, 0],
      ceilLight: () => [0, -6, 0],
      track: () => [0, it.h - 18, 6],
      chandelier: () => [0, 24, 0],
      sconce: () => [0, it.h / 2, it.d * 0.4],
      arclamp: () => {
        const Rr = (it.d - 40) / 2;
        return [0, it.h - Rr - 24, it.d / 2 - 20];
      }
    };
    if (lights < 8 && LP[s]) {
      lights++;
      const pl = new T3.PointLight(0xffd29a, s === 'ceilLight' || s === 'chandelier' ? 0.7 : 0.5, 520, 1.5);
      pl.position.set(...LP[s]());
      sub.add(pl);
    }
    if (lights < 8 && s === 'down') {
      lights++;
      const sl = new T3.SpotLight(0xffe2b8, 0.7, 600, 0.75, 0.6, 1.4);
      sl.position.set(0, 0, 0);
      sl.target.position.set(0, -200, 0);
      sub.add(sl, sl.target);
    }
    sub.position.set(it.x - W / 2, elevOf(it), it.y - D / 2);
    sub.rotation.y = (-it.rot * Math.PI) / 180;
    const f = fp(it),
      ds = [it.y - f.d / 2, D - it.y - f.d / 2, it.x - f.w / 2, W - it.x - f.w / 2],
      mi = ds.indexOf(Math.min(...ds));
    if (!it.wid && (MOUNT(it.type) === 'w' || (MOUNT(it.type) === 'f' && it.h >= 120 && ds[mi] <= 3)))
      sub.userData.wn = [
        [0, 1, D / 2],
        [0, -1, D / 2],
        [1, 0, W / 2],
        [-1, 0, W / 2]
      ][mi];
    sub.userData.iid = it.id;
    g.add(sub);
  });
  if (V3.line) addEdges();
  const M = Math.max(W, D);
  dl.position.set(W * 0.45, H * 2.4, D * 0.7);
  dl.target.position.set(0, 0, 0);
  Object.assign(dl.shadow.camera, { left: -M, right: M, top: M, bottom: -M, near: 10, far: M * 6 });
  dl.shadow.camera.updateProjectionMatrix();
  if (mode === 'walk') {
    walk.x = clamp(walk.x, -W / 2 + 25, W / 2 - 25);
    walk.z = clamp(walk.z, -D / 2 + 25, D / 2 - 25);
  }
  cam3();
}
function setTab(t) {
  tab = t;
  if ($('info3')) $('info3').hidden = true;
  if (t !== '2d') $('ctx').hidden = true;
  $('t2').classList.toggle('on', t === '2d');
  $('t3').classList.toggle('on', t === '3d');
  $('vw2').hidden = t !== '2d';
  $('vw3').hidden = t !== '3d';
  if (t === '3d') {
    build3d();
    modeBtns();
    need = true;
  }
}
$('t2').onclick = () => setTab('2d');
$('t3').onclick = () => setTab('3d');
