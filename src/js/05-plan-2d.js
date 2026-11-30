/* ================= 2D plan ================= */
const svg = $('plan');
function fitView() {
  vz = 1;
  vcx = S.room.w / 2;
  vcy = S.room.d / 2;
}
function draw2d() {
  const W = S.room.w,
    D = S.room.d,
    base = Math.max(W, D),
    m = base / (mq.matches ? 16 : 11),
    bw0 = (W + 2 * m) / vz,
    bh0 = (D + 2 * m) / vz,
    upp0 = Math.max(bw0 / (svg.clientWidth || 800), bh0 / (svg.clientHeight || 500)),
    fs = Math.max(base / 36 / Math.sqrt(vz), 15 * upp0),
    bad = problems(),
    fl = FLOORS[S.floor].c,
    bw = (W + 2 * m) / vz,
    bh = (D + 2 * m) / vz,
    H = S.room.h;
  svg.setAttribute('viewBox', `${vcx - bw / 2} ${vcy - bh / 2} ${bw} ${bh}`);
  const upp = Math.max(bw / (svg.clientWidth || 800), bh / (svg.clientHeight || 500)),
    hs = Math.max(fs * 0.4, (coarse.matches ? 15 : 11) * upp),
    hit = Math.max(hs, (coarse.matches ? 40 : 26) * upp);
  /* partition walls */
  const walls = S.walls
    .map(w => {
      const r = wrect(w),
        hz = isH(w),
        s = w.id === selW,
        hh = w.h || H,
        half = w.h && w.h < H;
      const ps = wallPieces(w, H)
        .filter(p => p[2] === 0 && p[3] >= hh)
        .map(([a, b]) =>
          hz
            ? `<rect x="${a}" y="${r.y1}" width="${b - a}" height="${r.y2 - r.y1}"/>`
            : `<rect x="${r.x1}" y="${a}" width="${r.x2 - r.x1}" height="${b - a}"/>`
        )
        .join('');
      return `<g class="wl" data-w="${w.id}"><line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="transparent" stroke-width="${Math.max(w.t, 30 * upp)}" stroke-linecap="square"/><rect x="${r.x1}" y="${r.y1}" width="${r.x2 - r.x1}" height="${r.y2 - r.y1}" fill="transparent" stroke="${s ? 'var(--acc)' : 'var(--ink)'}" stroke-opacity="${s ? 1 : 0.35}" stroke-width="${s ? fs * 0.2 : fs * 0.06}"/><g fill="${s ? 'var(--acc)' : 'var(--ink)'}" fill-opacity="${half ? 0.45 : 0.88}">${ps}</g></g>`;
    })
    .join('');
  const layer = S.items
    .filter(it => showC || MOUNT(it.type) !== 'c')
    .map(it => ({ it, o: isRug(it.type) ? 0 : MOUNT(it.type) === 'f' ? 1 : MOUNT(it.type) === 'w' ? 2 : 3 }))
    .sort((a, b) => a.o - b.o);
  const items = layer
    .map(({ it, o }) => {
      const s = it.id === sel,
        bd = bad.has(it.id),
        tc = lum(it.color) > 0.55 ? '#2a2925' : '#fff';
      const lbl = s
        ? `<text transform="rotate(${-it.rot})" y="${fp(it).d / 2 + fs * 1.3}" text-anchor="middle" font-size="${fs * 0.8}" fill="var(--acc)" font-weight="700" pointer-events="none" paint-order="stroke" stroke="var(--panel)" stroke-width="${fs * 0.3}">${esc(it.name)} · ${Math.round(it.w)}×${Math.round(it.d)}${it.rot && MOUNT(it.type) !== 'w' ? ' · ' + it.rot + '°' : ''}</text>`
        : '';
      const ce =
        o === 3
          ? `<rect x="${-it.w / 2 - 3}" y="${-it.d / 2 - 3}" width="${it.w + 6}" height="${it.d + 6}" rx="4" fill="none" stroke="var(--acc)" stroke-opacity=".5" stroke-width="${fs * 0.07}" stroke-dasharray="${fs * 0.35} ${fs * 0.25}"/>`
          : '';
      return `<g class="it" data-id="${it.id}" transform="translate(${it.x} ${it.y}) rotate(${it.rot})" ${o === 3 ? 'opacity=".85"' : ''}>${Math.min(it.w, it.d) < 30 * upp ? `<rect x="${-Math.max(it.w, 30 * upp) / 2}" y="${-Math.max(it.d, 30 * upp) / 2}" width="${Math.max(it.w, 30 * upp)}" height="${Math.max(it.d, 30 * upp)}" fill="transparent"/>` : ''}${ce}${sym(it, tc, fs, s ? 'var(--acc)' : bd ? '#d2372b' : null, s || bd ? fs * 0.28 : fs * 0.08, bd && !s)}</g>${lbl ? `<g class="selx" transform="translate(${it.x} ${it.y}) rotate(${it.rot})" pointer-events="none">${lbl}</g>` : ''}`;
    })
    .join('');
  const tk = fs * 0.35,
    seg = (ax, ay, bx, by, v) => {
      if (v < 1) return '';
      const mx = (ax + bx) / 2,
        my = (ay + by) / 2,
        hz = ay === by;
      return (
        `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/>` +
        (hz
          ? `<line x1="${ax}" y1="${ay - tk}" x2="${ax}" y2="${ay + tk}"/><line x1="${bx}" y1="${by - tk}" x2="${bx}" y2="${by + tk}"/>`
          : `<line x1="${ax - tk}" y1="${ay}" x2="${ax + tk}" y2="${ay}"/><line x1="${bx - tk}" y1="${by}" x2="${bx + tk}" y2="${by}"/>`) +
        `<text x="${mx}" y="${my}" dy="${hz ? -fs * 0.35 : fs * 0.3}" dx="${hz ? 0 : fs * 0.4}" text-anchor="${hz ? 'middle' : 'start'}" stroke="var(--panel)" stroke-width="${fs * 0.3}" paint-order="stroke" fill="var(--acc)">${Math.round(v)}</text>`
      );
    };
  const pdim = (g, ex) => {
    const q = perpGaps(g, ex),
      m = q.m + fs * 1.6;
    return (
      `<g stroke="var(--acc)" stroke-width="${fs * 0.07}" font-size="${fs * 0.8}" font-weight="700">` +
      (q.hz
        ? seg(m, q.a, m, q.f1, q.f1 - q.a) + seg(m, q.f2, m, q.b, q.b - q.f2)
        : seg(q.a, m, q.f1, m, q.f1 - q.a) + seg(q.f2, m, q.b, m, q.b - q.f2)) +
      '</g>'
    );
  };
  let dim = '',
    hd = '';
  const it = cur(),
    cw = curW();
  if (it && showD) {
    const f = fp(it),
      x1 = it.x - f.w / 2,
      x2 = it.x + f.w / 2,
      y1 = it.y - f.d / 2,
      y2 = it.y + f.d / 2,
      vr = S.walls.filter(w => !isH(w)).map(wrect),
      hr = S.walls.filter(isH).map(wrect);
    const L = Math.max(0, ...vr.filter(r => r.x2 <= x1 + 0.5 && r.y1 <= it.y && it.y <= r.y2).map(r => r.x2)),
      Rt = Math.min(W, ...vr.filter(r => r.x1 >= x2 - 0.5 && r.y1 <= it.y && it.y <= r.y2).map(r => r.x1)),
      T = Math.max(0, ...hr.filter(r => r.y2 <= y1 + 0.5 && r.x1 <= it.x && it.x <= r.x2).map(r => r.y2)),
      Bt = Math.min(D, ...hr.filter(r => r.y1 >= y2 - 0.5 && r.x1 <= it.x && it.x <= r.x2).map(r => r.y1));
    dim = `<g stroke="var(--acc)" stroke-width="${fs * 0.06}" font-size="${fs * 0.72}" font-weight="500">${seg(L, it.y, x1, it.y, x1 - L)}${seg(x2, it.y, Rt, it.y, Rt - x2)}${seg(it.x, T, it.x, y1, y1 - T)}${seg(it.x, y2, it.x, Bt, Bt - y2)}</g>`;
  }
  if (it && !(drag && drag.pan)) {
    const mw = MOUNT(it.type) === 'w';
    let h = '';
    for (const sx of [-1, 0, 1])
      for (const sy of [-1, 0, 1]) {
        if ((!sx && !sy) || (mw && sy)) continue;
        const x = (sx * it.w) / 2,
          y = (sy * it.d) / 2;
        h += `<rect class="hd" data-h="${sx},${sy}" x="${x - hit / 2}" y="${y - hit / 2}" width="${hit}" height="${hit}" fill="transparent"/><rect x="${x - hs / 2}" y="${y - hs / 2}" width="${hs}" height="${hs}" rx="${hs * 0.2}" fill="#fff" stroke="var(--acc)" stroke-width="${fs * 0.1}" pointer-events="none"/>`;
      }
    if (!mw) {
      const ry = -it.d / 2 - Math.max(hs * 3.2, fs * 2);
      h += `<line x1="0" y1="${-it.d / 2}" x2="0" y2="${ry}" stroke="var(--acc)" stroke-width="${fs * 0.08}" pointer-events="none"/><circle class="hd hr" data-r="1" cx="0" cy="${ry}" r="${hit / 2}" fill="transparent"/><circle cx="0" cy="${ry}" r="${hs * 0.62}" fill="var(--acc)" stroke="#fff" stroke-width="${fs * 0.08}" pointer-events="none"/><path d="M${-hs * 0.28} ${ry - hs * 0.05}a${hs * 0.3} ${hs * 0.3} 0 1 1 ${hs * 0.1} ${hs * 0.28}" fill="none" stroke="#fff" stroke-width="${fs * 0.07}" pointer-events="none"/>`;
    }
    hd = `<g class="selx" transform="translate(${it.x} ${it.y}) rotate(${it.rot})">${h}</g>`;
  }
  if (cw) {
    const hz = isH(cw),
      r = wrect(cw),
      mx = (cw.x1 + cw.x2) / 2,
      my = (cw.y1 + cw.y2) / 2,
      o = cw.t / 2 + fs * 0.9;
    hd +=
      [1, 2]
        .map(
          k =>
            `<circle class="hd" data-e="${k}" cx="${cw['x' + k]}" cy="${cw['y' + k]}" r="${hit / 2}" fill="transparent"/><circle cx="${cw['x' + k]}" cy="${cw['y' + k]}" r="${hs * 0.6}" fill="#fff" stroke="var(--acc)" stroke-width="${fs * 0.12}" pointer-events="none"/>`
        )
        .join('') +
      `<text ${hz ? `x="${mx}" y="${my - o}" text-anchor="middle"` : `transform="translate(${mx + o} ${my}) rotate(90)" text-anchor="middle"`} font-size="${fs * 0.8}" font-weight="700" fill="var(--acc)" stroke="var(--panel)" stroke-width="${fs * 0.3}" paint-order="stroke" pointer-events="none">${wlen(cw)} cm</text>`;
    if (showD) {
      dim += pdim(cw, cw.id);
      const sg = hz
        ? `${seg(0, my, r.x1, my, r.x1)}${seg(r.x2, my, W, my, W - r.x2)}`
        : `${seg(mx, 0, mx, r.y1, r.y1)}${seg(mx, r.y2, mx, D, D - r.y2)}`;
      dim += `<g stroke="var(--acc)" stroke-width="${fs * 0.06}" font-size="${fs * 0.72}" stroke-opacity=".6">${sg}</g>`;
    }
  }
  let pre = '';
  if (drag && drag.pv) {
    const g = drag.pv,
      hz = g.y1 === g.y2;
    pre = `<g pointer-events="none"><line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="var(--acc)" stroke-opacity=".6" stroke-width="12" stroke-dasharray="20 12"/><text x="${(g.x1 + g.x2) / 2 + (hz ? 0 : fs * 1.2)}" y="${(g.y1 + g.y2) / 2 - (hz ? fs * 1.1 : 0)}" text-anchor="middle" font-size="${fs * 0.85}" font-weight="700" fill="var(--acc)" stroke="var(--panel)" stroke-width="${fs * 0.3}" paint-order="stroke">放開會在這裡建牆 · ${g.L} cm</text></g>`;
  }
  if (drag && drag.nw) {
    const L = Math.abs(drag.x1 - drag.x0) + Math.abs(drag.y1 - drag.y0),
      hz = drag.y1 === drag.y0;
    pre =
      `<g pointer-events="none"><line x1="${drag.x0}" y1="${drag.y0}" x2="${drag.x1}" y2="${drag.y1}" stroke="var(--acc)" stroke-opacity=".55" stroke-width="12" stroke-linecap="square"/><circle cx="${drag.x0}" cy="${drag.y0}" r="${hs * 0.5}" fill="var(--acc)"/>` +
      (L >= 20
        ? pdim(
            {
              x1: Math.min(drag.x0, drag.x1),
              x2: Math.max(drag.x0, drag.x1),
              y1: Math.min(drag.y0, drag.y1),
              y2: Math.max(drag.y0, drag.y1),
              t: 12
            },
            -1
          )
        : '') +
      (L
        ? `<text x="${(drag.x0 + drag.x1) / 2 + (hz ? 0 : fs * 1.2)}" y="${(drag.y0 + drag.y1) / 2 - (hz ? fs * 1.2 : 0)}" text-anchor="middle" font-size="${fs * 0.9}" font-weight="700" fill="var(--acc)" stroke="var(--panel)" stroke-width="${fs * 0.3}" paint-order="stroke">${L} cm</text>`
        : '') +
      '</g>';
  }
  if (!$('gDyn')) svg.innerHTML = '<g id="gBack"></g><g id="gDyn"></g>';
  const bk = planBackKey(W, D, fl);
  if (bk !== backKey) {
    backKey = bk;
    $('gBack').innerHTML = planBack(W, D, fl);
  }
  $('gDyn').innerHTML =
    `<defs><pattern id="gp" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="var(--grid)" stroke-width="${fs * 0.05}"/></pattern><pattern id="gp2" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="var(--grid2)" stroke-width="${fs * 0.06}"/></pattern></defs>
    <rect x="0" y="0" width="${W}" height="${D}" fill="url(#gp)"/><rect x="0" y="0" width="${W}" height="${D}" fill="url(#gp2)"/>
    <rect x="-6" y="-6" width="${W + 12}" height="${D + 12}" fill="none" stroke="var(--ink)" stroke-width="12"/>
    <g font-size="${fs * 0.8}" fill="var(--mut)" text-anchor="middle"><text x="${W / 2}" y="${-fs * 1.4}">${W} cm</text><text transform="translate(${-fs * 1.4} ${D / 2}) rotate(-90)">${D} cm</text></g>
    ${walls}${items}${pre}${calSvg(fs)}${dim}${hd}`;
  status();
  ctxBar();
}
function status() {
  const it = cur(),
    w = curW();
  let h;
  if (w)
    h = `<b>隔間牆</b><span>長 ${wlen(w)} cm · 厚 ${w.t} cm · 高 ${w.h ? w.h + ' cm' : '到天花'}</span><span class="opt">拖兩端圓點改長度 · 拖牆身移動 · Delete 刪除</span>`;
  else if (mode2 === 'cal')
    h = `<b>校正比例</b><span>${calPts.length ? '再點這段長度的另一端' : '點平面圖上一段已知長度的一端（例如一面牆、一扇門）'}</span><span class="opt">Esc 取消</span>`;
  else if (mode2 === 'mvu')
    h = '<b>移動平面圖</b><span>拖曳平面圖對齊房間</span><span class="opt">Esc 或「選取」結束</span>';
  else if (mode2 === 'wall')
    h = '<b>畫牆模式</b><span>拖曳畫牆；點一下現有的牆或家具可選取</span><span class="opt">Esc 或「選取」結束</span>';
  else if (it)
    h = `<b>${esc(it.name)}</b><span>${Math.round(it.w)}×${Math.round(it.d)}×${it.h} cm${MOUNT(it.type) === 'w' ? '' : ' · ' + it.rot + '°'}</span><span class="opt">${MOUNT(it.type) === 'c' ? '天花' : MOUNT(it.type) === 'w' ? '壁掛 · 離地 ' + it.elev + ' cm' : '落地'}</span><span class="opt">${MOUNT(it.type) === 'w' ? '自動貼牆，拖到別面牆即可換方向 · 白點改寬度' : '白點改尺寸 · 藍點旋轉（每 15°，Shift 自由角度）'}</span>`;
  else
    h = `<span>${S.items.length} 件物件 · ${S.walls.length} 道隔間牆</span><span class="opt">滾輪縮放 · 拖曳空白處平移 · W 畫牆 · R 旋轉</span>`;
  $('st2').innerHTML = h + `<span class="opt">縮放 ${Math.round(vz * 100)}%</span>`;
  ['bDup', 'bDel'].forEach(b => ($(b).disabled = !it && !w));
  ['bRotL', 'bRotR'].forEach(b => ($(b).disabled = !w && !(it && MOUNT(it.type) !== 'w')));
}
function ctxBar() {
  const el = $('ctx'),
    it = cur(),
    w = curW();
  if (tab !== '2d' || (!it && !w) || (drag && !drag.pan) || pinch) {
    el.hidden = true;
    return;
  }
  let b = [];
  if (w)
    b = [
      ['wrot', '⟲ 轉向'],
      ['dup', '複製'],
      ['del', '刪除']
    ];
  else {
    const s = CAT[it.type].s,
      mt = MOUNT(it.type);
    if (s === 'door' || s === 'hdoor') b.push(['hinge', '⇄ 換邊'], ['out', '⇅ 內外']);
    else if (isFoldable(it.type)) b.push(['fold', it.open ? '⇩ 收起' : '⇧ 展開']);
    else if (s === 'door2') b.push(['out', '⇅ 內外']);
    else if (mt !== 'w') b.push(['l15', '↺ 15°'], ['r15', '↻ 15°']);
    b.push(['dup', '複製'], ['del', '刪除']);
  }
  if (mq.matches) b.push(['more', '⋯']);
  el.innerHTML = b
    .map(
      ([a, t]) =>
        `<button data-ctx="${a}" class="${a === 'del' ? 'del' : ''}" title="${{ hinge: '切換鉸鏈左右', out: '切換向內／向外開', l15: '逆時針 15°', r15: '順時針 15°', wrot: '水平／垂直互換', dup: '複製', del: '刪除', more: '更多設定' }[a]}">${t}</button>`
    )
    .join('');
  el.hidden = false;
  const host = $('vw2').getBoundingClientRect();
  let r = null;
  [
    ...svg.querySelectorAll(w ? `.wl[data-w="${w.id}"]` : `.it[data-id="${it.id}"]`),
    ...svg.querySelectorAll('.selx')
  ].forEach(e => {
    const q = e.getBoundingClientRect();
    if (!q.width && !q.height) return;
    r = r
      ? { l: Math.min(r.l, q.left), t: Math.min(r.t, q.top), r: Math.max(r.r, q.right), b: Math.max(r.b, q.bottom) }
      : { l: q.left, t: q.top, r: q.right, b: q.bottom };
  });
  if (!r) {
    el.hidden = true;
    return;
  }
  const bw = el.offsetWidth,
    bh = el.offsetHeight,
    sb = $('st2').offsetHeight + 6;
  let x = (r.l + r.r) / 2 - host.left - bw / 2,
    y = r.b - host.top + 10;
  if (y + bh > host.height - sb) y = r.t - host.top - bh - 10;
  el.style.left = clamp(x, 6, Math.max(6, host.width - bw - 6)) + 'px';
  el.style.top = clamp(y, 52, Math.max(52, host.height - bh - sb)) + 'px';
}
$('ctx').addEventListener('click', e => {
  const bt = e.target.closest('[data-ctx]');
  if (!bt) return;
  const a = bt.dataset.ctx,
    it = cur();
  if (a === 'hinge' || a === 'out') {
    flipDoor(it, a);
    toast(
      isSwing(it.type)
        ? `開門方向：鉸鏈${it.hinge === 'R' ? '右' : '左'}・${it.out ? '向外' : '向內'}開`
        : `開門方向：${it.out ? '向外' : '向內'}開`
    );
    return;
  }
  if (a === 'fold') {
    toggleOpen(it);
    return;
  }
  if (a === 'more') {
    openSheet('obj');
    return;
  }
  act(a === 'wrot' ? 'rot' : a);
});
function setTool(m) {
  mode2 = m;
  calPts = [];
  $('mSel').classList.toggle('on', m === 'sel');
  $('mWall').classList.toggle('on', m === 'wall');
  svg.classList.toggle('drawing', m === 'wall' || m === 'cal');
  svg.classList.toggle('pan', m === 'mvu');
  planUI();
  if (m === 'wall') {
    sel = null;
    if (tab !== '2d') setTab('2d');
  }
  draw2d();
  props();
}
$('mSel').onclick = () => setTool('sel');
$('mWall').onclick = () => setTool(mode2 === 'wall' ? 'sel' : 'wall');
function pt(e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function zoomAt(f, cx, cy) {
  const nz = clamp(vz * f, 0.4, 8);
  if (cx != null) {
    vcx = cx + ((vcx - cx) * vz) / nz;
    vcy = cy + ((vcy - cy) * vz) / nz;
  }
  vz = nz;
  draw2d();
}
const ROUNDS = new Set([
  'roundt',
  'rugR',
  'stool',
  'lamp',
  'pendant',
  'ceilLight',
  'down',
  'fan',
  'plant',
  'office',
  'beanbag',
  'trash',
  'vase',
  'petbed',
  'robot',
  'sfan',
  'chandelier',
  'coat'
]);
let drag = null;
svg.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  svg.setPointerCapture(e.pointerId);
  const p = pt(e);
  if (mode2 === 'cal') {
    calPts.push({ x: p.x, y: p.y });
    if (calPts.length >= 2) openCal();
    draw2d();
    return;
  }
  if (mode2 === 'mvu') {
    drag = { mu: true, sx: p.x, sy: p.y, moved: false };
    commit();
    return;
  }
  if (mode2 === 'wall') {
    const q = snapPt(p);
    selW = null;
    drag = { nw: true, x0: q.x, y0: q.y, x1: q.x, y1: q.y };
    draw2d();
    return;
  }
  const h = e.target.closest('.hd'),
    g0 = e.target.closest('.it'),
    tid = g0 ? +g0.dataset.id : h && sel != null ? sel : null,
    now = Date.now(),
    ti = tid != null && S.items.find(i => i.id === tid);
  if (ti && ['door', 'door2', 'hdoor'].includes(CAT[ti.type].s) && lastTap.id === tid && now - lastTap.t < 450) {
    lastTap = {};
    sel = tid;
    selW = null;
    flipDoor(ti, 'cycle');
    toast(
      isSwing(ti.type)
        ? `開門方向：鉸鏈${ti.hinge === 'R' ? '右' : '左'}・${ti.out ? '向外' : '向內'}開`
        : `開門方向：${ti.out ? '向外' : '向內'}開`
    );
    return;
  }
  lastTap = { id: tid, t: now };
  if (h && h.dataset.r && cur()) {
    commit();
    drag = { ro: true, moved: false };
    return;
  }
  if (h && h.dataset.e && curW()) {
    commit();
    drag = { we: +h.dataset.e, moved: false };
    return;
  }
  if (h && h.dataset.h && cur()) {
    const it = cur(),
      [sx, sy] = h.dataset.h.split(',').map(Number);
    commit();
    drag = { rs: true, sx, sy, cx: it.x, cy: it.y, w0: it.w, d0: it.d, moved: false };
    return;
  }
  const g = e.target.closest('.it');
  if (g) {
    const gid = +g.dataset.id;
    sel = gid;
    selW = null;
    const it = cur();
    commit();
    drag = { dx: p.x - it.x, dy: p.y - it.y, moved: false };
    draw2d();
    props();
    return;
  }
  const wl = e.target.closest('.wl');
  if (wl) {
    selW = +wl.dataset.w;
    sel = null;
    const w = curW();
    commit();
    drag = { wm: true, dx: p.x - w.x1, dy: p.y - w.y1, moved: false };
    draw2d();
    props();
    return;
  }
  drag = { pan: true, sx: e.clientX, sy: e.clientY, cx: vcx, cy: vcy, moved: false };
});
svg.addEventListener('pointermove', e => {
  if (mode2 === 'cal' && calPts.length === 1) {
    calHover = pt(e);
    draw2d();
    return;
  }
  if (!drag) return;
  if (drag.mu) {
    const p = pt(e),
      dx = p.x - drag.sx,
      dy = p.y - drag.sy;
    if (dx || dy) {
      planXform(q => ({ x: q.x + dx, y: q.y + dy }), 1);
      drag.sx = p.x;
      drag.sy = p.y;
      drag.moved = true;
      backKey = '';
      draw2d();
    }
    return;
  }
  if (drag.pan) {
    const k = 1 / svg.getScreenCTM().a,
      dx = e.clientX - drag.sx,
      dy = e.clientY - drag.sy;
    if (Math.hypot(dx, dy) > 3) {
      drag.moved = true;
      svg.classList.add('pan');
    }
    if (drag.moved) {
      vcx = drag.cx - dx * k;
      vcy = drag.cy - dy * k;
      draw2d();
    }
    return;
  }
  const p = pt(e),
    sn = v => Math.round(v / 5) * 5;
  if (drag.nw) {
    const q = snapPt(p);
    if (Math.abs(q.x - drag.x0) >= Math.abs(q.y - drag.y0)) {
      drag.x1 = q.x;
      drag.y1 = drag.y0;
    } else {
      drag.x1 = drag.x0;
      drag.y1 = q.y;
    }
    draw2d();
    return;
  }
  if (drag.we) {
    const w = curW(),
      q = snapPt(p, w.id),
      k = drag.we;
    if (isH(w)) w['x' + k] = q.x;
    else w['y' + k] = q.y;
    drag.moved = true;
    draw2d();
    status();
    return;
  }
  if (drag.wm) {
    const w = curW(),
      lx = w.x2 - w.x1,
      ly = w.y2 - w.y1,
      nx = clamp(sn(p.x - drag.dx), 0, S.room.w - lx),
      ny = clamp(sn(p.y - drag.dy), 0, S.room.d - ly),
      dx = nx - w.x1,
      dy = ny - w.y1;
    if (dx || dy) {
      w.x1 += dx;
      w.x2 += dx;
      w.y1 += dy;
      w.y2 += dy;
      S.items.forEach(i => {
        if (i.wid === w.id) {
          i.x += dx;
          i.y += dy;
        }
      });
      drag.moved = true;
      draw2d();
    }
    return;
  }
  if (drag.ro) {
    const it = cur();
    let a = (Math.atan2(p.y - it.y, p.x - it.x) * 180) / Math.PI + 90;
    a = nrot(e.shiftKey ? Math.round(a) : Math.round(a / 15) * 15);
    if (a !== it.rot) {
      it.rot = a;
      drag.moved = true;
      draw2d();
    }
    return;
  }
  if (drag.rs) {
    const it = cur(),
      r = (it.rot * Math.PI) / 180,
      co = Math.cos(r),
      si = Math.sin(r),
      dx = p.x - drag.cx,
      dy = p.y - drag.cy,
      lx = dx * co + dy * si,
      ly = -dx * si + dy * co,
      st = e.shiftKey ? 1 : 5,
      s2 = v => Math.max(st === 1 ? 2 : 5, Math.round(v / st) * st);
    let w = drag.w0,
      d = drag.d0,
      cx = 0,
      cy = 0;
    if (drag.sx) {
      const a = (-drag.sx * drag.w0) / 2;
      w = s2(drag.sx * (lx - a));
      cx = a + (drag.sx * w) / 2;
    }
    if (drag.sy) {
      const a = (-drag.sy * drag.d0) / 2;
      d = s2(drag.sy * (ly - a));
      cy = a + (drag.sy * d) / 2;
    }
    if (ROUNDS.has(CAT[it.type].s)) {
      const m = drag.sx && drag.sy ? Math.max(w, d) : drag.sx ? w : d;
      w = d = m;
      cx = drag.sx ? (-drag.sx * drag.w0) / 2 + (drag.sx * m) / 2 : 0;
      cy = drag.sy ? (-drag.sy * drag.d0) / 2 + (drag.sy * m) / 2 : 0;
    }
    it.w = w;
    it.d = d;
    it.x = Math.round((drag.cx + cx * co - cy * si) * 10) / 10;
    it.y = Math.round((drag.cy + cx * si + cy * co) * 10) / 10;
    drag.moved = true;
    draw2d();
    return;
  }
  const it = cur(),
    ox = it.x,
    oy = it.y,
    orot = it.rot;
  if (MOUNT(it.type) === 'w') {
    snapWall(it, p.x, p.y);
    drag.lp = { x: p.x, y: p.y };
    const pv = autoSeg(it, p.x, p.y);
    if (!!pv !== !!drag.pv || (pv && drag.pv && (pv.x1 !== drag.pv.x1 || pv.y1 !== drag.pv.y1))) {
      drag.pv = pv;
      draw2d();
    }
  } else {
    [it.x, it.y] = magnet(it, sn(p.x - drag.dx), sn(p.y - drag.dy));
  }
  if (it.x !== ox || it.y !== oy || it.rot !== orot) {
    drag.moved = true;
    draw2d();
  }
});
svg.addEventListener('pointerup', e => {
  if (!drag) return;
  if (mode2 !== 'mvu') svg.classList.remove('pan');
  const dg = drag;
  drag = null;
  if (dg.mu) {
    if (!dg.moved) hist.pop();
    all();
    return;
  }
  if (dg.pan) {
    if (!dg.moved) {
      sel = null;
      selW = null;
      props();
    }
    draw2d();
    return;
  }
  if (dg.nw) {
    const w = { id: wuid++, x1: dg.x0, y1: dg.y0, x2: dg.x1, y2: dg.y1, t: 12, h: 0 };
    if (wlen(w) < 20) {
      const el = document.elementFromPoint(e.clientX, e.clientY),
        g = el && el.closest('.it'),
        wl = el && el.closest('.wl');
      if (g || wl) {
        sel = g ? +g.dataset.id : null;
        selW = wl && !g ? +wl.dataset.w : null;
        setTool('sel');
        toast('已切回「選取」，按 Delete 或「刪除」可移除');
        return;
      }
    }
    const W_ = S.room.w,
      D_ = S.room.d;
    if ((w.x1 === w.x2 && (w.x1 <= 1 || w.x1 >= W_ - 1)) || (w.y1 === w.y2 && (w.y1 <= 1 || w.y1 >= D_ - 1))) {
      toast('這裡已經是外牆了，隔間牆要畫在房間裡面');
      draw2d();
      return;
    }
    if (wlen(w) >= 20) {
      commit();
      normW(w);
      S.walls.push(w);
      selW = w.id;
      sel = null;
      all();
      toast(`已新增 ${wlen(w)} cm 的牆，可繼續畫或按 Esc 結束`);
    } else draw2d();
    return;
  }
  if (dg.we || dg.wm) {
    if (!dg.moved) {
      hist.pop();
      all();
      return;
    }
    const w = curW();
    normW(w);
    if (wlen(w) < 20) {
      S = JSON.parse(hist.pop());
      toast('牆太短了，至少 20 cm');
    } else S.items.filter(i => i.wid === w.id).forEach(resnap);
    all();
    return;
  }
  if (!dg.moved) hist.pop();
  const it = cur();
  if (dg.rs && it) resnap(it);
  if (dg.moved && dg.pv && it) autoWall(it, dg.lp.x, dg.lp.y);
  all();
});
let lastTap = {};
svg.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    const p = pt(e);
    zoomAt(e.deltaY > 0 ? 1 / 1.12 : 1.12, p.x, p.y);
  },
  { passive: false }
);
$('zi2').onclick = () => zoomAt(1.25);
$('zo2').onclick = () => zoomAt(0.8);
$('zf2').onclick = () => {
  fitView();
  draw2d();
};
$('lyC').onclick = () => {
  showC = !showC;
  $('lyC').classList.toggle('on', showC);
  draw2d();
};
$('lyD').onclick = () => {
  showD = !showD;
  $('lyD').classList.toggle('on', showD);
  draw2d();
};
