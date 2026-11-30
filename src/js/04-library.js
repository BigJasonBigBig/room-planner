/* ================= stencil library ================= */
const ACTILES = `<button class="tile act" data-act="ai" title="用文字描述，請 Claude 產生 3D 家具"><svg viewBox="-60 -40 120 80"><path d="M-8-30l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="var(--acc)"/><path d="M26-22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--acc)" opacity=".6"/><rect x="-50" y="18" width="100" height="14" rx="4" fill="var(--ink)" opacity=".25"/></svg><b>AI 生成家具</b><small>描述 → 3D</small></button><button class="tile act" data-act="glb" title="匯入 .glb 3D 模型（可用 AI_3D建模 匯出的模型）"><svg viewBox="-60 -40 120 80"><path d="M0-32L28-18V14L0 28-28 14V-18Z" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><path d="M-28-18L0-4 28-18M0-4V28" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="20" r="13" fill="var(--acc)"/><path d="M30 13v14M23 20h14" stroke="#fff" stroke-width="4"/></svg><b>匯入 3D 模型</b><small>GLB 檔</small></button>`;
function drawCat() {
  const q = $('q').value.trim();
  const open = new Set([...document.querySelectorAll('#cat details[open]')].map(e => e.dataset.g));
  const first = !document.querySelector('#cat details');
  const wallTile = `<button class="tile" data-tool="wall" title="隔間牆：點一下進入畫牆模式"><svg viewBox="-60 -40 120 80"><rect x="-55" y="-7" width="110" height="14" fill="var(--ink)"/><rect x="-7" y="-35" width="14" height="42" fill="var(--ink)"/><circle cx="-55" cy="0" r="6" fill="#fff" stroke="var(--acc)" stroke-width="3"/><circle cx="55" cy="0" r="6" fill="#fff" stroke="var(--acc)" stroke-width="3"/></svg><b>隔間牆</b><small>畫牆工具</small></button>`;
  $('cat').innerHTML =
    GROUPS.map(([g, gn]) => {
      const ks = Object.keys(CAT).filter(k => CAT[k].g === g && (!q || CAT[k].n.includes(q) || gn.includes(q)));
      const wt = g === 'open' && (!q || '隔間牆畫牆'.includes(q) || gn.includes(q)),
        ac = g === 'custom' && (!q || '我的家具AI生成匯入模型GLB'.includes(q)),
        acT = ac ? ACTILES : '';
      if (!ks.length && !wt && !ac) return '';
      const op = q || (first ? ['custom', 'living', 'bed', 'light', 'open'].includes(g) : open.has(g));
      return `<details class="grp" data-g="${g}" ${op ? 'open' : ''}><summary>${gn}<small>${ks.length + (wt ? 1 : 0)} 項</small></summary><div class="tiles">${acT}${wt ? wallTile : ''}${ks.map(k => `<button class="tile" data-k="${k}" title="${esc(CAT[k].n)}：拖曳到平面圖或點一下加入">${thumb(k)}<b>${esc(CAT[k].n)}</b><small>${CAT[k].w}×${CAT[k].d}${MOUNT(k) === 'c' ? ' · 天花' : MOUNT(k) === 'w' ? ' · 壁掛' : ''}</small></button>`).join('')}</div></details>`;
    }).join('') || '<p class="empty">找不到符合的家具</p>';
}
$('q').addEventListener('input', drawCat);
function addItem(k, px, py, drop) {
  commit();
  const it = mk(k, Math.round(px / 5) * 5, Math.round(py / 5) * 5, 0, S.style);
  const aw = drop && autoWall(it, px, py);
  if (!aw && MOUNT(k) === 'w') snapWall(it, px, py);
  S.items.push(it);
  sel = it.id;
  selW = null;
  if (mq.matches) openSheet(null);
  all();
  if (!aw)
    toast(
      '已加入「' +
        it.name +
        '」' +
        (MOUNT(k) === 'w'
          ? isOpen(k)
            ? '，會自動貼齊最近的牆；拖到房間中間放開會自動建牆'
            : '，會自動貼齊最近的牆'
          : '')
    );
}
let pd = null;
let lastPT = 'mouse';
$('cat').addEventListener('click', e => {
  const t = e.target.closest('.tile');
  if (!t || lastPT === 'mouse') return;
  if (t.dataset.act) {
    cuAct(t.dataset.act);
    return;
  }
  if (t.dataset.tool) {
    if (mq.matches) openSheet(null);
    setTool('wall');
    toast('畫牆模式：在平面圖上拖曳即可畫牆');
    return;
  }
  if (tab !== '2d') setTab('2d');
  addItem(t.dataset.k, S.room.w / 2, S.room.d / 2);
});
$('cat').addEventListener(
  'keydown',
  e => {
    if (e.key === 'Enter' || e.key === ' ') lastPT = 'key';
  },
  true
);
$('cat').addEventListener('pointerdown', e => {
  const t = e.target.closest('.tile');
  lastPT = e.pointerType || 'mouse';
  if (!t || e.button > 0 || lastPT !== 'mouse') return;
  if (e.pointerType === 'mouse') e.preventDefault();
  if (t.dataset.act) {
    cuAct(t.dataset.act);
    return;
  }
  if (t.dataset.tool) {
    if (mq.matches) openSheet(null);
    setTool('wall');
    toast('畫牆模式：在平面圖上拖曳即可畫牆');
    return;
  }
  pd = { k: t.dataset.k, x: e.clientX, y: e.clientY, g: null, t };
});
window.addEventListener('pointermove', e => {
  if (!pd) return;
  if (!pd.g && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) > 6) {
    if (tab !== '2d') setTab('2d');
    pd.g = document.createElement('div');
    pd.g.className = 'ghost';
    pd.g.innerHTML = thumb(pd.k);
    document.body.appendChild(pd.g);
  }
  if (pd.g) {
    pd.g.style.left = e.clientX + 'px';
    pd.g.style.top = e.clientY + 'px';
  }
});
window.addEventListener('pointerup', e => {
  if (!pd) return;
  const p = pd;
  pd = null;
  if (p.g) {
    p.g.remove();
    const r = svg.getBoundingClientRect();
    if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) {
      const q = pt(e);
      addItem(p.k, q.x, q.y, true);
    }
  } else if (e.target.closest('.tile') === p.t) {
    if (tab !== '2d') setTab('2d');
    addItem(p.k, S.room.w / 2, S.room.d / 2);
  }
});
window.addEventListener('pointercancel', () => {
  if (pd && pd.g) pd.g.remove();
  pd = null;
});
