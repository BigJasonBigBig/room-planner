/* ================= 我的家具：AI 生成 & GLB 模型 ================= */
const LIBKEY = 'room-planner-lib',
  EX = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/',
  GLBC = {},
  GLBP = {},
  AIC = {};
let LIB = {};
function libSave() {
  try {
    localStorage.setItem(LIBKEY, JSON.stringify(LIB));
  } catch (e) {
    toast('瀏覽器空間不足，我的家具沒有存好');
  }
}
const LIBOK = k => /^u_[a-z0-9]+$/i.test(k),
  IMGOK = v => v == null || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
function libClean(d) {
  if (!d || typeof d !== 'object') return null;
  d.n = String(d.n || '自訂家具').slice(0, 40);
  ['w', 'd', 'h', 'p'].forEach(k => (d[k] = Math.max(0, +d[k] || 0)));
  if (!d.w || !d.d || !d.h) return null;
  if (!IMGOK(d.thumb)) delete d.thumb;
  if (!IMGOK(d.top)) delete d.top;
  if (d.gid && !/^g[a-z0-9]+$/i.test(d.gid)) return null;
  if (d.parts && !Array.isArray(d.parts)) return null;
  return d;
}
function libReg(k, d) {
  if (!LIBOK(k) || !(d = libClean(d))) return;
  LIB[k] = d;
  CAT[k] = { n: d.n, g: 'custom', w: d.w, d: d.d, h: d.h, p: d.p || 0, k: d.k || 'wood', s: 'custom', m: 'f', e: 0 };
  Object.keys(AIC).forEach(x => {
    if (x.startsWith(k + '|')) delete AIC[x];
  });
}
function libInit() {
  try {
    const o = JSON.parse(localStorage.getItem(LIBKEY) || '{}');
    for (const k in o) libReg(k, o[k]);
  } catch (e) {}
}
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('room-planner', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('glb');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbDo(mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => {
    const t = db.transaction('glb', mode),
      q = fn(t.objectStore('glb'));
    t.oncomplete = () => res(q && q.result);
    t.onerror = () => rej(t.error);
  });
}
const idbPut = (k, v) => idbDo('readwrite', s => s.put(v, k)),
  idbGet = k => idbDo('readonly', s => s.get(k)),
  idbDel = k => idbDo('readwrite', s => s.delete(k));
const b64 = buf => {
  const a = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768));
  return btoa(s);
};
const unb64 = s => {
  const b = atob(s),
    a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a.buffer;
};

/* ---- AI parts → 3D ---- */
const AIM = {
  wood: 'wood',
  fabric: 'fabric',
  leather: 'plain',
  metal: 'metal',
  glass: 'glass',
  stone: 'stone',
  marble: 'stone',
  ceramic: 'ceramic',
  mirror: 'mirror',
  light: 'emit',
  emit: 'emit',
  plastic: 'plain',
  plain: 'plain',
  screen: 'screen'
};
function flipWinding(g) {
  if (g.index) {
    const a = g.index.array;
    for (let i = 0; i < a.length; i += 3) {
      const t = a[i + 1];
      a[i + 1] = a[i + 2];
      a[i + 2] = t;
    }
    return;
  }
  for (const k in g.attributes) {
    const at = g.attributes[k],
      n = at.itemSize,
      a = at.array;
    for (let i = 0; i + 2 < at.count; i += 3)
      for (let j = 0; j < n; j++) {
        const t = a[(i + 1) * n + j];
        a[(i + 1) * n + j] = a[(i + 2) * n + j];
        a[(i + 2) * n + j] = t;
      }
  }
}
function extGeo(pts, depth, ax) {
  const sh = new T3.Shape(pts.map(p => new T3.Vector2(+p[0], +p[1]))),
    g = new T3.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 16 });
  const B = {
      y: [
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0]
      ],
      z: [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
      ],
      x: [
        [0, 0, 1],
        [0, 1, 0],
        [1, 0, 0]
      ]
    }[ax] || [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0]
    ],
    m = new T3.Matrix4().makeBasis(...B.map(v => new T3.Vector3(...v)));
  g.applyMatrix4(m);
  if (m.determinant() < 0) flipWinding(g);
  g.computeVertexNormals();
  return g;
}
function aiMesh(q, tint) {
  const c = !q.c || q.c === 'main' ? tint || '#b9b2a6' : q.c,
    ax = q.axis || 'y',
    R2 = Math.PI / 180;
  let geo;
  switch (q.t) {
    case 'box': {
      const s = q.s || [10, 10, 10];
      geo = rbox(+s[0] || 1, +s[1] || 1, +s[2] || 1, q.r != null ? +q.r : Math.min(0.6, Math.min(...s) / 8));
      break;
    }
    case 'cyl':
    case 'cone': {
      const h = +q.h || 10,
        r = +q.r || 5,
        rb = q.rb != null ? +q.rb : r,
        rt = q.rt != null ? +q.rt : q.t === 'cone' ? 0 : r;
      geo = new T3.CylinderGeometry(rt, rb, h, Math.max(rt, rb) > 30 ? 48 : 24);
      if (ax === 'x') geo.rotateZ(-Math.PI / 2);
      else if (ax === 'z') geo.rotateX(Math.PI / 2);
      break;
    }
    case 'sph': {
      const r = +q.r || 5,
        s = q.s || [r * 2, r * 2, r * 2];
      geo = new T3.SphereGeometry(1, 28, 18);
      geo.scale(s[0] / 2, s[1] / 2, s[2] / 2);
      break;
    }
    case 'torus': {
      geo = new T3.TorusGeometry(+q.R || 10, +q.r || 1, 12, 48);
      if (ax === 'y') geo.rotateX(Math.PI / 2);
      else if (ax === 'x') geo.rotateY(Math.PI / 2);
      break;
    }
    case 'ext': {
      if (!Array.isArray(q.pts) || q.pts.length < 3) return new T3.Group();
      geo = extGeo(q.pts, +q.depth || 2, ax);
      break;
    }
    default:
      return new T3.Group();
  }
  let mt = mat(c, AIM[q.m] || 'plain');
  if (q.o != null && q.o < 1) {
    mt = mt.clone();
    mt.transparent = true;
    mt.opacity = Math.max(0.05, +q.o);
    mt.depthWrite = false;
  }
  const me = new T3.Mesh(geo, mt),
    p = q.p || [0, 0, 0];
  me.position.set(+p[0] || 0, +p[1] || 0, +p[2] || 0);
  if (q.rot) me.rotation.set((+q.rot[0] || 0) * R2, (+q.rot[1] || 0) * R2, (+q.rot[2] || 0) * R2);
  me.castShadow = !(q.o < 1);
  me.receiveShadow = true;
  me.userData.pn = q.n;
  return me;
}
function aiBuild(parts, tint) {
  const g = new T3.Group();
  (parts || []).forEach(q => {
    try {
      g.add(aiMesh(q, tint));
    } catch (e) {}
  });
  return g;
}
function aiObj(k, d, tint) {
  const key = k + '|' + tint;
  if (!AIC[key]) {
    const g = aiBuild(d.parts, tint);
    g.traverse(o => (o.userData.shared = 1));
    g.userData.nat = [d.w, d.d, d.h];
    AIC[key] = g;
  }
  return AIC[key].clone();
}
/* AI_3D建模 model.json（mm、Z 朝上、+Y 朝後）→ 本程式（cm、Y 朝上、+Z 朝前） */
function fromAI3D(o) {
  const P = [],
    k = 0.1,
    mv = q => {
      const p = q.pos || [0, 0, 0];
      return [p[0] * k, p[2] * k, -p[1] * k];
    };
  (o.parts || []).forEach(q => {
    const c = q.color,
      m = q.metalness > 0.5 ? 'metal' : q.opacity < 1 ? 'glass' : 'plain',
      base = { n: q.name, c, m, o: q.opacity < 1 && q.opacity > 0.3 ? q.opacity : undefined },
      rot = q.rot ? [q.rot[0] || 0, q.rot[2] || 0, -(q.rot[1] || 0)] : undefined,
      ax = { z: 'y', y: 'z', x: 'x' }[q.axis || 'z'];
    if (q.type === 'box') {
      const s = q.size || [100, 100, 100];
      P.push({ ...base, t: 'box', s: [s[0] * k, s[2] * k, s[1] * k], p: mv(q), rot });
    } else if (q.type === 'cylinder' || q.type === 'cone') {
      P.push({
        ...base,
        t: 'cyl',
        r: (q.radius || 0) * k,
        rt: q.type === 'cone' ? (q.radiusTop || 0) * k : q.radiusTop != null ? q.radiusTop * k : undefined,
        rb: q.radiusBottom != null ? q.radiusBottom * k : undefined,
        h: (q.height || 10) * k,
        axis: ax,
        p: mv(q),
        rot
      });
    } else if (q.type === 'sphere') P.push({ ...base, t: 'sph', r: (q.radius || 10) * k, p: mv(q), rot });
    else if (q.type === 'extrude' && q.points) {
      const a = q.axis || 'z',
        d = (q.depth || 10) * k,
        p = mv(q);
      if (a === 'z')
        P.push({ ...base, t: 'ext', axis: 'y', depth: d, p, pts: q.points.map(v => [v[0] * k, -v[1] * k]), rot });
      else if (a === 'y')
        P.push({
          ...base,
          t: 'ext',
          axis: 'z',
          depth: d,
          p: [p[0], p[1], p[2] - d],
          pts: q.points.map(v => [v[0] * k, v[1] * k]),
          rot
        });
      else P.push({ ...base, t: 'ext', axis: 'x', depth: d, p, pts: q.points.map(v => [-v[0] * k, v[1] * k]), rot });
    }
  });
  const sz = o.aiSize || {};
  return {
    name: o.name,
    w: (sz.L || o.length || 0) * k,
    d: (sz.W || o.width || 0) * k,
    h: (sz.H || o.height || 0) * k,
    parts: P
  };
}
function parseAI(txt) {
  const a = txt.indexOf('{'),
    b = txt.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('找不到 JSON');
  let o = JSON.parse(txt.slice(a, b + 1));
  if (o.models && !o.parts) {
    const ks = Object.keys(o.models);
    o = { name: ks[0], ...o.models[ks[0]] };
  }
  if (o.model && o.model.parts) o = { name: o.name, ...o.model, aiSize: o.aiSize || o.model.aiSize };
  if (!Array.isArray(o.parts) || !o.parts.length) throw new Error('JSON 裡沒有 parts 零件');
  if (o.parts.some(q => q.type && !q.t)) o = fromAI3D(o);
  const parts = o.parts.slice(0, 800),
    g = aiBuild(parts, '#b9b2a6');
  g.updateMatrixWorld(true);
  const bx = new T3.Box3().setFromObject(g);
  if (bx.isEmpty()) throw new Error('零件都無法辨識');
  const c = bx.getCenter(new T3.Vector3()),
    sz = bx.getSize(new T3.Vector3()),
    dx = -c.x,
    dy = -bx.min.y,
    dz = -c.z;
  parts.forEach(q => {
    const p = q.p || [0, 0, 0];
    q.p = [+((+p[0] || 0) + dx).toFixed(2), +((+p[1] || 0) + dy).toFixed(2), +((+p[2] || 0) + dz).toFixed(2)];
  });
  return {
    name: o.name || '',
    w: Math.max(1, Math.round(sz.x)),
    d: Math.max(1, Math.round(sz.z)),
    h: Math.max(1, Math.round(sz.y)),
    parts,
    sw: o.w,
    sd: o.d,
    sh: o.h
  };
}

/* ---- GLB ---- */
async function parseGLB(buf) {
  if (!T3.GLTFLoader) await loadScript(EX + 'loaders/GLTFLoader.js');
  return new Promise((res, rej) => new T3.GLTFLoader().parse(buf, '', res, rej));
}
function normGLB(scene, o) {
  const root = new T3.Group(),
    mid = new T3.Group(),
    inner = new T3.Group();
  inner.add(scene);
  if (o.zup) inner.rotation.x = -Math.PI / 2;
  mid.add(inner);
  mid.rotation.y = ((o.rot || 0) * Math.PI) / 180;
  mid.scale.setScalar(o.unit || 1);
  root.add(mid);
  const kill = [];
  scene.traverse(m => {
    if (m.isLight || m.isCamera) kill.push(m);
    if (m.isMesh) {
      m.castShadow = m.receiveShadow = true;
    }
  });
  kill.forEach(m => m.parent && m.parent.remove(m));
  root.updateMatrixWorld(true);
  const b = new T3.Box3().setFromObject(root),
    c = b.getCenter(new T3.Vector3()),
    s = b.getSize(new T3.Vector3());
  mid.position.set(-c.x, -b.min.y, -c.z);
  root.userData.nat = [s.x || 1, s.z || 1, s.y || 1];
  root.traverse(o => (o.userData.shared = 1));
  return root;
}
function glbObj(d) {
  const c = GLBC[d.gid];
  if (c) return c.clone();
  ensureGLB(d);
  const g = new T3.Group(),
    m = new T3.Mesh(
      new T3.BoxGeometry(d.w, d.h, d.d),
      new T3.MeshStandardMaterial({ color: 0xaab8c6, transparent: true, opacity: 0.45 })
    );
  m.position.y = d.h / 2;
  g.add(m);
  g.userData.nat = [d.w, d.d, d.h];
  return g;
}
async function ensureGLB(d) {
  if (GLBC[d.gid] || GLBP[d.gid]) return;
  GLBP[d.gid] = 1;
  try {
    const buf = await idbGet(d.gid);
    if (!buf) throw 0;
    const gl = await parseGLB(buf);
    GLBC[d.gid] = normGLB(gl.scene, d);
    if (tab === '3d') build3d();
  } catch (e) {
    toast('「' + d.n + '」的 3D 模型讀不到，請重新匯入');
  } finally {
    delete GLBP[d.gid];
  }
}
function customParts(it) {
  const d = LIB[it.type];
  if (!d) return [B(0, it.h / 2, 0, it.w, it.h, it.d, it.color, 'plain', 1)];
  return [
    {
      k: 'obj',
      x: 0,
      y: 0,
      z: 0,
      make: () => {
        const o = d.src === 'glb' ? glbObj(d) : aiObj(it.type, d, it.color),
          n = o.userData.nat || [d.w, d.d, d.h];
        o.scale.set(it.w / n[0], it.h / n[2], it.d / n[1]);
        return o;
      }
    }
  ];
}
function customSym(it, fs) {
  const q = LIB[it.type],
    L = -it.w / 2,
    T = -it.d / 2;
  return q && q.top
    ? `<rect x="${L}" y="${T}" width="${it.w}" height="${it.d}" fill="#ffffff" fill-opacity=".35"/><image href="${q.top}" x="${L}" y="${T}" width="${it.w}" height="${it.d}" preserveAspectRatio="none"/>`
    : `<rect x="${L}" y="${T}" width="${it.w}" height="${it.d}" rx="3" fill="${it.color}" stroke="#00000050"/>`;
}

/* ---- 小型離屏渲染：縮圖、俯視圖、預覽 ---- */
let MR = null;
function miniR() {
  if (MR) return MR;
  const re = new T3.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  re.outputEncoding = T3.sRGBEncoding;
  re.toneMapping = T3.ACESFilmicToneMapping;
  re.toneMappingExposure = 1.05;
  re.setPixelRatio(1);
  const sc = new T3.Scene();
  sc.add(new T3.HemisphereLight(0xffffff, 0x8d8576, 0.85));
  const d1 = new T3.DirectionalLight(0xffffff, 0.95);
  d1.position.set(1, 2.2, 1.6);
  const d2 = new T3.DirectionalLight(0xfff4e6, 0.4);
  d2.position.set(-1.6, 0.8, -1);
  sc.add(d1, d2);
  return (MR = { re, sc });
}
function shot(obj, W, H, o = {}) {
  const { re, sc } = miniR();
  if (R && R.sc && R.sc.environment) sc.environment = R.sc.environment;
  re.setSize(W, H, false);
  sc.add(obj);
  obj.updateMatrixWorld(true);
  const b = new T3.Box3().setFromObject(obj),
    c = b.getCenter(new T3.Vector3()),
    s = b.getSize(new T3.Vector3());
  let cam;
  if (o.top) {
    cam = new T3.OrthographicCamera(-s.x / 2, s.x / 2, s.z / 2, -s.z / 2, 1, s.y * 3 + 200);
    cam.up.set(0, 0, -1);
    cam.position.set(c.x, b.max.y + 60, c.z);
    cam.lookAt(c.x, b.min.y, c.z);
  } else {
    const r = Math.max(s.x, s.y, s.z, 1),
      a = o.a != null ? o.a : 0.62,
      e = o.e != null ? o.e : 0.42,
      dist = r * (o.z || 2.25);
    cam = new T3.PerspectiveCamera(30, W / H, 1, r * 30);
    cam.position.set(
      c.x + Math.sin(a) * Math.cos(e) * dist,
      c.y + Math.sin(e) * dist,
      c.z + Math.cos(a) * Math.cos(e) * dist
    );
    cam.lookAt(c);
  }
  re.render(sc, cam);
  sc.remove(obj);
  return re.domElement.toDataURL('image/png');
}
function topW(d) {
  const m = Math.max(d.w, d.d);
  return [Math.max(8, Math.round((220 * d.w) / m)), Math.max(8, Math.round((220 * d.d) / m))];
}
function makeImgs(obj, d) {
  const [tw, th] = topW(d);
  return { thumb: shot(obj, 150, 110), top: shot(obj, tw, th, { top: 1 }) };
}

/* ---- AI 生成家具對話框 ---- */
const AIX = {
  name: '圓角邊几',
  w: 50,
  d: 40,
  h: 55,
  parts: [
    { n: '桌面', t: 'box', s: [50, 3, 40], p: [0, 53.5, 0], r: 1.2, c: 'main', m: 'wood' },
    { n: '下層板', t: 'box', s: [44, 2, 34], p: [0, 14, 0], r: 0.6, c: 'main', m: 'wood' },
    ...[
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ].map(([x, z], i) => ({
      n: '桌腳' + (i + 1),
      t: 'cyl',
      rt: 1.4,
      rb: 1,
      h: 52,
      p: [x * 21, 26, z * 16],
      c: '#2b2b2b',
      m: 'metal'
    })),
    { n: '把手抽屜', t: 'box', s: [40, 10, 2], p: [0, 46, 19.5], c: 'main', m: 'wood' },
    { n: '把手', t: 'cyl', r: 0.6, h: 12, axis: 'x', p: [0, 46, 21], c: '#c9a56a', m: 'metal' }
  ]
};
let aiCur = null,
  aiEditKey = null,
  aiAng = 0.62;
function aiPrompt() {
  const n = $('aiN').value.trim() || '家具',
    ds = $('aiD').value.trim() || '（請依名稱設計常見款式）',
    w = +$('aiW').value || 100,
    d = +$('aiDd').value || 50,
    h = +$('aiH').value || 80;
  return `請幫我設計一件室內家具的 3D 模型，只回傳一段 JSON（不要任何說明文字）。
家具：${n}
描述：${ds}
外尺寸：寬 ${w} cm × 深 ${d} cm × 高 ${h} cm

座標規則（單位 cm）：原點在家具底部正中央；x 向右（寬）、y 向上（高）、z 向前（家具正面朝 +z，也就是人坐或站的那一側）。

JSON 格式：{"name":"${n}","w":${w},"d":${d},"h":${h},"parts":[零件…]}
零件種類（p 是零件中心 [x,y,z]；ext 的 p 是輪廓原點）：
- 方塊 {"t":"box","s":[寬,高,深],"p":[x,y,z],"r":圓角半徑}
- 圓柱 {"t":"cyl","r":半徑,"h":長度,"axis":"y","p":[x,y,z]}（axis 可為 y 直立、x 左右、z 前後；上下不同粗細用 "rt"/"rb"）
- 圓錐 {"t":"cone","rb":底半徑,"rt":頂半徑,"h":高,"axis":"y","p":[x,y,z]}
- 球／橢球 {"t":"sph","s":[寬,高,深],"p":[x,y,z]}
- 圓環 {"t":"torus","R":環半徑,"r":管半徑,"axis":"y","p":[x,y,z]}
- 擠出 {"t":"ext","pts":[[a,b],…],"depth":厚度,"axis":"y","p":[x,y,z]}：axis y＝俯視輪廓 (x,z) 往上長；z＝正視輪廓 (x,y) 往前長；x＝側視輪廓 (z,y) 往右長
共同欄位："c":"#RRGGBB" 顏色（家具主色請寫 "main"，之後可以在程式裡換色）、"m":材質（wood、fabric、leather、metal、glass、stone、ceramic、mirror、plastic、light）、"rot":[x°,y°,z°] 旋轉、"o":透明度 0～1、"n":零件中文名稱

要求：零件約 20～150 個；零件彼此接合、不能懸空；比例寫實，盡量做出細節（例如把手、縫線、門片分割、腳墊、抱枕）；最外圍尺寸要符合上面的寬深高。`;
}
function aiShow() {
  const im = $('aiImg'),
    info = $('aiInfo');
  if (!aiCur) {
    im.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    info.textContent = '貼上 JSON 後按「預覽」';
    return;
  }
  const g = aiBuild(aiCur.parts, '#b9b2a6');
  im.src = shot(g, 360, 280, { a: aiAng });
  info.textContent =
    `${aiCur.parts.length} 個零件 · 實際外尺寸 ${aiCur.w}×${aiCur.d}×${aiCur.h} cm` +
    (aiCur.sw && Math.abs(aiCur.sw - aiCur.w) > aiCur.w * 0.15 ? '（和要求的寬度差比較多，加入後可以再調）' : '');
}
function aiPreview() {
  try {
    aiCur = parseAI($('aiJ').value);
    if (aiCur.name && !$('aiN').value.trim()) $('aiN').value = aiCur.name;
    aiShow();
  } catch (e) {
    aiCur = null;
    aiShow();
    $('aiInfo').textContent = '看不懂這段內容：' + (e.message || 'JSON 格式錯誤');
  }
}
function openAI(key) {
  aiEditKey = key || null;
  const d = key && LIB[key];
  $('aiN').value = d ? d.n : '';
  $('aiD').value = d ? d.desc || '' : '';
  $('aiW').value = d ? d.w : 120;
  $('aiDd').value = d ? d.d : 50;
  $('aiH').value = d ? d.h : 75;
  $('aiP').value = d ? d.p || 0 : 0;
  $('aiJ').value = d ? JSON.stringify({ name: d.n, w: d.w, d: d.d, h: d.h, parts: d.parts }) : '';
  aiCur = null;
  $('aiAdd').textContent = d ? '更新這款家具' : '加入我的家具';
  if (d) aiPreview();
  else aiShow();
  if (mq.matches) openSheet(null);
  try {
    $('aiDlg').showModal();
  } catch (e) {
    $('aiDlg').setAttribute('open', '');
  }
}
function aiAdd() {
  if (!aiCur) aiPreview();
  if (!aiCur) {
    toast('請先貼上 Claude 回覆的 JSON');
    return;
  }
  const k = aiEditKey || 'u_a' + Date.now().toString(36),
    d = {
      n: $('aiN').value.trim() || aiCur.name || 'AI 家具',
      desc: $('aiD').value.trim(),
      w: aiCur.w,
      d: aiCur.d,
      h: aiCur.h,
      p: +$('aiP').value || 0,
      src: 'ai',
      parts: aiCur.parts
    };
  const g = aiBuild(d.parts, '#b9b2a6');
  g.userData.nat = [d.w, d.d, d.h];
  Object.assign(d, makeImgs(g, d));
  libReg(k, d);
  libSave();
  $('aiDlg').close();
  $('q').value = '';
  drawCat();
  if (aiEditKey) {
    S.items.forEach(i => {
      if (i.type === k) i.name = d.n;
    });
    all();
    toast('已更新「' + d.n + '」');
  } else {
    if (tab !== '2d') setTab('2d');
    addItem(k, S.room.w / 2, S.room.d / 2);
  }
}

/* ---- GLB 匯入對話框 ---- */
let gi = null;
async function glbPick(f) {
  if (!f) return;
  toast('讀取模型中…');
  try {
    const buf = await f.arrayBuffer(),
      gl = await parseGLB(buf),
      ex = (((gl.parser && gl.parser.json.scenes) || [])[0] || {}).extras || {},
      ai = ex.ai3d;
    gi = { buf, gl, zup: false, rot: 0, ai3d: ai };
    const raw = normGLB(gl.scene, { unit: 1, zup: false }).userData.nat,
      mx = Math.max(...raw);
    gi.auto = mx <= 12 ? 100 : mx >= 900 ? 0.1 : 1;
    $('glN').value = (ai && ai.name) || f.name.replace(/\.(glb|gltf)$/i, '');
    $('glU').value = 'auto';
    $('glZ').checked = gi.zup;
    $('glP').value = 0;
    glShow();
    if (mq.matches) openSheet(null);
    try {
      $('glDlg').showModal();
    } catch (e) {
      $('glDlg').setAttribute('open', '');
    }
  } catch (e) {
    console.warn(e);
    toast('無法讀取這個模型（請用 .glb 檔；Draco 壓縮格式不支援）');
  }
}
function glOpts() {
  const u = $('glU').value;
  return { unit: u === 'auto' ? gi.auto : +u, zup: $('glZ').checked, rot: gi.rot };
}
function glShow() {
  const o = glOpts(),
    obj = normGLB(gi.gl.scene, o),
    n = obj.userData.nat;
  gi.obj = obj;
  gi.o = o;
  $('glImg').src = shot(obj, 360, 280);
  $('glInfo').textContent =
    `尺寸 寬 ${Math.round(n[0])} × 深 ${Math.round(n[1])} × 高 ${Math.round(n[2])} cm` +
    ($('glU').value === 'auto'
      ? `（自動判斷單位：${{ 100: '公尺', 1: '公分', 0.1: '公釐' }[gi.auto] || '公分'}）`
      : '') +
    (gi.ai3d ? ' · 來自 AI_3D建模' : '');
}
async function glAdd() {
  if (!gi || !gi.obj) return;
  const gid = 'g' + Date.now().toString(36);
  try {
    await idbPut(gid, gi.buf);
  } catch (e) {
    toast('瀏覽器不允許儲存模型檔，無法加入');
    return;
  }
  const n = gi.obj.userData.nat,
    d = {
      n: $('glN').value.trim() || '3D 模型',
      w: Math.max(1, Math.round(n[0])),
      d: Math.max(1, Math.round(n[1])),
      h: Math.max(1, Math.round(n[2])),
      p: +$('glP').value || 0,
      src: 'glb',
      gid,
      ...gi.o
    };
  GLBC[gid] = gi.obj;
  Object.assign(d, makeImgs(gi.obj, d));
  const k = 'u_' + gid;
  libReg(k, d);
  libSave();
  $('glDlg').close();
  gi = null;
  $('q').value = '';
  drawCat();
  if (tab !== '2d') setTab('2d');
  addItem(k, S.room.w / 2, S.room.d / 2);
}
function libDel(k) {
  const d = LIB[k];
  if (!d) return;
  if (!confirm('從「我的家具」刪除「' + d.n + '」？平面圖上用到它的物件也會一起移除。')) return;
  commit();
  S.items = S.items.filter(i => i.type !== k);
  delete LIB[k];
  delete CAT[k];
  libSave();
  if (d.gid) {
    delete GLBC[d.gid];
    idbDel(d.gid).catch(() => {});
  }
  sel = null;
  drawCat();
  all();
  toast('已刪除「' + d.n + '」');
}
function cuAct(a) {
  if (a === 'ai') openAI();
  else if (a === 'glb') $('glbFile').click();
}

/* ---- 專案檔帶著自訂家具 ---- */
async function projOut() {
  const o = JSON.parse(JSON.stringify(S)),
    used = [...new Set(S.items.map(i => i.type).filter(t => LIB[t]))];
  o.lib = {};
  o.glbs = {};
  for (const k of used) {
    o.lib[k] = LIB[k];
    const g = LIB[k].gid;
    if (g && !o.glbs[g]) {
      try {
        const b = await idbGet(g);
        if (b) o.glbs[g] = b64(b);
      } catch (e) {}
    }
  }
  return o;
}
async function projIn(o) {
  if (o.glbs)
    for (const g in o.glbs) {
      if (!/^g[a-z0-9]+$/i.test(g)) continue;
      try {
        await idbPut(g, unb64(o.glbs[g]));
      } catch (e) {}
    }
  delete o.glbs;
  return o;
}
function libFromProj(o) {
  if (o.lib) {
    let n = 0;
    for (const k in o.lib)
      if (!LIB[k] && o.lib[k] && o.lib[k].n) {
        libReg(k, o.lib[k]);
        n++;
      }
    if (n) libSave();
  }
  delete o.lib;
}

/* ---- 匯出整個空間 GLB ---- */
async function exportGLB() {
  if (tab !== '3d') setTab('3d');
  if (!R) return;
  build3d();
  toast('正在產生 GLB…');
  try {
    if (!T3.GLTFExporter) await loadScript(EX + 'exporters/GLTFExporter.js');
  } catch (e) {
    toast('匯出元件載入失敗，請確認網路');
    return;
  }
  const root = new T3.Group();
  root.name = '居家空間規劃';
  [R.g, R.cg].forEach(gr => root.add(gr.clone(true)));
  const kill = [];
  root.traverse(o => {
    if (o.isLight || o.isLineSegments || o.isLine || o.isSprite || o.userData.edge) kill.push(o);
  });
  kill.forEach(o => o.parent && o.parent.remove(o));
  root.scale.setScalar(0.01);
  root.updateMatrixWorld(true);
  try {
    new T3.GLTFExporter().parse(
      root,
      r => download(`居家空間規劃_${new Date().toISOString().slice(0, 10)}.glb`, r, 'model/gltf-binary'),
      { binary: true, maxTextureSize: 1024 }
    );
  } catch (e) {
    console.warn(e);
    toast('匯出 GLB 失敗');
  }
}

$('aiCopy').onclick = async () => {
  const t = aiPrompt();
  try {
    await navigator.clipboard.writeText(t);
    toast('已複製，貼給 Claude 就可以');
  } catch (e) {
    $('aiJ').value = t;
    $('aiJ').select();
    toast('請手動複製下面的文字');
  }
};
$('aiOpen').onclick = () => window.open('https://claude.ai/new?q=' + encodeURIComponent(aiPrompt()), '_blank');
$('aiPrev').onclick = aiPreview;
$('aiEx').onclick = () => {
  $('aiJ').value = JSON.stringify(AIX, null, 1);
  if (!$('aiN').value.trim()) $('aiN').value = AIX.name;
  aiPreview();
};
$('aiAdd').onclick = aiAdd;
$('aiClose').onclick = () => $('aiDlg').close();
$('aiJ').addEventListener('paste', () => setTimeout(aiPreview, 30));
['aiImg', 'glImg'].forEach(id => {
  let px = null;
  const el = $(id);
  el.addEventListener('pointerdown', e => {
    px = e.clientX;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointerup', () => (px = null));
  el.addEventListener('pointermove', e => {
    if (px == null) return;
    const dx = e.clientX - px;
    if (Math.abs(dx) < 4) return;
    px = e.clientX;
    if (id === 'aiImg') {
      if (!aiCur) return;
      aiAng -= dx * 0.012;
      aiShow();
    } else if (gi && gi.obj) {
      gi.ang = (gi.ang != null ? gi.ang : 0.62) - dx * 0.012;
      el.src = shot(gi.obj, 360, 280, { a: gi.ang });
    }
  });
});
$('glbFile').addEventListener('change', e => {
  const f = e.target.files[0];
  e.target.value = '';
  glbPick(f);
});
$('glU').onchange = glShow;
$('glZ').onchange = glShow;
$('glR').onclick = () => {
  gi.rot = (gi.rot + 90) % 360;
  glShow();
};
$('glAdd').onclick = glAdd;
$('glClose').onclick = () => {
  $('glDlg').close();
  gi = null;
};
$('props').addEventListener('click', e => {
  const b = e.target.closest('[data-cu]');
  if (!b) return;
  const it = cur();
  if (!it) return;
  if (b.dataset.cu === 'edit') openAI(it.type);
  else libDel(it.type);
});
