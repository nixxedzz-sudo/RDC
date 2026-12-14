// ==========================================
// INTERFACE: HUD, minimapa, avisos, iluminação e menu
// ==========================================
function updateHudStatus() {
  const wet = player.mounted ? horse.wetTimer > 0 : player.wetTimer > 0;
  const status = player.mounted ? '🐎 A cavalo' : '🤠 A pé';
  statusBadge.textContent = status + (wet ? ' • Molhado 💧' : '');
  timeBadge.textContent = `${getLightingState(dayCycle.hour).label} • ${formatGameClock(dayCycle.hour)}`;
}

function setBar(fill, text, value, max) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  fill.style.width = `${pct}%`;
  text.textContent = `${Math.ceil(pct)}`;
  fill.closest('.vital-row').classList.toggle('low', pct < 25);
}

function updateVitalsHud() {
  const who = player.mounted ? horse : player;
  setBar(hpBarFill, hpText, player.hp, player.maxHp);
  setBar(staminaBarFill, staminaText, who.stamina, who.maxStamina);
}

// ---------- AVISOS NA TELA ----------
function promptBubble(x, y, key, text) {
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const keyW = ctx.measureText(key).width + 14;
  const w = keyW + ctx.measureText(text).width + 26;
  const left = x - w / 2;
  box(left, y - 14, w, 28, 'rgba(24,11,5,.9)', 1.5);
  box(left + 5, y - 9, keyW, 18, '#f3dfb5', 1.5);
  ctx.fillStyle = '#2b160c';
  ctx.fillText(key, left + 12, y + 1);
  ctx.fillStyle = '#ffe9c2';
  ctx.fillText(text, left + keyW + 14, y + 1);
  ctx.restore();
}

function drawPrompts() {
  if (player.dead || player.mounted) return;
  if (Math.hypot(player.x - horse.x, player.y - horse.y) <= 65) {
    promptBubble(horse.x, horse.y - 82, 'E', 'Montar');
  }
  if (fireState.intensity < 0.999 && isNearCampfire(player.x, player.y, 58) && isFacingCampfire()) {
    promptBubble(campfire.x, campfire.y - 62, 'Y', fireState.intensity > 0 ? 'Reavivar' : 'Acender');
  }
}

// Nome do lugar, como nos jogos de mundo aberto
const places = [
  { name: 'Sua Cabana', x: 700, y: 540, r: 230 },
  { name: 'Centro da Cidade', x: 1500, y: 450, r: 340 },
  { name: 'Oásis', x: 1450, y: 835, r: 260 },
  { name: 'Celeiro Velho', x: 420, y: 1190, r: 270 },
  { name: 'Oficina do Ferreiro', x: 1140, y: 1230, r: 250 },
  { name: 'Rancho do Leste', x: 1850, y: 1180, r: 280 }
];
const placeBanner = { name: '', start: 0 };

function drawPlaceBanner(time) {
  const here = places.find((p) => Math.hypot(player.x - p.x, player.y - p.y) < p.r);
  if (here && here.name !== placeBanner.name) {
    placeBanner.name = here.name;
    placeBanner.start = time;
  }
  const age = (time - placeBanner.start) / 1000;
  if (!placeBanner.name || age > 4) return;

  const x = canvas.width / 2;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, age * 2, 4 - age));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffe9c2';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(placeBanner.name, x, 76);
  line(ctx, [[x - 150, 90], [x + 150, 90]], '#d4984a', 2);
  ctx.restore();
}

// Borda escura de cinema e alerta de vida baixa
function drawVignette(time) {
  const w = canvas.width;
  const h = canvas.height;
  const low = player.hp < 35 && !player.dead;
  const pulse = low ? 0.4 + Math.sin(time * 0.008) * 0.12 : 0.34;
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(${low ? '150,0,0' : '30,10,0'},${pulse})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// ---------- ILUMINAÇÃO ----------
function drawDynamicLightingOverlay(w, h, camX, camY, time) {
  const light = getLightingState(dayCycle.hour);
  if (light.darkness <= 0.01 && light.tint === 'rgba(0,0,0,0)') return;

  lightCtx.globalCompositeOperation = 'source-over';
  lightCtx.clearRect(0, 0, w, h);
  lightCtx.fillStyle = `rgba(9,13,30,${light.darkness})`;
  lightCtx.fillRect(0, 0, w, h);
  lightCtx.fillStyle = light.tint;
  lightCtx.fillRect(0, 0, w, h);

  const lights = [];
  if (fireState.intensity > 0) {
    lights.push([campfire.x, campfire.y, 240 * fireState.intensity * (1 + Math.sin(time * 0.012) * 0.05), 0.95]);
  }
  if (light.darkness > 0.2) {
    const strength = Math.min(0.85, light.darkness * 1.1);
    worldBuildings.forEach((b) => lights.push([b.x + b.w / 2, b.y + b.h * 0.7, 150, strength]));
    westernProps.filter((p) => p.kind === 'lamp').forEach((p) => lights.push([p.x, p.y - 35, 130, strength]));
  }

  lightCtx.globalCompositeOperation = 'destination-out';
  lights.forEach(([wx, wy, r, s]) => {
    const x = wx - camX;
    const y = wy - camY;
    const g = lightCtx.createRadialGradient(x, y, r * 0.08, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${s})`);
    g.addColorStop(0.55, `rgba(0,0,0,${s * 0.45})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lightCtx.fillStyle = g;
    lightCtx.fillRect(x - r, y - r, r * 2, r * 2);
  });
  ctx.drawImage(lightCanvas, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  lights.forEach(([wx, wy, r]) => glow(wx - camX, wy - camY, r * 0.7, '255,155,60', light.darkness * 0.25));
  ctx.restore();
}

// ---------- MINIMAPA (segue o jogador) ----------
function drawMinimap() {
  const c = minimapCtx;
  const size = minimapCanvas.width;
  const half = size / 2;
  const s = 0.16;

  c.save();
  c.clearRect(0, 0, size, size);
  c.beginPath();
  c.arc(half, half, half - 3, 0, TAU);
  c.clip();
  c.fillStyle = '#7c5128';
  c.fillRect(0, 0, size, size);
  c.translate(half - player.x * s, half - player.y * s);
  c.fillStyle = '#b98a52';
  c.fillRect(0, 0, WORLD.width * s, WORLD.height * s);
  drawMinimapRoads(c, s, s);
  oval(c, pond.x * s, pond.y * s, pond.rx * s, pond.ry * s, '#3192c4');
  worldBuildings.forEach((b) => {
    c.fillStyle = b.isPlayerHome ? '#ffb52e' : '#f0e0c0';
    c.fillRect(b.x * s, b.y * s, b.w * s, b.h * s);
    c.strokeStyle = '#2b160c';
    c.lineWidth = 1.2;
    c.strokeRect(b.x * s, b.y * s, b.w * s, b.h * s);
  });
  oval(c, campfire.x * s, campfire.y * s, 3, 3, fireState.intensity > 0 ? '#ff5a0a' : '#555');
  if (!player.mounted) {
    oval(c, horse.x * s, horse.y * s, 4.5, 4.5, '#fff0d0');
    oval(c, horse.x * s, horse.y * s, 3, 3, '#7a3816');
  }
  c.translate(player.x * s, player.y * s);
  c.rotate(player.angle);
  c.beginPath();
  c.moveTo(8, 0);
  c.lineTo(-5, -5);
  c.lineTo(-2, 0);
  c.lineTo(-5, 5);
  c.closePath();
  c.fillStyle = '#fff';
  c.fill();
  c.strokeStyle = '#1b0d07';
  c.stroke();
  c.restore();

  oval(c, half, 13, 8, 8, '#26120a');
  c.fillStyle = '#ffd485';
  c.font = 'bold 10px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('N', half, 14);
}

// ---------- FUNDO DO MENU ----------
const menuEmbers = Array.from({ length: 50 }, (_, i) => ({
  x: (i * 173) % 1920, y: (i * 97) % 1080, r: 1.2 + (i % 4) * 0.7,
  vx: 14 + (i % 5) * 6, vy: -(12 + (i % 4) * 7), phase: i * 0.7
}));

function drawMenuBackground(dt, time = 0) {
  const c = menuCtx;
  const w = menuCanvas.width;
  const h = menuCanvas.height;

  const sky = c.createLinearGradient(0, 0, 0, h * 0.78);
  ['#1e0c18', '#6d2324', '#d96926', '#f7be65'].forEach((color, i) => sky.addColorStop(i / 3, color));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  oval(c, w * 0.72, h * 0.45, h * 0.2, h * 0.2, 'rgba(255,200,110,.3)');
  oval(c, w * 0.72, h * 0.45, h * 0.13, h * 0.13, '#fff2c2');

  const ridge = (pts, color) => {
    c.beginPath();
    c.moveTo(0, h);
    pts.forEach(([x, y]) => c.lineTo(x * w, y * h));
    c.lineTo(w, h);
    c.fillStyle = color;
    c.fill();
  };
  ridge([[0, 0.68], [0.22, 0.56], [0.45, 0.65], [0.68, 0.53], [0.88, 0.61], [1, 0.57]], '#57211d');
  ridge([[0, 0.74], [0.34, 0.74], [0.39, 0.56], [0.57, 0.56], [0.62, 0.74], [0.79, 0.74], [0.83, 0.62], [0.96, 0.62], [1, 0.72]], '#36140f');
  ridge([[0, 0.8], [0.5, 0.76], [1, 0.79]], '#190805');

  [[0.66, 0.79, 1], [0.89, 0.83, 1.4]].forEach(([x, y, k]) => {
    const px = x * w;
    const py = y * h;
    c.lineCap = c.lineJoin = 'round';
    line(c, [[px, py], [px, py - 80 * k]], '#0d0402', 16 * k);
    line(c, [[px - 24 * k, py - 65 * k], [px - 24 * k, py - 45 * k], [px, py - 45 * k]], '#0d0402', 10 * k);
    line(c, [[px, py - 34 * k], [px + 24 * k, py - 34 * k], [px + 24 * k, py - 58 * k]], '#0d0402', 10 * k);
  });

  menuEmbers.forEach((e) => {
    e.x += e.vx * dt;
    e.y += (e.vy + Math.sin(time * 0.002 + e.phase) * 8) * dt;
    if (e.x > w + 12) e.x = -12;
    if (e.y < -12) e.y = h + 12;
    oval(c, e.x, e.y, e.r, e.r, `rgba(255,196,108,${0.45 + 0.45 * Math.sin(time * 0.005 + e.phase)})`);
  });
}
