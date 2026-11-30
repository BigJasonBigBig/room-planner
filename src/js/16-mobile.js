/* ================= mobile ================= */
let sheet = null;
function openSheet(k) {
  sheet = k;
  $('lib').classList.toggle('open', k === 'lib');
  $('insp').classList.toggle('open', ['obj', 'room', 'est'].includes(k));
  if (k && k !== 'lib') {
    $('insp').dataset.show = k;
    $('rTitle').textContent = { obj: '物件', room: '房間與風格', est: '估價' }[k];
    $('insp').scrollTop = 0;
  }
  document.querySelectorAll('.mbar button').forEach(b => b.classList.toggle('on', b.dataset.sh === k));
}
document
  .querySelectorAll('.mbar button')
  .forEach(b => (b.onclick = () => openSheet(sheet === b.dataset.sh ? null : b.dataset.sh)));
document.querySelectorAll('.shx').forEach(b => (b.onclick = () => openSheet(null)));
mq.addEventListener('change', () => {
  openSheet(null);
  draw2d();
});
window.addEventListener('resize', () => {
  if (tab === '2d') draw2d();
});
/* two-finger pinch / pan on the plan */
const tp = new Map();
let pinch = null;
function sv() {
  const r = svg.getBoundingClientRect(),
    m = Math.max(S.room.w, S.room.d) / (mq.matches ? 16 : 11),
    bw = (S.room.w + 2 * m) / vz,
    bh = (S.room.d + 2 * m) / vz;
  return { r, s: Math.min(r.width / bw, r.height / bh) };
}
svg.addEventListener(
  'pointerdown',
  e => {
    if (e.pointerType !== 'touch') return;
    tp.set(e.pointerId, [e.clientX, e.clientY]);
    if (tp.size === 2) {
      if (drag && !drag.pan && !drag.nw) {
        if (drag.moved) S = JSON.parse(hist.pop());
        else hist.pop();
      }
      drag = null;
      const [a, b] = [...tp.values()],
        mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2,
        p = svg.createSVGPoint();
      p.x = mx;
      p.y = my;
      const q = p.matrixTransform(svg.getScreenCTM().inverse());
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, vz0: vz, px: q.x, py: q.y };
      e.stopImmediatePropagation();
    }
  },
  true
);
svg.addEventListener(
  'pointermove',
  e => {
    if (!tp.has(e.pointerId)) return;
    tp.set(e.pointerId, [e.clientX, e.clientY]);
    if (!pinch || tp.size < 2) return;
    e.stopImmediatePropagation();
    const [a, b] = [...tp.values()],
      mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2;
    vz = clamp((pinch.vz0 * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.d, 0.4, 8);
    const { r, s } = sv();
    vcx = pinch.px - (mx - r.left - r.width / 2) / s;
    vcy = pinch.py - (my - r.top - r.height / 2) / s;
    draw2d();
  },
  true
);
const tEnd = e => {
  if (!tp.has(e.pointerId)) return;
  tp.delete(e.pointerId);
  if (pinch) {
    e.stopImmediatePropagation();
    if (tp.size < 2) {
      pinch = null;
      drag = null;
      all();
    }
  }
};
svg.addEventListener('pointerup', tEnd, true);
svg.addEventListener(
  'pointercancel',
  e => {
    tEnd(e);
    if (drag) {
      if (drag.moved && !drag.pan && !drag.nw) S = JSON.parse(hist.pop());
      drag = null;
      all();
    }
  },
  true
);
