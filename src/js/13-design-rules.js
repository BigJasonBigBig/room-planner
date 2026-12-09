/* ================= 設計規則庫（網路上設計師與專業文章的公開準則） ================= */
const KB_SRC = {
  liv: ['LINE TODAY｜客廳尺寸全攻略（100室內設計）', 'https://today.line.me/tw/v2/article/LXjg5vM'],
  tv: ['LINE TODAY｜電視尺寸與觀看距離', 'https://today.line.me/tw/v2/article/x2nxKn1'],
  flow: ['LINE TODAY｜動線設計走道黃金尺寸', 'https://today.line.me/tw/v3/article/l2Rwo3v'],
  prol: ['PRO360｜客廳尺寸', 'https://www.pro360.com.tw/guide/living_room_size'],
  sofa: ['LINE TODAY｜沙發擺放與風水', 'https://today.line.me/tw/v3/article/JPn66wq'],
  bed: ['LINE TODAY｜3–5 坪臥室規劃', 'https://today.line.me/tw/v2/article/MLwevDw'],
  night: ['LINE TODAY｜床頭櫃與床邊走道', 'https://today.line.me/tw/v3/article/PGDrwL7'],
  prob: ['PRO360｜12 個臥室裝潢地雷', 'https://www.pro360.com.tw/guide/bedroom_design_mistakes'],
  ward: ['UPTOGO｜床旁邊可以放衣櫃嗎', 'https://uptogo.com.tw/?p=585791'],
  fs: ['Dcard｜房間風水禁忌一次看', 'https://www.dcard.tw/f/house_purchase/p/261854049'],
  fs2: ['LINE TODAY｜臥室風水', 'https://today.line.me/tw/v3/article/5y1gYRv'],
  lowes: ["Lowe's｜How to Arrange Furniture", 'https://www.lowes.com/n/how-to/arrange-furniture'],
  houzz: [
    'Houzz｜How to Create Better Flow in Your Home',
    'https://www.houzz.com/magazine/how-to-create-better-flow-in-your-home-stsetivw-vs~51694654'
  ],
  apt: [
    'Apartment Therapy｜Proper Furniture Spacing',
    'https://www.apartmenttherapy.com/dimensions-to-follow-proper-furniture-spacing-basics-149156'
  ],
  hg: [
    'Homes & Gardens｜Living room clearances',
    'https://www.homesandgardens.com/interior-design/living-rooms/a-guide-to-living-room-clearances-measurements-and-spacing'
  ],
  coo: [
    'Coohom｜Space planning rules for small living rooms',
    'https://www.coohom.com/article/interior-design-space-planning-rules-for-small-living-rooms'
  ],
  desk: ['UPTOGO｜書桌規格', 'https://uptogo.com.tw/居家/書桌規格？/'],
  gvm: ['遠見｜書桌尺寸', 'https://www.gvm.com.tw/article/104379'],
  office: ['PRO360｜客廳書房', 'https://www.pro360.com.tw/guide/photoai_living_room_office'],
  deskfs: ['LINE TODAY｜書桌風水', 'https://today.line.me/tw/v2/article/KDewe0'],
  color: ['LINE TODAY｜臥室配色比例 60:30:10', 'https://today.line.me/tw/v2/amp/article/kEvXO3w'],
  bhg: ['BHG｜The 60-30-10 rule', 'https://www.bhg.com.au/60-30-10-rule'],
  cost: ['方格子｜2026 年裝修要花多少錢', 'https://vocus.cc/article/6a3defb9fd8978000197509e'],
  trend: ['LINE TODAY｜2026 居家裝修趨勢', 'https://today.line.me/tw/v3/article/qoLYBwk'],
  pubpriv: ['LINE TODAY｜公私區域分開、動線動靜分明', 'https://today.line.me/tw/v3/article/mW6Nzjr'],
  entry2: ['LINE TODAY｜入門動線：進門→置物→脫鞋→主空間', 'https://today.line.me/tw/v3/article/1DrlR1m']
};
const DS_KB = [
  {
    id: 'walk',
    c: '動線',
    t: '從門口要能走到每件主要家具；一人通行 60–90 cm，主要走道 90 cm 以上，兩人錯身 110–120 cm',
    s: ['liv', 'flow', 'hg']
  },
  {
    id: 'privacy',
    c: '動線',
    t: '公私分區：進門先經過玄關、客廳、餐廚等公共區，臥室等私領域放在離大門較遠、要轉進去的位置，一進門不要直接看到床',
    s: ['pubpriv', 'flow', 'entry2']
  },
  {
    id: 'entry',
    c: '動線',
    t: '大門內側留約 1.2 m 玄關（至少 90–100 cm），一進門不要被家具擋住，鞋櫃放門邊',
    s: ['flow', 'liv']
  },
  { id: 'gap', c: '動線', t: '大件家具之間留 60–90 cm 走道，不要只剩一條縫', s: ['hg', 'coo'] },
  { id: 'sofaTable', c: '客廳', t: '沙發與茶几之間約 30–45 cm，方便伸手也好蹲下拿東西', s: ['tv', 'coo'] },
  { id: 'tableTv', c: '客廳', t: '茶几到電視櫃留 75–120 cm 走道', s: ['tv', 'flow'] },
  {
    id: 'view',
    c: '客廳',
    t: '觀看距離：4K 電視約「吋數×3」cm 起、1080p 約「吋數×4」cm（50 吋 4K 約 150 cm 起）；一般客廳 2–4 m 最常見，太遠就選大一點的電視',
    s: ['tv', 'liv']
  },
  { id: 'rug', c: '客廳', t: '地毯比沙發兩側各多 20–30 cm，至少壓到沙發前腳', s: ['prol', 'liv'] },
  { id: 'sofaWall', c: '客廳', t: '沙發長度約背牆的 2/3～3/4，兩側各留 10–20 cm', s: ['prol', 'coo'] },
  { id: 'sofaBack', c: '客廳', t: '沙發背靠實牆、不要正對大門（「靠山」，坐起來比較有安全感）', s: ['sofa'] },
  {
    id: 'bedSide',
    c: '臥室',
    t: '床邊走道至少 60 cm（60–65 cm，有空間可到 90 cm）；床尾也留 60 cm',
    s: ['bed', 'night', 'prob']
  },
  { id: 'wardrobe', c: '臥室', t: '平開門衣櫃前留 90–100 cm；推拉門 45–60 cm、摺疊門 60–75 cm', s: ['ward'] },
  { id: 'bedDoor', c: '臥室', t: '避免房門正對床（門沖床）；床與開門處之間約 90 cm', s: ['fs', 'lowes'] },
  { id: 'bedWin', c: '臥室', t: '床頭不要靠窗（西曬、噪音、冷風），最好靠實牆', s: ['fs', 'fs2'] },
  { id: 'beam', c: '臥室', t: '床頭上方避免有樑（樑壓床），可移床或包樑', s: ['fs', 'fs2'] },
  { id: 'mirror', c: '臥室', t: '鏡子不要正對床，放床側或整合進衣櫃', s: ['fs', 'fs2'] },
  { id: 'smallBed', c: '臥室', t: '臥室小於 3 坪建議單人床，大於 3 坪再放雙人床', s: ['bed'] },
  { id: 'acBed', c: '臥室', t: '冷氣不要直吹床頭', s: ['fs'] },
  { id: 'dining', c: '餐廳', t: '餐桌到牆或櫃子留 90–100 cm，拉椅入座後背後還能讓人通過', s: ['flow', 'houzz', 'apt'] },
  { id: 'seat', c: '餐廳', t: '每人用餐寬度約 60 cm', s: ['houzz'] },
  {
    id: 'desk',
    c: '書房',
    t: '書桌寬至少 100 cm（120–150 cm 較好），深 60 cm；放大螢幕要 70–80 cm',
    s: ['desk', 'gvm']
  },
  { id: 'deskPos', c: '書房', t: '書桌靠窗採光好；不要放在房間正中央，椅背最好有靠', s: ['office', 'deskfs'] },
  {
    id: 'color',
    c: '配色',
    t: '60-30-10 配色：牆地天花 60%、主要家具 30%、點綴 10%；地面顏色比天花深，空間才不會頭重腳輕',
    s: ['color', 'bhg']
  },
  { id: 'budget', c: '預算', t: '2026 年中古屋全室翻新每坪常見 10–15 萬；新成屋常見總預算 50–80 萬', s: ['cost'] },
  { id: 'trend', c: '風格', t: '2026 熱門：日式北歐（Japandi）、侘寂、溫暖新極簡；米色與大地色為主調', s: ['trend'] }
];
/* how far a straight band from an item travels before a wall stops it (skips the wall the item sits in) */
function rayLen(w, it, dir, maxL) {
  const hz = !dir[0],
    x0 = it.x,
    y0 = it.y,
    hw = it.w / 2 - 10;
  let L = maxL;
  w.walls.forEach(r => {
    const band = hz
      ? [x0 - hw, Math.min(y0, y0 + dir[1] * maxL), x0 + hw, Math.max(y0, y0 + dir[1] * maxL)]
      : [Math.min(x0, x0 + dir[0] * maxL), y0 - hw, Math.max(x0, x0 + dir[0] * maxL), y0 + hw];
    if (!dsOv(band, r, 0)) return;
    const d = dir[0] > 0 ? r[0] - x0 : dir[0] < 0 ? x0 - r[2] : dir[1] > 0 ? r[1] - y0 : y0 - r[3];
    if (d > 15) L = Math.min(L, d);
  });
  return L;
}
const kbT = id => (DS_KB.find(r => r.id === id) || {}).t || '';
/* ---- world for checking: a plan preview or the current design ---- */
function dsWorld(plan) {
  const W = S.room.w,
    D = S.room.d,
    keepF = plan ? $('dsKeep').checked : true;
  const items = plan
    ? [
        ...S.items.filter(i => DS_KEEP(i.type) || (keepF && !DS_KEEP(i.type))).map(i => ({ ...i })),
        ...plan.items.map((i, k) => ({ id: -100 - k, h: CAT[i.type].h, elev: CAT[i.type].e || 0, ...i }))
      ]
    : S.items.map(i => ({ ...i }));
  const wl = w => {
    const t = w.t || 12,
      hz = Math.abs(w.y1 - w.y2) < Math.abs(w.x1 - w.x2);
    return hz
      ? [Math.min(w.x1, w.x2), w.y1 - t / 2, Math.max(w.x1, w.x2), w.y1 + t / 2]
      : [w.x1 - t / 2, Math.min(w.y1, w.y2), w.x1 + t / 2, Math.max(w.y1, w.y2)];
  };
  return {
    W,
    D,
    items,
    walls: [...S.walls, ...((plan && plan.walls) || [])].map(wl),
    floor: plan ? plan.floor : S.floor,
    ceilC: (plan ? plan.ceil : S.ceil.type) === 'none' ? '#8a8783' : S.ceil.color,
    wallC: plan ? plan.wall : S.wall,
    cost: plan ? plan.cost : null
  };
}
const SOLID = it => MOUNT(it.type) === 'f' && !isRug(it.type) && !isOpen(it.type) && (it.h || CAT[it.type].h) >= 25;
const R_ = it => dsRect(it.x, it.y, it.w, it.d, (((Math.round((it.rot || 0) / 90) * 90) % 360) + 360) % 360);
const gapR = (a, b) => {
  const dx = Math.max(0, a[0] - b[2], b[0] - a[2]),
    dy = Math.max(0, a[1] - b[3], b[1] - a[3]);
  return dx && dy ? Math.hypot(dx, dy) : dx + dy;
};
const T_ = (it, ...k) => k.includes(it.type),
  SOFA = ['sofa', 'sofa2', 'sofaL', 'chaise'],
  BEDS = ['bed', 'bedK', 'bedS', 'bed3', 'wallbed'],
  WARD = ['ward', 'wardS', 'storage'],
  TABLES = ['dining', 'dining6', 'diningR', 'otable'],
  DESKS = ['desk', 'standing', 'deskL', 'kdesk'];
const fr_ = it => FDIR[(((Math.round((it.rot || 0) / 90) * 90) % 360) + 360) % 360] || [0, 1];
/* free distance from a rect side to the nearest obstacle (walls, room edge, solid items) */
function sideGap(w, r, dir, ign, maxD = 300) {
  const [dx, dy] = dir,
    obs = [...w.walls, ...w.items.filter(o => SOLID(o) && !ign.includes(o)).map(R_)];
  let best = maxD;
  const band = dx
    ? [dx > 0 ? r[2] : r[0] - maxD, r[1] + 2, dx > 0 ? r[2] + maxD : r[0], r[3] - 2]
    : [r[0] + 2, dy > 0 ? r[3] : r[1] - maxD, r[2] - 2, dy > 0 ? r[3] + maxD : r[1]];
  const edge = dx > 0 ? w.W - r[2] : dx < 0 ? r[0] : dy > 0 ? w.D - r[3] : r[1];
  best = Math.min(best, edge);
  obs.forEach(o => {
    if (!dsOv(band, o, 0)) return;
    const g = dx > 0 ? o[0] - r[2] : dx < 0 ? r[0] - o[2] : dy > 0 ? o[1] - r[3] : r[1] - o[3];
    if (g >= -0.5) best = Math.min(best, Math.max(0, g));
  });
  return Math.round(best);
}
/* walkability: grid BFS from the entrance doors (person ≈ 50 cm wide) */
function walkGrid(w) {
  const c = 10,
    nx = Math.ceil(w.W / c),
    ny = Math.ceil(w.D / c),
    g = new Uint8Array(nx * ny),
    inf = 22;
  const mark = (r, v) => {
    for (let j = Math.max(0, Math.floor((r[1] - inf) / c)); j < Math.min(ny, Math.ceil((r[3] + inf) / c)); j++)
      for (let i = Math.max(0, Math.floor((r[0] - inf) / c)); i < Math.min(nx, Math.ceil((r[2] + inf) / c)); i++)
        g[j * nx + i] = v;
  };
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = i * c + c / 2,
        y = j * c + c / 2;
      if (x < inf || y < inf || x > w.W - inf || y > w.D - inf) g[j * nx + i] = 1;
    }
  w.walls.forEach(r => mark(r, 1));
  w.items.filter(SOLID).forEach(it => mark(R_(it), 1));
  const doors = w.items.filter(it => isDoorL(it.type) || T_(it, 'hidDoor', 'hole', 'door2', 'balcony', 'fold'));
  doors.forEach(it => {
    const f = fr_(it),
      hz = !f[0],
      r = hz
        ? [it.x - it.w / 2 + 12, it.y - 40, it.x + it.w / 2 - 12, it.y + 40]
        : [it.x - 40, it.y - it.w / 2 + 12, it.x + 40, it.y + it.w / 2 - 12];
    for (let j = Math.max(0, Math.floor(r[1] / c)); j < Math.min(ny, Math.ceil(r[3] / c)); j++)
      for (let i = Math.max(0, Math.floor(r[0] / c)); i < Math.min(nx, Math.ceil(r[2] / c)); i++) {
        const x = i * c + c / 2,
          y = j * c + c / 2;
        if (
          x > 4 &&
          y > 4 &&
          x < w.W - 4 &&
          y < w.D - 4 &&
          !w.items.some(o => SOLID(o) && dsOv([x - 1, y - 1, x + 1, y + 1], R_(o), -8))
        )
          g[j * nx + i] = 0;
      }
  });
  const ent = doors.filter(it => Math.min(it.x, it.y, w.W - it.x, w.D - it.y) < 25),
    seen = new Uint8Array(nx * ny),
    q = [];
  const push = (x, y) => {
    const i = Math.floor(x / c),
      j = Math.floor(y / c);
    if (i < 0 || j < 0 || i >= nx || j >= ny) return;
    const k = j * nx + i;
    if (!g[k] && !seen[k]) {
      seen[k] = 1;
      q.push(k);
    }
  };
  if (ent.length)
    ent.forEach(it => {
      const f = fr_(it);
      for (let s = 10; s <= 70; s += 10) push(it.x + f[0] * s, it.y + f[1] * s);
    });
  else {
    const lab = new Int32Array(nx * ny).fill(-1);
    let bestS = -1,
      bestN = 0;
    for (let s0 = 0; s0 < g.length; s0++) {
      if (g[s0] || lab[s0] >= 0) continue;
      const qq = [s0];
      lab[s0] = s0;
      for (let h = 0; h < qq.length; h++) {
        const k = qq[h],
          i = k % nx,
          j = (k / nx) | 0;
        for (const [di, dj] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]) {
          const a = i + di,
            b = j + dj;
          if (a < 0 || b < 0 || a >= nx || b >= ny) continue;
          const kk = b * nx + a;
          if (!g[kk] && lab[kk] < 0) {
            lab[kk] = s0;
            qq.push(kk);
          }
        }
      }
      if (qq.length > bestN) {
        bestN = qq.length;
        bestS = s0;
      }
    }
    if (bestS >= 0) {
      seen[bestS] = 1;
      q.push(bestS);
    }
  }
  for (let h = 0; h < q.length; h++) {
    const k = q[h],
      i = k % nx,
      j = (k / nx) | 0;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      const a = i + di,
        b = j + dj;
      if (a < 0 || b < 0 || a >= nx || b >= ny) continue;
      const kk = b * nx + a;
      if (!g[kk] && !seen[kk]) {
        seen[kk] = 1;
        q.push(kk);
      }
    }
  }
  const ok = (x, y) => {
    for (let r = 0; r <= 35; r += 5)
      for (const [a, b] of [
        [0, 0],
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r]
      ]) {
        const i = Math.floor((x + a) / c),
          j = Math.floor((y + b) / c);
        if (i >= 0 && j >= 0 && i < nx && j < ny && seen[j * nx + i]) return true;
      }
    return false;
  };
  return { ok, hasEnt: ent.length > 0, n: q.length };
}
function dsCheck(w) {
  const out = [],
    add = (id, lv, msg) => out.push({ id, lv, msg }),
    its = w.items,
    area = (w.W * w.D) / 1e4,
    ping = area / 3.3058;
  const by = ts => its.filter(i => ts.includes(i.type)),
    nm = it => CAT[it.type].n;
  /* walkability */
  const G = walkGrid(w),
    targets = [],
    pt = (it, f, l) => {
      const d = fr_(it),
        r = [-d[1], d[0]];
      return [it.x + d[0] * f + r[0] * l, it.y + d[1] * f + r[1] * l];
    };
  by(SOFA).forEach(it =>
    targets.push([
      it,
      [
        pt(it, it.d / 2 + 30, 0),
        pt(it, it.d / 2 + 30, it.w / 2),
        pt(it, it.d / 2 + 30, -it.w / 2),
        pt(it, it.d / 2 + 30, it.w / 2 + 30),
        pt(it, it.d / 2 + 30, -it.w / 2 - 30)
      ]
    ])
  );
  by(BEDS.concat(['bunk'])).forEach(it =>
    targets.push([it, [along(it, it.w / 2 + 30), along(it, -it.w / 2 - 30), ahead(it, it.d / 2 + 30)]])
  );
  by(DESKS).forEach(it =>
    targets.push([
      it,
      [
        pt(it, it.d / 2 + 90, 0),
        pt(it, it.d / 2 + 40, it.w / 2 + 10),
        pt(it, it.d / 2 + 40, -it.w / 2 - 10),
        pt(it, it.d / 2 + 40, 0)
      ]
    ])
  );
  by(WARD.concat(['hidWard', 'shoe', 'fridge', 'fridge2', 'kitchen'])).forEach(it =>
    targets.push([it, [ahead(it, it.d / 2 + 35)]])
  );
  by(TABLES).forEach(it =>
    targets.push([
      it,
      [ahead(it, it.d / 2 + 60), ahead(it, -it.d / 2 - 60), along(it, it.w / 2 + 60), along(it, -it.w / 2 - 60)]
    ])
  );
  if (targets.length) {
    const bad = targets.filter(([it, ps]) => !ps.some(p => G.ok(p[0], p[1])));
    if (bad.length)
      add(
        'walk',
        'bad',
        `${[...new Set(bad.map(b => nm(b[0])))].join('、')} 從${G.hasEnt ? '門口' : '房間'}走不過去（走道小於約 50 cm 或被擋住）`
      );
    else add('walk', 'ok', G.hasEnt ? '從門口可以走到每一件主要家具' : '主要家具之間都走得到');
  }
  /* tight gaps between big pieces */
  const big = its.filter(
      i =>
        SOLID(i) &&
        i.w * i.d >= 2500 &&
        !T_(
          i,
          'chair',
          'stool',
          'office',
          'gaming',
          'kchair',
          'night',
          'side',
          'sideSq',
          'lamp',
          'plant',
          'plantS',
          'plantL',
          'vase',
          'ottoman',
          'trash',
          'purifier',
          'dehum',
          'sfan',
          'arclamp',
          'speaker',
          'coat',
          'benchB',
          'bench',
          'toilet',
          'basin',
          'pedsink',
          'tub',
          'shower',
          'washer',
          'dryer',
          'stool'
        )
    ),
    tight = [];
  for (let a = 0; a < big.length; a++)
    for (let b = a + 1; b < big.length; b++) {
      const g = gapR(R_(big[a]), R_(big[b]));
      if (g > 2 && g < 45) {
        const pr = [big[a].type, big[b].type],
          GRP = [...SOFA, 'arm', 'accent', 'coffee', 'beanbag'];
        if (pr.every(t => GRP.includes(t))) continue;
        const A = big[a],
          B = big[b];
        if (
          Array.from({ length: 19 }, (_, i) => (i + 1) / 20).some(k => {
            const x = A.x + (B.x - A.x) * k,
              y = A.y + (B.y - A.y) * k;
            return w.walls.some(r => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]);
          })
        )
          continue;
        tight.push(`${nm(big[a])}↔${nm(big[b])} ${Math.round(g)} cm`);
      }
    }
  if (big.length > 1)
    add(
      'gap',
      tight.length ? 'warn' : 'ok',
      tight.length ? '太擠：' + tight.slice(0, 3).join('、') + (tight.length > 3 ? '…' : '') : '大件家具之間的距離都夠'
    );
  /* entrance */
  const ed0 = entDoor(),
    ei = ed0 && its.find(i => i.id === ed0.id);
  if (ei) {
    const g = sideGap(w, R_(ei), fr_(ei), [ei], 200);
    add(
      'entry',
      g >= 100 ? 'ok' : g >= 70 ? 'warn' : 'bad',
      `大門內側淨空 ${g} cm${g < 100 ? '，進門會被擋到，建議 100–120 cm' : ''}`
    );
  }
  /* privacy: no bed in the straight view from the main door */
  if (ei) {
    const vb = entViewBand(w.walls),
      bs = by(BEDS.concat(['bunk', 'crib']));
    if (vb && bs.length) {
      const seen = bs.filter(b => dsOv(R_(b), vb, 0));
      add(
        'privacy',
        seen.length ? 'bad' : 'ok',
        seen.length
          ? `一進大門就看到${nm(seen[0])}，臥室應該放在離大門較遠、要轉進去的位置（或加隔間／屏風）`
          : '從大門看進來看不到床，公私分區清楚'
      );
    }
  }
  /* living */
  by(SOFA).forEach(s => {
    const sr = R_(s),
      f = fr_(s),
      ct = by(['coffee', 'sideSq'])
        .filter(t => gapR(sr, R_(t)) < 120)
        .sort((a, b) => gapR(sr, R_(a)) - gapR(sr, R_(b)))[0],
      tv = by(['tv', 'tvwall']).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
    if (ct) {
      const g = Math.round(gapR(sr, R_(ct)));
      add(
        'sofaTable',
        g >= 25 && g <= 50 ? 'ok' : 'warn',
        `沙發到茶几 ${g} cm${g < 25 ? '，太近不好走' : g > 50 ? '，有點遠，伸手拿不到' : ''}`
      );
    }
    if (ct && tv) {
      const g = Math.round(gapR(R_(ct), R_(tv)));
      add(
        'tableTv',
        g >= 75 ? 'ok' : g >= 60 ? 'warn' : 'bad',
        `茶几到電視櫃 ${g} cm${g < 75 ? '，建議 75 cm 以上' : ''}`
      );
    }
    if (tv) {
      const d = Math.round(Math.abs((tv.x - s.x) * f[0] + (tv.y - s.y) * f[1]) - (tv.d || 45) / 2);
      add(
        'view',
        d >= 180 && d <= 400 ? 'ok' : d >= 150 && d <= 480 ? 'warn' : 'bad',
        `觀看距離約 ${Math.round(d / 10) / 10} m${d < 180 ? '，偏近（適合 55 吋以下的 4K 電視）' : d > 400 ? '，偏遠，建議 75 吋以上的電視或把沙發往前' : d > 300 ? '，適合 65 吋以上的電視' : '，適合 55–65 吋電視'}`
      );
    }
    const fp0 = ahead(s, s.d / 2 + 30),
      rg = by(['rug', 'rugR']).find(r => dsOv(R_(r), [fp0[0] - 20, fp0[1] - 20, fp0[0] + 20, fp0[1] + 20], 0));
    if (rg) {
      const rw = rg.rot % 180 === s.rot % 180 ? rg.w : rg.d;
      add(
        'rug',
        rw >= s.w + 20 ? 'ok' : 'warn',
        rw >= s.w + 20 ? '地毯比沙發寬，比例剛好' : `地毯 ${rw} cm 比沙發（${s.w} cm）窄，建議換 ${s.w + 40} cm 以上`
      );
    }
    const back = sideGap(w, sr, [-f[0], -f[1]], [s]);
    if (back <= 15) {
      const L = f[0] ? w.D : w.W,
        ratio = s.w / L;
      add(
        'sofaWall',
        ratio <= 0.8 ? 'ok' : 'warn',
        `沙發約佔背牆 ${Math.round(ratio * 100)}%${ratio > 0.8 ? '，牆面被塞滿，可換小一號沙發' : ''}`
      );
      add('sofaBack', 'ok', '沙發背後靠牆，坐起來有安全感');
    } else add('sofaBack', 'minor', `沙發背後離牆 ${back} cm，沒有靠牆${back >= 80 ? '（後面可當走道）' : ''}`);
  });
  /* bedroom */
  by(BEDS).forEach(b => {
    const br = R_(b),
      f = fr_(b),
      rt = [-f[1], f[0]],
      dbl = b.w >= 140;
    const ns = its.filter(i => T_(i, 'night', 'side', 'sideSq')),
      gs = [rt, [-rt[0], -rt[1]]].map(d => sideGap(w, br, d, [b, ...ns])),
      ft = sideGap(w, br, f, [b, ...its.filter(i => T_(i, 'benchB', 'rug', 'rugR'))]);
    const okS = dbl ? gs.filter(g => g >= 55).length : gs.some(g => g >= 55) ? 2 : 0;
    add(
      'bedSide',
      okS >= 2 && ft >= 55 ? 'ok' : okS >= 1 && ft >= 45 ? 'warn' : 'bad',
      `床邊走道 ${gs.map(g => g + ' cm').join(' / ')}，床尾 ${ft} cm${dbl && okS < 2 ? '；雙人床兩側都要能下床' : ''}`
    );
    const head = [[br[0], br[1], br[2], br[3]]][0],
      hb =
        f[1] > 0
          ? [br[0], br[1] - 30, br[2], br[1] + 5]
          : f[1] < 0
            ? [br[0], br[3] - 5, br[2], br[3] + 30]
            : f[0] > 0
              ? [br[0] - 30, br[1], br[0] + 5, br[3]]
              : [br[2] - 5, br[1], br[2] + 30, br[3]];
    const win = its.find(i => T_(i, 'window', 'windowL', 'windowS', 'balcony', 'fold') && dsOv(hb, R_(i), -1));
    add('bedWin', win ? 'warn' : 'ok', win ? `床頭靠著${nm(win)}，容易受西曬、噪音和冷風影響` : '床頭靠實牆');
    const hz = f[0]
      ? [...(f[0] > 0 ? [br[0], br[1], br[0] + 60, br[3]] : [br[2] - 60, br[1], br[2], br[3]])]
      : [...(f[1] > 0 ? [br[0], br[1], br[2], br[1] + 60] : [br[0], br[3] - 60, br[2], br[3]])];
    const bm = its.find(i => CAT[i.type].s === 'beam' && dsOv(hz, R_(i), 0));
    add('beam', bm ? 'warn' : 'ok', bm ? '床頭上方有樑（樑壓床），可以移床或用天花包樑' : '床頭上方沒有樑');
    const door = its.find(
      i =>
        (isSwing(i.type) || T_(i, 'door2', 'slide')) &&
        (i.wid || i.id < -99 ? [fr_(i), fr_(i).map(v => -v)] : [fr_(i)]).some(df => {
          const L = rayLen(w, i, df, Math.max(w.W, w.D)),
            hz2 = !df[0],
            band = hz2
              ? [i.x - i.w / 2 + 10, Math.min(i.y, i.y + df[1] * L), i.x + i.w / 2 - 10, Math.max(i.y, i.y + df[1] * L)]
              : [
                  Math.min(i.x, i.x + df[0] * L),
                  i.y - i.w / 2 + 10,
                  Math.max(i.x, i.x + df[0] * L),
                  i.y + i.w / 2 - 10
                ];
          return dsOv(band, br, 0);
        })
    );
    add(
      'bedDoor',
      door ? 'warn' : 'ok',
      door ? '一開門就正對床（門沖床），隱私差；可以挪床或加半高櫃、屏風擋一下' : '房門沒有正對床'
    );
    const mr = its.find(
      i =>
        T_(i, 'mirror') &&
        (() => {
          const mf = fr_(i),
            L = rayLen(w, i, mf, 600),
            band = !mf[0]
              ? [i.x - i.w / 2, Math.min(i.y, i.y + mf[1] * L), i.x + i.w / 2, Math.max(i.y, i.y + mf[1] * L)]
              : [Math.min(i.x, i.x + mf[0] * L), i.y - i.w / 2, Math.max(i.x, i.x + mf[0] * L), i.y + i.w / 2];
          return dsOv(band, br, 0);
        })()
    );
    if (by(['mirror']).length)
      add('mirror', mr ? 'warn' : 'ok', mr ? '穿衣鏡正對床，晚上起床容易被倒影嚇到' : '鏡子沒有對著床');
    if (dbl)
      add(
        'smallBed',
        ping >= 3 ? 'ok' : 'warn',
        ping >= 3 ? `房間約 ${ping.toFixed(1)} 坪，放雙人床 OK` : `房間只有約 ${ping.toFixed(1)} 坪，建議改單人床`
      );
    const ac = its.find(i => T_(i, 'ac') && dsOv([hb[0] - 10, hb[1] - 10, hb[2] + 10, hb[3] + 10], R_(i), 0));
    if (by(['ac']).length) add('acBed', ac ? 'warn' : 'ok', ac ? '冷氣裝在床頭正上方，會直吹頭部' : '冷氣沒有直吹床頭');
  });
  by(WARD.concat(['hidWard'])).forEach(wd => {
    const g = sideGap(w, R_(wd), fr_(wd), [wd]);
    add(
      'wardrobe',
      g >= 90 ? 'ok' : g >= 55 ? 'warn' : 'bad',
      `${nm(wd)}前方 ${g} cm${g < 90 ? (g >= 55 ? '，平開門會卡，可改推拉門' : '，門打不開') : ''}`
    );
  });
  /* dining */
  by(TABLES).forEach(t => {
    const tr = R_(t),
      ch = its.filter(i => T_(i, 'chair', 'stool', 'bench') && gapR(tr, R_(i)) < 40),
      gs = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]
      ].map(d => sideGap(w, tr, d, [t, ...ch]));
    const mn = Math.min(
      ...gs
        .filter((g, k) =>
          ch.some(c => {
            const d = [
              [0, 1],
              [0, -1],
              [1, 0],
              [-1, 0]
            ][k];
            return (c.x - t.x) * d[0] + (c.y - t.y) * d[1] > 0;
          })
        )
        .concat([999])
    );
    if (mn < 999)
      add(
        'dining',
        mn >= 90 ? 'ok' : mn >= 70 ? 'warn' : 'bad',
        `餐桌邊到牆或家具 ${mn} cm${mn < 90 ? '，建議 90 cm 以上才好拉椅子' : ''}`
      );
    const cap =
      t.type === 'diningR' ? Math.floor((Math.PI * t.w) / 60) : Math.floor(t.w / 60) * 2 + (t.d >= 90 ? 2 : 0);
    if (ch.length)
      add(
        'seat',
        ch.length <= cap ? 'ok' : 'warn',
        ch.length <= cap ? `${ch.length} 張椅子，每人有 60 cm 以上` : `${ch.length} 張椅子太擠，這張桌子建議 ${cap} 人`
      );
  });
  /* desk */
  by(DESKS).forEach(d => {
    add('desk', d.w >= 100 ? 'ok' : 'warn', d.w >= 100 ? `書桌寬 ${d.w} cm` : `書桌只有 ${d.w} cm，建議 100 cm 以上`);
    const r = R_(d),
      wallTouch = Math.min(r[0], r[1], w.W - r[2], w.D - r[3]) < 15 || w.walls.some(x => gapR(r, x) < 15);
    const win = its.find(i => T_(i, 'window', 'windowL', 'windowS') && gapR(r, R_(i)) < 30);
    add(
      'deskPos',
      !wallTouch ? 'warn' : 'ok',
      !wallTouch ? '書桌在房間中間，沒有靠牆' : win ? '書桌靠窗，採光好' : '書桌靠牆'
    );
  });
  /* colour & budget */
  const fl = lum(FLOORS[w.floor] ? FLOORS[w.floor].c : '#c9a274'),
    cl = lum(w.ceilC || '#fafaf8');
  add('color', fl < cl ? 'ok' : 'minor', fl < cl ? '地板比天花深，比例穩重' : '地板比天花還淺，看起來容易頭重腳輕');
  if (w.cost && w.budget)
    add(
      'budget',
      w.cost <= w.budget ? 'ok' : 'warn',
      w.cost <= w.budget ? '在預算內' : `超出預算 ${money(w.cost - w.budget)}`
    );
  const pen = { bad: 15, warn: 6, minor: 2, ok: 0 };
  return { list: out, score: Math.max(0, 100 - out.reduce((s, r) => s + pen[r.lv], 0)) };
}
function dsCheckHtml(res, full) {
  const ic = { ok: '✓', warn: '⚠', bad: '✕', minor: '•' },
    lv = r => r.lv;
  const rows = full ? res.list : res.list.filter(r => r.lv !== 'ok').slice(0, 4);
  return `<div class="dsScore s${res.score >= 85 ? 'a' : res.score >= 65 ? 'b' : 'c'}">設計檢查 <b>${res.score}</b> 分</div>${rows.length ? `<ul class="dsChk">${rows.map(r => `<li class="${lv(r)}"><i>${ic[r.lv]}</i>${esc(r.msg)}${full ? `<small>${esc(kbT(r.id))}</small>` : ''}</li>`).join('')}</ul>` : ''}`;
}
function kbHtml() {
  const by = {};
  DS_KB.forEach(r => (by[r.c] = by[r.c] || []).push(r));
  return `<details class="kb"><summary>📚 設計規則庫（${DS_KB.length} 條，來自 ${Object.keys(KB_SRC).length} 個設計師／專業網站）</summary>${Object.entries(
    by
  )
    .map(
      ([c, rs]) =>
        `<h4>${c}</h4><ul>${rs.map(r => `<li>${esc(r.t)} <span class="src">${r.s.map(k => `<a href="${KB_SRC[k][1]}" target="_blank" rel="noopener">${esc(KB_SRC[k][0].split('｜')[0])}</a>`).join('、')}</span></li>`).join('')}</ul>`
    )
    .join(
      ''
    )}<p class="tip">規則來自公開的設計文章與尺寸建議（不是照抄任何作品）。風水類規則以生活機能的理由呈現，可依個人喜好忽略。</p></details>`;
}
