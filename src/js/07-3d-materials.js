/* ================= 3D ================= */
let R = null,
  need = true,
  th = 0.65,
  ph = 0.95,
  rad = 900,
  mode = 'orbit',
  walk = { x: 0, z: 0, yaw: Math.PI, pitch: 0 };
const T3 = window.THREE,
  GC = {},
  MC = {},
  TX = {};
let clipN = 0;
function rng(s) {
  s = (s * 9301 + 49297) % 233280 || 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function rbox(w, h, d, r) {
  r = clamp(r, 0.05, Math.min(w, h, d) / 2 - 0.01);
  const key = [w, h, d, r].map(v => v.toFixed(1)).join();
  if (GC[key]) return GC[key];
  const N = 10,
    q = 0.3,
    g = new T3.BoxGeometry(1, 1, 1, N, N, N),
    p = g.attributes.position,
    nr = g.attributes.normal,
    uv = g.attributes.uv,
    A = [w / 2, h / 2, d / 2];
  const mp = (t, a) => {
    const s = t + 0.5;
    if (s < q) return -a + (s / q) * r;
    if (s > 1 - q) return a - ((1 - s) / q) * r;
    return -a + r + ((s - q) / (1 - 2 * q)) * (2 * a - 2 * r);
  };
  const v = new T3.Vector3(),
    c = new T3.Vector3(),
    n = new T3.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(mp(p.getX(i), A[0]), mp(p.getY(i), A[1]), mp(p.getZ(i), A[2]));
    c.set(clamp(v.x, -A[0] + r, A[0] - r), clamp(v.y, -A[1] + r, A[1] - r), clamp(v.z, -A[2] + r, A[2] - r));
    n.subVectors(v, c);
    if (n.lengthSq() < 1e-10) n.set(nr.getX(i), nr.getY(i), nr.getZ(i));
    else n.normalize();
    v.copy(c).addScaledVector(n, r);
    p.setXYZ(i, v.x, v.y, v.z);
    nr.setXYZ(i, n.x, n.y, n.z);
    const ax = Math.abs(n.x),
      ay = Math.abs(n.y),
      az = Math.abs(n.z);
    if (ax >= ay && ax >= az) uv.setXY(i, v.z / 100, v.y / 100);
    else if (ay >= az) uv.setXY(i, v.x / 100, v.z / 100);
    else uv.setXY(i, v.x / 100, v.y / 100);
  }
  return (GC[key] = g);
}
const geo = (key, f) => GC[key] || (GC[key] = f());
const SPH = T3 && new T3.SphereGeometry(0.5, 24, 16);
function cv(n) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return [c, c.getContext('2d')];
}
function noise(x, n, amp) {
  const d = x.getImageData(0, 0, n, n),
    a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const r = (Math.random() - 0.5) * amp;
    a[i] += r;
    a[i + 1] += r;
    a[i + 2] += r;
  }
  x.putImageData(d, 0, 0);
}
function tex(c, rep) {
  const t = new T3.CanvasTexture(c);
  t.wrapS = t.wrapT = T3.RepeatWrapping;
  t.encoding = T3.sRGBEncoding;
  t.anisotropy = 8;
  if (rep) t.repeat.set(rep, rep);
  return t;
}
function grain(x, x0, y0, w, h, lines, amp) {
  x.save();
  x.beginPath();
  x.rect(x0, y0, w, h);
  x.clip();
  for (let i = 0; i < lines; i++) {
    const yy = y0 + Math.random() * h,
      A = 1 + Math.random() * amp,
      k = 1 + Math.floor(Math.random() * 3),
      ph_ = Math.random() * 6.283,
      dk = Math.random() < 0.72;
    x.strokeStyle = dk
      ? `rgba(70,45,25,${0.04 + Math.random() * 0.12})`
      : `rgba(255,255,255,${0.05 + Math.random() * 0.1})`;
    x.lineWidth = 0.6 + Math.random() * 2.4;
    for (const o of [-h, 0, h]) {
      x.beginPath();
      for (let px = 0; px <= w; px += 8) {
        const y = yy + o + A * Math.sin((px / w) * k * 6.283 + ph_);
        px ? x.lineTo(x0 + px, y) : x.moveTo(x0, y);
      }
      x.stroke();
    }
  }
  x.restore();
}
function veins(x, n, cnt, a) {
  for (let i = 0; i < cnt; i++) {
    x.strokeStyle = `rgba(130,130,130,${a + Math.random() * a})`;
    x.lineWidth = 0.6 + Math.random() * 1.8;
    x.beginPath();
    let px = Math.random() * n,
      py = 0;
    x.moveTo(px, py);
    while (py < n) {
      px += ((Math.random() - 0.5) * n) / 14;
      py += n / 30;
      x.lineTo(px, py);
    }
    x.stroke();
  }
}
function makeTex() {
  let [c, x] = cv(512);
  x.fillStyle = '#e8e8e8';
  x.fillRect(0, 0, 512, 512);
  grain(x, 0, 0, 512, 512, 120, 6);
  noise(x, 512, 12);
  TX.wood = tex(c);
  [c, x] = cv(256);
  x.fillStyle = '#efefef';
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) {
    x.fillStyle = 'rgba(0,0,0,.06)';
    x.fillRect(i, 0, 1, 256);
    x.fillStyle = 'rgba(0,0,0,.045)';
    x.fillRect(0, i, 256, 1);
  }
  noise(x, 256, 26);
  TX.fab = tex(c, 4);
  [c, x] = cv(512);
  x.fillStyle = '#f3f3f3';
  x.fillRect(0, 0, 512, 512);
  veins(x, 512, 10, 0.05);
  noise(x, 512, 6);
  TX.stone = tex(c);
  [c, x] = cv(256);
  x.fillStyle = '#f6f6f6';
  x.fillRect(0, 0, 256, 256);
  noise(x, 256, 7);
  TX.wall = tex(c);
  [c, x] = cv(512);
  x.fillStyle = '#efe9df';
  x.fillRect(0, 0, 512, 512);
  const pal = ['#c56b4c', '#2f4b6e', '#d9b56b', '#3d5a45', '#1f1f1f', '#e8d5c0'];
  for (let i = 0; i < 7; i++) {
    x.globalAlpha = 0.75 + Math.random() * 0.25;
    x.fillStyle = pal[i % pal.length];
    x.beginPath();
    if (i % 2) x.arc(80 + Math.random() * 350, 80 + Math.random() * 350, 40 + Math.random() * 110, 0, 6.283);
    else x.rect(Math.random() * 380, Math.random() * 380, 60 + Math.random() * 180, 30 + Math.random() * 160);
    x.fill();
  }
  x.globalAlpha = 1;
  noise(x, 512, 10);
  TX.art = new T3.CanvasTexture(c);
  TX.art.encoding = T3.sRGBEncoding;
  const plank = () => {
    const [c, x] = cv(1024),
      pw = 128,
      pl = 512;
    for (let r = 0; r < 8; r++) {
      const st = -((r * 0.37) % 1) * pl,
        ps = [0, 1].map(() => ({ L: 200 + Math.random() * 45 }));
      for (let k = -1; k < 3; k++) {
        const P = ps[((k % 2) + 2) % 2],
          x0 = st + k * pl;
        x.fillStyle = `rgb(${P.L},${P.L},${P.L})`;
        x.fillRect(x0, r * pw, pl, pw);
        grain(x, x0, r * pw, pl, pw, 16, 4);
        x.strokeStyle = 'rgba(40,25,15,.35)';
        x.lineWidth = 2;
        x.strokeRect(x0 + 1, r * pw + 1, pl - 2, pw - 2);
      }
    }
    noise(x, 1024, 10);
    return tex(c);
  };
  TX.oak = plank();
  TX.woodf = plank();
  [c, x] = cv(1024);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const L = 232 + Math.random() * 10;
      x.fillStyle = `rgb(${L},${L},${L})`;
      x.fillRect(i * 512, j * 512, 512, 512);
    }
  veins(x, 1024, 14, 0.05);
  x.fillStyle = '#b8b5af';
  for (const p of [0, 510, 1022]) {
    x.fillRect(p, 0, p === 510 ? 4 : 2, 1024);
    x.fillRect(0, p, 1024, p === 510 ? 4 : 2);
  }
  noise(x, 1024, 5);
  TX.tile = tex(c);
  [c, x] = cv(1024);
  x.fillStyle = '#dedede';
  x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) {
    const gx = Math.random() * 1024,
      gy = Math.random() * 1024,
      r = 60 + Math.random() * 180,
      g = x.createRadialGradient(gx, gy, 0, gx, gy, r),
      dk = Math.random() < 0.5;
    g.addColorStop(0, dk ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.06)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 1024, 1024);
  }
  noise(x, 1024, 8);
  TX.epoxy = tex(c);
  [c, x] = cv(512);
  x.fillStyle = '#d2d0cc';
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    x.fillStyle = `rgba(${Math.random() < 0.5 ? 0 : 255},${0},${0},0)`;
  }
  for (let i = 0; i < 220; i++) {
    x.fillStyle = `rgba(80,80,80,${Math.random() * 0.12})`;
    x.beginPath();
    x.arc(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 0, 6.283);
    x.fill();
  }
  x.fillStyle = 'rgba(0,0,0,.12)';
  for (const p of [0, 255]) x.fillRect(0, p, 512, 2);
  noise(x, 512, 14);
  TX.slab = tex(c);
}
const FT = {
  img: ['oak', 200, 0.5],
  oak: ['oak', 200, 0.55],
  wood: ['woodf', 200, 0.45],
  tile: ['tile', 120, 0.16],
  epoxy: ['epoxy', 200, 0.3]
};
function lin(c) {
  return new T3.Color(c).convertSRGBToLinear();
}
function mat(c, m) {
  m = m || 'plain';
  const key = c + m;
  if (MC[key]) return MC[key];
  const S_ = T3.MeshStandardMaterial,
    col = lin(c);
  let o;
  switch (m) {
    case 'wood':
      o = new S_({ color: col, map: TX.wood, bumpMap: TX.wood, bumpScale: 0.5, roughness: 0.6 });
      break;
    case 'fabric':
      o = new S_({ color: col, map: TX.fab, bumpMap: TX.fab, bumpScale: 1.4, roughness: 0.97 });
      break;
    case 'metal':
      o = new S_({ color: col, roughness: 0.3, metalness: 0.85 });
      break;
    case 'metalD':
      o = new S_({ color: col, roughness: 0.3, metalness: 0.85, side: T3.DoubleSide });
      break;
    case 'stone':
      o = new S_({ color: col, map: TX.stone, roughness: 0.2 });
      break;
    case 'screen':
      o = new S_({ color: col, roughness: 0.1, metalness: 0.3 });
      break;
    case 'ceramic':
      o = new S_({ color: col, roughness: 0.25 });
      break;
    case 'mirror':
      o = new S_({ color: lin('#ffffff'), roughness: 0.02, metalness: 1, envMapIntensity: 1.8 });
      break;
    case 'glass':
      o = new S_({
        color: col,
        roughness: 0.05,
        metalness: 0.1,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: T3.DoubleSide
      });
      break;
    case 'sky':
      o = new S_({ color: col, emissive: lin('#e9f4fb'), emissiveIntensity: 1.1, roughness: 0.2 });
      break;
    case 'art':
      o = new S_({ color: col, map: TX.art, roughness: 0.8 });
      break;
    case 'leaf':
      o = new S_({ color: col, roughness: 0.55, side: T3.DoubleSide });
      break;
    case 'shade':
      o = new S_({
        color: col,
        map: TX.fab,
        roughness: 0.9,
        side: T3.DoubleSide,
        emissive: lin('#ffcf8a'),
        emissiveIntensity: 0.45
      });
      break;
    case 'glow':
      o = new S_({ color: col, emissive: lin('#fff6e6'), emissiveIntensity: 1.0, roughness: 0.5 });
      break;
    case 'emit':
      o = new T3.MeshBasicMaterial({ color: col });
      break;
    default:
      o = new S_({ color: col, roughness: 0.7 });
  }
  return (MC[key] = o);
}
