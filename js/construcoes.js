// ==========================================
// CONSTRUÇÕES E OBJETOS DA CIDADE
// ==========================================
const chimneySmoke = Array.from({ length: 8 }, (_, i) => ({ offset: i * 0.65, drift: Math.sin(i * 1.9) * 15 }));
const OUTLINE = '#2b160c';

// Lampiões (sem colisão)
[[1225, 440], [1525, 470], [1590, 495], [1835, 470], [1020, 1300], [1260, 1315], [585, 575]]
  .forEach(([x, y]) => westernProps.push({ kind: 'lamp', x, y, r: 8 }));

// Coloca a placa SALOON (e sua colisão) no lugar certo
(() => {
  const sign = westernProps.find((p) => p.label === 'SALOON');
  const hit = obstacles.find((o) => o.x === sign.x && o.y === sign.y);
  sign.x = hit.x = 1205;
  sign.y = hit.y = 475;
})();

const isNight = () => getLightingState(dayCycle.hour).darkness > 0.2;

function box(x, y, w, h, fill, width = 3) {
  polygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, OUTLINE, width);
}

function buildingShadow(x, y, w, h) {
  polygon([[x + 12, y + 30], [x + w + 26, y + 46], [x + w + 26, y + h + 14], [x + 20, y + h + 14]], 'rgba(38,18,9,.3)');
}

// Parede de tábuas com veios, pregos e sombra sob o telhado
function plankWall(x, y, w, h, light, dark) {
  box(x, y, w, h, light);
  for (let px = x, i = 0; px < x + w - 2; px += 13, i++) {
    const pw = Math.min(13, x + w - px);
    ctx.fillStyle = i % 2 ? dark : light;
    ctx.fillRect(px, y + 1, pw, h - 2);
    line(ctx, [[px, y + 1], [px, y + h - 1]], 'rgba(30,14,6,.5)', 1.5);
    line(ctx, [[px + 6, y + 12 + (i % 3) * 14], [px + 7, y + 26 + (i % 3) * 14]], 'rgba(30,14,6,.25)', 1);
    oval(ctx, px + 6, y + h - 7, 1.3, 1.3, '#3a2012');
  }
  const shade = ctx.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0, 'rgba(20,8,2,.45)');
  shade.addColorStop(0.3, 'rgba(20,8,2,0)');
  shade.addColorStop(1, 'rgba(20,8,2,.2)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
  box(x, y, w, h, 'transparent');
}

// Telhado de telhas
function shingleRoof(pts, color, top, bottom, left, right) {
  polygon(pts, color);
  ctx.save();
  ctx.clip();
  for (let y = top, row = 0; y < bottom; y += 9, row++) {
    line(ctx, [[left, y], [right, y]], 'rgba(25,10,4,.45)', 2);
    line(ctx, [[left, y + 2], [right, y + 2]], 'rgba(255,220,170,.14)', 1);
    for (let x = left + (row % 2) * 8; x < right; x += 16) {
      line(ctx, [[x, y], [x, y + 9]], 'rgba(25,10,4,.35)', 1.5);
    }
  }
  ctx.restore();
  polygon(pts, 'transparent', OUTLINE);
}

function windowPane(x, y, w, h) {
  box(x - 4, y - 4, w + 8, h + 8, '#4a2510', 2.5);
  const glass = ctx.createLinearGradient(x, y, x + w, y + h);
  glass.addColorStop(0, isNight() ? '#ffe9a0' : '#8fb6bd');
  glass.addColorStop(1, isNight() ? '#f2a640' : '#3c5a66');
  ctx.fillStyle = glass;
  ctx.fillRect(x, y, w, h);
  line(ctx, [[x + 3, y + h * 0.6], [x + w * 0.55, y + 3]], 'rgba(255,255,255,.4)', 2.5);
  line(ctx, [[x + w / 2, y], [x + w / 2, y + h]], '#4a2510', 2);
  line(ctx, [[x, y + h / 2], [x + w, y + h / 2]], '#4a2510', 2);
  box(x - 6, y + h + 3, w + 12, 5, '#8a582f', 2);
}

function door(x, y, w, h) {
  box(x - 3, y - 3, w + 6, h + 3, '#3b1d0d', 2.5);
  box(x, y, w, h, '#74401f', 2);
  box(x + 4, y + 4, w - 8, h * 0.36, '#5c3017', 1.5);
  box(x + 4, y + h * 0.52, w - 8, h * 0.36, '#5c3017', 1.5);
  oval(ctx, x + w - 5, y + h * 0.5, 2.4, 2.4, '#f0c35a');
}

function signBoard(text, cx, y, w, bg, color) {
  box(cx - w / 2, y, w, 24, bg);
  ctx.fillStyle = color;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, cx, y + 17);
  [-1, 1].forEach((s) => oval(ctx, cx + s * (w / 2 - 6), y + 12, 2, 2, '#c9a15a'));
}

function porchPosts(x, y, w, h, count) {
  for (let i = 0; i < count; i++) {
    const px = x + (w / (count - 1)) * i;
    line(ctx, [[px, y], [px, y + h]], OUTLINE, 9);
    line(ctx, [[px, y], [px, y + h]], '#8a582f', 5);
  }
}

function drawPlayerBrownCabin(b, time) {
  const { x, y, w, h } = b;
  buildingShadow(x, y, w, h);
  plankWall(x + 10, y + 44, w - 20, h - 46, b.wallTop, b.wallBot);
  windowPane(x + 26, y + 62, 22, 20);
  windowPane(x + w - 48, y + 62, 22, 20);
  door(x + w / 2 - 14, y + h - 40, 28, 38);
  box(x + 8, y + h - 3, w - 16, 12, '#6b3b1c', 2.5);

  const cx = x + w - 34;
  box(cx - 11, y - 14, 22, 34, '#85746a');
  for (let r = 0; r < 4; r++) line(ctx, [[cx - 10, y - 7 + r * 8], [cx + 10, y - 7 + r * 8]], '#54463e', 1.5);
  box(cx - 14, y - 18, 28, 7, '#5e5046', 2.5);
  shingleRoof([[x - 4, y + 52], [x + 14, y + 4], [x + w - 56, y + 4], [x + w - 56, y + 14], [x + w - 12, y + 14], [x + w + 4, y + 52]],
    b.roofTop, y + 8, y + 52, x - 4, x + w + 4);

  chimneySmoke.forEach((s) => {
    const p = (time * 0.00038 + s.offset) % 1;
    glow(cx + s.drift * p + p * 24, y - 22 - p * 60, 6 + p * 15, '225,215,205', Math.sin(p * Math.PI) * 0.4);
  });
}

function drawWesternSaloon(b) {
  const { x, y, w, h } = b;
  buildingShadow(x, y, w, h);
  plankWall(x + 10, y + 30, w - 20, h - 32, '#b9824a', '#a8733f');
  polygon([[x + 4, y + 38], [x + 4, y + 8], [x + 46, y + 8], [x + 62, y - 14], [x + w - 62, y - 14], [x + w - 46, y + 8], [x + w - 4, y + 8], [x + w - 4, y + 38]], '#7a3a1a', OUTLINE);
  line(ctx, [[x + 8, y + 33], [x + w - 8, y + 33]], '#d9a35c', 3);
  signBoard('★ SALOON ★', x + w / 2, y + 4, 124, '#36190a', '#ffd17a');
  [28, w - 56].forEach((o) => windowPane(x + o, y + 46, 28, 24));

  box(x + 4, y + 78, w - 8, 12, '#6b3517');
  for (let px = x + 12; px < x + w - 8; px += 14) line(ctx, [[px, y + 66], [px, y + 78]], '#5c2f15', 3);
  line(ctx, [[x + 8, y + 66], [x + w - 8, y + 66]], '#8a4a24', 4);

  [26, w - 60].forEach((o) => windowPane(x + o, y + 104, 34, 26));
  const dx = x + w / 2 - 20;
  box(dx, y + h - 54, 40, 52, '#1c0c05');
  [0, 21].forEach((o) => {
    box(dx + o + 1, y + h - 40, 18, 26, '#9e4c21', 2);
    for (let i = 0; i < 4; i++) line(ctx, [[dx + o + 4, y + h - 35 + i * 6], [dx + o + 16, y + h - 35 + i * 6]], '#5c2a10', 2);
  });
  porchPosts(x + 10, y + 90, w - 20, h - 82, 4);
}

function drawGeneralStore(b) {
  const { x, y, w, h } = b;
  buildingShadow(x, y, w, h);
  plankWall(x + 8, y + 32, w - 16, h - 34, '#d3b98b', '#c6ab7c');
  polygon([[x + 2, y + 44], [x + 2, y + 10], [x + 30, y + 10], [x + 30, y - 2], [x + w - 30, y - 2], [x + w - 30, y + 10], [x + w - 2, y + 10], [x + w - 2, y + 44]], '#4f6d5a', OUTLINE);
  signBoard('GENERAL STORE', x + w / 2, y + 10, w - 40, '#2f4a3b', '#fff0cf');

  const sw = (w - 8) / 10;
  for (let i = 0; i < 10; i++) {
    const sx = x + 4 + i * sw;
    const color = i % 2 ? '#f2e6cf' : '#b83b2b';
    polygon([[sx, y + 52], [sx + sw, y + 52], [sx + sw, y + 70], [sx, y + 70]], color);
    oval(ctx, sx + sw / 2, y + 70, sw / 2, 5, color);
  }
  line(ctx, [[x + 4, y + 52], [x + w - 4, y + 52]], OUTLINE, 3);
  [22, w - 66].forEach((o) => {
    windowPane(x + o, y + 84, 44, 28);
    ['#c9502f', '#5b8c4a', '#d9a738'].forEach((c, i) => box(x + o + 5 + i * 13, y + 100, 9, 11, c, 1.5));
  });
  door(x + w / 2 - 15, y + h - 44, 30, 42);
}

function drawWoodenBarn(b) {
  const { x, y, w, h } = b;
  buildingShadow(x, y, w, h);
  plankWall(x + 12, y + 48, w - 24, h - 50, '#9c3626', '#8c2e20');
  shingleRoof([[x + 2, y + 58], [x + 28, y + 18], [x + w / 2, y - 6], [x + w - 28, y + 18], [x + w - 2, y + 58], [x + w - 16, y + 58], [x + w - 36, y + 30], [x + w / 2, y + 12], [x + 36, y + 30], [x + 16, y + 58]],
    '#55453c', y - 6, y + 58, x, x + w);
  polygon([[x + 16, y + 58], [x + 36, y + 30], [x + w / 2, y + 12], [x + w - 36, y + 30], [x + w - 16, y + 58]], '#8c2e20', OUTLINE);

  box(x + w / 2 - 16, y + 28, 32, 24, '#2b160c');
  [-8, 0, 8].forEach((o) => line(ctx, [[x + w / 2 + o, y + 52], [x + w / 2 + o * 1.6, y + 38]], '#e0b040', 3));
  [-34, 2].forEach((o) => {
    const gx = x + w / 2 + o;
    const gy = y + h - 58;
    box(gx, gy, 32, 56, '#7a2619');
    line(ctx, [[gx + 3, gy + 3], [gx + 29, gy + 53]], '#e8d8be', 3);
    line(ctx, [[gx + 29, gy + 3], [gx + 3, gy + 53]], '#e8d8be', 3);
    box(gx + 2, gy + 2, 28, 52, 'transparent', 1);
  });
  [24, w - 48].forEach((o) => windowPane(x + o, y + h - 48, 24, 20));
}

function drawBlacksmithShop(b, time) {
  const { x, y, w, h } = b;
  buildingShadow(x, y, w, h);
  box(x + 10, y + 38, w - 20, h - 40, '#3a2a20');
  box(x + 10, y + 38, w * 0.52, h - 40, '#766a60');
  for (let row = 0, by = y + 46; by < y + h - 6; row++, by += 14) {
    line(ctx, [[x + 11, by], [x + 9 + w * 0.52, by]], '#4f463f', 2);
    for (let bx = x + 20 + (row % 2) * 12; bx < x + w * 0.54; bx += 24) line(ctx, [[bx, by], [bx, by + 13]], '#4f463f', 2);
  }
  door(x + 34, y + h - 42, 28, 40);

  const fx = x + w * 0.76;
  const fy = y + h - 24;
  box(fx - 9, y + 40, 18, 34, '#5a514b', 2);
  box(fx - 22, fy - 20, 44, 40, '#5f5650');
  oval(ctx, fx, fy, 13, 11, '#1a0a04');
  glow(fx, fy + 2, 24 + Math.sin(time * 0.012) * 3, '255,120,25', 0.85);
  oval(ctx, fx, fy + 4, 7, 4 + Math.sin(time * 0.02), '#ffd45a');
  [x + w * 0.6, x + w - 16].forEach((px) => porchPosts(px, y + 44, 0.001, h - 46, 2));
  shingleRoof([[x - 2, y + 48], [x + 12, y + 8], [x + w - 12, y + 8], [x + w + 2, y + 48]], '#554238', y + 12, y + 48, x - 2, x + w + 2);
  signBoard('FERREIRO', x + w * 0.34, y + 40, 86, '#36190a', '#ffd17a');
}

function drawRanchHouse(b) {
  const { x, y, w, h } = b;
  buildingShadow(x, y, w, h);
  plankWall(x + 12, y + 42, w - 24, h - 44, '#d4b487', '#c7a577');
  door(x + 46, y + h - 42, 28, 40);
  [x + 98, x + 148].forEach((wx) => windowPane(wx, y + 62, 24, 22));
  shingleRoof([[x, y + 52], [x + 34, y + 2], [x + w - 34, y + 2], [x + w, y + 52]], '#a84d2a', y + 6, y + 52, x, x + w);
  box(x + 8, y + h - 4, w - 16, 12, '#6b3b1c', 2.5);
  porchPosts(x + 14, y + 50, w - 28, h - 50, 4);
}

function drawUniqueBuilding(b, time) {
  const drawers = {
    cabin: drawPlayerBrownCabin,
    saloon: drawWesternSaloon,
    store: drawGeneralStore,
    barn: drawWoodenBarn,
    blacksmith: drawBlacksmithShop,
    ranch: drawRanchHouse
  };
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  drawers[b.kind](b, time);
  ctx.restore();
}

// ---------- OBJETOS ----------
function wheel(x, y, r) {
  drawOutlinedCircle(x, y, r, '#8a582f', OUTLINE, 2.5);
  drawOutlinedCircle(x, y, r - 3, '#3b2011', OUTLINE, 1);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    const dx = Math.cos(a) * (r - 2);
    const dy = Math.sin(a) * (r - 2);
    line(ctx, [[x - dx, y - dy], [x + dx, y + dy]], '#b07c48', 1.8);
  }
  oval(ctx, x, y, 2.5, 2.5, '#2b160c');
}

function barrel(x, y, r) {
  box(x - r, y - r * 1.5, r * 2, r * 2.3, '#854c24', 2.4);
  [-1.1, 0.3].forEach((o) => line(ctx, [[x - r, y + r * o], [x + r, y + r * o]], '#55595c', 3));
  drawOutlinedCircle(x, y - r * 1.5, r * 0.95, '#a86c3c', OUTLINE, 2);
}

function drawWesternProp(p) {
  const { x, y } = p;
  ctx.save();
  ctx.lineJoin = 'round';
  if (p.kind !== 'signpost') oval(ctx, x + 6, y + (p.kind === 'watertower' ? 24 : 10), p.kind === 'wagon' ? 40 : 20, 7, 'rgba(40,20,8,.3)');

  if (p.kind === 'watertower') {
    [-1, 1].forEach((s) => line(ctx, [[x + s * 15, y - 18], [x + s * 26, y + 24]], '#4f2c14', 6));
    line(ctx, [[x - 17, y - 10], [x + 22, y + 14]], '#5c3419', 3);
    line(ctx, [[x + 17, y - 10], [x - 22, y + 14]], '#5c3419', 3);
    box(x - 24, y - 58, 48, 42, '#8c552b');
    for (let px = x - 16; px < x + 24; px += 9) line(ctx, [[px, y - 57], [px, y - 17]], '#5c3419', 1.5);
    [y - 48, y - 26].forEach((hy) => line(ctx, [[x - 24, hy], [x + 24, hy]], '#55595c', 3));
    polygon([[x - 30, y - 56], [x, y - 80], [x + 30, y - 56]], '#5c3419', OUTLINE);
  } else if (p.kind === 'well') {
    oval(ctx, x, y + 6, 24, 15, '#6f665d');
    oval(ctx, x, y, 24, 14, '#948a80');
    oval(ctx, x, y, 16, 9, '#163e55');
    [-18, 18].forEach((o) => line(ctx, [[x + o, y], [x + o, y - 32]], '#5c3118', 5));
    line(ctx, [[x, y - 30], [x, y - 8]], '#c9a870', 1.5);
    box(x - 5, y - 13, 10, 10, '#8a582f', 1.5);
    polygon([[x - 27, y - 28], [x, y - 46], [x + 27, y - 28]], '#854621', OUTLINE);
  } else if (p.kind === 'trough') {
    box(x - p.w / 2, y - p.h / 2, p.w, p.h, '#6b3b1c');
    box(x - p.w / 2 + 4, y - p.h / 2 + 3, p.w - 8, p.h - 10, '#3c8fb4', 1.5);
  } else if (p.kind === 'wagon') {
    line(ctx, [[x + 28, y], [x + 54, y + 10]], '#5c3118', 5);
    box(x - 32, y - 16, 62, 22, '#8a4f27');
    line(ctx, [[x - 31, y - 6], [x + 29, y - 6]], '#4f2c14', 2);
    ctx.fillStyle = '#e8ddc4';
    ctx.beginPath();
    ctx.ellipse(x - 2, y - 16, 28, 26, 0, Math.PI, TAU);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    [-14, 0, 12].forEach((o) => line(ctx, [[x + o, y - 17], [x + o, y - 39]], '#b7a888', 2));
    wheel(x - 20, y + 9, 12);
    wheel(x + 18, y + 9, 12);
  } else if (p.kind === 'signpost') {
    line(ctx, [[x, y + 8], [x, y - 20]], OUTLINE, 9);
    line(ctx, [[x, y + 8], [x, y - 20]], '#6b3a1a', 5);
    box(x - 26, y - 32, 52, 16, '#9c6230', 2.5);
    ctx.fillStyle = '#fff0d0';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(p.label, x, y - 20);
  } else if (p.kind === 'hay') {
    box(x - 17, y - 14, 34, 24, '#d9a738', 2.4);
    for (let i = -12; i < 15; i += 5) line(ctx, [[x + i, y - 11], [x + i + 3, y + 7]], '#f2cf6a', 1.5);
    [-7, 7].forEach((o) => line(ctx, [[x + o, y - 14], [x + o, y + 10]], '#8a5a20', 2));
  } else if (p.kind === 'barrels') {
    barrel(x - 9, y, 9);
    barrel(x + 9, y + 4, 9);
  } else if (p.kind === 'anvil') {
    box(x - 8, y - 2, 16, 13, '#5e361b', 2);
    polygon([[x - 18, y - 11], [x + 13, y - 11], [x + 13, y - 3], [x + 5, y - 2], [x - 5, y - 2], [x - 9, y - 6]], '#565c61', OUTLINE, 2.5);
  } else if (p.kind === 'lamp') {
    const lit = isNight();
    line(ctx, [[x, y + 6], [x, y - 44]], OUTLINE, 6);
    if (lit) glow(x, y - 50, 34, '255,190,80', 0.7);
    box(x - 7, y - 58, 14, 16, lit ? '#ffe08a' : '#b9c4bd', 2.5);
    polygon([[x - 10, y - 58], [x, y - 66], [x + 10, y - 58]], '#3b2416', OUTLINE, 2);
  }
  ctx.restore();
}
