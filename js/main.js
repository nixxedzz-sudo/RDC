// ==========================================
// DESENHO GERAL E LOOP PRINCIPAL
// ==========================================
const camera = { x: 0, y: 0, ready: false };

function updateCamera(dt) {
  const focus = player.mounted ? horse : player;
  const clamp = (v, max) => Math.max(0, Math.min(Math.max(0, max), v));
  const tx = clamp(focus.x - canvas.width / 2, WORLD.width - canvas.width);
  const ty = clamp(focus.y - canvas.height / 2, WORLD.height - canvas.height);
  // Câmera suave; pula direto se estiver muito longe (ex.: ao renascer)
  const jump = !camera.ready || Math.hypot(tx - camera.x, ty - camera.y) > 500;
  const k = jump ? 1 : 1 - Math.exp(-9 * dt);
  camera.x += (tx - camera.x) * k;
  camera.y += (ty - camera.y) * k;
  camera.ready = true;
}

function drawGame(time) {
  const w = canvas.width;
  const h = canvas.height;
  const { x: camX, y: camY } = camera;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(-camX, -camY);
  drawGround(time);
  drawPond(time);
  drawParticles();

  // Ordena por profundidade: quem está mais embaixo fica na frente
  const items = [];
  const add = (sortY, draw) => items.push({ sortY, draw });

  worldBuildings.forEach((b) => add(b.y + b.h, () => drawUniqueBuilding(b, time)));
  westernProps.forEach((p) => add(p.y + (p.h ? p.h / 2 : p.r), () => drawWesternProp(p)));
  add(campfire.y + 8, () => drawRealisticCampfire(time));
  obstacles.forEach((o) => {
    if (o.kind === 'rock') add(o.y + o.r * 0.65, () => drawDiverseRock(o.x, o.y, o.r, o.variant));
    if (o.kind === 'cactus') add(o.y + o.r * 0.85, () => drawDiverseCactus(o.x, o.y, o.r, o.variant, o.seed, time));
  });
  add(horse.y + 14, () => drawHorse25D(time));
  if (!player.mounted) {
    add(player.y + 16, () => drawPlayer25D(player.x, player.y, player.dir, player.walkCycle, player.moving, false));
  }

  items.sort((a, b) => a.sortY - b.sortY).forEach((item) => item.draw());
  drawDetailedWorldFence();
  drawAmbient(time);
  ctx.restore();

  drawDynamicLightingOverlay(w, h, camX, camY, time);
  drawVignette(time);

  ctx.save();
  ctx.translate(-camX, -camY);
  drawPrompts();
  ctx.restore();

  drawPlaceBanner(time);
  drawMinimap();
}

function gameLoop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0.016);
  lastTime = timestamp;

  if (currentScreen === 'menu') {
    drawMenuBackground(dt, timestamp);
  } else {
    updateGame(dt);
    updateCamera(dt);
    drawGame(timestamp);
  }
  requestAnimationFrame(gameLoop);
}

syncMenuLabels();
requestAnimationFrame(gameLoop);
