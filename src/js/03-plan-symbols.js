/* ================= plan symbols ================= */
const NOBASE = new Set([
  'custom',
  'roundt',
  'rugR',
  'stool',
  'plant',
  'lamp',
  'pendant',
  'ceilLight',
  'down',
  'fan',
  'office',
  'sofaL',
  'toilet',
  'beanbag',
  'deskL',
  'trash',
  'pedsink',
  'chandelier',
  'arclamp',
  'vase',
  'petbed',
  'coat',
  'bike',
  'sfan',
  'robot'
]);
const st0 = () => STYLES[S.style] || STYLES.nordic;
function sym(it, tc, fs, sc, sw, dash) {
  const { w, d, color: c } = it,
    L = -w / 2,
    T = -d / 2,
    k = CAT[it.type].s,
    nb = NOBASE.has(k);
  const ln = `stroke="${tc}" stroke-opacity=".4" fill="none" stroke-width="${fs * 0.09}"`,
    F = o => `fill="${tc}" fill-opacity="${o}"`,
    dk = shade(c, -0.18),
    lt = shade(c, 0.12);
  const R = (x, y, ww, hh, ex, rx) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="${rx || 0}" ${ex}/>`,
    Ci = (cx, cy, r, ex) => `<circle cx="${cx}" cy="${cy}" r="${r}" ${ex}/>`,
    Ln = (a, b, c2, d2, ex) => `<line x1="${a}" y1="${b}" x2="${c2}" y2="${d2}" ${ex || ln}/>`,
    da = dash ? `stroke-dasharray="${fs * 0.5} ${fs * 0.3}"` : '',
    rr = Math.min(6, w / 8, d / 3);
  let o = nb ? '' : R(L, T, w, d, `fill="${c}" stroke="${sc || '#00000050'}" stroke-width="${sw}" ${da}`, rr);
  const doors = n => {
    let s = '';
    for (let i = 1; i < n; i++) s += Ln(L + (w * i) / n, T, L + (w * i) / n, d / 2);
    return (
      s + Ln(L + 2, d / 2 - 2, w / 2 - 2, d / 2 - 2, `stroke="${tc}" stroke-opacity=".55" stroke-width="${fs * 0.14}"`)
    );
  };
  switch (k) {
    case 'custom':
      o += customSym(it, fs);
      break;
    case 'hole':
      o += Ln(L, T, w / 2, d / 2) + Ln(L, d / 2, w / 2, T);
      break;
    case 'pillar': {
      const cid = 'pc' + it.id + '_' + ++clipN;
      let hs = '';
      for (let k = -w - d; k < w + d; k += Math.max(8, fs * 0.9)) hs += `M${k} ${T}l${d} ${d}`;
      o += `<clipPath id="${cid}"><rect x="${L}" y="${T}" width="${w}" height="${d}"/></clipPath><path d="${hs}" clip-path="url(#${cid})" stroke="${tc}" stroke-opacity=".45" stroke-width="${fs * 0.08}" fill="none"/>`;
      break;
    }
    case 'beam':
      o +=
        Ln(
          L,
          T + d * 0.2,
          w / 2,
          T + d * 0.2,
          `stroke="${tc}" stroke-opacity=".5" stroke-dasharray="${fs * 0.6} ${fs * 0.4}" stroke-width="${fs * 0.1}"`
        ) +
        Ln(
          L,
          d / 2 - d * 0.2,
          w / 2,
          d / 2 - d * 0.2,
          `stroke="${tc}" stroke-opacity=".5" stroke-dasharray="${fs * 0.6} ${fs * 0.4}" stroke-width="${fs * 0.1}"`
        );
      break;
    case 'sofa': {
      const aw = Math.min(18, w * 0.12),
        bd = Math.min(24, d * 0.26),
        n = w >= 190 ? 3 : w >= 130 ? 2 : 1,
        iw = w - 2 * aw;
      o +=
        R(L, T, w, bd, `fill="${dk}"`, 5) +
        R(L, T, aw, d, `fill="${dk}"`, 5) +
        R(w / 2 - aw, T, aw, d, `fill="${dk}"`, 5);
      for (let i = 0; i < n; i++)
        o += R(L + aw + (iw * i) / n + 1, T + bd + 1, iw / n - 2, d - bd - 3, `fill="${lt}" ${ln}`, 5);
      break;
    }
    case 'sofaL': {
      const aw = 16,
        bd = 24;
      o += `<path d="M${L} ${T}H${w / 2}V${d / 2}H${w / 2 - 90}V${T + 90}H${L}Z" fill="${c}" stroke="${sc || '#00000050'}" stroke-width="${sw}" ${da}/>`;
      o +=
        R(L, T, w, bd, `fill="${dk}"`, 5) +
        R(L, T, aw, 90, `fill="${dk}"`, 5) +
        R(w / 2 - aw, T, aw, d, `fill="${dk}"`, 5);
      const mw = (w - 90 - aw) / 2;
      for (let i = 0; i < 2; i++) o += R(L + aw + mw * i + 1, T + bd + 1, mw - 2, 90 - bd - 3, `fill="${lt}" ${ln}`, 5);
      o += R(w / 2 - 90 + 1, T + bd + 1, 90 - aw - 2, d - bd - 3, `fill="${lt}" ${ln}`, 5);
      break;
    }
    case 'ottoman':
      o += [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1]
      ]
        .map(([a, b]) => Ci(a * w * 0.2, b * d * 0.2, fs * 0.25, F(0.35)))
        .join('');
      break;
    case 'bed': {
      o += R(L, T, w, 9, `fill="${dk}"`, 2);
      const pn = w >= 120 ? 2 : 1;
      for (let i = 0; i < pn; i++) o += R(L + 8 + (i * w) / pn, T + 14, w / pn - 16, 30, `fill="#fbfaf7" ${ln}`, 7);
      o +=
        R(L + 1, T + d * 0.3, w - 2, d * 0.7 - 1, `fill="${lt}"`, 3) +
        Ln(L + 2, T + d * 0.3 + 13, w / 2 - 2, T + d * 0.3 + 13);
      break;
    }
    case 'table':
      o += R(L + 4, T + 4, w - 8, d - 8, ln, 3);
      if (it.type === 'desk') o += R(-28, T + 6, 56, 4, F(0.55), 1) + R(-20, 0, 40, 13, F(0.25), 2);
      if (it.type === 'coffee') o += Ci(w * 0.22, 0, 5, F(0.3));
      break;
    case 'roundt':
      o += Ci(0, 0, w / 2, `fill="${c}" stroke="${sc || dk}" stroke-width="${sw}" ${da}`) + Ci(0, 0, w / 2 - 4, ln);
      break;
    case 'rugR':
      o +=
        Ci(0, 0, w / 2, `fill="${c}" fill-opacity=".85"`) +
        Ci(0, 0, w / 2 - 8, `fill="none" stroke="${lt}" stroke-width="${fs * 0.25}"`) +
        Ci(0, 0, w / 2 - 14, ln);
      break;
    case 'rug':
      o +=
        R(L + 8, T + 8, w - 16, d - 16, `fill="none" stroke="${lt}" stroke-width="${fs * 0.25}"`, 1) +
        R(L + 14, T + 14, w - 28, d - 28, ln, 1);
      break;
    case 'stool':
      o += Ci(0, 0, w / 2, `fill="${dk}"`) + Ci(0, 0, w * 0.36, `fill="${lt}" ${ln}`);
      break;
    case 'chair':
      o += R(L, T, w, 5, F(0.35), 2) + R(L + 3, T + 8, w - 6, d - 11, ln, 3);
      break;
    case 'office':
      o +=
        [0, 1, 2, 3, 4]
          .map(
            i =>
              `<line x1="0" y1="0" x2="${Math.sin(i * 1.2566) * w * 0.46}" y2="${Math.cos(i * 1.2566) * w * 0.46}" stroke="${tc}" stroke-opacity=".35" stroke-width="${fs * 0.2}"/>`
          )
          .join('') +
        Ci(0, 3, w * 0.34, `fill="${c}" ${ln}`) +
        R(-w * 0.33, T + 4, w * 0.66, 9, `fill="${dk}"`, 4);
      break;
    case 'tv': {
      const tw = Math.min(w - 20, 145);
      o += R(-tw / 2, T + 8, tw, 3, F(0.75), 1) + doors(w >= 150 ? 3 : 2);
      break;
    }
    case 'sideboard':
      o += doors(Math.max(2, Math.round(w / 45)));
      break;
    case 'ward':
      o +=
        doors(Math.max(2, Math.round(w / 60))) +
        Ln(L + 4, 0, w / 2 - 4, 0, `${ln} stroke-dasharray="${fs * 0.3} ${fs * 0.25}"`);
      break;
    case 'kitchen':
      o += doors(Math.max(1, Math.round(w / 60))) + R(w * 0.22 - 25, -19, 50, 38, `fill="#a3a8ad" ${ln}`, 4);
      if (w >= 150)
        o +=
          R(-w * 0.25 - 29, -25, 58, 50, 'fill="#1c1c1e"', 2) +
          [-13, 13].map(x => Ci(-w * 0.25 + x, 0, 9, `fill="none" stroke="#777" stroke-width="${fs * 0.08}"`)).join('');
      break;
    case 'island':
      o +=
        R(L + 3, T + 3, w - 6, d - 6, ln, 2) +
        Ln(L + 3, d / 2 - 30, w / 2 - 3, d / 2 - 30, `${ln} stroke-dasharray="${fs * 0.3} ${fs * 0.25}"`);
      break;
    case 'fridge':
    case 'tall':
    case 'dresser':
      o += doors(k === 'fridge' ? 1 : k === 'tall' ? 1 : 2);
      break;
    case 'cab':
      o += doors(1) + Ci(0, -3, Math.min(w, d) * 0.25, `fill="#f4efe3" ${ln}`);
      break;
    case 'vanity':
      o += R(L + 4, T + 4, w - 8, d - 8, ln, 3) + R(-w * 0.3, T + 1, w * 0.6, 3, 'fill="#cfdde3"', 1);
      break;
    case 'shelf':
      for (let i = 0; i < 6; i++)
        o += R(
          L + 3 + (i * (w - 6)) / 6,
          T + 2,
          (w - 6) / 6 - 1,
          d - 6,
          F(0.08 + ((it.id * 7 + i * 3) % 5) * 0.06),
          0.5
        );
      break;
    case 'toilet':
      o +=
        R(L + 2, T, w - 4, d * 0.28, `fill="#fff" ${ln}`, 3) +
        `<ellipse cx="0" cy="${T + d * 0.28 + d * 0.36}" rx="${w / 2 - 1}" ry="${d * 0.36}" fill="#fff" ${ln.replace('fill="none"', '')}/><ellipse cx="0" cy="${T + d * 0.3 + d * 0.36}" rx="${w / 2 - 6}" ry="${d * 0.26}" fill="#dfe8ec"/>`;
      break;
    case 'basin':
      o +=
        `<ellipse cx="0" cy="${d * 0.05}" rx="${w * 0.26}" ry="${d * 0.28}" fill="#fff" stroke="${tc}" stroke-opacity=".4" stroke-width="${fs * 0.09}"/>` +
        Ci(0, T + 6, 2, F(0.5));
      break;
    case 'tub':
      o +=
        R(L + 7, T + 7, w - 14, d - 14, `fill="#e3ecf0" ${ln}`, Math.min(w, d) * 0.3) + Ci(w / 2 - 24, 0, 2.5, F(0.5));
      break;
    case 'shower':
      o +=
        Ln(L + 4, T + 4, w / 2 - 4, d / 2 - 4) +
        Ln(w / 2 - 4, T + 4, L + 4, d / 2 - 4) +
        Ci(0, 0, 4, `fill="#fff" ${ln}`) +
        Ln(L, d / 2 - 1, w / 2, d / 2 - 1, `stroke="#7fb3c7" stroke-width="${fs * 0.2}"`);
      break;
    case 'washer':
      o += Ci(0, d * 0.05, w * 0.3, `fill="#cfd8dc" ${ln}`) + R(L + 3, T + 3, w - 6, 8, F(0.15), 2);
      break;
    case 'lamp':
      o += Ci(0, 0, w * 0.5, `fill="#f3eee2" ${ln}`) + Ci(0, 0, w * 0.18, `fill="${c}"`);
      break;
    case 'pendant':
      o += Ci(0, 0, w / 2, `fill="${c}" fill-opacity=".85"`) + Ci(0, 0, w * 0.15, 'fill="#fff2d6"');
      break;
    case 'ceilLight':
      o += Ci(0, 0, w / 2, `fill="#fbfaf5" ${ln}`) + Ci(0, 0, w * 0.32, ln);
      break;
    case 'down':
      o +=
        Ci(0, 0, w / 2, `fill="#fff" stroke="${tc}" stroke-width="${fs * 0.1}"`) +
        Ln(-w / 2, 0, w / 2, 0) +
        Ln(0, -w / 2, 0, w / 2);
      break;
    case 'fan': {
      let s = '';
      for (let i = 0; i < 5; i++)
        s += `<ellipse cx="0" cy="${-w * 0.28}" rx="${w * 0.07}" ry="${w * 0.21}" fill="${c}" fill-opacity=".9" transform="rotate(${i * 72})"/>`;
      o += s + Ci(0, 0, w * 0.11, `fill="${dk}"`);
      break;
    }
    case 'ac':
      for (let i = 1; i < 4; i++) o += Ln(L + 4, T + (i * d) / 4, w / 2 - 4, T + (i * d) / 4);
      break;
    case 'door': {
      const hx = it.hinge === 'R' ? w / 2 : L,
        ox = it.hinge === 'R' ? L : w / 2,
        sy = it.out ? -1 : 1,
        sw2 = (it.hinge === 'R') !== !!it.out ? 1 : 0;
      o +=
        Ln(hx, (sy * d) / 2, hx, sy * (d / 2 + w), `stroke="${tc}" stroke-opacity=".7" stroke-width="${fs * 0.14}"`) +
        `<path d="M${hx} ${sy * (d / 2 + w)}A${w} ${w} 0 0 ${sw2} ${ox} ${(sy * d) / 2}" fill="none" stroke="${tc}" stroke-opacity=".45" stroke-width="${fs * 0.08}" stroke-dasharray="${fs * 0.35} ${fs * 0.25}"/>`;
      break;
    }
    case 'window':
      o += Ln(L, 0, w / 2, 0) + Ln(L, -d / 4, w / 2, -d / 4) + Ln(L, d / 4, w / 2, d / 4);
      break;
    case 'art':
      o += R(L + 1, T + 0.8, w - 2, d - 1.6, 'fill="#c56b4c"', 0);
      break;
    case 'mirror':
      o += R(L + 1, T + 0.8, w - 2, d - 1.6, 'fill="#d7e4ea"', 0);
      break;
    case 'chaise': {
      const aw = Math.min(18, w * 0.12),
        bd = Math.min(24, d * 0.26);
      o +=
        R(L, T, w, bd, `fill="${dk}"`, 5) +
        R(L, T, aw, d, `fill="${dk}"`, 5) +
        R(L + aw + 1, T + bd + 1, w - aw - 3, d - bd - 3, `fill="${lt}" ${ln}`, 5);
      break;
    }
    case 'beanbag':
      o += `<ellipse rx="${w / 2}" ry="${d / 2}" fill="${c}"/><ellipse cy="${-d * 0.18}" rx="${w * 0.38}" ry="${d * 0.22}" fill="${dk}" fill-opacity=".5"/>`;
      break;
    case 'accent':
      o +=
        R(L + 5, T, w - 10, 12, `fill="${dk}"`, 4) +
        R(L + 6, T + 14, w - 12, d - 18, `fill="${lt}" ${ln}`, 5) +
        R(L, T + 4, 5, d - 6, F(0.35), 2) +
        R(w / 2 - 5, T + 4, 5, d - 6, F(0.35), 2);
      break;
    case 'tvwall':
      o += R(L, T, w, d, 'fill="#1c1c1e"', 1);
      break;
    case 'speaker':
      o += Ci(0, d * 0.1, Math.min(w, d) * 0.3, `fill="${dk}" ${ln}`);
      break;
    case 'display':
      o += doors(2) + R(L + 3, T + 3, w - 6, d - 6, 'fill="#cfe3ea" fill-opacity=".45"', 1);
      break;
    case 'bench':
      for (let i = 1; i < 4; i++) o += Ln(L + 3, T + (i * d) / 4, w / 2 - 3, T + (i * d) / 4);
      break;
    case 'bunk':
      o +=
        R(L, T, w, 9, `fill="${dk}"`, 2) +
        R(L + 10, T + 14, w - 20, 26, 'fill="#fbfaf7"', 6) +
        R(L + 1, T + d * 0.3, w - 2, d * 0.7 - 1, `fill="${lt}"`, 3) +
        R(w / 2 - 42, d / 2 - 2, 34, 6, F(0.4), 1);
      break;
    case 'crib':
      for (let x = L + 6; x < w / 2 - 4; x += 7) o += Ln(x, T, x, T + 4) + Ln(x, d / 2 - 4, x, d / 2);
      o += R(L + 5, T + 5, w - 10, d - 10, 'fill="#f6f3ee"', 4);
      break;
    case 'rack':
      o += Ln(L + 3, 0, w / 2 - 3, 0, `stroke="${tc}" stroke-opacity=".6" stroke-width="${fs * 0.18}"`);
      for (let x = L + 12; x < w / 2 - 10; x += 9) o += R(x, -d * 0.4, 4, d * 0.8, F(0.3), 1);
      break;
    case 'deskL':
      o +=
        `<path d="M${L} ${T}H${w / 2}V${d / 2}H${w / 2 - 60}V${T + 60}H${L}Z" fill="${c}" stroke="${sc || '#00000050'}" stroke-width="${sw}" ${da}/>` +
        R(-w * 0.15 - 28, T + 10, 56, 4, F(0.6), 1);
      break;
    case 'piano':
      o += R(L + 7, d / 2 - 28, w - 14, 14, 'fill="#f8f8f5"', 1);
      for (let x = L + 10; x < w / 2 - 8; x += 6) o += Ln(x, d / 2 - 28, x, d / 2 - 14);
      o += R(L, T, w, d * 0.45, F(0.15), 2);
      break;
    case 'upper':
      o +=
        doors(Math.max(1, Math.round(w / 50))) +
        R(
          L + 2,
          T + 2,
          w - 4,
          d - 4,
          `fill="none" stroke="${tc}" stroke-opacity=".35" stroke-dasharray="${fs * 0.3} ${fs * 0.25}" stroke-width="${fs * 0.08}"`,
          1
        );
      break;
    case 'hood':
      o += R(L + 6, T + 6, w - 12, d - 12, ln, 2) + R(-w * 0.16, T, w * 0.32, 24, F(0.15), 1);
      break;
    case 'dishw':
      o += doors(1) + R(w * 0.2, d / 2 - 6, 10, 3, 'fill="#1c1c1e"', 1);
      break;
    case 'trash':
      o += Ci(0, 0, w / 2, `fill="${c}" ${ln}`) + Ci(0, 0, w * 0.3, ln);
      break;
    case 'pedsink':
      o +=
        `<ellipse rx="${w / 2}" ry="${d / 2}" fill="#fbfbfa" stroke="${tc}" stroke-opacity=".4" stroke-width="${fs * 0.09}"/><ellipse cy="${d * 0.05}" rx="${w * 0.34}" ry="${d * 0.3}" fill="#dfe8ec"/>` +
        Ci(0, T + 6, 2, F(0.5));
      break;
    case 'towel':
      o += R(L + w * 0.1, T, w * 0.45, d, `fill="${st0().rug}"`, 1);
      break;
    case 'gscreen':
      o += R(L, T, w, d, 'fill="#7fb3c7" fill-opacity=".55"', 1);
      break;
    case 'mirrorcab':
      o += R(L + 1, T + 1, w - 2, d - 2, 'fill="#d7e4ea"', 1) + Ln(0, T, 0, d / 2);
      break;
    case 'rack2':
      for (let i = 1; i < 4; i++)
        o += Ln(L + (w * i) / 4, T, L + (w * i) / 4, d / 2) + Ln(L, T + (d * i) / 4, w / 2, T + (d * i) / 4);
      break;
    case 'toybox':
      o +=
        R(L + 4, T + 4, w - 8, d - 8, ln, 3) +
        Ci(-w * 0.2, 0, 6, 'fill="#e94b6a"') +
        Ci(w * 0.12, -4, 5, 'fill="#ffd23f"') +
        R(w * 0.25, 0, 9, 9, 'fill="#2f6fb5"', 1);
      break;
    case 'purifier':
      o += Ci(0, 0, Math.min(w, d) * 0.32, `fill="#2a2a2c" fill-opacity=".7"`);
      break;
    case 'sfan':
      o +=
        Ci(0, 0, w * 0.45, `fill="none" stroke="${tc}" stroke-opacity=".45" stroke-width="${fs * 0.1}"`) +
        [0, 1, 2]
          .map(
            i =>
              `<ellipse cy="${-w * 0.2}" rx="${w * 0.08}" ry="${w * 0.18}" fill="#cfe0ea" transform="rotate(${i * 120})"/>`
          )
          .join('') +
        Ci(0, 0, w * 0.1, `fill="${c}" ${ln}`);
      break;
    case 'robot':
      o +=
        Ci(0, 0, w / 2, `fill="${c}"`) +
        Ci(0, -w * 0.1, w * 0.12, 'fill="#555"') +
        `<path d="M${-w * 0.35} ${w * 0.28}A${w * 0.45} ${w * 0.45} 0 0 0 ${w * 0.35} ${w * 0.28}" fill="none" stroke="#777" stroke-width="${fs * 0.1}"/>`;
      break;
    case 'track':
      o +=
        Ln(L, 0, w / 2, 0, `stroke="${tc}" stroke-width="${fs * 0.2}"`) +
        [-w * 0.33, 0, w * 0.33].map(x => Ci(x, 0, 3.5, 'fill="#fff2d6" stroke="#555"')).join('');
      break;
    case 'chandelier':
      o +=
        Ci(0, 0, w * 0.4, `fill="none" stroke="${c}" stroke-width="${fs * 0.15}"`) +
        Array.from({ length: 8 }, (_, i) =>
          Ci(Math.sin(i * 0.785) * w * 0.38, Math.cos(i * 0.785) * w * 0.38, 3, 'fill="#fff2d6" stroke="#999"')
        ).join('') +
        Ci(0, 0, 6, `fill="${c}"`);
      break;
    case 'sconce':
      o += `<path d="M${L} ${T}A${w / 2} ${d} 0 0 0 ${w / 2} ${T}" fill="#f3eee2" stroke="${tc}" stroke-opacity=".4"/>`;
      break;
    case 'arclamp':
      o +=
        Ci(0, T + 20, 18, 'fill="#ecebe7" stroke="#999"') +
        `<path d="M0 ${T + 20}Q0 0 0 ${d / 2 - 20}" stroke="${c}" stroke-width="${fs * 0.15}" fill="none" stroke-dasharray="${fs * 0.4} ${fs * 0.2}"/>` +
        Ci(0, d / 2 - 20, 18, `fill="${c}" fill-opacity=".85"`) +
        Ci(0, d / 2 - 20, 5, 'fill="#fff2d6"');
      break;
    case 'door2': {
      const lw = w / 2,
        sy = it.out ? -1 : 1,
        f = it.out ? 1 : 0;
      o +=
        Ln(L, (sy * d) / 2, L, sy * (d / 2 + lw), `stroke="${tc}" stroke-opacity=".7" stroke-width="${fs * 0.14}"`) +
        Ln(
          w / 2,
          (sy * d) / 2,
          w / 2,
          sy * (d / 2 + lw),
          `stroke="${tc}" stroke-opacity=".7" stroke-width="${fs * 0.14}"`
        ) +
        `<path d="M${L} ${sy * (d / 2 + lw)}A${lw} ${lw} 0 0 ${f} 0 ${(sy * d) / 2}M${w / 2} ${sy * (d / 2 + lw)}A${lw} ${lw} 0 0 ${1 - f} 0 ${(sy * d) / 2}" fill="none" stroke="${tc}" stroke-opacity=".45" stroke-width="${fs * 0.08}" stroke-dasharray="${fs * 0.35} ${fs * 0.25}"/>`;
      break;
    }
    case 'slide':
      o +=
        R(L, T - 1, w / 2 + 4, d / 2 + 1, F(0.35), 0) +
        R(-4, 0, w / 2 + 4, d / 2 + 1, F(0.2), 0) +
        `<path d="M${-w * 0.3} ${d / 2 + fs * 0.9}h${w * 0.2}m-${fs * 0.5} -${fs * 0.4}l${fs * 0.5} ${fs * 0.4}l-${fs * 0.5} ${fs * 0.4}" fill="none" stroke="${tc}" stroke-opacity=".5" stroke-width="${fs * 0.08}"/>`;
      break;
    case 'balcony': {
      const n = w >= 280 ? 4 : 2,
        pw = w / n;
      o += R(L, T, w, d, 'fill="#e9eef1"', 0);
      for (let i = 0; i < n; i++)
        o += R(
          L + pw * i,
          i === 0 || i === n - 1 ? T : 0,
          pw + (i < n - 1 ? 3 : 0),
          d / 2,
          `fill="#9fc3d3" stroke="${tc}" stroke-opacity=".4" stroke-width="${fs * 0.06}"`,
          0
        );
      o += `<path d="M${-w * 0.25} ${d / 2 + fs * 0.9}h${w * 0.18}m-${fs * 0.5} -${fs * 0.4}l${fs * 0.5} ${fs * 0.4}l-${fs * 0.5} ${fs * 0.4}M${w * 0.25} ${d / 2 + fs * 0.9}h-${w * 0.18}m${fs * 0.5} -${fs * 0.4}l-${fs * 0.5} ${fs * 0.4}l${fs * 0.5} ${fs * 0.4}" fill="none" stroke="${tc}" stroke-opacity=".55" stroke-width="${fs * 0.09}"/>`;
      break;
    }
    case 'fold': {
      const n = Math.max(3, Math.round(w / 60)),
        pw = w / n,
        dz = pw * 0.38;
      let pts = `${L},${d / 2}`;
      for (let i = 1; i <= n; i++) pts += ` ${L + pw * i},${d / 2 + (i % 2 ? dz : 0)}`;
      o +=
        R(L, T, w, d, 'fill="#e9eef1"', 0) +
        `<polyline points="${pts}" fill="none" stroke="#5d8fa6" stroke-width="${fs * 0.16}" stroke-linejoin="round"/>`;
      break;
    }
    case 'hidWard': {
      const n = Math.max(2, Math.round(w / 60));
      for (let i = 1; i < n; i++)
        o += Ln(
          L + (w * i) / n,
          T,
          L + (w * i) / n,
          d / 2,
          `stroke="${tc}" stroke-opacity=".25" stroke-width="${fs * 0.06}"`
        );
      o += Ln(
        L + 4,
        0,
        w / 2 - 4,
        0,
        `stroke="${tc}" stroke-opacity=".25" stroke-dasharray="${fs * 0.3} ${fs * 0.25}" stroke-width="${fs * 0.06}"`
      );
      break;
    }
    case 'hidWall': {
      const nw = Math.min(140, w * 0.4);
      o +=
        R(-nw / 2, T + 4, nw, d - 6, `fill="${shade(st0().wood, -0.05)}"`, 1) +
        R(-nw * 0.4, T + 6, nw * 0.8, 3, 'fill="#1c1c1e"', 1);
      for (const s2 of [-1, 1]) {
        const n = Math.max(1, Math.round((w / 2 - nw / 2) / 60));
        for (let i = 1; i < n; i++) {
          const x = s2 * (nw / 2 + ((w / 2 - nw / 2) * i) / n);
          o += Ln(x, T, x, d / 2, `stroke="${tc}" stroke-opacity=".25" stroke-width="${fs * 0.06}"`);
        }
      }
      break;
    }
    case 'hdoor': {
      const hx = it.hinge === 'R' ? w / 2 : L,
        ox = it.hinge === 'R' ? L : w / 2,
        sy = it.out ? -1 : 1,
        sw2 = (it.hinge === 'R') !== !!it.out ? 1 : 0;
      o +=
        Ln(hx, (sy * d) / 2, hx, sy * (d / 2 + w), `stroke="${tc}" stroke-opacity=".5" stroke-width="${fs * 0.1}"`) +
        `<path d="M${hx} ${sy * (d / 2 + w)}A${w} ${w} 0 0 ${sw2} ${ox} ${(sy * d) / 2}" fill="none" stroke="${tc}" stroke-opacity=".35" stroke-width="${fs * 0.07}" stroke-dasharray="${fs * 0.3} ${fs * 0.25}"/>`;
      break;
    }
    case 'wallbed': {
      if (it.open) {
        o +=
          R(L, T, w, 45, `fill="${dk}"`, 1) +
          R(L + 3, T + 48, w - 6, d - 50, 'fill="#f3f1ec" stroke="#0002"', 4) +
          R(L + 8, T + 52, w / 2 - 12, 30, 'fill="#fff"', 6) +
          R(4, T + 52, w / 2 - 12, 30, 'fill="#fff"', 6) +
          R(L + 3, T + 90, w - 6, d - 92, `fill="${st0().fabric}"`, 3);
      } else
        o +=
          R(L + 3, T + 3, w - 6, d - 6, ln, 1) +
          `<rect x="${L}" y="${d / 2}" width="${w}" height="210" fill="none" stroke="${tc}" stroke-opacity=".3" stroke-dasharray="${fs * 0.3} ${fs * 0.25}" stroke-width="${fs * 0.06}"/>`;
      break;
    }
    case 'foldDesk': {
      if (it.open)
        o +=
          R(L, T, w, 10, `fill="${dk}"`, 1) +
          R(L + 2, T + 10, w - 4, d - 12, `fill="${st0().wood}" ${ln}`, 2) +
          R(-14, T + 16, 28, 18, 'fill="#2a2a2c"', 1);
      else o += R(L + 2, T + 1, w - 4, d - 2, ln, 1);
      break;
    }
    case 'wshelf':
      o += R(L + 4, T + 3, w * 0.25, d - 6, F(0.3), 1);
      break;
    case 'clock':
      o += Ci(0, 0, Math.min(fs * 0.5, d), `fill="${tc}" fill-opacity=".4"`);
      break;
    case 'vase':
      o +=
        Ci(0, 0, w * 0.32, `fill="${c}" ${ln}`) +
        [0, 1, 2, 3, 4]
          .map(i => Ci(Math.sin(i * 1.26) * w * 0.3, Math.cos(i * 1.26) * w * 0.3, w * 0.1, 'fill="#d9b56b"'))
          .join('');
      break;
    case 'aquarium':
      o +=
        R(L + 3, T + 3, w - 6, d - 6, 'fill="#4f9fc0" fill-opacity=".7"', 2) +
        `<ellipse cx="${w * 0.1}" cy="0" rx="5" ry="2.5" fill="#ff8a3d"/>`;
      break;
    case 'cattree':
      o +=
        R(-w * 0.5, -d * 0.45, w * 0.6, d * 0.6, F(0.2), 4) +
        Ci(-w * 0.28, -d * 0.15, 5, 'fill="#c9b48a"') +
        Ci(w * 0.25, d * 0.25, 5, 'fill="#c9b48a"') +
        R(w * 0.07, -d * 0.5, 30, 30, F(0.3), 3);
      break;
    case 'petbed':
      o += `<ellipse rx="${w / 2}" ry="${d / 2}" fill="${c}"/><ellipse rx="${w * 0.34}" ry="${d * 0.34}" fill="${lt}"/>`;
      break;
    case 'treadmill':
      o += R(L + 11, T + 28, w - 22, d - 36, 'fill="#111"', 2) + R(L, T, w, 30, F(0.3), 3);
      break;
    case 'coat':
      o +=
        Ci(0, 0, w * 0.42, `fill="none" stroke="${tc}" stroke-opacity=".4" stroke-width="${fs * 0.1}"`) +
        Ci(0, 0, 3, `fill="${c}"`) +
        [0, 1, 2, 3]
          .map(i =>
            Ln(
              0,
              0,
              Math.sin(i * 1.57 + 0.4) * w * 0.3,
              Math.cos(i * 1.57 + 0.4) * w * 0.3,
              `stroke="${c}" stroke-width="${fs * 0.15}"`
            )
          )
          .join('');
      break;
    case 'dryrack':
      o +=
        Ln(L + 3, -d / 4, w / 2 - 3, -d / 4) +
        Ln(L + 3, d / 4, w / 2 - 3, d / 4) +
        Ln(L + 3, T, L + 3, d / 2) +
        Ln(w / 2 - 3, T, w / 2 - 3, d / 2);
      break;
    case 'planter':
      o +=
        R(L + 3, T + 3, w - 6, d - 6, 'fill="#3b2e24"', 1) +
        [0.2, 0.4, 0.6, 0.8].map(f => Ci(L + w * f, 0, d * 0.32, 'fill="#5a7d4c"')).join('');
      break;
    case 'lounger':
      o += R(L + 5, T + 5, w - 10, 58, F(0.25), 3);
      for (let y = T + 70; y < d / 2 - 6; y += 12) o += Ln(L + 4, y, w / 2 - 4, y);
      break;
    case 'bike':
      o +=
        Ci(L + 33, 0, 31, `fill="none" stroke="#333" stroke-width="${fs * 0.2}"`) +
        Ci(w / 2 - 33, 0, 31, `fill="none" stroke="#333" stroke-width="${fs * 0.2}"`) +
        Ln(L + 33, 0, w / 2 - 33, 0, `stroke="${c}" stroke-width="${fs * 0.3}"`) +
        Ln(w / 2 - 30, -20, w / 2 - 30, 20, `stroke="#333" stroke-width="${fs * 0.2}"`);
      break;
    case 'plant': {
      const n = it.type === 'plantL' ? 12 : 9;
      let lv = '';
      for (let i = 0; i < n; i++)
        lv += `<ellipse cx="0" cy="${-w * 0.27}" rx="${w * 0.12}" ry="${w * 0.25}" fill="${i % 2 ? c : shade(c, -0.15)}" transform="rotate(${(i * 360) / n + it.id * 13})"/>`;
      o += Ci(0, 0, w * 0.3, 'fill="#cbbfb0"') + lv;
      break;
    }
  }
  if (nb) o += R(L, T, w, d, `fill="transparent" stroke="${sc || 'none'}" stroke-width="${sw}" ${da}`, rr);
  return o;
}
function thumb(type) {
  if (CAT[type].s === 'custom' && LIB[type] && LIB[type].thumb)
    return `<img src="${LIB[type].thumb}" alt="" draggable="false">`;
  const c = CAT[type],
    it = { id: type.length * 7, type, w: c.w, d: c.d, h: c.h, color: colorOf(c.k, S.style) },
    m = Math.max(c.w, c.d),
    p = m * 0.12,
    ex =
      c.s === 'door' || c.s === 'hdoor'
        ? c.w
        : c.s === 'door2'
          ? c.w / 2
          : c.s === 'fold'
            ? (c.w / Math.max(3, Math.round(c.w / 60))) * 0.4
            : c.s === 'balcony'
              ? 14
              : 0,
    fs = m / 14;
  return `<svg viewBox="${-c.w / 2 - p} ${-c.d / 2 - p} ${c.w + 2 * p} ${c.d + 2 * p + ex}" preserveAspectRatio="xMidYMid meet">${sym(it, lum(it.color) > 0.55 ? '#2a2925' : '#fff', fs, null, fs * 0.08, false)}</svg>`;
}
