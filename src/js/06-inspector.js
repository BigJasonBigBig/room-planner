/* ================= inspector ================= */
function props() {
  const it = cur(),
    w = curW(),
    el = $('props');
  status();
  $('mbObj').classList.toggle('dot', !!(it || w));
  if (w) {
    el.innerHTML = `<p style="margin:0 0 6px"><span class="badge">隔間牆</span><span class="badge">${isH(w) ? '水平' : '垂直'}</span></p>
   <div class="row"><label>長度 cm<input data-wp="len" type="number" min="20" step="5" value="${wlen(w)}"></label><label>厚度 cm<input data-wp="t" type="number" min="4" max="60" value="${w.t}"></label><label>高度 cm<input data-wp="h" type="number" min="20" value="${w.h || S.room.h}"></label></div>
   ${(() => {
     const q = perpGaps(w, w.id),
       lb = isH(w) ? ['離上方', '離下方'] : ['離左方', '離右方'];
     return `<div class="row"><label>${lb[0]} cm<input data-wp="ga" type="number" min="0" step="5" value="${Math.round(q.f1 - q.a)}"></label><label>${lb[1]} cm<input data-wp="gb" type="number" min="0" step="5" value="${Math.round(q.b - q.f2)}"></label></div>`;
   })()}
   <div class="row"><label>起點 X cm<input data-wp="x1" type="number" step="5" value="${w.x1}"></label><label>起點 Y cm<input data-wp="y1" type="number" step="5" value="${w.y1}"></label></div>
   <p class="tip">拖牆身移動、拖兩端圓點改長度、↻ 轉成垂直／水平。把門或窗拖到牆上會自動開洞；高度小於天花高就是矮牆。</p>`;
    return;
  }
  if (!it) {
    el.innerHTML = `<div class="empty">在平面圖上點選物件或牆，即可調整尺寸、方向、顏色與價格。按「畫牆」可以新增隔間牆。</div>`;
    return;
  }
  const c = CAT[it.type],
    mt = MOUNT(it.type),
    bad = problems().has(it.id),
    gn = GROUPS.find(g => g[0] === c.g)[1],
    emb = it.wid && isOpen(it.type);
  el.innerHTML = `<p style="margin:0 0 6px"><span class="badge">${gn}</span><span class="badge">${mt === 'c' ? '天花' : mt === 'w' ? (it.wid ? '裝在隔間牆' : '壁掛（自動貼牆）') : '落地'}</span></p>
   <label class="f">名稱<input data-p="name" value="${esc(it.name)}"></label>
   <div class="row"><label>寬 cm<input data-p="w" type="number" min="1" value="${it.w}"></label><label>深 cm<input data-p="d" type="number" min="1" value="${it.d}" ${emb ? 'disabled title="跟著牆厚"' : ''}></label><label>${mt === 'c' && it.type === 'pendant' ? '吊長 cm' : '高 cm'}<input data-p="h" type="number" min="1" value="${it.h}"></label></div>
   <div class="row" style="margin-top:6px">${[
     ['-10', '窄 10'],
     ['+10', '寬 10']
   ]
     .map(([v, t]) => `<button data-q="w${v}">${t}</button>`)
     .join('')}${
     mt === 'w'
       ? ''
       : [
           ['-10', '淺 10'],
           ['+10', '深 10']
         ]
           .map(([v, t]) => `<button data-q="d${v}">${t}</button>`)
           .join('')
   }<button data-q="reset">原始尺寸</button></div>
   ${
     mt === 'w'
       ? ''
       : `<label class="f">角度 °<input data-p="rot" type="number" min="0" max="359" step="1" value="${it.rot}"></label>
   <input type="range" id="rotR" min="0" max="359" step="1" value="${it.rot}" aria-label="旋轉角度">
   <div class="row">${[
     ['-15', '↺ 15°'],
     ['15', '↻ 15°'],
     ['-90', '↺ 90°'],
     ['90', '↻ 90°'],
     ['z', '歸零']
   ]
     .map(([v, t]) => `<button data-ro="${v}">${t}</button>`)
     .join('')}</div>`
   }
   ${mt === 'w' ? `<label class="f">離地 cm<input data-p="elev" type="number" min="0" value="${it.elev}"></label>` : ''}
   ${['window', 'balcony', 'fold'].includes(c.s) ? `<label class="f">窗簾<span><input type="checkbox" data-p="cur" ${it.cur !== false ? 'checked' : ''} style="width:22px;height:22px;min-height:0;vertical-align:middle"> 顯示窗簾</span></label>` : ''}
   ${isFoldable(it.type) ? `<div class="row" style="margin:6px 0"><button data-ctx2="fold">${it.open ? '⇩ 收起' : '⇧ 展開'}</button></div>` : ''}${c.s === 'door' || c.s === 'door2' || c.s === 'hdoor' ? `<div class="row" style="margin:6px 0">${c.s !== 'door2' ? `<button data-door="hinge">${it.hinge === 'R' ? '鉸鏈：右 ⇄' : '鉸鏈：左 ⇄'}</button>` : ''}<button data-door="out">${it.out ? '向外開 ⇅' : '向內開 ⇅'}</button></div><p class="tip" style="margin-top:0">平面圖上雙擊門也可以切換開門方向</p>` : ''}
   <label class="f">顏色<input data-p="color" type="color" value="${it.color}"></label>
   <label class="f">材質說明<input data-p="note" placeholder="${esc(defNote(it))}" value="${esc(it.note || '')}"></label>
   <label class="f">價格 NT$<input data-p="price" type="number" min="0" step="100" value="${it.price}"></label>
   ${c.s === 'custom' && LIB[it.type] ? `<div class="row" style="margin:6px 0">${LIB[it.type].src === 'ai' ? '<button data-cu="edit">✎ 修改這款 AI 家具</button>' : ''}<button data-cu="rm">從我的家具刪除</button></div><p class="tip" style="margin-top:0">${LIB[it.type].src === 'glb' ? '匯入的 3D 模型' : 'AI 生成'}・原始尺寸 ${LIB[it.type].w}×${LIB[it.type].d}×${LIB[it.type].h} cm</p>` : ''}
   ${bad ? '<p class="warn">這件家具和別的家具或牆重疊，或超出房間範圍。</p>' : ''}`;
}
let rangeEd = false;
$('props').addEventListener('input', e => {
  if (e.target.id !== 'rotR') return;
  const it = cur();
  if (!it) return;
  if (!rangeEd) {
    commit();
    rangeEd = true;
  }
  it.rot = +e.target.value;
  const n = document.querySelector('#props [data-p=rot]');
  if (n) n.value = it.rot;
  draw2d();
});
$('props').addEventListener('change', e => {
  if (e.target.id === 'rotR') {
    rangeEd = false;
    all();
    return;
  }
  const wp = e.target.dataset.wp,
    w = curW();
  if (wp && w) {
    commit();
    const v = +e.target.value || 0,
      W = S.room.w,
      D = S.room.d;
    if (wp === 'len') {
      const L = Math.max(20, v);
      if (isH(w)) w.x2 = Math.min(W, w.x1 + L);
      else w.y2 = Math.min(D, w.y1 + L);
    }
    if (wp === 't') w.t = clamp(v, 4, 60);
    if (wp === 'h') w.h = v >= S.room.h || v <= 0 ? 0 : Math.max(20, v);
    if (wp === 'ga' || wp === 'gb') {
      const q = perpGaps(w, w.id),
        k = isH(w) ? 'y' : 'x',
        cen = wp === 'ga' ? q.a + Math.max(0, v) + w.t / 2 : q.b - Math.max(0, v) - w.t / 2,
        lim = k === 'x' ? W : D,
        dd = clamp(cen, 0, lim) - w[k + '1'];
      w[k + '1'] += dd;
      w[k + '2'] += dd;
      S.items.forEach(i => {
        if (i.wid === w.id) i[k] += dd;
      });
    }
    if (wp === 'x1' || wp === 'y1') {
      const k = wp[0],
        lim = k === 'x' ? W - (w.x2 - w.x1) : D - (w.y2 - w.y1),
        dd = clamp(v, 0, lim) - w[k + '1'];
      w[k + '1'] += dd;
      w[k + '2'] += dd;
      S.items.forEach(i => {
        if (i.wid === w.id) i[k] += dd;
      });
    }
    normW(w);
    S.items.filter(i => i.wid === w.id).forEach(resnap);
    all();
    return;
  }
  const p = e.target.dataset.p,
    it = cur();
  if (!p || !it) return;
  commit();
  let v = p === 'cur' ? e.target.checked : e.target.value;
  if (p === 'rot') v = nrot(+v || 0);
  else if (['w', 'd', 'h', 'price', 'elev'].includes(p)) v = Math.max(p === 'price' || p === 'elev' ? 0 : 1, +v || 0);
  it[p] = v;
  if (p === 'w' || p === 'd' || p === 'elev') resnap(it);
  all();
});
function toggleOpen(it) {
  commit();
  const c = CAT[it.type],
    od = it.d,
    mw = MOUNT(it.type) === 'w';
  it.open = !it.open;
  const shut = c.s === 'wallbed' ? 45 : 10,
    ext = c.s === 'wallbed' ? 215 : 55;
  it.d = it.open ? shut + ext : shut;
  if (mw) resnap(it);
  else {
    const r = (it.rot * Math.PI) / 180,
      dd = (it.d - od) / 2;
    it.x += -Math.sin(r) * dd;
    it.y += Math.cos(r) * dd;
  }
  all();
  toast(it.open ? '已展開' : '已收起');
}
function flipDoor(it, what) {
  commit();
  if (what === 'hinge') it.hinge = it.hinge === 'R' ? 'L' : 'R';
  else if (what === 'out') it.out = !it.out;
  else {
    if (CAT[it.type].s === 'door2') it.out = !it.out;
    else {
      const k = (it.hinge === 'R' ? 1 : 0) + (it.out ? 2 : 0),
        n = (k + 1) % 4;
      it.hinge = n & 1 ? 'R' : 'L';
      it.out = !!(n & 2);
    }
  }
  all();
}
$('props').addEventListener('click', e => {
  if (e.target.closest('[data-ctx2=fold]') && cur()) {
    toggleOpen(cur());
    return;
  }
  const dr = e.target.closest('[data-door]');
  if (dr && cur()) {
    flipDoor(cur(), dr.dataset.door);
    return;
  }
  const ro = e.target.dataset.ro,
    it = cur();
  if (ro && it) {
    commit();
    it.rot = ro === 'z' ? 0 : nrot(it.rot + +ro);
    all();
    return;
  }
  const q = e.target.dataset.q;
  if (!q || !it) return;
  commit();
  if (q === 'reset') {
    const c = CAT[it.type];
    it.w = c.w;
    it.h = c.h;
    if (!it.wid) it.d = c.d;
  } else {
    const k = q[0],
      dv = +q.slice(1);
    it[k] = Math.max(5, it[k] + dv);
  }
  resnap(it);
  all();
});
function act(a) {
  const w = curW();
  if (w) {
    commit();
    if (a === 'del') {
      S.walls = S.walls.filter(x => x !== w);
      selW = null;
      S.items
        .filter(i => i.wid === w.id)
        .forEach(i => {
          i.wid = null;
          resnap(i);
        });
      toast('已刪除牆面，可按復原');
    }
    if (a === 'dup') {
      const n = { ...w, id: wuid++ };
      if (isH(n)) n.y1 = n.y2 = clamp(n.y1 + 40, 0, S.room.d);
      else n.x1 = n.x2 = clamp(n.x1 + 40, 0, S.room.w);
      S.walls.push(n);
      selW = n.id;
    }
    if (a === 'rot' || a === 'rotL') {
      const L = wlen(w),
        cx = (w.x1 + w.x2) / 2,
        cy = (w.y1 + w.y2) / 2;
      if (isH(w)) {
        w.x1 = w.x2 = cx;
        w.y1 = cy - L / 2;
        w.y2 = cy + L / 2;
      } else {
        w.y1 = w.y2 = cy;
        w.x1 = cx - L / 2;
        w.x2 = cx + L / 2;
      }
      normW(w);
      S.items
        .filter(i => i.wid === w.id)
        .forEach(i => {
          i.wid = null;
          resnap(i);
        });
    }
    all();
    return;
  }
  const it = cur();
  if (!it) return;
  if (['rot', 'rotL', 'r15', 'l15'].includes(a) && MOUNT(it.type) === 'w') {
    toast('壁掛物件會自動貼齊牆面，拖到另一面牆即可換方向');
    return;
  }
  commit();
  if (a === 'rot') it.rot = nrot(it.rot + 90);
  if (a === 'rotL') it.rot = nrot(it.rot - 90);
  if (a === 'r15') it.rot = nrot(it.rot + 15);
  if (a === 'l15') it.rot = nrot(it.rot - 15);
  if (a === 'del') {
    S.items = S.items.filter(i => i !== it);
    sel = null;
    toast('已刪除，可按復原');
  }
  if (a === 'dup') {
    const n = { ...it, id: uid++, x: it.x + 20, y: it.y + 20 };
    if (MOUNT(n.type) === 'w') snapWall(n, n.x, n.y);
    S.items.push(n);
    sel = n.id;
  }
  all();
}
$('bRotL').onclick = () => act('rotL');
$('bRotR').onclick = () => act('rot');
$('bDup').onclick = () => act('dup');
$('bDel').onclick = () => act('del');
$('floor').innerHTML = Object.entries(FLOORS)
  .map(([k, f]) => `<option value="${k}">${f.n}</option>`)
  .join('');
function drawStyles() {
  $('styles').innerHTML = Object.entries(STYLES)
    .map(
      ([k, s]) =>
        `<button data-s="${k}" class="${k === S.style ? 'on' : ''}"><span class="sw">${[s.wall, FLOORS[s.floor].c, s.fabric, s.wood, s.metal].map(c => `<i style="background:${c}"></i>`).join('')}</span>${s.n}</button>`
    )
    .join('');
  $('stip').textContent = STYLES[S.style]?.tip || '';
}
$('styles').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.s,
    s = STYLES[k];
  commit();
  S.style = k;
  S.wall = s.wall;
  S.floor = s.floor;
  S.prices.floor = FLOORS[s.floor].p;
  S.ceil.type = s.ceil;
  S.prices.ceil = CEIL[s.ceil].p;
  S.items.forEach(i => (i.color = colorOf(CAT[i.type].k, k)));
  drawCat();
  all();
  toast('已套用「' + s.n + '」風格');
});
function syncRoom() {
  const r = S.room,
    fx = fxOf();
  $('fxTile').value = fx.tile;
  $('fxGrout').value = fx.grout;
  $('fxWh').value = fx.wh || '';
  $('fxWc').value = fx.wc;
  $('fxWm').value = fx.wm;
  $('tileRow').style.display = S.floor === 'tile' || S.floor === 'img' ? '' : 'none';
  $('fxImgB').textContent = fx.fimg ? '換一張地板圖片' : '上傳地板圖片（自訂磁磚／木紋）';
  $('rw').value = r.w;
  $('rd').value = r.d;
  $('rh').value = r.h;
  $('floor').value = S.floor;
  $('wall').value = S.wall;
  $('ceil').value = S.ceil.type;
  $('ceilc').value = S.ceil.color;
  planUI();
  S.notes = S.notes || {};
  [
    ['nFloor', 'floor'],
    ['nWall', 'wall'],
    ['nCeil', 'ceil'],
    ['nPw', 'pwall']
  ].forEach(([id, k]) => {
    $(id).value = S.notes[k] || '';
    $(id).placeholder = surfNote(k)[1];
  });
  $('pf').value = S.prices.floor;
  $('pc').value = S.prices.ceil;
  $('pw').value = S.prices.wall;
  $('pp').value = S.prices.paint;
  $('pm').value = S.prices.misc;
  $('wlist').innerHTML = S.walls.length
    ? `<h2>隔間牆（${S.walls.length} 道）</h2>` +
      S.walls
        .map(
          (w, i) =>
            `<div class="row" style="align-items:center;margin:4px 0"><span style="flex:2;font-size:14px">${i + 1}. ${isH(w) ? '水平' : '垂直'} ${wlen(w)} cm</span><button data-ws="${w.id}" style="flex:1">選取</button><button data-wd="${w.id}" style="flex:1">刪除</button></div>`
        )
        .join('')
    : '';
  const m2 = (r.w * r.d) / 1e4;
  $('area').textContent = `地板面積 ${m2.toFixed(1)} m²，約 ${(m2 / 3.3058).toFixed(1)} 坪`;
  drawStyles();
}
[
  ['rw', 'w', 150, 8000],
  ['rd', 'd', 150, 8000],
  ['rh', 'h', 200, 400]
].forEach(([id, k, lo, hi]) =>
  $(id).addEventListener('change', e => {
    commit();
    S.room[k] = clamp(+e.target.value || S.room[k], lo, hi);
    S.walls.forEach(normW);
    S.items.forEach(resnap);
    fitView();
    all();
  })
);
$('wlist').addEventListener('click', e => {
  const s_ = e.target.dataset.ws,
    d_ = e.target.dataset.wd;
  if (s_) {
    sel = null;
    selW = +s_;
    if (mode2 === 'wall') setTool('sel');
    if (tab !== '2d') setTab('2d');
    if (mq.matches) openSheet('obj');
    all();
  }
  if (d_) {
    selW = +d_;
    sel = null;
    act('del');
  }
});
const setFx = (k, v) => {
  commit();
  S.fx = Object.assign(fxOf(), { [k]: v });
  all();
};
$('fxTile').addEventListener('change', e => setFx('tile', +e.target.value));
$('fxGrout').addEventListener('change', e => setFx('grout', e.target.value));
$('fxWh').addEventListener('change', e => setFx('wh', clamp(+e.target.value || 0, 0, Math.min(200, S.room.h - 10))));
$('fxWc').addEventListener('change', e => setFx('wc', e.target.value));
$('fxWm').addEventListener('change', e => setFx('wm', e.target.value));
$('fxImgB').onclick = () => $('fxImg').click();
$('fxImg').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    c.getContext('2d').drawImage(im, 0, 0, 512, 512);
    commit();
    S.fx = Object.assign(fxOf(), { fimg: c.toDataURL('image/jpeg', 0.85) });
    S.floor = 'img';
    all();
    toast('已套用地板圖片，可以在「磚尺寸」調整一片的大小');
  };
  im.onerror = () => toast('讀不到這張圖片');
  im.src = URL.createObjectURL(f);
});
$('floor').addEventListener('change', e => {
  commit();
  S.floor = e.target.value;
  if (S.floor === 'img' && !fxOf().fimg) {
    $('fxImg').click();
  }
  S.prices.floor = FLOORS[S.floor].p;
  all();
});
$('wall').addEventListener('change', e => {
  commit();
  S.wall = e.target.value;
  S.items.forEach(i => {
    if (CAT[i.type].k === 'wallc') i.color = S.wall;
  });
  all();
});
$('ceil').addEventListener('change', e => {
  commit();
  S.ceil.type = e.target.value;
  S.prices.ceil = CEIL[S.ceil.type].p;
  all();
});
$('ceilc').addEventListener('change', e => {
  commit();
  S.ceil.color = e.target.value;
  all();
});
[
  ['pf', 'floor'],
  ['pc', 'ceil'],
  ['pw', 'wall'],
  ['pp', 'paint'],
  ['pm', 'misc']
].forEach(([id, k]) =>
  $(id).addEventListener('change', e => {
    commit();
    S.prices[k] = Math.max(0, +e.target.value || 0);
    all();
  })
);
function est() {
  const r = S.room,
    P = S.prices,
    fpg = (r.w * r.d) / 1e4 / 3.3058,
    wp = (2 * (r.w + r.d) * r.h) / 1e4 / 3.3058,
    f = fpg * P.floor,
    ce = S.ceil.type === 'none' ? 0 : fpg * P.ceil,
    pw_ = S.walls.reduce((s, w) => s + wlen(w) * (w.h || r.h), 0) / 1e4 / 3.3058,
    wc = pw_ * P.wall,
    pa = (wp + 2 * pw_) * P.paint,
    fu = S.items.reduce((s, i) => s + (+i.price || 0), 0),
    sub = f + ce + wc + pa + fu,
    mi = (sub * P.misc) / 100;
  const by = {};
  S.items.forEach(i => {
    const g = CAT[i.type].g;
    by[g] = (by[g] || 0) + (+i.price || 0);
  });
  $('est').innerHTML =
    `<table><tr><td>地板<small>${FLOORS[S.floor].n} ${fpg.toFixed(1)} 坪</small></td><td class="n">${money(f)}</td></tr>
   <tr><td>天花板<small>${CEIL[S.ceil.type].n}${S.ceil.type === 'none' ? '' : ' ' + fpg.toFixed(1) + ' 坪'}</small></td><td class="n">${money(ce)}</td></tr>
   ${S.walls.length ? `<tr><td>隔間牆<small>${S.walls.length} 道 · ${pw_.toFixed(1)} 坪</small></td><td class="n">${money(wc)}</td></tr>` : ''}
   <tr><td>牆面油漆<small>${S.walls.length ? '四面牆＋隔間雙面' : '四面牆'} ${(wp + 2 * pw_).toFixed(1)} 坪</small></td><td class="n">${money(pa)}</td></tr>
   <tr><td>家具與設備<small>${S.items.length} 件</small></td><td class="n">${money(fu)}</td></tr>
   <tr><td>工資雜項<small>小計的 ${P.misc}%</small></td><td class="n">${money(mi)}</td></tr></table>
   <div class="total"><span>預估總額</span><b>${money(sub + mi)}</b></div>
   <details class="more"><summary>依類別看家具費用</summary><table>${
     GROUPS.filter(g => by[g[0]])
       .map(g => `<tr><td>${g[1]}</td><td class="n">${money(by[g[0]])}</td></tr>`)
       .join('') || '<tr><td>尚無家具</td></tr>'
   }</table></details>`;
}
