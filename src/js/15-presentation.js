/* ================= material notes & presentation ================= */
const V3 = { anno: false, line: false };
try {
  Object.assign(V3, JSON.parse(localStorage.getItem('rp-v3') || '{}'));
} catch (e) {}
const saveV3 = () => {
  try {
    localStorage.setItem('rp-v3', JSON.stringify(V3));
  } catch (e) {}
};
const NOTE_S = {
  sofa: '布面沙發',
  sofaL: '布面 L 型沙發',
  chaise: '布面貴妃椅',
  accent: '布面單椅',
  beanbag: '布面懶骨頭',
  ottoman: '布面腳凳',
  bed: '床架 · 床墊',
  bunk: '實木雙層床',
  crib: '實木嬰兒床',
  table: '實木桌板',
  deskL: '木紋桌板 · 鐵腳',
  roundt: '實木桌板',
  chair: '實木餐椅',
  stool: '金屬吧台椅',
  office: '網布辦公椅',
  tv: '系統櫃 · 木紋',
  ward: '系統櫃 · 木紋門片',
  hidWard: '系統櫃 · 隱藏把手',
  hidWall: '系統櫃 · 木作造型',
  wallbed: '系統掀床',
  foldDesk: '系統摺疊桌',
  sideboard: '系統櫃 · 木紋',
  shelf: '系統書櫃',
  display: '玻璃展示櫃',
  dresser: '系統抽屜櫃',
  cab: '系統床頭櫃',
  vanity: '梳妝台',
  kitchen: '廚具 · 石英石檯面',
  island: '中島 · 石英石檯面',
  upper: '廚具吊櫃',
  tall: '電器櫃',
  hood: '抽油煙機',
  fridge: '家電',
  dishw: '嵌入式家電',
  washer: '家電',
  door: '木作門框＋門扇',
  door2: '木作雙開門',
  hdoor: '隱形門 · 同牆面漆',
  slide: '推拉門 · 強化玻璃',
  balcony: '鋁框落地門 · 8mm 強化玻璃',
  fold: '摺疊門 · 強化玻璃',
  window: '鋁窗 · 窗簾',
  gscreen: '淋浴拉門 · 8mm 強化玻璃',
  shower: '淋浴拉門 · 強化玻璃',
  art: '裝飾掛畫',
  mirror: '穿衣鏡',
  rug: '地毯',
  rugR: '地毯',
  lamp: '落地燈',
  arclamp: '弧形落地燈',
  pendant: '吊燈',
  chandelier: '水晶吊燈',
  track: '軌道燈',
  ceilLight: '吸頂燈',
  down: '崁燈',
  sconce: '壁燈',
  fan: '吊扇燈',
  ac: '分離式冷氣',
  toilet: '衛浴 · 單體馬桶',
  basin: '浴櫃 · 檯面盆',
  pedsink: '立柱盆',
  tub: '浴缸',
  plant: '植栽',
  vase: '花器',
  piano: '直立鋼琴',
  aquarium: '魚缸',
  tvwall: '壁掛電視',
  speaker: '落地喇叭'
};
const NOTE_K = {
  wood: '木紋',
  fabric: '布面',
  metal: '金屬烤漆',
  white: '白色烤漆',
  glass: '強化玻璃',
  wallc: '同牆面漆',
  rug: '織品',
  plant: '植栽',
  frame: '鋁框',
  dark: '黑色烤漆',
  accent: '烤漆',
  clay: '陶器',
  piano: '鋼琴烤漆'
};
function defNote(it) {
  const c = CAT[it.type];
  return NOTE_S[it.type] || NOTE_S[c.s] || NOTE_K[c.k] || '';
}
function surfNote(k) {
  const n = (S && S.notes) || {};
  if (k === 'floor') return ['地板', n.floor || FLOORS[S.floor].n];
  if (k === 'wall') return ['牆面', n.wall || '全室油漆 · 乳膠漆'];
  if (k === 'ceil')
    return [
      '天花板',
      n.ceil ||
        (S.ceil.type === 'cove' ? '木作天花 · 間接照明' : S.ceil.type === 'none' ? '原樓板 · 不做天花' : '木作平頂天花')
    ];
  return ['隔間牆', n.pwall || '輕隔間 · 乳膠漆'];
}
[
  ['nFloor', 'floor'],
  ['nWall', 'wall'],
  ['nCeil', 'ceil'],
  ['nPw', 'pwall']
].forEach(([id, k]) =>
  $(id).addEventListener('change', e => {
    commit();
    S.notes = S.notes || {};
    S.notes[k] = e.target.value.trim();
    all();
  })
);
const rc = T3 ? new T3.Raycaster() : null;
function visChain(o) {
  for (; o; o = o.parent) if (!o.visible) return false;
  return true;
}
function annoData(Wp, Hp) {
  if (!R || !rc) return [];
  const cam = R.cam,
    v = new T3.Vector2(),
    own = new Map(),
    objs = [...R.g.children, ...R.cg.children];
  for (let iy = 0; iy < 7; iy++)
    for (let ix = 0; ix < 11; ix++) {
      v.set(-0.92 + (ix * 1.84) / 10, -0.92 + (iy * 1.5) / 6);
      rc.setFromCamera(v, cam);
      const hit = rc
        .intersectObjects(objs, true)
        .find(h => h.object.isMesh && visChain(h.object) && !(h.object.material && h.object.material.transparent));
      if (!hit) continue;
      let o = hit.object,
        key = null;
      while (o) {
        if (o.userData.iid != null) {
          key = 'i' + o.userData.iid;
          break;
        }
        if (o.userData.kind) {
          key = o.userData.kind;
          break;
        }
        o = o.parent;
      }
      if (!key) continue;
      const e = own.get(key) || { n: 0, pts: [] };
      e.n++;
      e.pts.push(hit.point.clone());
      own.set(key, e);
    }
  const out = [];
  own.forEach((e, key) => {
    const p = e.pts[Math.floor(e.pts.length / 2)].clone().project(cam),
      tx = ((p.x + 1) / 2) * Wp,
      ty = ((1 - p.y) / 2) * Hp;
    let name, note, pri;
    if (key[0] === 'i') {
      const it = S.items.find(i => 'i' + i.id === key);
      if (!it) return;
      name = it.name;
      note = it.note || defNote(it);
      pri = e.n;
    } else {
      [name, note] = surfNote(key);
      pri = 1000 + e.n;
    }
    out.push({ tx, ty, name, note, pri });
  });
  const maxN = Math.max(3, Math.min(9, Math.floor(Wp / 125)));
  out.sort((a, b) => b.pri - a.pri);
  const sel = out.slice(0, maxN).sort((a, b) => a.tx - b.tx);
  const gap = Math.min(118, Wp / Math.max(1, sel.length));
  let x = gap / 2;
  sel.forEach(a => {
    a.lx = Math.max(a.tx, x);
    x = a.lx + gap;
  });
  for (let i = sel.length - 1; i >= 0; i--) {
    const lim = i === sel.length - 1 ? Wp - gap / 2 : sel[i + 1].lx - gap;
    sel[i].lx = Math.min(sel[i].lx, lim);
  }
  return sel;
}
const noteLines = a =>
  [
    a.name,
    ...String(a.note)
      .split(/\s*·\s*/)
      .filter(Boolean)
  ].slice(0, 3);
let annoT = null;
function schedAnno() {
  clearTimeout(annoT);
  if (!V3.anno) {
    $('anno').innerHTML = '';
    return;
  }
  annoT = setTimeout(drawAnno, 140);
}
function drawAnno() {
  const el = $('anno');
  if (!V3.anno || tab !== '3d') {
    el.innerHTML = '';
    return;
  }
  const Wp = el.clientWidth,
    Hp = el.clientHeight;
  if (!Wp) return;
  const D = annoData(Wp, Hp),
    red = '#d23b32',
    oy = 52,
    top = oy + 50;
  el.innerHTML =
    `<rect x="0" y="0" width="${Wp}" height="${top + 6}" fill="#fff" fill-opacity=".55"/>` +
    D.map(a => {
      const L = noteLines(a);
      return `<g font-family="Noto Sans TC,sans-serif" text-anchor="middle" fill="${red}">${L.map((t, i) => `<text x="${a.lx}" y="${oy + 12 + i * 15}" font-size="${i ? 11 : 12}" font-weight="${i ? 400 : 700}" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(t)}</text>`).join('')}
    <line x1="${a.lx}" y1="${top}" x2="${a.tx}" y2="${a.ty}" stroke="${red}" stroke-width="1"/><circle cx="${a.tx}" cy="${a.ty}" r="3.2" fill="${red}"/></g>`;
    }).join('');
}
function drawAnnoCtx(x, Wp, Hp, D) {
  const red = '#d23b32',
    sc = Wp / 760,
    top = 58 * sc;
  x.fillStyle = 'rgba(255,255,255,.55)';
  x.fillRect(0, 0, Wp, top + 8 * sc);
  x.textAlign = 'center';
  D.forEach(a => {
    const L = noteLines(a);
    L.forEach((t, i) => {
      x.font = `${i ? 400 : 700} ${(i ? 11 : 12) * sc}px "Noto Sans TC",sans-serif`;
      x.lineWidth = 3 * sc;
      x.strokeStyle = '#fff';
      x.strokeText(t, a.lx, (16 + i * 14) * sc);
      x.fillStyle = red;
      x.fillText(t, a.lx, (16 + i * 14) * sc);
    });
    x.strokeStyle = red;
    x.lineWidth = 1.2 * sc;
    x.beginPath();
    x.moveTo(a.lx, top);
    x.lineTo(a.tx, a.ty);
    x.stroke();
    x.fillStyle = red;
    x.beginPath();
    x.arc(a.tx, a.ty, 3.4 * sc, 0, 6.283);
    x.fill();
  });
}
function addEdges() {
  const lm = new T3.LineBasicMaterial({ color: 0x262626, transparent: true, opacity: 0.6 });
  [R.g, R.cg].forEach(gr =>
    gr.traverse(o => {
      if (!o.isMesh || o.userData.edge) return;
      const mt = o.material;
      if (mt.transparent || mt.isMeshBasicMaterial || (mt.side === T3.DoubleSide && !mt.map)) return;
      const key = 'E' + o.geometry.uuid,
        eg = GC[key] || (GC[key] = new T3.EdgesGeometry(o.geometry, 28)),
        l = new T3.LineSegments(eg, lm);
      l.userData.edge = 1;
      l.raycast = () => {};
      o.add(l);
    })
  );
}
function v3btns() {
  $('b3a').classList.toggle('on', V3.anno);
  $('b3l').classList.toggle('on', V3.line);
}
$('b3a').onclick = () => {
  V3.anno = !V3.anno;
  saveV3();
  v3btns();
  schedAnno();
  if (V3.anno) toast('材質標註已開啟，說明文字可在各家具設定的「材質說明」修改');
};
$('b3l').onclick = () => {
  V3.line = !V3.line;
  saveV3();
  v3btns();
  build3d();
};
const curView = () => ({ mode, th, ph, rad, walk: { ...walk } });
function applyView(v) {
  mode = v.mode;
  th = v.th;
  ph = v.ph;
  rad = v.rad;
  walk = { ...v.walk };
  modeBtns();
  cam3();
}
$('b3s').onclick = () => {
  commit();
  S.views = S.views || [];
  const n = S.views.length + 1;
  S.views.push({ id: Date.now(), name: `模擬圖${n}`, ...curView() });
  save();
  toast(`已存成「模擬圖${n}」，按「簡報」查看`);
};
function snap(v, w, h) {
  applyView(v);
  const re = R.re,
    cam = R.cam;
  re.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  re.render(R.sc, cam);
  const c1 = document.createElement('canvas');
  c1.width = w;
  c1.height = h;
  const x1 = c1.getContext('2d');
  x1.fillStyle = '#f4f3f0';
  x1.fillRect(0, 0, w, h);
  x1.drawImage(re.domElement, 0, 0, w, h);
  const D = annoData(w, h),
    c2 = document.createElement('canvas');
  c2.width = w;
  c2.height = h;
  const x2 = c2.getContext('2d');
  x2.drawImage(c1, 0, 0);
  drawAnnoCtx(x2, w, h, D);
  return [c1.toDataURL('image/jpeg', 0.9), c2.toDataURL('image/jpeg', 0.9)];
}
function openDeck() {
  if (tab !== '3d') setTab('3d');
  if (!init3d()) return;
  if (!(S.views && S.views.length)) {
    S.views = [];
    commit();
    S.views.push({ id: Date.now(), name: '模擬圖1', ...curView() });
    save();
    toast('還沒有存模擬圖，先用目前的視角幫你建立一張');
  }
  const keep = curView(),
    W = 1200,
    Hh = 680;
  const rows = S.views
    .map(v => {
      const [a, b] = snap(v, W, Hh);
      return `<div class="dk-row"><figure class="dk-fig"><img src="${a}" alt="${esc(v.name)}"><div class="dk-cap">▲ <input data-vn="${v.id}" value="${esc(v.name)}" aria-label="圖說"></div>
    <div class="dk-tools"><a download="${esc(v.name)}.jpg" href="${a}">下載模擬圖</a><button data-vgo="${v.id}">回到這個視角</button><button data-vdel="${v.id}">刪除</button></div></figure>
    <figure class="dk-fig"><img src="${b}" alt="${esc(v.name)}解說"><div class="dk-cap">▲ <span data-vc="${v.id}">${esc(v.name)}解說</span></div><div class="dk-tools"><a download="${esc(v.name)}解說.jpg" href="${b}">下載解說圖</a></div></figure></div>`;
    })
    .join('');
  applyView(keep);
  const host = R.host;
  R.re.setSize(host.clientWidth, host.clientHeight, false);
  R.cam.aspect = host.clientWidth / host.clientHeight;
  R.cam.updateProjectionMatrix();
  need = true;
  $('dkTitle').value = S.deckTitle || '3D 模擬圖及材質說明';
  $('dkBody').innerHTML = rows;
  $('deck').hidden = false;
  $('deck').scrollTop = 0;
}
$('b3d').onclick = openDeck;
$('dkClose').onclick = () => {
  $('deck').hidden = true;
};
$('dkPrint').onclick = () => {
  try {
    window.print();
  } catch (e) {
    toast('這個環境不能列印，請在 GitHub 網址版本使用');
  }
};
$('dkTitle').addEventListener('change', e => {
  S.deckTitle = e.target.value;
  save();
});
$('dkBody').addEventListener('change', e => {
  const id = e.target.dataset.vn;
  if (!id) return;
  const v = S.views.find(x => String(x.id) === id);
  if (v) {
    v.name = e.target.value.trim() || v.name;
    save();
    const c = document.querySelector(`[data-vc="${id}"]`);
    if (c) c.textContent = v.name + '解說';
  }
});
$('dkBody').addEventListener('click', e => {
  const g = e.target.dataset.vgo,
    d = e.target.dataset.vdel;
  if (g) {
    const v = S.views.find(x => String(x.id) === g);
    $('deck').hidden = true;
    if (v) {
      setTab('3d');
      applyView(v);
    }
  }
  if (d) {
    commit();
    S.views = S.views.filter(x => String(x.id) !== d);
    save();
    if (S.views.length) openDeck();
    else {
      $('deck').hidden = true;
      toast('已刪除所有模擬圖');
    }
  }
});
v3btns();
