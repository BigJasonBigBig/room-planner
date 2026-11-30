const B = (x, y, z, w, h, d, c, m, r, rot) => ({ k: 'b', x, y, z, w, h, d, c, m, r: r == null ? 1 : r, rot });
const C = (x, y, z, rt, rb, h, c, m, seg, open, rot) => ({
  k: 'c',
  x,
  y,
  z,
  rt,
  rb,
  h,
  c,
  m,
  seg: seg || 24,
  open,
  rot
});
const E = (x, y, z, w, h, d, c, m, rot) => ({ k: 'e', x, y, z, w, h, d, c, m, rot });
const Tr = (x, y, z, Rr, r, c, m, rot) => ({ k: 't', x, y, z, Rr, r, c, m, rot });
const Pl = (x, y, z, w, h, c, m, rot) => ({ k: 'p', x, y, z, w, h, c, m, rot });
function sofaParts(P, ox, oz, w, d, h, c, leg, o) {
  const lh = 12,
    aw = Math.min(18, w * 0.12),
    bd = Math.min(24, d * 0.26),
    seat = Math.max(lh + 24, h * 0.5),
    la = o.L ? aw : 0,
    ra = o.R ? aw : 0,
    iw = w - la - ra,
    n = o.n,
    cw = iw / n,
    x0 = ox - w / 2 + la;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      P.push(C(ox + sx * (w / 2 - 7), lh / 2, oz + sz * (d / 2 - 7), 2, 1.5, lh, leg, 'wood', 16));
  P.push(
    B(ox, lh + 7, oz, w, 14, d, c, 'fabric', 4),
    B(ox, (lh + h) / 2, oz - d / 2 + 8, w, h - lh, 16, c, 'fabric', 5)
  );
  if (o.L) P.push(B(ox - w / 2 + aw / 2, (lh + h * 0.66) / 2, oz, aw, h * 0.66 - lh, d, c, 'fabric', 6));
  if (o.R) P.push(B(ox + w / 2 - aw / 2, (lh + h * 0.66) / 2, oz, aw, h * 0.66 - lh, d, c, 'fabric', 6));
  for (let i = 0; i < n; i++) {
    const x = x0 + cw * (i + 0.5);
    P.push(
      B(
        x,
        (lh + 14 + seat) / 2 + 0.5,
        oz - d / 2 + bd + (d - bd) / 2,
        cw - 1,
        seat - lh - 14 + 1,
        d - bd - 2,
        c,
        'fabric',
        6
      ),
      B(x, (seat + h - 3) / 2, oz - d / 2 + 22, cw - 2, h - 3 - seat, 15, shade(c, 0.04), 'fabric', 7, [-0.14, 0, 0])
    );
  }
  return { seat, iw, x0 };
}
function parts(it) {
  const { w, d, h, color: c } = it,
    st = STYLES[S.style] || STYLES.nordic,
    leg = shade(st.wood, -0.25),
    mt = st.metal,
    P = [],
    rnd = rng(it.id * 31 + 7),
    WH = '#f6f5f2';
  const legs = (lh, ix, iz, col, m, rt, rb) => {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        P.push(C(sx * (w / 2 - ix), lh / 2, sz * (d / 2 - iz), rt || 2, rb || 1.5, lh, col || leg, m || 'wood', 16));
  };
  const curtains = (top, fz) => {
    const fh = top + it.elev - 2,
      cc = shade(st.fabric, 0.12);
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++)
        P.push(C(s * (w / 2 + 6 + i * 4.6), top - fh / 2, fz + 9 + (i % 2) * 1.4, 2.6, 2.9, fh, cc, 'fabric', 12));
  };
  const fronts = (n, y0, y1, z, col, hy) => {
    const fw = w / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + fw * (i + 0.5);
      P.push(B(x, (y0 + y1) / 2, z, fw - 0.8, y1 - y0, 1.6, shade(col, 0.03), 'wood', 0.5));
      if (hy != null)
        P.push(
          B(
            x + (n > 1 ? (i % 2 ? -1 : 1) * (fw / 2 - 4) : 0),
            hy,
            z + 1.4,
            n > 1 ? 1.4 : fw * 0.4,
            n > 1 ? 24 : 1.2,
            1.4,
            mt,
            'metal',
            0.5
          )
        );
    }
  };
  switch (CAT[it.type].s) {
    case 'custom':
      return customParts(it);
    case 'hole':
      if (!it.wid) P.push(Pl(0, h / 2, -d / 2 + 1, w, h, '#3a3835', 'plain'));
      for (const sx of [-1, 1]) P.push(B(sx * (w / 2 - 0.6), h / 2, 0, 1.2, h, d + 0.4, '#f4f3f0', 'plain', 0.2));
      P.push(B(0, h - 0.6, 0, w, 1.2, d + 0.4, '#f4f3f0', 'plain', 0.2));
      break;
    case 'pillar': {
      const H = S.room.h;
      P.push(B(0, H / 2, 0, w, H, d, c, 'plain', 0.4), B(0, 4.5, 0, w + 2.4, 9, d + 2.4, '#f6f4ef', 'plain', 0.3));
      break;
    }
    case 'beam':
      P.push(B(0, h / 2, 0, w, h, d, c, 'plain', 0.4));
      break;
    case 'sofa': {
      const n = w >= 190 ? 3 : w >= 130 ? 2 : 1,
        r = sofaParts(P, 0, 0, w, d, h, c, leg, { L: true, R: true, n });
      if (n > 1)
        for (const s of [-1, 1])
          P.push(
            B(s * (r.iw / 2 - 24), r.seat + 17, -d / 2 + Math.min(24, d * 0.26) + 11, 40, 36, 12, st.rug, 'fabric', 6, [
              -0.3,
              s * 0.12,
              0
            ])
          );
      break;
    }
    case 'sofaL': {
      sofaParts(P, -45, -d / 2 + 45, w - 90, 90, h, c, leg, { L: true, R: false, n: 2 });
      const r = sofaParts(P, w / 2 - 45, 0, 90, d, h, c, leg, { L: false, R: true, n: 1 });
      P.push(
        B(-w / 2 + 40, r.seat + 17, -d / 2 + 35, 40, 36, 12, st.rug, 'fabric', 6, [-0.3, 0.15, 0]),
        B(w / 2 - 50, r.seat + 17, -d / 2 + 35, 40, 36, 12, shade(st.rug, -0.15), 'fabric', 6, [-0.3, -0.2, 0])
      );
      break;
    }
    case 'ottoman':
      legs(10, 8, 8);
      P.push(B(0, (10 + h) / 2, 0, w, h - 10, d, c, 'fabric', 8));
      break;
    case 'bed': {
      legs(8, 8, 8);
      P.push(
        B(0, 19, 0, w, 22, d, st.wood, 'wood', 2),
        B(0, 41, 3, w - 6, 22, d - 12, '#f3f1ec', 'fabric', 7),
        B(0, 47.5, d * 0.15 + 1, w + 3, 18, d * 0.7, c, 'fabric', 4),
        B(0, 56.3, -d * 0.2 + 7, w + 3.5, 3, 13, shade(c, 0.1), 'fabric', 1.4),
        B(0, (8 + h) / 2, -d / 2 + 5, w + 4, h - 8, 10, shade(c, -0.12), 'fabric', 4)
      );
      const pn = w >= 120 ? 2 : 1;
      for (let i = 0; i < pn; i++)
        P.push(B(pn > 1 ? ((i ? 1 : -1) * w) / 4 : 0, 58, -d / 2 + 30, w / pn - 16, 12, 34, '#fbfaf7', 'fabric', 5.5));
      break;
    }
    case 'table': {
      const t = it.type === 'coffee' ? 4 : 3.5;
      P.push(B(0, h - t / 2, 0, w, t, d, c, 'wood', 1.2));
      if (it.type === 'desk' || it.type === 'standing') {
        for (const sx of [-1, 1])
          for (const sz of [-1, 1])
            P.push(B(sx * (w / 2 - 4), (h - t) / 2, sz * (d / 2 - 4), 3, h - t, 3, mt, 'metal', 0.8));
        P.push(
          B(w / 2 - 26, h - t - 8, 0, 42, 14, d - 8, c, 'wood', 0.6),
          B(w / 2 - 26, h - t - 8, d / 2 - 3.6, 12, 1.2, 1.6, mt, 'metal', 0.5),
          B(0, h + 22, -d / 2 + 12, 56, 32, 2, '#151517', 'metal', 0.8),
          B(0, h + 22, -d / 2 + 13.1, 54, 30, 0.3, '#050507', 'screen', 0.1),
          C(0, h + 3, -d / 2 + 10, 1.2, 1.2, 6, '#151517', 'metal', 12),
          B(0, h + 0.6, -d / 2 + 10, 18, 1.2, 12, '#151517', 'metal', 0.5),
          B(0, h + 0.8, d * 0.05, 40, 1.6, 13, '#2a2a2c', 'plain', 0.6)
        );
      } else {
        const lh = h - t;
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) P.push(C(sx * (w / 2 - 8), lh / 2, sz * (d / 2 - 8), 2.6, 1.7, lh, c, 'wood', 16));
        if (it.type === 'coffee')
          P.push(B(0, 11, 0, w - 14, 2, d - 14, c, 'wood', 0.8), C(w * 0.22, h + 6, 0, 5, 4, 12, '#e9e4da', 'ceramic'));
        else
          for (const s of [-1, 1])
            P.push(
              B(0, h - t - 4, s * (d / 2 - 8), w - 16, 7, 2, c, 'wood', 0.6),
              B(s * (w / 2 - 8), h - t - 4, 0, 2, 7, d - 16, c, 'wood', 0.6)
            );
      }
      break;
    }
    case 'roundt': {
      const t = 3.5;
      P.push(
        C(0, h - t / 2, 0, w / 2, w / 2, t, c, 'wood', 56),
        C(0, (h - t) / 2, 0, w > 80 ? 7 : 2.5, w > 80 ? 9 : 2.5, h - t, shade(c, -0.1), 'wood', 24),
        C(0, 1.5, 0, w * 0.27, w * 0.3, 3, shade(c, -0.1), 'wood', 40)
      );
      if (w > 80) P.push(C(0, h + 9, 0, 6, 4, 18, '#e9e4da', 'ceramic'));
      break;
    }
    case 'chair': {
      const sy = Math.min(44, h * 0.52);
      P.push(B(0, sy, 0, w, 4, d, c, 'wood', 1.5), B(0, sy + 3, 1, w - 6, 4, d - 8, st.fabric, 'fabric', 2));
      for (const s of [-1, 1])
        P.push(
          B(s * (w / 2 - 2.5), h / 2, -d / 2 + 2.5, 3.5, h, 3.5, c, 'wood', 1),
          C(s * (w / 2 - 3), (sy - 2) / 2, d / 2 - 3, 1.8, 1.3, sy - 2, c, 'wood', 12)
        );
      P.push(
        B(0, h - 9, -d / 2 + 2.5, w - 4, 14, 2.5, c, 'wood', 1),
        B(0, Math.max(sy + 10, h - 28), -d / 2 + 2.5, w - 4, 4, 2, c, 'wood', 0.8)
      );
      break;
    }
    case 'stool': {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        P.push(C(Math.sin(a) * w * 0.36, (h - 5) / 2, Math.cos(a) * w * 0.36, 1, 1.1, h - 5, c, 'metal', 10));
      }
      P.push(
        Tr(0, h * 0.32, 0, w * 0.36, 0.8, c, 'metal', [Math.PI / 2, 0, 0]),
        C(0, h - 2.5, 0, w / 2, (w / 2) * 0.92, 5, st.fabric, 'fabric', 32)
      );
      break;
    }
    case 'office': {
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566;
        P.push(
          B(Math.sin(a) * 14, 5, Math.cos(a) * 14, 4, 3, 28, '#2a2a2c', 'metal', 1, [0, a, 0]),
          E(Math.sin(a) * 28, 2.5, Math.cos(a) * 28, 5, 5, 5, '#1a1a1a', 'plain')
        );
      }
      P.push(
        C(0, 26, 0, 2.5, 2.5, 34, '#9aa0a6', 'metal', 16),
        B(0, 47, 0, w * 0.82, 8, d * 0.78, c, 'fabric', 4),
        B(0, h - 28, -d * 0.36, w * 0.78, 52, 7, c, 'fabric', 5, [-0.12, 0, 0]),
        B(0, h - 28, -d * 0.36 - 4, w * 0.7, 46, 2, '#2a2a2c', 'plain', 1, [-0.12, 0, 0])
      );
      for (const s of [-1, 1])
        P.push(
          B(s * w * 0.42, 56, 0, 2.5, 18, 2.5, '#2a2a2c', 'metal', 1),
          B(s * w * 0.42, 65, 0, 6, 2.5, 24, '#2a2a2c', 'plain', 1.2)
        );
      break;
    }
    case 'tv': {
      const n = w >= 150 ? 3 : 2,
        fw = w / n,
        tw = Math.min(w - 20, 145),
        tvh = tw * 0.5625;
      legs(10, 6, 6, mt, 'metal', 1.2, 1.2);
      P.push(B(0, (10 + h) / 2, 0, w, h - 10, d, c, 'wood', 1));
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + fw * (i + 0.5);
        P.push(
          B(x, (10 + h) / 2, d / 2 + 0.3, fw - 1.6, h - 14, 1, shade(c, 0.04), 'wood', 0.5),
          B(x, h - 7, d / 2 + 1, fw * 0.4, 1, 0.8, mt, 'metal', 0.3)
        );
      }
      P.push(
        B(0, h + 0.6, -d / 2 + 12, 30, 1.2, 18, '#1a1a1c', 'metal', 0.5),
        B(0, h + 5, -d / 2 + 8, 6, 8, 2, '#1a1a1c', 'metal', 0.5),
        B(0, h + 9 + tvh / 2, -d / 2 + 10, tw, tvh, 3, '#1a1a1c', 'metal', 0.8),
        B(0, h + 9 + tvh / 2, -d / 2 + 11.6, tw - 1.6, tvh - 1.6, 0.3, '#050507', 'screen', 0.1),
        C(w / 2 - 18, h + 11, 0, 4, 5, 22, '#d9d2c5', 'ceramic')
      );
      break;
    }
    case 'sideboard': {
      legs(14, 6, 6, leg, 'wood', 1.6, 1.2);
      P.push(B(0, (14 + h) / 2, -0.5, w, h - 14, d - 1, c, 'wood', 1));
      fronts(Math.max(2, Math.round(w / 45)), 16, h - 2, d / 2 - 0.6, c, (14 + h) / 2);
      P.push(
        C(-w * 0.25, h + 14, 0, 6, 4, 28, '#d9d2c5', 'ceramic'),
        B(w * 0.2, h + 3, 0, 30, 6, 22, '#3a3a3a', 'plain', 0.5)
      );
      break;
    }
    case 'ward': {
      const n = Math.max(2, Math.round(w / 60));
      P.push(
        B(0, 4, 0, w - 4, 8, d - 4, shade(c, -0.35), 'wood', 0.5),
        B(0, (8 + h) / 2, -0.5, w, h - 8, d - 1, c, 'wood', 0.8)
      );
      fronts(n, 9, h - 1, d / 2 - 0.8, c, (8 + h) / 2);
      break;
    }
    case 'cab': {
      legs(10, 4, 4);
      P.push(B(0, (10 + h) / 2, 0, w, h - 10, d, c, 'wood', 1));
      const fh = (h - 14) / 2;
      for (let i = 0; i < 2; i++) {
        const y = 12 + fh * (i + 0.5);
        P.push(
          B(0, y, d / 2 + 0.3, w - 3, fh - 1.2, 1, shade(c, 0.04), 'wood', 0.5),
          E(0, y, d / 2 + 1.4, 2.4, 2.4, 2, mt, 'metal')
        );
      }
      P.push(
        C(0, h + 1, -3, 5, 6, 2, '#d9d2c5', 'ceramic'),
        C(0, h + 14, -3, 0.6, 0.6, 24, mt, 'metal', 8),
        C(0, h + 29, -3, 8, 11, 15, '#f4efe3', 'shade', 24, true),
        E(0, h + 26, -3, 4, 5, 4, '#fff2d6', 'emit')
      );
      break;
    }
    case 'dresser': {
      legs(10, 4, 4);
      P.push(B(0, (10 + h) / 2, 0, w, h - 10, d, c, 'wood', 1));
      const n = Math.max(3, Math.floor((h - 14) / 24)),
        fh = (h - 14) / n;
      for (let i = 0; i < n; i++) {
        const y = 12 + fh * (i + 0.5);
        P.push(B(0, y, d / 2 + 0.3, w - 3, fh - 1.2, 1, shade(c, 0.04), 'wood', 0.5));
        for (const s of [-1, 1]) P.push(E(s * w * 0.25, y, d / 2 + 1.4, 2.4, 2.4, 2, mt, 'metal'));
      }
      P.push(
        B(-w * 0.15, h + 0.8, 0, 34, 1.6, 24, '#3a3a3a', 'plain', 0.5),
        C(w * 0.25, h + 10, 0, 5, 4, 20, '#e9e4da', 'ceramic')
      );
      break;
    }
    case 'vanity': {
      const t = 3;
      legs(h - t, 5, 5, c, 'wood', 2, 1.4);
      P.push(
        B(0, h - t / 2, 0, w, t, d, c, 'wood', 1),
        B(0, h - t - 7, 0, w - 12, 10, d - 6, c, 'wood', 0.6),
        B(0, h - t - 7, d / 2 - 2.6, 14, 1.2, 1.4, mt, 'metal', 0.5),
        B(0, h + 42, -d / 2 + 4, w * 0.62, 72, 3, mt, 'metal', 1.2),
        B(0, h + 42, -d / 2 + 5.6, w * 0.62 - 4, 68, 0.4, '#dfe7eb', 'mirror', 0.2),
        C(-w * 0.3, h + 5, 0, 3, 3.5, 10, '#e9e4da', 'ceramic')
      );
      break;
    }
    case 'shelf': {
      P.push(B(0, h / 2, -d / 2 + 0.6, w - 2, h, 1.2, shade(c, -0.08), 'wood', 0.2));
      for (const s of [-1, 1]) P.push(B(s * (w / 2 - 1), h / 2, 0, 2, h, d, c, 'wood', 0.4));
      const lv = Math.max(3, Math.round(h / 40) + 1),
        gap = (h - 4) / (lv - 1),
        pal = ['#7b2e2e', '#2f4b6e', '#c9b38b', '#3d5a45', '#d8d2c4', '#8a6d4b', '#4a4a4a', '#b5523b'];
      for (let i = 0; i < lv; i++) {
        const y = 2 + i * gap;
        P.push(B(0, y, 0, w - 2, 2, d, c, 'wood', 0.4));
        if (i === lv - 1) break;
        if (rnd() < 0.2) {
          P.push(C(w * 0.15, y + 1 + gap * 0.3, 0, 4, 5, gap * 0.6, '#e5ded2', 'ceramic'));
          continue;
        }
        let x = -w / 2 + 3;
        while (x < w / 2 - 6) {
          const bw = 2.4 + rnd() * 3,
            bh = Math.min(gap - 4, gap * (0.6 + rnd() * 0.3));
          if (rnd() < 0.08) {
            x += 6;
            continue;
          }
          P.push(
            B(x + bw / 2, y + 1 + bh / 2, d * 0.05, bw, bh, d * 0.72, pal[Math.floor(rnd() * pal.length)], 'plain', 0.3)
          );
          x += bw + 0.3;
        }
      }
      if (h < 120)
        P.push(
          C(-w * 0.25, h + 12, 0, 5, 4, 24, '#d9d2c5', 'ceramic'),
          B(w * 0.15, h + 3, 0, 24, 6, 18, '#2f4b6e', 'plain', 0.4)
        );
      break;
    }
    case 'kitchen': {
      const n = Math.max(1, Math.round(w / 60));
      P.push(
        B(0, 5, -2, w, 10, d - 6, '#2a2a2a', 'plain', 0.3),
        B(0, (10 + h - 4) / 2, -1, w, h - 14, d - 2, c, 'wood', 0.5)
      );
      fronts(n, 11, h - 5, d / 2 - 1, c, h - 12);
      const sx = w * 0.22;
      P.push(
        B(0, h - 2, 0, w, 4, d + 1, '#e9e6e1', 'stone', 0.6),
        B(sx, h + 0.1, 0, 50, 0.4, 38, '#a3a8ad', 'metal', 2),
        B(sx, h + 0.35, 0, 44, 0.3, 32, '#6f757a', 'metal', 3),
        C(sx, h + 12, -d / 2 + 10, 1.4, 1.7, 24, '#d0d4d7', 'metal', 16),
        B(sx, h + 23.5, -d / 2 + 17, 2.2, 2.2, 16, '#d0d4d7', 'metal', 1.1)
      );
      if (w >= 150) {
        const cx = -w * 0.25;
        P.push(B(cx, h + 0.3, 0, 58, 0.6, 50, '#0c0c0e', 'screen', 1.5));
        for (const o of [-13, 13]) P.push(C(cx + o, h + 0.65, 0, 9, 9, 0.15, '#2c2c31', 'screen', 32));
      }
      break;
    }
    case 'island': {
      P.push(
        B(0, 5, -14, w - 6, 10, d - 34, '#2a2a2a', 'plain', 0.3),
        B(0, (10 + h - 4) / 2, -13, w - 2, h - 14, d - 30, c, 'wood', 0.5),
        B(0, h - 2, 0, w + 4, 4, d, '#e9e6e1', 'stone', 0.8)
      );
      const n = Math.max(2, Math.round(w / 60)),
        fw = (w - 2) / n;
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + 1 + fw * (i + 0.5);
        P.push(
          B(x, (10 + h - 4) / 2, -d / 2 + 1.2, fw - 0.8, h - 16, 1.6, shade(c, 0.03), 'wood', 0.5),
          B(x, h - 12, -d / 2, fw * 0.5, 1.2, 1.4, mt, 'metal', 0.5)
        );
      }
      P.push(C(-w * 0.25, h + 8, 0, 10, 6, 14, '#d9d2c5', 'ceramic'));
      break;
    }
    case 'fridge':
      P.push(
        B(0, h / 2 + 1, -1, w, h - 2, d - 2, shade(c, -0.06), 'metal', 3),
        B(0, h * 0.67 + 1, d / 2 - 1, w - 1, h * 0.64, 2, c, 'metal', 2.5),
        B(0, h * 0.17 + 1.5, d / 2 - 1, w - 1, h * 0.32, 2, c, 'metal', 2.5),
        B(w / 2 - 6, h * 0.62, d / 2 + 1.6, 2, h * 0.3, 2.5, '#bfc3c6', 'metal', 1),
        B(0, h * 0.31, d / 2 + 1.6, w * 0.5, 2, 2.5, '#bfc3c6', 'metal', 1)
      );
      break;
    case 'tall': {
      P.push(
        B(0, 4, 0, w - 4, 8, d - 4, shade(c, -0.35), 'wood', 0.5),
        B(0, (8 + h) / 2, -0.5, w, h - 8, d - 1, c, 'wood', 0.8),
        B(0, 30, d / 2 - 0.6, w - 1, 42, 1.6, shade(c, 0.03), 'wood', 0.5),
        B(0, 74, d / 2 - 0.4, w - 2, 44, 2, '#141416', 'screen', 1),
        B(0, 94, d / 2 + 1.4, w * 0.6, 1.4, 1.6, '#c8ccd0', 'metal', 0.6),
        B(0, 116, d / 2 - 0.4, w - 2, 34, 2, '#141416', 'screen', 1),
        B(0, (136 + h) / 2, d / 2 - 0.6, w - 1, h - 138, 1.6, shade(c, 0.03), 'wood', 0.5),
        B(0, 140, d / 2 + 1.2, w * 0.5, 1.2, 1.4, mt, 'metal', 0.5)
      );
      break;
    }
    case 'toilet':
      P.push(
        B(0, 14, -4, w * 0.55, 28, d * 0.5, c, 'ceramic', 6),
        E(0, 31, d * 0.1, w, 22, d * 0.68, c, 'ceramic'),
        E(0, 42.5, d * 0.1, w * 0.98, 3, d * 0.7, '#ffffff', 'ceramic'),
        B(0, 60, -d / 2 + 10, w * 0.95, 34, 18, c, 'ceramic', 4),
        B(0, 77.5, -d / 2 + 10, w * 0.97, 2, 19, '#ffffff', 'ceramic', 1),
        C(0, 78.8, -d / 2 + 10, 1.8, 1.8, 1, '#c8ccd0', 'metal', 16)
      );
      break;
    case 'basin': {
      legs(14, 5, 5, mt, 'metal', 1.4, 1.4);
      P.push(B(0, (14 + h - 3) / 2, 0, w, h - 17, d, c, 'wood', 0.8));
      fronts(w >= 80 ? 2 : 1, 16, h - 5, d / 2 + 0.2, c, h - 14);
      P.push(
        B(0, h - 1.5, 0, w, 3, d, '#f2f1ee', 'stone', 0.6),
        E(0, h + 5, 2, w * 0.5, 12, d * 0.6, '#fbfbfa', 'ceramic'),
        C(0, h + 12, -d / 2 + 6, 1.3, 1.5, 24, '#d0d4d7', 'metal', 16),
        B(0, h + 23, -d / 2 + 11, 2, 2, 12, '#d0d4d7', 'metal', 1),
        B(0, h + 65, -d / 2 + 1.5, w * 0.8, 70, 1.5, '#c8ccd0', 'metal', 1),
        B(0, h + 65, -d / 2 + 2.4, w * 0.8 - 3, 67, 0.3, '#dfe7eb', 'mirror', 0.1)
      );
      break;
    }
    case 'tub':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'ceramic', 8),
        B(0, h + 0.05, 0, w - 14, 0.3, d - 14, '#dbe7ec', 'ceramic', 10),
        B(0, h - 2, 0, w - 16, 0.3, d - 16, '#cfe2ea', 'glass', 10),
        C(w / 2 - 10, h + 8, 0, 1.5, 1.5, 16, '#d0d4d7', 'metal', 16),
        B(w / 2 - 15, h + 15, 0, 10, 2, 2, '#d0d4d7', 'metal', 1)
      );
      break;
    case 'shower': {
      P.push(
        B(0, 3, 0, w, 6, d, '#fbfbfa', 'ceramic', 2),
        Pl(0, h / 2 + 3, d / 2 - 1, w - 2, h - 6, c, 'glass'),
        Pl(w / 2 - 1, h / 2 + 3, 0, d - 2, h - 6, c, 'glass', [0, Math.PI / 2, 0]),
        B(0, h + 3, d / 2 - 1, w, 2, 2, '#c8ccd0', 'metal', 0.8),
        B(w / 2 - 1, h + 3, 0, 2, 2, d, '#c8ccd0', 'metal', 0.8),
        B(w / 2 - 1, h / 2 + 3, d / 2 - 1, 2, h - 6, 2, '#c8ccd0', 'metal', 0.8),
        C(-w / 2 + 5, h * 0.55, -d / 2 + 5, 1.2, 1.2, h * 0.9, '#d0d4d7', 'metal', 12),
        C(-w / 2 + 12, h - 8, -d / 2 + 12, 11, 11, 1.5, '#d0d4d7', 'metal', 32),
        C(0, 6.2, 0, 4, 4, 0.3, '#9aa0a6', 'metal', 24)
      );
      break;
    }
    case 'washer':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'plain', 3),
        B(0, h - 8, d / 2 + 0.3, w - 4, 12, 1, '#e8e8e6', 'plain', 1),
        B(w * 0.2, h - 8, d / 2 + 0.9, 14, 5, 0.4, '#1c1c1e', 'screen', 0.4),
        Tr(0, h * 0.42, d / 2 + 1, w * 0.3, 2.5, '#c8ccd0', 'metal'),
        C(0, h * 0.42, d / 2 + 0.6, w * 0.28, w * 0.28, 1, '#2c3135', 'screen', 40, false, [Math.PI / 2, 0, 0])
      );
      break;
    case 'lamp':
      P.push(
        C(0, 1.2, 0, w * 0.38, w * 0.4, 2.4, mt, 'metal', 32),
        C(0, (h - 26) / 2 + 1, 0, 1, 1, h - 26, mt, 'metal', 12),
        C(0, h - 17, 0, w * 0.34, w * 0.5, 34, '#f3eee2', 'shade', 32, true),
        E(0, h - 22, 0, 8, 10, 8, '#fff2d6', 'emit')
      );
      break;
    case 'pendant':
      P.push(
        C(0, h - 1, 0, 6, 6, 2, c, 'metal', 24),
        C(0, (h + 24) / 2, 0, 0.3, 0.3, h - 26, '#222', 'plain', 6),
        C(0, 12, 0, w * 0.12, w / 2, 24, c, 'metalD', 40, true),
        E(0, 6, 0, 9, 9, 9, '#fff2d6', 'emit')
      );
      break;
    case 'ceilLight':
      P.push(
        C(0, h / 2, 0, w / 2, (w / 2) * 0.94, h, '#fbfaf6', 'glow', 48),
        C(0, h - 0.5, 0, w / 2 + 0.5, w / 2 + 0.5, 1, '#e6e6e3', 'plain', 48)
      );
      break;
    case 'down':
      P.push(
        C(0, h / 2, 0, w / 2 + 1.2, w / 2 + 1.2, h * 0.6, '#dedede', 'metal', 24),
        C(0, h * 0.15, 0, w / 2 - 0.5, w / 2 - 0.5, 0.4, '#fff6e6', 'emit', 24)
      );
      break;
    case 'fan': {
      P.push(
        C(0, h - 10, 0, 1.2, 1.2, 20, shade(st.metal, -0.1), 'metal', 12),
        C(0, h - 1, 0, 6, 6, 2, st.metal, 'metal', 24),
        C(0, h - 25, 0, 10, 12, 10, st.metal, 'metal', 32),
        C(0, h - 32, 0, 7, 7, 4, '#fbfaf6', 'glow', 24)
      );
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566,
          L = w / 2 - 12;
        P.push(
          B(Math.sin(a) * (12 + L / 2), h - 27, Math.cos(a) * (12 + L / 2), 13, 0.8, L, c, 'wood', 0.4, [0.08, a, 0])
        );
      }
      break;
    }
    case 'ac':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'plain', 6),
        B(0, 5, d / 2 - 3, w - 10, 2, 3, '#cfcfcd', 'plain', 0.5),
        B(w * 0.32, h * 0.6, d / 2 + 0.1, 6, 2, 0.3, '#4caf73', 'emit', 0.2)
      );
      break;
    case 'door': {
      P.push(
        B(-w / 2 - 3, h / 2 + 1.5, 0, 6, h + 3, d + 2, '#f2f1ec', 'plain', 0.6),
        B(w / 2 + 3, h / 2 + 1.5, 0, 6, h + 3, d + 2, '#f2f1ec', 'plain', 0.6),
        B(0, h + 3, 0, w + 12, 6, d + 2, '#f2f1ec', 'plain', 0.6),
        B(0, h / 2, 0, w - 1, h - 1, 4, c, 'wood', 0.5),
        B(0, h * 0.7, 2.2, w - 24, h * 0.42, 0.6, shade(c, 0.05), 'wood', 0.3),
        B(0, h * 0.27, 2.2, w - 24, h * 0.34, 0.6, shade(c, 0.05), 'wood', 0.3),
        ...(() => {
          const hs = it.hinge === 'R' ? -1 : 1,
            q = [];
          for (const z of [1, -1])
            q.push(
              C(hs * (w / 2 - 9), 100, z * 4, 1.8, 1.8, 3, mt, 'metal', 16, false, [Math.PI / 2, 0, 0]),
              B(hs * (w / 2 - 14), 100, z * 6, 12, 1.6, 1.6, mt, 'metal', 0.7)
            );
          return q;
        })()
      );
      break;
    }
    case 'window': {
      const top = Math.min(h + 25, S.room.h - it.elev - 6),
        fz = d / 2;
      P.push(
        B(0, -1.5, 3, w + 10, 3, d + 6, '#efeeea', 'stone', 0.5),
        B(0, h / 2, 0, w, 6, d, c, 'plain', 0.5),
        B(-w / 2 + 3, h / 2, 0, 6, h, d, c, 'plain', 0.5),
        B(w / 2 - 3, h / 2, 0, 6, h, d, c, 'plain', 0.5),
        B(0, h - 3, 0, w, 6, d, c, 'plain', 0.5),
        B(0, 3, 0, w, 6, d, c, 'plain', 0.5),
        it.wid
          ? Pl(0, h / 2, 0, w - 10, h - 10, '#cfe3ea', 'glass')
          : Pl(0, h / 2, -d / 2 + 1, w - 10, h - 10, '#dfeef8', 'sky'),
        B(0, h / 2, 1, 4, h - 6, 4, c, 'plain', 0.5),
        C(0, top, fz + 9, 1, 1, w + 60, shade(st.metal, -0.2), 'metal', 12, false, [0, 0, Math.PI / 2])
      );
      if (it.cur !== false) curtains(top, fz);
      else P.pop();
      break;
    }
    case 'balcony':
    case 'fold': {
      const top = Math.min(h + 15, S.room.h - it.elev - 6),
        fz = d / 2,
        gm = it.wid ? 'glass' : 'sky',
        gc = it.wid ? '#cfe3ea' : '#dfeef8';
      P.push(
        B(0, h - 3, 0, w, 6, d, c, 'metal', 0.5),
        B(0, 1.5, 0, w, 3, d + 2, c, 'metal', 0.5),
        B(-w / 2 + 3, h / 2, 0, 6, h, d, c, 'metal', 0.5),
        B(w / 2 - 3, h / 2, 0, 6, h, d, c, 'metal', 0.5),
        B(0, -1, 4, w + 8, 2, d + 8, '#efeeea', 'stone', 0.4)
      );
      const panel = (x, z, ry, pw, ph, y0) => {
        const co = Math.cos(ry),
          si = Math.sin(ry);
        for (const ox of [-(pw / 2 - 2.5), pw / 2 - 2.5])
          P.push(B(x + ox * co, y0 + ph / 2, z - ox * si, 5, ph, 4, c, 'metal', 0.6, [0, ry, 0]));
        P.push(
          B(x, y0 + ph - 3, z, pw, 6, 4, c, 'metal', 0.6, [0, ry, 0]),
          B(x, y0 + 4, z, pw, 8, 4, c, 'metal', 0.6, [0, ry, 0]),
          Pl(x, y0 + ph / 2 + 1, z, pw - 8, ph - 14, gc, gm, [0, ry, 0])
        );
      };
      if (CAT[it.type].s === 'balcony') {
        const n = w >= 280 ? 4 : 2,
          pw = (w - 12) / n + 4;
        for (let i = 0; i < n; i++) {
          const x = -w / 2 + 6 + ((w - 12) * (i + 0.5)) / n,
            z = i === 0 || i === n - 1 ? -1.8 : 1.8;
          panel(x, z, 0, pw, h - 6, 3);
          P.push(
            B(
              x + (i < n / 2 ? pw / 2 - 6 : -pw / 2 + 6),
              h * 0.45,
              z + (z > 0 ? 2.4 : -2.4),
              1.6,
              26,
              1.6,
              '#9aa0a6',
              'metal',
              0.6
            )
          );
        }
      } else {
        const n = Math.max(3, Math.round(w / 60)),
          pw = (w - 12) / n;
        for (let i = 0; i < n; i++) {
          const ry = (i % 2 ? -1 : 1) * 0.16;
          panel(-w / 2 + 6 + pw * (i + 0.5), 0, ry, pw * 0.99, h - 6, 3);
        }
      }
      P.push(C(0, top, fz + 9, 1, 1, w + 60, shade(st.metal, -0.2), 'metal', 12, false, [0, 0, Math.PI / 2]));
      if (it.cur !== false) curtains(top, fz);
      else P.pop();
      break;
    }
    case 'art':
      P.push(B(0, h / 2, 0, w, h, d, c, 'wood', 0.4), Pl(0, h / 2, d / 2 + 0.05, w - 8, h - 8, '#ffffff', 'art'));
      break;
    case 'mirror':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'metal', 0.6),
        B(0, h / 2, d / 2 - 0.6, w - 3, h - 3, 0.4, '#e3eaee', 'mirror', 0.1)
      );
      break;
    case 'plant': {
      const ph_ = Math.min(34, h * 0.3),
        big = it.type === 'plantL';
      P.push(
        C(0, ph_ / 2, 0, w * 0.3, w * 0.22, ph_, '#cbbfb0', 'ceramic', 28),
        C(0, ph_ - 1, 0, w * 0.28, w * 0.28, 1, '#3b2e24', 'plain')
      );
      const n = big ? 26 : 18,
        top = h - ph_;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + rnd() * 0.4,
          t = 0.2 + rnd() * 0.85,
          L = top * (0.5 + rnd() * 0.45),
          dx = Math.sin(t) * Math.sin(a),
          dy = Math.cos(t),
          dz = Math.sin(t) * Math.cos(a),
          b = ph_;
        const stem = C(dx * L * 0.32, b + dy * L * 0.32, dz * L * 0.32, 0.35, 0.5, L * 0.64, '#4d6b3c', 'leaf', 6);
        stem.rot = [t, a, 0, 'YXZ'];
        P.push(stem);
        P.push(
          E(
            dx * L * 0.78,
            b + dy * L * 0.78,
            dz * L * 0.78,
            L * 0.2,
            0.9,
            L * 0.5,
            shade(c, (rnd() - 0.5) * 0.3),
            'leaf',
            [-(Math.PI / 2 - t), a, 0, 'YXZ']
          )
        );
      }
      break;
    }
    case 'rug':
      P.push(
        B(0, 0.6, 0, w, 1.2, d, c, 'fabric', 0.5),
        B(0, 1.25, 0, w - 16, 0.1, d - 16, shade(c, 0.14), 'fabric', 0.05),
        B(0, 1.32, 0, w - 24, 0.1, d - 24, c, 'fabric', 0.05)
      );
      break;
    case 'rugR':
      P.push(
        C(0, 0.6, 0, w / 2, w / 2, 1.2, c, 'fabric', 72),
        C(0, 1.25, 0, w / 2 - 8, w / 2 - 8, 0.1, shade(c, 0.14), 'fabric', 72),
        C(0, 1.32, 0, w / 2 - 12, w / 2 - 12, 0.1, c, 'fabric', 72)
      );
      break;
    case 'hidWard': {
      const n = Math.max(2, Math.round(w / 60)),
        fw = w / n,
        gap = '#00000033',
        pm = 'plain';
      P.push(
        B(0, 4, -2, w - 2, 8, d - 6, shade(c, -0.45), 'plain', 0.3),
        B(0, (8 + h) / 2, -0.5, w, h - 8, d - 1, c, pm, 0.3)
      );
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + fw * (i + 0.5);
        P.push(B(x, (8 + h) / 2, d / 2 - 0.6, fw - 0.5, h - 9, 1.2, c, pm, 0.2));
      }
      for (let i = 1; i < n; i++)
        P.push(B(-w / 2 + fw * i, (8 + h) / 2, d / 2 - 0.3, 0.4, h - 9, 0.8, shade(c, -0.35), 'plain', 0.1));
      P.push(B(0, h * 0.55, d / 2 - 0.3, w, 0.4, 0.8, shade(c, -0.25), 'plain', 0.1));
      break;
    }
    case 'hidWall': {
      const nw = Math.min(140, w * 0.4),
        side = (w - nw) / 2,
        pm = 'plain';
      P.push(B(0, 4, -2, w - 2, 8, d - 6, shade(c, -0.45), 'plain', 0.3));
      for (const s2 of [-1, 1]) {
        const cx = s2 * (nw / 2 + side / 2),
          n = Math.max(1, Math.round(side / 60)),
          fw = side / n;
        P.push(B(cx, (8 + h) / 2, -0.5, side, h - 8, d - 1, c, pm, 0.3));
        for (let i = 0; i < n; i++) {
          const x = cx - side / 2 + fw * (i + 0.5);
          P.push(B(x, (8 + h) / 2, d / 2 - 0.6, fw - 0.5, h - 9, 1.2, c, pm, 0.2));
        }
        for (let i = 0; i <= n; i++)
          P.push(B(cx - side / 2 + fw * i, (8 + h) / 2, d / 2 - 0.3, 0.4, h - 9, 0.8, shade(c, -0.35), 'plain', 0.1));
      }
      const wd = shade(st.wood, -0.05);
      P.push(
        B(0, h / 2, -d / 2 + 1.5, nw, h, 3, wd, 'wood', 0.3),
        B(0, h - 12, 0, nw, 24, d, c, pm, 0.3),
        B(0, 25, 0, nw, 50, d, c, pm, 0.3),
        B(0, 25, d / 2 - 0.6, nw - 0.5, 49, 1.2, c, pm, 0.2),
        B(0, h * 0.32, -d / 2 + 18, nw - 10, 3, 30, wd, 'wood', 0.6),
        B(0, h * 0.32 + 46, -d / 2 + 5, Math.min(nw - 20, 120), 68, 3, '#151517', 'metal', 0.8),
        B(0, h * 0.32 + 46, -d / 2 + 6.6, Math.min(nw - 20, 120) - 1.6, 66, 0.3, '#050507', 'screen', 0.1),
        C(-nw * 0.3, h * 0.32 + 10, -d / 2 + 18, 4, 4, 16, '#e9e4da', 'ceramic'),
        B(0, h - 25, -d / 2 + 12, nw - 4, 1, 20, '#fff2d6', 'emit', 0.2)
      );
      break;
    }
    case 'hdoor':
      P.push(
        B(0, h / 2, 0, w - 0.6, h - 0.5, d, c, 'plain', 0.2),
        B(-w / 2 + 0.2, h / 2, d / 2 + 0.05, 0.4, h, 0.2, shade(c, -0.35), 'plain', 0.05),
        B(w / 2 - 0.2, h / 2, d / 2 + 0.05, 0.4, h, 0.2, shade(c, -0.35), 'plain', 0.05),
        B(0, h - 0.2, d / 2 + 0.05, w, 0.4, 0.2, shade(c, -0.35), 'plain', 0.05),
        B(0, h / 2, -d / 2 - 0.05, w, h, 0.2, c, 'plain', 0.05)
      );
      break;
    case 'wallbed': {
      const cd = 45,
        zc = -d / 2 + cd / 2,
        pm = 'plain',
        seam = shade(c, -0.35);
      P.push(
        B(-w / 2 + 2.5, h / 2, zc, 5, h, cd, c, pm, 0.3),
        B(w / 2 - 2.5, h / 2, zc, 5, h, cd, c, pm, 0.3),
        B(0, h - 2.5, zc, w, 5, cd, c, pm, 0.3),
        B(0, 4, zc, w - 10, 8, cd - 4, shade(c, -0.45), pm, 0.3),
        B(0, h / 2, -d / 2 + 1.5, w - 10, h - 10, 3, shade(c, -0.12), pm, 0.2)
      );
      if (!it.open) {
        P.push(
          B(0, (8 + h - 5) / 2, d / 2 - 1.6, w - 10.6, h - 13.6, 3, c, pm, 0.2),
          B(0, h * 0.5, d / 2 - 0.1, w - 10, 0.4, 0.3, seam, pm, 0.05)
        );
      } else {
        const L = d - cd,
          bz = -d / 2 + cd + L / 2;
        P.push(
          B(0, 27, bz, w - 10, 6, L, c, pm, 0.6),
          B(0, 39, bz, w - 14, 18, L - 6, '#f3f1ec', 'fabric', 6),
          B(0, 47, bz + L * 0.14, w - 12, 6, L * 0.62, st.fabric, 'fabric', 2.5),
          B(0, 46.5, bz - L * 0.17 + 8, w - 12.5, 3.5, 12, shade(st.fabric, 0.1), 'fabric', 1.4)
        );
        const pn = w >= 120 ? 2 : 1;
        for (let i = 0; i < pn; i++)
          P.push(
            B(
              pn > 1 ? ((i ? 1 : -1) * (w - 10)) / 4 : 0,
              52,
              -d / 2 + cd + 20,
              (w - 10) / pn - 14,
              10,
              30,
              '#fbfaf7',
              'fabric',
              5
            )
          );
        for (const s2 of [-1, 1]) P.push(B(s2 * (w / 2 - 14), 12, d / 2 - 6, 4, 24, 4, '#9aa0a6', 'metal', 1));
      }
      break;
    }
    case 'foldDesk': {
      const cd = 10,
        zc = -d / 2 + cd / 2,
        pm = 'plain';
      P.push(B(0, 77.5, zc, w, 75, cd, c, pm, 0.3));
      if (!it.open)
        P.push(
          B(0, 77.5, -d / 2 + cd - 0.2, w - 0.6, 74, 0.6, shade(c, -0.3), pm, 0.05),
          B(0, 77.5, -d / 2 + cd + 0.1, w - 1.2, 73.4, 0.4, c, pm, 0.05)
        );
      else {
        const L = d - cd,
          dz = -d / 2 + cd + L / 2,
          pal = ['#7b2e2e', '#2f4b6e', '#c9b38b', '#3d5a45'];
        P.push(
          B(0, 96, -d / 2 + cd + 0.2, w - 8, 34, 0.4, shade(c, -0.25), pm, 0.05),
          B(0, 94, -d / 2 + cd + 2, w - 8, 1.5, 4, c, pm, 0.3),
          B(0, 73.5, dz, w, 3, L, c, pm, 0.8),
          B(0, 75.3, dz, w - 2, 0.6, L - 2, st.wood, 'wood', 0.2),
          B(-w * 0.05, 76.2, dz + 2, 32, 1.2, 22, '#c8ccd0', 'metal', 0.6),
          B(-w * 0.05, 88, dz - 8, 32, 22, 0.8, '#2a2a2c', 'metal', 0.4, [-0.25, 0, 0])
        );
        for (const s2 of [-1, 1]) P.push(C(s2 * (w / 2 - 6), 36, d / 2 - 5, 1.4, 1.4, 72, '#9aa0a6', 'metal', 12));
        for (let i = 0; i < 4; i++)
          P.push(B(w * 0.25 + i * 3.2, 103, -d / 2 + cd + 1.5, 2.6, 16, 3, pal[i], 'plain', 0.3));
      }
      break;
    }
    case 'chaise':
      sofaParts(P, 0, 0, w, d, h, c, leg, { L: true, R: false, n: 1 });
      P.push(B(-w / 2 + 40, h * 0.5 + 17, -d / 2 + 30, 40, 34, 12, st.rug, 'fabric', 6, [-0.3, 0.15, 0]));
      break;
    case 'beanbag':
      P.push(
        E(0, h * 0.4, 0, w, h * 0.8, d, c, 'fabric'),
        E(0, h * 0.62, -d * 0.22, w * 0.82, h * 0.7, d * 0.5, shade(c, 0.04), 'fabric')
      );
      break;
    case 'accent': {
      legs(22, 6, 6);
      P.push(
        B(0, 30, 0, w - 8, 16, d - 4, c, 'fabric', 5),
        B(0, (38 + h) / 2, -d / 2 + 9, w - 10, h - 38, 12, shade(c, 0.03), 'fabric', 6, [-0.18, 0, 0])
      );
      for (const s of [-1, 1])
        P.push(
          B(s * (w / 2 - 3), 52, 0, 6, 4, d - 2, leg, 'wood', 1.5),
          B(s * (w / 2 - 3), 37, d / 2 - 6, 4, 30, 4, leg, 'wood', 1)
        );
      break;
    }
    case 'tvwall':
      P.push(
        B(0, h / 2, 0, w, h, d, '#1a1a1c', 'metal', 0.8),
        B(0, h / 2, d / 2 + 0.1, w - 1.6, h - 1.6, 0.3, '#050507', 'screen', 0.1)
      );
      break;
    case 'speaker': {
      P.push(B(0, h / 2 + 3, 0, w, h - 6, d, c, 'wood', 1.5));
      [
        [0.32, 0.3, '#141414', 'screen'],
        [0.55, 0.2, '#141414', 'screen'],
        [0.78, 0.1, '#3a3a3a', 'metal']
      ].forEach(([y, r, cl, m]) =>
        P.push(C(0, h * y, d / 2 + 0.2, w * r, w * r, 0.8, cl, m, 32, false, [Math.PI / 2, 0, 0]))
      );
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) P.push(C(sx * (w / 2 - 3), 1.5, sz * (d / 2 - 3), 1.5, 1.5, 3, '#888', 'metal', 12));
      break;
    }
    case 'display': {
      const wine = it.type === 'wine';
      P.push(
        B(0, 4, 0, w - 2, 8, d - 2, shade(c, -0.3), 'wood', 0.5),
        B(0, h / 2, -d / 2 + 1, w, h, 2, shade(c, -0.08), 'wood', 0.3),
        B(-w / 2 + 1.5, h / 2, 0, 3, h, d, c, 'wood', 0.5),
        B(w / 2 - 1.5, h / 2, 0, 3, h, d, c, 'wood', 0.5),
        B(0, h - 1.5, 0, w, 3, d, c, 'wood', 0.5)
      );
      const n = 4,
        gap = (h - 12) / n;
      for (let i = 0; i < n; i++) {
        const y = 9 + i * gap;
        P.push(B(0, y, 0, w - 4, 1.5, d - 4, wine ? c : '#dfe7eb', wine ? 'wood' : 'glass', 0.3));
        if (wine) {
          for (let x = -w / 2 + 7; x < w / 2 - 6; x += 7)
            P.push(C(x, y + 1 + gap * 0.3, 0, 3.2, 3.2, gap * 0.6, '#243326', 'ceramic', 16));
        } else
          P.push(
            C(-w * 0.2, y + 8, 0, 5, 4, 14, ['#c56b4c', '#e9e4da', '#2f4b6e', '#d9b56b'][i % 4], 'ceramic'),
            B(w * 0.15, y + 6, 0, w * 0.25, 10, d * 0.4, ['#d8d2c4', '#7b2e2e'][i % 2], 'plain', 0.4)
          );
      }
      P.push(
        Pl(0, h / 2 + 2, d / 2, w - 6, h - 14, '#cfe3ea', 'glass'),
        B(0, h / 2 + 2, d / 2 + 0.5, 1, h - 14, 1, mt, 'metal', 0.3)
      );
      break;
    }
    case 'bench': {
      P.push(B(0, h - 2.5, 0, w, 5, d, c, 'wood', 1));
      for (const s of [-1, 1]) P.push(B(s * (w / 2 - 6), (h - 5) / 2, 0, 4, h - 5, d - 4, c, 'wood', 0.8));
      if (it.type !== 'bench') P.push(B(0, h + 2, 0, w - 4, 5, d - 4, st.fabric, 'fabric', 2));
      break;
    }
    case 'bunk': {
      const lo = 22,
        hi = Math.max(lo + 70, h * 0.62);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) P.push(B(sx * (w / 2 - 3), h / 2, sz * (d / 2 - 3), 6, h, 6, c, 'wood', 1));
      for (const y of [lo, hi])
        P.push(
          B(0, y, 0, w, 10, d, c, 'wood', 1),
          B(0, y + 12, 0, w - 10, 14, d - 10, '#f3f1ec', 'fabric', 5),
          B(0, y + 17, d * 0.12, w - 8, 6, d * 0.62, st.fabric, 'fabric', 2.5),
          B(0, y + 22, -d / 2 + 22, w - 30, 9, 26, '#fbfaf7', 'fabric', 4)
        );
      P.push(
        B(0, h - 8, -d / 2 + 3, w - 6, 12, 3, c, 'wood', 1),
        B(-w * 0.15, h - 8, d / 2 - 3, w * 0.6, 12, 3, c, 'wood', 1)
      );
      const lx = w / 2 - 26;
      for (const s of [-1, 1]) P.push(B(lx + s * 15, (hi + 20) / 2, d / 2 + 3, 4, hi + 20, 4, c, 'wood', 1));
      for (let y = 25; y < hi; y += 28) P.push(B(lx, y, d / 2 + 3, 30, 3, 4, c, 'wood', 0.8));
      break;
    }
    case 'crib': {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) P.push(B(sx * (w / 2 - 2.5), h / 2, sz * (d / 2 - 2.5), 5, h, 5, c, 'wood', 1));
      P.push(
        B(0, 30, 0, w - 4, 4, d - 4, c, 'wood', 0.6),
        B(0, 38, 0, w - 8, 12, d - 8, '#f6f3ee', 'fabric', 4),
        E(-w * 0.3, 47, 0, 14, 12, 10, '#e9c9b0', 'fabric')
      );
      for (const z of [-1, 1]) {
        P.push(
          B(0, h - 3, z * (d / 2 - 2.5), w, 4, 4, c, 'wood', 1),
          B(0, 32, z * (d / 2 - 2.5), w, 4, 4, c, 'wood', 1)
        );
        for (let x = -w / 2 + 8; x < w / 2 - 6; x += 7)
          P.push(C(x, (32 + h - 3) / 2, z * (d / 2 - 2.5), 1, 1, h - 35, c, 'wood', 8));
      }
      for (const s of [-1, 1]) P.push(B(s * (w / 2 - 2.5), (32 + h) / 2, 0, 3, h - 32, d - 6, c, 'wood', 0.8));
      break;
    }
    case 'rack': {
      for (const s of [-1, 1])
        P.push(
          C(s * (w / 2 - 3), h / 2, 0, 1.2, 1.2, h, c, 'metal', 12),
          B(s * (w / 2 - 3), 1.5, 0, 4, 3, d, c, 'metal', 1)
        );
      P.push(
        C(0, h - 3, 0, 1, 1, w - 4, c, 'metal', 12, false, [0, 0, Math.PI / 2]),
        C(0, 18, 0, 1, 1, w - 4, c, 'metal', 12, false, [0, 0, Math.PI / 2])
      );
      const pal = [st.fabric, st.rug, '#2f4b6e', '#d8d2c4', '#7b2e2e', '#3d5a45'];
      let x = -w / 2 + 12,
        i = 0;
      while (x < w / 2 - 12) {
        const cw = 2 + rnd() * 2,
          len = 45 + rnd() * 40;
        P.push(B(x, h - 7 - len / 2, 0, cw, len, 40, pal[i++ % pal.length], 'fabric', 0.8));
        x += cw + 3;
      }
      break;
    }
    case 'deskL': {
      const t = 3;
      P.push(
        B(0, h - t / 2, -d / 2 + 30, w, t, 60, c, 'wood', 1),
        B(w / 2 - 30, h - t / 2, 30, 60, t, d - 60, c, 'wood', 1)
      );
      [
        [-w / 2 + 4, -d / 2 + 4],
        [w / 2 - 4, -d / 2 + 4],
        [-w / 2 + 4, -d / 2 + 56],
        [w / 2 - 4, d / 2 - 4],
        [w / 2 - 56, d / 2 - 4]
      ].forEach(([x, z]) => P.push(B(x, (h - t) / 2, z, 3, h - t, 3, mt, 'metal', 0.8)));
      const mx = -w * 0.15;
      P.push(
        B(mx, h + 22, -d / 2 + 12, 56, 32, 2, '#151517', 'metal', 0.8),
        B(mx, h + 22, -d / 2 + 13.1, 54, 30, 0.3, '#050507', 'screen', 0.1),
        B(mx, h + 0.6, -d / 2 + 10, 18, 1.2, 12, '#151517', 'metal', 0.5),
        C(mx, h + 3, -d / 2 + 10, 1.2, 1.2, 6, '#151517', 'metal', 12),
        B(mx, h + 0.8, -d / 2 + 38, 40, 1.6, 13, '#2a2a2c', 'plain', 0.6)
      );
      break;
    }
    case 'piano':
      P.push(
        B(0, 32, -6, w, 64, d - 12, c, 'ceramic', 1.5),
        B(0, 70, d / 2 - 14, w - 2, 5, 28, c, 'ceramic', 1),
        B(0, 73.2, d / 2 - 16, w - 14, 1.4, 15, '#f8f8f5', 'ceramic', 0.3),
        B(0, 74.4, d / 2 - 20, w - 14, 1.2, 7, '#111', 'plain', 0.2),
        B(0, (76 + h) / 2, -d / 2 + 14, w, h - 76, 28, c, 'ceramic', 1.5),
        B(0, h - 1, -d / 2 + 14, w + 2, 2, 30, c, 'ceramic', 0.8),
        B(0, 92, -d / 2 + 28.5, w * 0.45, 22, 1, c, 'ceramic', 0.4),
        B(-w * 0.25, 85, -d / 2 + 30, 0.8, 20, 0.8, '#d8c49a', 'metal', 0.2),
        B(w * 0.25, 85, -d / 2 + 30, 0.8, 20, 0.8, '#d8c49a', 'metal', 0.2)
      );
      for (const s of [-1, 1]) P.push(B(s * (w / 2 - 4), 36, d / 2 - 8, 6, 72, 6, c, 'ceramic', 1));
      break;
    case 'upper': {
      const n = Math.max(1, Math.round(w / 50)),
        fw = w / n;
      P.push(B(0, h / 2, -0.5, w, h, d - 1, c, 'wood', 0.6));
      fronts(n, 1, h - 1, d / 2 - 0.6, c, null);
      for (let i = 0; i < n; i++)
        P.push(B(-w / 2 + fw * (i + 0.5), 5, d / 2 + 0.9, fw * 0.5, 1.2, 1.4, mt, 'metal', 0.5));
      break;
    }
    case 'hood':
      P.push(
        B(0, 4, 0, w, 8, d, '#c8ccd0', 'metal', 1),
        C(0, 18, -d * 0.12, w * 0.22, w * 0.62, 20, '#c8ccd0', 'metal', 4, false, [0, Math.PI / 4, 0]),
        B(0, (28 + h) / 2, -d / 2 + 14, w * 0.32, h - 28, 24, '#c8ccd0', 'metal', 0.8),
        B(0, 0.2, d * 0.1, w * 0.7, 0.6, d * 0.5, '#2a2a2c', 'plain', 0.3)
      );
      break;
    case 'dishw':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'metal', 1),
        B(0, h - 8, d / 2 + 0.3, w - 2, 12, 1, shade(c, -0.15), 'metal', 0.4),
        B(0, h - 14, d / 2 + 1.4, w * 0.6, 1.6, 1.6, '#9aa0a6', 'metal', 0.6),
        B(w * 0.3, h - 8, d / 2 + 0.9, 10, 3, 0.4, '#1c1c1e', 'screen', 0.3)
      );
      break;
    case 'trash':
      P.push(
        C(0, h / 2, 0, w / 2, (w / 2) * 0.9, h, c, 'metal', 32),
        C(0, h + 1, 0, w / 2 + 0.5, w / 2 + 0.5, 2, shade(c, -0.2), 'metal', 32),
        B(0, h + 2.5, d * 0.2, 8, 1.5, 3, shade(c, -0.3), 'metal', 0.5)
      );
      break;
    case 'pedsink':
      P.push(
        C(0, (h - 14) / 2, -d * 0.12, 6, 9, h - 14, '#fbfbfa', 'ceramic', 24),
        B(0, h - 7, 0, w, 14, d, '#fbfbfa', 'ceramic', 6),
        E(0, h + 0.1, 2, w * 0.7, 2, d * 0.6, '#dfe8ec', 'ceramic'),
        C(0, h + 8, -d / 2 + 6, 1.3, 1.5, 16, '#d0d4d7', 'metal', 16),
        B(0, h + 15, -d / 2 + 11, 2, 2, 10, '#d0d4d7', 'metal', 1)
      );
      break;
    case 'towel':
      P.push(
        C(0, h - 3, d / 2 - 2, 1, 1, w, c, 'metal', 12, false, [0, 0, Math.PI / 2]),
        C(0, h - 14, d / 2 - 5, 1, 1, w, c, 'metal', 12, false, [0, 0, Math.PI / 2])
      );
      for (const s of [-1, 1]) P.push(B(s * (w / 2 - 1), h - 8, d / 2 - 4, 2, 14, 8, c, 'metal', 0.8));
      P.push(
        B(-w * 0.12, h - 3 - 22, d / 2 - 2, w * 0.45, 44, 1.6, st.rug, 'fabric', 0.6),
        B(w * 0.22, h - 14 - 18, d / 2 - 5, w * 0.35, 36, 1.6, '#f2efe8', 'fabric', 0.6)
      );
      break;
    case 'gscreen':
      P.push(
        B(0, 1.5, 0, w, 3, d, '#c8ccd0', 'metal', 0.5),
        Pl(0, h / 2, 0, w - 4, h - 4, c, 'glass'),
        B(-w / 2 + 1, h / 2, 0, 2, h, 3, '#c8ccd0', 'metal', 0.6),
        B(w / 2 - 1, h / 2, 0, 2, h, 3, '#c8ccd0', 'metal', 0.6),
        B(0, h - 1, 0, w, 2, 3, '#c8ccd0', 'metal', 0.6),
        B(w * 0.3, h * 0.5, 1.5, 2, 30, 2, '#c8ccd0', 'metal', 0.6)
      );
      break;
    case 'mirrorcab':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'plain', 1),
        B(-w / 4, h / 2, d / 2 + 0.2, w / 2 - 1.5, h - 2, 0.4, '#e3eaee', 'mirror', 0.1),
        B(w / 4, h / 2, d / 2 + 0.2, w / 2 - 1.5, h - 2, 0.4, '#e3eaee', 'mirror', 0.1)
      );
      break;
    case 'track': {
      P.push(B(0, h - 2, 0, w, 3, 4, c, 'metal', 0.8));
      for (const x of [-w * 0.33, 0, w * 0.33])
        P.push(
          C(x, h - 6, 0, 0.8, 0.8, 6, c, 'metal', 8),
          C(x, h - 11, 2, 3.5, 4.5, 10, c, 'metal', 20, false, [0.5, 0, 0]),
          C(x, h - 15.5, 4.4, 3.2, 3.2, 0.4, '#fff6e6', 'emit', 20, false, [0.5, 0, 0])
        );
      break;
    }
    case 'chandelier': {
      P.push(
        C(0, h - 1, 0, 7, 7, 2, c, 'metal', 24),
        C(0, (h + 28) / 2, 0, 0.5, 0.5, h - 30, c, 'metal', 8),
        C(0, 24, 0, 3, 6, 14, c, 'metal', 20),
        Tr(0, 20, 0, w * 0.38, 0.9, c, 'metal', [Math.PI / 2, 0, 0])
      );
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          x = Math.sin(a) * w * 0.38,
          z = Math.cos(a) * w * 0.38;
        P.push(
          C(x, 23, z, 1.6, 2.2, 4, c, 'metal', 12),
          C(x, 28, z, 0.9, 0.9, 6, '#fbfaf6', 'ceramic', 10),
          E(x, 33, z, 2.4, 4, 2.4, '#fff2d6', 'emit')
        );
        for (let k = 0; k < 3; k++) P.push(E(x * 0.92, 15 - k * 5, z * 0.92, 2.2, 3.2, 2.2, '#eef5f8', 'glass'));
      }
      break;
    }
    case 'sconce':
      P.push(
        C(0, h / 2, -d / 2 + 1, 5, 5, 2, c, 'metal', 24, false, [Math.PI / 2, 0, 0]),
        B(0, h / 2, -d / 2 + d * 0.35, 1.6, 1.6, d * 0.6, c, 'metal', 0.6),
        C(0, h / 2 + 2, d * 0.2, w * 0.35, w * 0.5, h * 0.6, '#f3eee2', 'shade', 28, true),
        E(0, h / 2, d * 0.2, 4, 5, 4, '#fff2d6', 'emit')
      );
      break;
    case 'arclamp': {
      const bz = -d / 2 + 20,
        Rr = (d - 40) / 2,
        cz = bz + Rr,
        top = h - Rr - 14;
      P.push(C(0, 3, bz, 18, 19, 6, '#ecebe7', 'stone', 40), C(0, top / 2 + 6, bz, 1.2, 1.2, top, c, 'metal', 12));
      for (let i = 0; i < 14; i++) {
        const a0 = (i / 14) * Math.PI,
          a1 = ((i + 1) / 14) * Math.PI,
          z0 = -Math.cos(a0) * Rr,
          y0 = Math.sin(a0) * Rr,
          z1 = -Math.cos(a1) * Rr,
          y1 = Math.sin(a1) * Rr,
          L = Math.hypot(z1 - z0, y1 - y0);
        P.push(
          C(0, top + 6 + (y0 + y1) / 2, cz + (z0 + z1) / 2, 1.2, 1.2, L + 0.6, c, 'metal', 10, false, [
            Math.atan2(z1 - z0, y1 - y0),
            0,
            0
          ])
        );
      }
      P.push(
        C(0, top - 2, d / 2 - 20, 6, 20, 16, c, 'metalD', 36, true),
        C(0, top + 6, d / 2 - 20, 6, 6, 2, c, 'metal', 20),
        E(0, top - 4, d / 2 - 20, 8, 9, 8, '#fff2d6', 'emit')
      );
      break;
    }
    case 'door2': {
      const lw = (w - 1) / 2;
      P.push(
        B(-w / 2 - 3, h / 2 + 1.5, 0, 6, h + 3, d + 2, '#f2f1ec', 'plain', 0.6),
        B(w / 2 + 3, h / 2 + 1.5, 0, 6, h + 3, d + 2, '#f2f1ec', 'plain', 0.6),
        B(0, h + 3, 0, w + 12, 6, d + 2, '#f2f1ec', 'plain', 0.6)
      );
      for (const s of [-1, 1]) {
        const x = s * (lw / 2 + 0.25);
        P.push(
          B(x, h / 2, 0, lw, h - 1, 4, c, 'wood', 0.5),
          B(x, h * 0.62, 2.2, lw - 16, h * 0.55, 0.6, shade(c, 0.05), 'wood', 0.3),
          B(x, h * 0.2, 2.2, lw - 16, h * 0.22, 0.6, shade(c, 0.05), 'wood', 0.3),
          B(s * 4, 100, 4.6, 1.6, 18, 1.6, mt, 'metal', 0.6)
        );
      }
      break;
    }
    case 'slide': {
      const pw = w / 2 + 4;
      P.push(B(0, h + 2, 0, w + 6, 4, d, '#c8ccd0', 'metal', 0.6), B(0, 0.5, 0, w, 1, d, '#c8ccd0', 'metal', 0.3));
      [
        [-w / 4 + 2, -1.6],
        [w / 4 - 2, 1.6]
      ].forEach(([x, z]) =>
        P.push(
          B(x, h / 2, z, pw, h, 2.6, c, 'wood', 0.5),
          Pl(
            x,
            h / 2 + 6,
            z + (z > 0 ? 1.4 : -1.4),
            pw - 16,
            h - 40,
            '#e6f0f4',
            'glass',
            z > 0 ? null : [0, Math.PI, 0]
          ),
          B(x + (x < 0 ? pw / 2 - 5 : -pw / 2 + 5), 100, z + (z > 0 ? 1.8 : -1.8), 1.6, 30, 1, mt, 'metal', 0.5)
        )
      );
      break;
    }
    case 'wshelf': {
      P.push(B(0, h / 2, 0, w, h, d, c, 'wood', 0.5));
      let x = -w / 2 + 6;
      const pal = ['#7b2e2e', '#2f4b6e', '#c9b38b', '#3d5a45', '#d8d2c4'];
      for (let i = 0; i < 6; i++) {
        const bw = 2.5 + rnd() * 2.5,
          bh = 16 + rnd() * 8;
        P.push(B(x + bw / 2, h + bh / 2, -2, bw, bh, d * 0.6, pal[i % 5], 'plain', 0.3));
        x += bw + 0.3;
      }
      P.push(
        C(w * 0.1, h + 8, 0, 4, 3, 16, '#e9e4da', 'ceramic'),
        C(w * 0.32, h + 5, 0, 5, 4, 10, '#cbbfb0', 'ceramic'),
        E(w * 0.32, h + 15, 0, 14, 12, 14, st.plant, 'leaf')
      );
      break;
    }
    case 'clock':
      P.push(
        C(0, h / 2, 0, w / 2, w / 2, d, c, 'wood', 48, false, [Math.PI / 2, 0, 0]),
        C(0, h / 2, d / 2 + 0.05, w / 2 - 2, w / 2 - 2, 0.3, '#fafaf7', 'plain', 48, false, [Math.PI / 2, 0, 0]),
        B(0, h / 2 + 4, d / 2 + 0.5, 0.8, 8, 0.4, '#222', 'plain', 0.2),
        B(3, h / 2, d / 2 + 0.6, 6, 0.8, 0.4, '#222', 'plain', 0.2)
      );
      break;
    case 'vase': {
      P.push(
        C(0, h * 0.18, 0, w * 0.32, w * 0.28, h * 0.36, c, 'ceramic', 28),
        E(0, h * 0.36, 0, w * 0.62, h * 0.2, w * 0.62, c, 'ceramic'),
        C(0, h * 0.48, 0, w * 0.12, w * 0.2, h * 0.12, c, 'ceramic', 24)
      );
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9,
          t = 0.15 + rnd() * 0.35,
          L = h * 0.55,
          dx = Math.sin(t) * Math.sin(a),
          dy = Math.cos(t),
          dz = Math.sin(t) * Math.cos(a),
          s2 = C((dx * L) / 2, h * 0.5 + (dy * L) / 2, (dz * L) / 2, 0.3, 0.4, L, '#8a6d4b', 'plain', 6);
        s2.rot = [t, a, 0, 'YXZ'];
        P.push(s2, E(dx * L, h * 0.5 + dy * L, dz * L, 4, 6, 4, '#d9b56b', 'fabric'));
      }
      break;
    }
    case 'aquarium': {
      const sh = 70;
      P.push(
        B(0, sh / 2, 0, w, sh, d, c, 'wood', 1),
        B(0, sh + 2, 0, w - 2, 3, d - 2, '#d8c49a', 'plain', 0.5),
        B(0, (sh + h) / 2, 0, w, h - sh, d, '#bfe0ea', 'glass', 0.6),
        B(0, (sh + h - 6) / 2, 0, w - 3, h - sh - 8, d - 3, '#4f9fc0', 'glass', 0.4),
        B(0, h - 1, 0, w + 1, 2, d + 1, '#2a2a2c', 'plain', 0.6),
        E(w * 0.25, sh + 8, d * 0.1, 14, 8, 10, '#8a8580', 'plain')
      );
      for (let i = 0; i < 6; i++)
        P.push(
          E(
            -w / 2 + 10 + rnd() * (w - 20),
            sh + 14 + rnd() * 16,
            -d / 4 + (rnd() * d) / 3,
            4,
            22 + rnd() * 18,
            2,
            '#4e8a45',
            'leaf'
          )
        );
      for (let i = 0; i < 5; i++)
        P.push(
          E(
            -w / 3 + rnd() * w * 0.66,
            sh + 20 + rnd() * (h - sh - 35),
            (rnd() * d) / 3 - d / 6,
            5,
            2.5,
            1.5,
            ['#ff8a3d', '#ffd23f', '#e94b6a'][i % 3],
            'plain'
          )
        );
      break;
    }
    case 'cattree': {
      const sis = '#c9b48a';
      P.push(
        B(0, 2, 0, w, 4, d, c, 'fabric', 1.5),
        C(-w * 0.28, h / 2, -d * 0.15, 5, 5, h - 4, sis, 'fabric', 16),
        C(w * 0.25, h * 0.31, d * 0.25, 5, 5, h * 0.62, sis, 'fabric', 16),
        B(-w * 0.2, h - 2, -d * 0.12, w * 0.6, 4, d * 0.62, c, 'fabric', 2),
        Tr(-w * 0.2, h + 3, -d * 0.12, w * 0.2, 3, c, 'fabric', [Math.PI / 2, 0, 0]),
        B(w * 0.2, h * 0.62, d * 0.15, w * 0.55, 4, d * 0.6, c, 'fabric', 2),
        B(w * 0.22, 19, -d * 0.2, 30, 30, 28, c, 'fabric', 3),
        C(w * 0.22, 19, -d * 0.2 + 14.2, 7, 7, 0.4, '#3a3430', 'plain', 24, false, [Math.PI / 2, 0, 0]),
        E(w * 0.25, h * 0.45, d * 0.25 + 5, 3, 3, 3, '#e94b6a', 'fabric')
      );
      break;
    }
    case 'petbed':
      P.push(
        Tr(0, 7, 0, w * 0.36, 7, c, 'fabric', [Math.PI / 2, 0, 0]),
        C(0, 4, 0, w * 0.38, w * 0.38, 8, shade(c, 0.1), 'fabric', 36)
      );
      break;
    case 'treadmill':
      P.push(
        B(0, 10, 8, w - 6, 12, d - 24, '#2a2a2c', 'plain', 3),
        B(0, 16.5, 8, w - 22, 1, d - 34, '#111', 'plain', 0.4),
        B(0, 8, -d / 2 + 16, w, 16, 26, '#3a3a3c', 'plain', 4)
      );
      for (const s of [-1, 1])
        P.push(
          B(s * (w / 2 - 5), h * 0.5, -d / 2 + 18, 4, h * 0.85, 5, '#3a3a3c', 'metal', 1.5, [-0.12, 0, 0]),
          B(s * (w / 2 - 5), h * 0.72, -d / 2 + 40, 4, 4, 46, '#3a3a3c', 'metal', 1.5)
        );
      P.push(
        B(0, h - 8, -d / 2 + 14, w - 6, 14, 26, '#1c1c1e', 'plain', 3, [0.55, 0, 0]),
        B(0, h - 6.5, -d / 2 + 18, w * 0.5, 0.4, 12, '#2c5f8a', 'screen', 0.2, [0.55, 0, 0])
      );
      break;
    case 'coat': {
      P.push(C(0, 1.5, 0, w * 0.42, w * 0.45, 3, mt, 'metal', 32), C(0, h / 2, 0, 1.6, 1.6, h, c, 'wood', 12));
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4,
          s2 = C(Math.sin(a) * 5, h - 14, Math.cos(a) * 5, 0.7, 0.7, 14, c, 'wood', 8);
        s2.rot = [0.6, a, 0, 'YXZ'];
        P.push(s2);
      }
      P.push(
        B(6, h - 48, 4, 22, 62, 10, st.rug, 'fabric', 3, [0, 0.5, 0]),
        E(-4, h - 8, -6, 24, 10, 24, '#3a3633', 'fabric'),
        B(-6, h - 40, -8, 6, 30, 4, '#c9b38b', 'fabric', 1)
      );
      break;
    }
    case 'rack2': {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) P.push(C(sx * (w / 2 - 1.5), h / 2, sz * (d / 2 - 1.5), 1.2, 1.2, h, c, 'metal', 10));
      const n = 5;
      for (let i = 0; i < n; i++) {
        const y = 4 + (i * (h - 8)) / (n - 1);
        P.push(B(0, y, 0, w, 1.2, d, c, 'metal', 0.3));
        if (i < n - 1 && rnd() < 0.85)
          P.push(
            B(
              -w * 0.18,
              y + 10,
              0,
              w * 0.4,
              18,
              d * 0.7,
              ['#d8d2c4', '#c9b38b', '#e9e4da', '#7d8086'][i % 4],
              'plain',
              1.5
            ),
            B(w * 0.25, y + 7, 0, w * 0.3, 12, d * 0.6, ['#3d5a45', '#2f4b6e', '#b5523b'][i % 3], 'plain', 1)
          );
      }
      break;
    }
    case 'toybox':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'wood', 2),
        E(-w * 0.2, h - 1, 0, 14, 14, 14, '#e94b6a', 'plain'),
        E(w * 0.12, h + 1, -5, 12, 12, 12, '#ffd23f', 'plain'),
        B(w * 0.3, h + 2, 6, 10, 10, 10, '#2f6fb5', 'plain', 1.5),
        E(-w * 0.02, h + 4, 6, 10, 14, 9, '#b07a4f', 'fabric')
      );
      break;
    case 'dryrack': {
      for (const s of [-1, 1])
        P.push(
          C(s * (w / 2 - 3), h / 2, 0, 1.2, 1.2, h, c, 'metal', 10),
          B(s * (w / 2 - 3), 1.5, 0, 4, 3, d, c, 'metal', 1),
          B(s * (w / 2 - 3), h, 0, 3, 2, d, c, 'metal', 0.6)
        );
      for (const z of [-d / 4, d / 4]) P.push(C(0, h, z, 1, 1, w - 6, c, 'metal', 10, false, [0, 0, Math.PI / 2]));
      const pal = ['#f2efe8', '#2f4b6e', '#c56b4c', '#d9b56b', '#7d8086'];
      let x = -w / 2 + 14,
        i = 0;
      while (x < w / 2 - 36) {
        const cw = 20 + rnd() * 14,
          ch = 40 + rnd() * 30,
          z = i % 2 ? d / 4 : -d / 4;
        P.push(B(x + cw / 2, h - 1 - ch / 2, z, cw, ch, 1.4, pal[i % 5], 'fabric', 0.6));
        x += cw + 4;
        i++;
      }
      break;
    }
    case 'planter': {
      P.push(B(0, h / 2, 0, w, h, d, c, 'wood', 1), B(0, h - 1, 0, w - 4, 1, d - 4, '#3b2e24', 'plain', 0.3));
      for (let i = 0; i < 5; i++) {
        const x = -w / 2 + 10 + (i * (w - 20)) / 4;
        P.push(E(x, h + 8, 0, 18, 18, d * 0.8, shade(st.plant, (rnd() - 0.5) * 0.3), 'leaf'));
        if (i % 2) P.push(E(x + 3, h + 16, 3, 4, 4, 4, ['#e94b6a', '#ffd23f', '#f2efe8'][i % 3], 'fabric'));
      }
      break;
    }
    case 'lounger': {
      P.push(
        B(0, 20, 10, w, 5, d - 30, c, 'wood', 1),
        B(0, 25, 10, w - 8, 5, d - 34, st.fabric, 'fabric', 2),
        B(0, 47, -d / 2 + 22, w, 5, 60, c, 'wood', 1, [0.9, 0, 0]),
        B(0, 48, -d / 2 + 25, w - 8, 5, 56, st.fabric, 'fabric', 2, [0.9, 0, 0])
      );
      for (const sx of [-1, 1])
        for (const z of [-d / 2 + 30, d / 2 - 12]) P.push(B(sx * (w / 2 - 4), 9, z, 4, 18, 4, c, 'wood', 0.8));
      break;
    }
    case 'bike': {
      const r = 33,
        y = r + 1,
        bx = -w / 2 + r + 2,
        fx = w / 2 - r - 2,
        bb = [-8, y - 2],
        seat = [-18, y + 48],
        head = [fx - 14, y + 52];
      for (const x of [bx, fx])
        P.push(
          Tr(x, y, 0, r - 1.5, 1.6, '#1c1c1e', 'plain'),
          Tr(x, y, 0, r - 4, 0.4, '#bfc3c6', 'metal'),
          C(x, y, 0, 3, 3, 6, '#9aa0a6', 'metal', 16, false, [Math.PI / 2, 0, 0])
        );
      const bar = (a, b2, t) => {
        const dx = b2[0] - a[0],
          dy = b2[1] - a[1],
          L = Math.hypot(dx, dy);
        P.push(
          C((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2, 0, t || 1.6, t || 1.6, L, c, 'metal', 10, false, [
            0,
            0,
            Math.atan2(-dx, dy)
          ])
        );
      };
      bar([bx, y], bb);
      bar(bb, seat);
      bar([bx, y], seat);
      bar(seat, head);
      bar(bb, head, 1.9);
      bar(head, [fx, y]);
      P.push(
        B(seat[0] - 2, seat[1] + 4, 0, 22, 4, 9, '#1c1c1e', 'plain', 2),
        C(head[0] + 2, head[1] + 8, 0, 1.2, 1.2, 46, '#1c1c1e', 'metal', 10, false, [Math.PI / 2, 0, 0]),
        C(bb[0], bb[1], 0, 8, 8, 1.2, '#9aa0a6', 'metal', 24, false, [Math.PI / 2, 0, 0])
      );
      break;
    }
    case 'purifier':
      P.push(
        B(0, h / 2, 0, w, h, d, c, 'plain', Math.min(w, d) * 0.3),
        C(0, h + 0.2, 0, Math.min(w, d) * 0.32, Math.min(w, d) * 0.32, 0.6, '#2a2a2c', 'plain', 32),
        B(0, h * 0.35, d / 2 + 0.2, w * 0.6, h * 0.4, 0.4, shade(c, -0.06), 'plain', 1),
        C(w * 0.25, h * 0.82, d / 2 - 1, 1.2, 1.2, 1, '#4caf73', 'emit', 12, false, [Math.PI / 2, 0, 0])
      );
      break;
    case 'sfan': {
      P.push(
        C(0, 2, 0, w * 0.4, w * 0.45, 4, c, 'plain', 32),
        C(0, (h - 25) / 2 + 4, 0, 1.6, 1.6, h - 25, c, 'plain', 12),
        E(0, h - 18, -6, 12, 12, 14, c, 'plain'),
        Tr(0, h - 18, 3, w * 0.45, 0.4, '#cfd3d6', 'metal'),
        E(0, h - 18, 4, 6, 6, 3, c, 'plain')
      );
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094;
        P.push(
          E(Math.sin(a) * w * 0.22, h - 18 + Math.cos(a) * w * 0.22, 3, w * 0.18, w * 0.34, 0.6, '#e8eef2', 'glass', [
            0,
            0,
            -a
          ])
        );
      }
      break;
    }
    case 'robot':
      P.push(
        C(0, h / 2, 0, w / 2, w / 2, h, c, 'plain', 40),
        C(0, h + 0.5, -w * 0.1, w * 0.12, w * 0.12, 1.5, '#555', 'plain', 24),
        C(0, h * 0.4, 0, w / 2 + 0.3, w / 2 + 0.3, h * 0.3, '#888', 'metal', 40)
      );
      break;
    default:
      P.push(B(0, h / 2, 0, w, h, d, c, 'plain', 1));
  }
  return P;
}
function mesh(p) {
  if (p.k === 'obj') {
    const o = p.make();
    o.position.set(p.x, p.y, p.z);
    return o;
  }
  let g;
  if (p.k === 'b') g = rbox(p.w, p.h, p.d, p.r);
  else if (p.k === 'c')
    g = geo(
      ['c', p.rt, p.rb, p.h, p.seg, p.open].join(),
      () => new T3.CylinderGeometry(p.rt, p.rb, p.h, p.seg, 1, !!p.open)
    );
  else if (p.k === 't') g = geo(['t', p.Rr, p.r].join(), () => new T3.TorusGeometry(p.Rr, p.r, 12, 48));
  else if (p.k === 'p') g = geo(['p', p.w, p.h].join(), () => new T3.PlaneGeometry(p.w, p.h));
  else g = SPH;
  const m = new T3.Mesh(g, mat(p.c, p.m));
  if (p.k === 'e') m.scale.set(p.w, p.h, p.d);
  m.position.set(p.x, p.y, p.z);
  if (p.rot) m.rotation.set(p.rot[0], p.rot[1], p.rot[2], p.rot[3] || 'XYZ');
  m.castShadow = !['emit', 'glass', 'sky', 'glow'].includes(p.m);
  m.receiveShadow = true;
  return m;
}
