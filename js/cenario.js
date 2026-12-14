// ==========================================
// CENÁRIO: chão, estradas, água, pedras, cactos, fogueira e ambiente
// ==========================================
const TAU = Math.PI * 2;
let artSeed = 4211;
const rnd = () => (artSeed = (artSeed * 16807) % 2147483647) / 2147483647;

function oval(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  c.fill();
}

function line(c, pts, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}

function polygon(pts, fill, stroke, width = 3) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function glow(x, y, r, rgb, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  oval(ctx, x, y, r, r, g);
}

function drawOutlinedCircle(x, y, r, fill, stroke = '#2b160c', width = 3) {
  oval(ctx, x, y, r, r, fill);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

// ---------- CHÃO ----------
const sandTile = document.createElement('canvas');
sandTile.width = sandTile.height = 384;
(() => {
  const t = sandTile.getContext('2d');
  t.fillStyle = '#c08c50';
  t.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 6000; i++) {
    t.fillStyle = ['rgba(247,216,164,.3)', 'rgba(96,58,24,.2)', 'rgba(166,112,58,.3)'][i % 3];
    const size = rnd() < 0.85 ? 1.5 : 3;
    t.fillRect(rnd() * 381, rnd() * 381, size, size);
  }
})();
const sandPattern = ctx.createPattern(sandTile, 'repeat');

const patches = Array.from({ length: 110 }, (_, i) => ({
  x: rnd() * WORLD.width, y: rnd() * WORLD.height, r: 70 + rnd() * 180,
  color: i % 2 ? '240,200,136' : '122,72,32'
}));

// ---------- ESTRADAS ----------
const roads = [
  [[110, 725], [560, 680], [960, 610], [1420, 535]],
  [[1420, 535], [1820, 475], [2120, 515], [2320, 470]],
  [[1065, 595], [1208, 508], [1430, 478], [1730, 485]],
  [[640, 665], [567, 875], [507, 1080], [440, 1280]],
  [[510, 1185], [930, 1278], [1380, 1305], [1860, 1265]],
  [[1235, 570], [1268, 650], [1297, 715], [1320, 765]]
].map(([a, b, c, d]) =>
  Array.from({ length: 41 }, (_, i) => {
    const u = i / 40;
    const v = 1 - u;
    return [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]);
  })
);

function shiftPath(pts, off) {
  return pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / len) * off, y + ((bx - ax) / len) * off];
  });
}

const edgeStones = [];
roads.forEach((road) => [-36, 36].forEach((off) => {
  shiftPath(road, off).forEach(([x, y]) => {
    edgeStones.push({ x: x + rnd() * 18 - 9, y: y + rnd() * 18 - 9, r: 2 + rnd() * 5, dark: rnd() < 0.5 });
  });
}));

function drawDeck(b) {
  const x = b.x - 12;
  const y = b.y + b.h - 10;
  const w = b.w + 24;
  ctx.fillStyle = 'rgba(40,20,8,.3)';
  ctx.fillRect(x + 5, y + 8, w, 32);
  ctx.fillStyle = '#8a582f';
  ctx.fillRect(x, y, w, 32);
  for (let px = x; px <= x + w; px += 16) line(ctx, [[px, y], [px, y + 32]], '#4d2a13', 2);
  line(ctx, [[x, y + 32], [x + w, y + 32]], '#2b160c', 4);
}

function drawYardFence(x, y, n) {
  [-18, -8].forEach((h) => line(ctx, [[x, y + h], [x + n * 34, y + h]], '#6b3b1c', 4));
  for (let i = 0; i <= n; i++) line(ctx, [[x + i * 34, y], [x + i * 34, y - 24]], '#3f210e', 7);
}

function drawGroundDetail(d, i, time) {
  if (d.type === 'pebble') {
    oval(ctx, d.x + 1, d.y + 2, 5, 3.2, 'rgba(40,20,8,.3)', d.rot);
    oval(ctx, d.x, d.y, 5, 3.2, '#8a5c30', d.rot);
  } else if (d.type === 'sanddot') {
    oval(ctx, d.x, d.y, 2.2, 2.2, 'rgba(72,44,18,.34)');
  } else if (d.type === 'tuft') {
    const sway = Math.sin(time * 0.002 + i) * 2;
    [[-7, -8], [-3, -12], [1, -15], [5, -11], [8, -7]].forEach(([dx, dy]) =>
      line(ctx, [[d.x, d.y], [d.x + dx + sway, d.y + dy]], dy < -10 ? '#8f7a36' : '#6f5c2a', 2));
  } else if (d.type === 'bone') {
    line(ctx, [[d.x - 5, d.y], [d.x + 5, d.y + Math.sin(d.rot) * 4]], 'rgba(232,218,188,.6)', 3);
  } else {
    line(ctx, [[d.x - 7, d.y - 2], [d.x - 1, d.y + 1], [d.x + 6, d.y - 3]], 'rgba(76,44,18,.35)', 1.4);
  }
}

function drawGround(time) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.fillStyle = sandPattern;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  patches.forEach((p) => glow(p.x, p.y, p.r, p.color, 0.22));

  [['rgba(120,76,35,.18)', 100], ['rgba(116,70,30,.4)', 82], ['#a56d36', 68], ['#b47b40', 46]]
    .forEach(([color, width]) => roads.forEach((r) => line(ctx, r, color, width)));
  roads.forEach((r) => [-15, 15].forEach((off) => {
    line(ctx, shiftPath(r, off), 'rgba(92,52,20,.42)', 6);
    line(ctx, shiftPath(r, off + 3), 'rgba(235,190,130,.22)', 2);
  }));
  edgeStones.forEach((e) => oval(ctx, e.x, e.y, e.r, e.r * 0.65, e.dark ? '#86572d' : '#d0a065'));

  worldBuildings.filter((b) => ['saloon', 'store', 'blacksmith', 'ranch'].includes(b.kind)).forEach(drawDeck);
  drawYardFence(285, 1315, 8);
  drawYardFence(1975, 1250, 6);
  drawYardFence(1540, 325, 2);
  groundDetails.forEach((d, i) => drawGroundDetail(d, i, time));
  wetSandSpots.forEach((s) => {
    oval(ctx, s.x, s.y, s.rx, s.ry, `rgba(74,46,22,${Math.min(0.58, (s.life / s.maxLife) * 0.62)})`);
  });
  ctx.restore();
}

function drawMinimapRoads(c, sx, sy) {
  c.save();
  c.lineCap = c.lineJoin = 'round';
  [['#6e4118', 6], ['#deb075', 3.5]].forEach(([color, width]) =>
    roads.forEach((r) => line(c, r.map(([x, y]) => [x * sx, y * sy]), color, width)));
  c.restore();
}

// ---------- ÁGUA ----------
const pondPoint = (a, d) => [pond.x + Math.cos(a) * pond.rx * d, pond.y + Math.sin(a) * pond.ry * d];

function shorePath(scale) {
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU;
    const [x, y] = pondPoint(a, scale * (1 + Math.sin(a * 3) * 0.018 + Math.sin(a * 7) * 0.012));
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

function fillShore(scale, fill) {
  shorePath(scale);
  ctx.fillStyle = fill;
  ctx.fill();
}

const shoreStones = Array.from({ length: 62 }, (_, i) => ({ a: (i / 62) * TAU, r: 5 + rnd() * 7, d: 1.05 + rnd() * 0.05 }));
const glints = Array.from({ length: 40 }, () => ({ a: rnd() * TAU, d: Math.sqrt(rnd()) * 0.84, p: rnd() * TAU }));

function drawWaterEntityReflection(time) {
  const wave = Math.sin(time * 0.004) * 2.5;
  const shade = 'rgba(8,30,48,.35)';
  if (Math.hypot(horse.x - pond.x, horse.y - pond.y) < pond.rx + 45) {
    oval(ctx, horse.x + wave, horse.y + 34, 30, 13, shade);
    oval(ctx, horse.x + wave + horse.facingX * 24, horse.y + 46, 10, 11, shade);
  }
  if (!player.mounted && !player.dead && Math.hypot(player.x - pond.x, player.y - pond.y) < pond.rx + 45) {
    oval(ctx, player.x - wave, player.y + 30, 13, 15, shade);
    oval(ctx, player.x - wave, player.y + 45, 17, 6, shade);
  }
}

function drawPond(time) {
  ctx.save();
  ctx.lineCap = 'round';
  fillShore(1.22, 'rgba(105,70,35,.3)');
  fillShore(1.1, '#80582f');
  fillShore(1, '#63b8a8');

  const depth = ctx.createRadialGradient(pond.x, pond.y + 12, 10, pond.x, pond.y, pond.rx);
  depth.addColorStop(0, '#0a3553');
  depth.addColorStop(0.5, '#126279');
  depth.addColorStop(0.82, 'rgba(38,142,150,.85)');
  depth.addColorStop(1, 'rgba(130,205,180,.2)');
  fillShore(0.98, depth);

  ctx.save();
  shorePath(0.98);
  ctx.clip();
  glow(pond.x - 55 + Math.sin(time * 0.0002) * 40, pond.y - 40, 90, '210,240,255', 0.22);
  for (let row = -6; row <= 6; row++) {
    for (let col = -3; col <= 3; col++) {
      const x = pond.x + col * 52 + (row % 2) * 24 + Math.sin(time * 0.0008 + row) * 9;
      const y = pond.y + row * 18 + Math.sin(time * 0.0014 + col * 2) * 3;
      const a = 0.07 + 0.14 * Math.max(0, Math.sin(time * 0.0016 + row * 2 + col));
      line(ctx, [[x - 12, y], [x - 4, y - 2], [x + 4, y - 2], [x + 12, y]], `rgba(190,240,240,${a})`, 1.8);
    }
  }
  drawWaterEntityReflection(time);
  glints.forEach((g) => {
    const a = Math.max(0, Math.sin(time * 0.003 + g.p)) ** 3;
    const [x, y] = pondPoint(g.a, g.d);
    line(ctx, [[x - 5 * a, y], [x + 5 * a, y]], `rgba(255,255,235,${a})`, 1.6);
    line(ctx, [[x, y - 2 * a], [x, y + 2 * a]], `rgba(255,255,235,${a})`, 1);
  });
  ctx.restore();

  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -time * 0.008;
  ctx.strokeStyle = 'rgba(232,252,244,.65)';
  ctx.lineWidth = 2.5;
  shorePath(0.965 + Math.sin(time * 0.0016) * 0.008);
  ctx.stroke();
  ctx.setLineDash([]);

  shoreStones.forEach((s, i) => {
    const [x, y] = pondPoint(s.a, s.d);
    oval(ctx, x + 2, y + 3, s.r, s.r * 0.7, 'rgba(35,18,8,.35)');
    oval(ctx, x, y, s.r, s.r * 0.7, i % 3 ? '#8c7b68' : '#6f6052');
    oval(ctx, x - 1.5, y - 1.5, s.r * 0.5, s.r * 0.3, '#b3a28b');
  });

  [[2.4, 0.66], [2.62, 0.74], [0.5, 0.68]].forEach(([a, d], i) => {
    const [x, y] = pondPoint(a, d);
    oval(ctx, x, y + Math.sin(time * 0.002 + i), 11, 6, '#3f7a3c');
    line(ctx, [[x, y], [x + 10, y - 2]], '#1d5a5e', 2);
    if (i === 0) oval(ctx, x - 2, y - 2, 3.5, 3, '#f2a0b5');
  });

  [3.5, 3.7, 5.6, 0.95].forEach((a) => {
    const [x, y] = pondPoint(a, 1.04);
    for (let i = -2; i <= 2; i++) {
      const tip = x + i * 5 + Math.sin(time * 0.0018 + i + a) * 2;
      const top = y - 24 + Math.abs(i) * 4;
      line(ctx, [[x + i * 4, y], [tip, top]], '#55762f', 2.5);
      if (i % 2 === 0) line(ctx, [[tip, top], [tip, top + 7]], '#6b3b1c', 4.5);
    }
  });

  [[player.x, player.y + 12, 18, !player.mounted], [horse.x, horse.y + 11, 32, true]].forEach(([x, y, r, on]) => {
    if (!on || !isInPond(x, y)) return;
    for (let i = 0; i < 2; i++) {
      const p = (time * 0.0014 + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(230,255,250,${1 - p})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, r + p * 18, r * 0.35 + p * 7, 0, 0, TAU);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawParticles() {
  dustParticles.forEach((p) => glow(p.x, p.y, p.r * 1.4, '230,194,140', p.alpha));
  waterRipples.forEach((w) => {
    ctx.strokeStyle = `rgba(235,252,255,${w.alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(w.x, w.y, w.r * 1.25, w.r * 0.65, 0, 0, TAU);
    ctx.stroke();
  });
  dripDrops.forEach((d) => oval(ctx, d.x, d.y, d.size * 0.6, d.size, 'rgba(188,240,248,.85)'));
  if (whistleRipple) {
    ctx.strokeStyle = `rgba(255,248,220,${whistleRipple.alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(whistleRipple.x, whistleRipple.y, whistleRipple.r, 0, TAU);
    ctx.stroke();
  }
}

// ---------- PEDRAS E CACTOS ----------
function drawRockShape(x, y, r, shape) {
  const pts = shape.map(([px, py]) => [x + px * r, y + py * r]);
  oval(ctx, x + 5, y + r * 0.55, r * 1.15, r * 0.35, 'rgba(40,20,8,.3)');
  polygon(pts, '#8b7f74');
  polygon([pts[1], pts[2], pts[3], [x, y]], '#b4a99c');
  polygon([[x, y], pts[3], pts[4], pts[5]], '#665c53');
  line(ctx, [[x, y], [x - r * 0.2, y + r * 0.4], [x - r * 0.1, y + r * 0.6]], '#4a413a', 1.5);
  polygon(pts, 'transparent', '#2b160c');
}

function drawDiverseRock(x, y, r, variant = 'jagged') {
  const shapes = {
    flat: [[-1.15, 0.35], [-0.95, -0.28], [-0.25, -0.45], [0.65, -0.38], [1.18, 0.22], [0.72, 0.62], [-0.45, 0.65]],
    spire: [[-0.85, 0.58], [-0.52, -0.35], [0.06, -1.12], [0.58, -0.25], [0.92, 0.48], [0.22, 0.76], [-0.55, 0.72]],
    jagged: [[-0.95, 0.32], [-0.72, -0.55], [-0.08, -0.92], [0.68, -0.62], [1.02, 0.14], [0.58, 0.72], [-0.25, 0.78]]
  };
  if (variant === 'twin') {
    drawRockShape(x - r * 0.38, y + r * 0.12, r * 0.72, shapes.jagged);
    drawRockShape(x + r * 0.42, y + r * 0.04, r * 0.58, shapes.spire);
  } else {
    drawRockShape(x, y, r, shapes[variant]);
  }
}

function drawDiverseCactus(x, y, r, variant = 'saguaro', seed = 1, time = 0) {
  const ground = y + r * 0.55;
  const breeze = Math.sin(time * 0.0015 + seed) * 0.7;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  oval(ctx, x + 4, ground + 1, r * 1.15, r * 0.42, 'rgba(38,18,9,.34)');

  if (variant === 'barrel') {
    const cy = ground - r * 0.46;
    drawOutlinedCircle(x, cy, r * 0.7, '#4f7f3d', '#24381e', 2.8);
    [-0.4, -0.13, 0.13, 0.4].forEach((m) =>
      line(ctx, [[x + r * m, cy - r * 0.55], [x + r * m * 1.35, cy], [x + r * m, cy + r * 0.55]], '#8cb56a', 1.4));
    drawOutlinedCircle(x + 2, cy - r * 0.65, 3.5, '#f5c242', '#24381e', 1.3);
  } else {
    const top = ground - r * (variant === 'branched' ? 1.5 : 1.9);
    const arms = [
      [[x - r * 0.2, ground - r * 0.55], [x - r * 0.95, ground - r * 0.6], [x - r * 0.95, ground - r * 1.15]],
      [[x + r * 0.2, ground - r * 0.8], [x + r * 0.95, ground - r * 0.85], [x + r * 0.95, ground - r * 1.4]]
    ];
    [['#24381e', 10], ['#4b7a3c', 6], ['#79ab62', 1.5]].forEach(([c, w]) => arms.forEach((a) => line(ctx, a, c, w)));
    const stem = [[x, ground - 3], [x + breeze, top]];
    [['#24381e', r * 0.85 + 5], ['#4b7a3c', r * 0.85], ['#6fa358', r * 0.4]].forEach(([c, w]) => line(ctx, stem, c, w));
    line(ctx, stem, '#35592a', 1.5);
    if (variant === 'saguaro') drawOutlinedCircle(x + breeze, top - r * 0.4, 4, '#e85d75', '#24381e', 1.4);
  }
  ctx.restore();
}

// ---------- FOGUEIRA ----------
function flame(x, base, w, h, lean, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w, base);
  ctx.bezierCurveTo(x - w * 1.2, base - h * 0.45, x + lean * 0.2 - w * 0.2, base - h * 0.6, x + lean, base - h);
  ctx.bezierCurveTo(x + lean * 0.3 + w * 0.4, base - h * 0.55, x + w * 1.25, base - h * 0.4, x + w, base);
  ctx.quadraticCurveTo(x, base + w * 0.6, x - w, base);
  ctx.fill();
}

function drawRealisticCampfire(time) {
  const { x, y } = campfire;
  const k = fireState.intensity * (1 + fireState.ignitePulse * 0.3);
  const t = time * 0.001;
  const noise = (i) => Math.sin(t * 9 + i * 2.1) * 0.6 + Math.sin(t * 15.7 + i * 4.3) * 0.4;

  ctx.save();
  ctx.lineCap = 'round';
  oval(ctx, x, y + 8, 30, 16, 'rgba(50,28,14,.55)');
  if (k > 0) glow(x, y + 4, 95 * k, '255,130,30', 0.38 + noise(1) * 0.04);

  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU;
    const px = x + Math.cos(a) * 22;
    const py = y + 8 + Math.sin(a) * 12;
    oval(ctx, px, py + 1, 6.5, 5, '#2b160c');
    oval(ctx, px, py, 5.2, 3.8, i % 2 ? '#81756a' : '#655a51');
  }
  [[-18, 12, 15, 1], [-15, 2, 17, 13], [-2, 15, 6, -1]].forEach(([ax, ay, bx, by]) => {
    line(ctx, [[x + ax, y + ay], [x + bx, y + by]], '#1c0c05', 8);
    line(ctx, [[x + ax, y + ay - 1], [x + bx, y + by - 1]], '#4a2614', 4.5);
    if (k > 0) line(ctx, [[x + ax * 0.45, y + 7], [x + bx * 0.25, y + 6]], `rgba(255,110,20,${0.6 + noise(ax) * 0.3})`, 2);
    oval(ctx, x + bx, y + by, 3.2, 3.6, '#9b6a3f');
  });

  for (let i = 0; i < 7; i++) {
    const p = (t * 0.28 + i / 7) % 1;
    glow(x + Math.sin(t + i * 1.7) * 6 + p * p * 30, y - 24 - p * 70, 6 + p * 16, '120,108,100', (1 - p) * p * 0.9);
  }

  if (k > 0) {
    for (let i = 0; i < 5; i++) {
      const off = (i - 2) * 5.5;
      flame(x + off, y + 8, 7 * Math.min(k, 1), (40 - Math.abs(i - 2) * 8 + noise(i) * 8) * k, noise(i + 5) * 7 - off * 0.3, 'rgba(218,48,10,.88)');
    }
    [-6, 0, 6].forEach((off, i) => flame(x + off, y + 8, 5.5 * k, (27 + noise(i + 9) * 7) * k, noise(i + 2) * 5 - off * 0.4, '#ff8a16'));
    flame(x, y + 8, 4.5 * k, (17 + noise(3) * 4) * k, noise(7) * 3, '#ffd23f');
    flame(x, y + 8, 2.4 * k, (9 + noise(6) * 2) * k, noise(8) * 2, '#fff8d8');

    ctx.globalCompositeOperation = 'lighter';
    glow(x, y - 4, 26 * k, '255,120,20', 0.3);
    for (let i = 0; i < 22; i++) {
      const p = (t * (0.55 + (i % 5) * 0.08) + i * 0.137) % 1;
      const sx = x + Math.sin(i * 7.3) * 8 + Math.sin(t * 3 + i + p * 5) * 12 * p;
      const sy = y - 6 - p * 85 * k;
      line(ctx, [[sx, sy], [sx - Math.cos(t * 3 + i) * 2, sy + 4 * (1 - p)]], `rgba(255,${210 - p * 140},60,${1 - p})`, 2 * (1 - p) + 0.5);
    }
  }
  ctx.restore();
}

// ---------- CERCA DO MAPA ----------
function drawFencePost(x, y) {
  oval(ctx, x + 3, y + 4, 7, 3.5, 'rgba(38,18,9,.32)');
  line(ctx, [[x, y + 2], [x, y - 20]], '#2b160c', 11);
  line(ctx, [[x, y + 1], [x, y - 19]], '#6b3a1a', 7);
  oval(ctx, x, y - 19, 3.5, 2, '#a86c3c');
}

function drawDetailedWorldFence() {
  const pad = 28;
  const right = WORLD.width - pad;
  const bottom = WORLD.height - pad;
  ctx.save();
  [-12, -4].forEach((h) => {
    [pad, bottom].forEach((y) => line(ctx, [[pad, y + h], [right, y + h]], '#6b3b1c', 5));
  });
  [pad, right].forEach((x) => line(ctx, [[x, pad - 12], [x, bottom]], '#6b3b1c', 5));
  for (let x = pad; x <= right; x += 64) {
    drawFencePost(x, pad);
    drawFencePost(x, bottom);
  }
  for (let y = pad + 64; y <= bottom - 64; y += 64) {
    drawFencePost(pad, y);
    drawFencePost(right, y);
  }
  ctx.restore();
}

// ---------- AMBIENTE VIVO ----------
function drawAmbient(time) {
  const t = time * 0.001;
  ctx.save();
  ctx.lineCap = 'round';

  [[1450, 48, 0], [190, 36, 900]].forEach(([ty, speed, start]) => {
    const x = (start + t * speed) % WORLD.width;
    const y = ty - Math.abs(Math.sin(t * 3 + start)) * 14;
    oval(ctx, x, ty + 11, 12, 4, 'rgba(40,20,8,.25)');
    ctx.strokeStyle = '#8a6a34';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 4 + (i % 3) * 3, t * 4 + i, 0, TAU);
      ctx.stroke();
    }
  });

  for (let i = 0; i < 40; i++) {
    const x = (i * 397 + t * (55 + (i % 4) * 14)) % WORLD.width;
    const y = ((i * 233) % WORLD.height) + Math.sin(t + i) * 10;
    line(ctx, [[x, y], [x + 16, y - 1]], 'rgba(255,226,180,.22)', 1.5);
  }

  if (getLightingState(dayCycle.hour).darkness < 0.3) {
    for (let i = 0; i < 3; i++) {
      const a = t * 0.22 + i * 2.1;
      const x = 1150 + Math.cos(a) * (330 + i * 90);
      const y = 720 + Math.sin(a) * (210 + i * 45);
      const flap = Math.sin(t * 3 + i * 2) * 5;
      oval(ctx, x + 35, y + 70, 13, 4, 'rgba(40,20,8,.18)');
      line(ctx, [[x - 17, y - flap], [x - 7, y - 3], [x, y], [x + 7, y - 3], [x + 17, y - flap]], '#24140c', 3.5);
    }
    for (let i = 0; i < 5; i++) {
      const x = pond.x + Math.sin(t * 0.5 + i * 1.9) * (190 + i * 8);
      const y = pond.y + Math.cos(t * 0.7 + i * 2.7) * 120;
      const wing = Math.abs(Math.sin(t * 12 + i)) * 4 + 1;
      oval(ctx, x - wing / 2, y, wing / 2, 3, '#ffd85a');
      oval(ctx, x + wing / 2, y, wing / 2, 3, '#ffd85a');
    }
  } else {
    for (let i = 0; i < 28; i++) {
      const x = pond.x + Math.sin(i * 12.9) * 320 + Math.sin(t * 0.6 + i) * 25;
      const y = pond.y + Math.cos(i * 7.7) * 220 + Math.cos(t * 0.8 + i * 2) * 18;
      glow(x, y, 7, '220,255,120', Math.max(0, Math.sin(t * 2 + i)) * 0.9);
    }
  }
  ctx.restore();
}
