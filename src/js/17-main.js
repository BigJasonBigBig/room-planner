/* ================= misc ================= */
function all() {
  draw2d();
  props();
  syncRoom();
  est();
  save();
  if (tab === '3d') build3d();
}
$('bUndo').onclick = undo;
$('bRedo').onclick = redo;
$('bReset').onclick = () => {
  commit();
  S = sample();
  sel = null;
  selW = null;
  fitView();
  drawCat();
  all();
  toast('已重設為範例，可按復原');
};
const dlg = $('dlg');
$('bIO').onclick = () => {
  $('io').value = JSON.stringify(S, null, 1);
  try {
    dlg.showModal();
  } catch (e) {
    dlg.setAttribute('open', '');
  }
};
$('ioClose').onclick = () => dlg.close();
$('ioCopy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('io').value);
    toast('已複製');
  } catch (e) {
    $('io').select();
    toast('請手動複製選取的文字');
  }
};
$('ioLoad').onclick = () => {
  try {
    const o = migrate(JSON.parse($('io').value));
    if (!o.room) throw 0;
    commit();
    S = o;
    uid = Math.max(0, ...S.items.map(i => i.id || 0)) + 1;
    wuid = Math.max(0, ...S.walls.map(w => w.id || 0)) + 1;
    sel = null;
    selW = null;
    fitView();
    drawCat();
    all();
    dlg.close();
    toast('已載入設計');
  } catch (e) {
    toast('格式不正確，無法載入');
  }
};
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select')) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && (k === 'y' || (k === 'z' && e.shiftKey))) {
    e.preventDefault();
    redo();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && k === 'z') {
    e.preventDefault();
    undo();
    return;
  }
  if (tab === '3d' && mode === 'walk') {
    const mv = {
      w: [1, 0],
      arrowup: [1, 0],
      s: [-1, 0],
      arrowdown: [-1, 0],
      a: [0, -1],
      arrowleft: [0, -1],
      d: [0, 1],
      arrowright: [0, 1]
    }[k];
    if (mv) {
      e.preventDefault();
      if (mv[0]) move(mv[0] * 25);
      else strafe(-mv[1] * 25);
    }
    return;
  }
  if (tab !== '2d') return;
  if (e.key === 'Escape') {
    if (mode2 !== 'sel') setTool('sel');
    sel = null;
    selW = null;
    draw2d();
    props();
    return;
  }
  if (k === 'w' && !e.ctrlKey && !e.metaKey) {
    setTool(mode2 === 'wall' ? 'sel' : 'wall');
    return;
  }
  const it = cur(),
    w = curW();
  if (!it && !w) return;
  if ((e.ctrlKey || e.metaKey) && k === 'd') {
    e.preventDefault();
    act('dup');
    return;
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    act('del');
  } else if (k === 'r') act(e.shiftKey ? 'rotL' : 'rot');
  else if (e.key === ']') act('r15');
  else if (e.key === '[') act('l15');
  else {
    const mv = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (mv) {
      e.preventDefault();
      commit();
      const f = e.shiftKey ? 4 : 1,
        dx = mv[0] * f,
        dy = mv[1] * f;
      if (w) {
        w.x1 += dx;
        w.x2 += dx;
        w.y1 += dy;
        w.y2 += dy;
        normW(w);
        S.items.forEach(i => {
          if (i.wid === w.id) {
            i.x += dx;
            i.y += dy;
          }
        });
      } else if (MOUNT(it.type) === 'w') snapWall(it, it.x + dx, it.y + dy);
      else {
        it.x += dx;
        it.y += dy;
      }
      all();
    }
  }
});
libInit();
S = load();
fitView();
drawCat();
all();
heavyIn();
