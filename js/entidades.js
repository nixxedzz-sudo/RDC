// ==========================================
// ENTIDADES: jogador, cavalo, movimento, vida e stamina
// ==========================================
const player = {
  x: 815, y: 645, radius: 18,
  walkSpeed: 195, sprintSpeed: 315,
  wetWalkMultiplier: 0.72, wetSprintMultiplier: 0.78,
  angle: 0, facingX: 1, facingY: 0, dir: 'right',
  mounted: false, walkCycle: 0, moving: false, sprinting: false,
  hp: 100, maxHp: 100,
  stamina: 100, maxStamina: 100, staminaExhausted: false,
  wasInWater: false, wetTimer: 0, maxWetTime: 5.5, dripAccumulator: 0,
  dead: false, deathPhase: 'none', deathTimer: 0
};

const horse = {
  x: 905, y: 660, radius: 24,
  walkSpeed: 235, sprintSpeed: 420,
  wetWalkMultiplier: 0.74, wetSprintMultiplier: 0.78,
  angle: Math.PI, facingX: -1, facingY: 0, dir: 'left',
  whistled: false, walkCycle: 0, moving: false, sprinting: false,
  stamina: 120, maxStamina: 120, staminaExhausted: false,
  wasInWater: false, wetTimer: 0, maxWetTime: 9.5, dripAccumulator: 0
};

const dustParticles = [];
const waterRipples = [];
const dripDrops = [];
const wetSandSpots = [];
let whistleRipple = null;

// Controle do cavalo quando é chamado
const callState = { stuck: 0, detour: 0, side: 1, total: 0 };

function isInPond(x, y) {
  const dx = (x - pond.x) / pond.rx;
  const dy = (y - pond.y) / pond.ry;
  return dx * dx + dy * dy <= 0.98;
}

function isNearCampfire(x, y, radius = 34) {
  return Math.hypot(x - campfire.x, y - (campfire.y + 4)) <= radius;
}

function isFacingCampfire() {
  const dx = campfire.x - player.x;
  const dy = campfire.y + 4 - player.y;
  if (Math.hypot(dx, dy) > 62) return false;
  if (player.dir === 'up') return dy < 6;
  if (player.dir === 'down') return dy > -6;
  if (player.dir === 'left') return dx < 6;
  return dx > -6;
}

function tryRelightCampfire() {
  if (player.dead || player.mounted || fireState.intensity >= 0.999) return;
  if (isNearCampfire(player.x, player.y, 58) && isFacingCampfire()) {
    fireState.intensity = 1;
    fireState.ignitePulse = 1;
    spawnDustOrSplash(campfire.x, campfire.y, -4, true);
  }
}

// ---------- FÍSICA ----------
function resolveWorldBounds(entity) {
  const margin = 56;
  entity.x = Math.max(margin, Math.min(WORLD.width - margin, entity.x));
  entity.y = Math.max(margin, Math.min(WORLD.height - margin, entity.y));
}

function resolveObstacles(entity) {
  for (const obs of obstacles) {
    let cx = obs.x;
    let cy = obs.y;
    let minDist = entity.radius + (obs.r || 0);
    if (obs.type === 'box') {
      cx = Math.max(obs.x, Math.min(entity.x, obs.x + obs.w));
      cy = Math.max(obs.y, Math.min(entity.y, obs.y + obs.h));
      minDist = entity.radius;
    }
    const dx = entity.x - cx;
    const dy = entity.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < minDist && dist > 0.001) {
      entity.x += (dx / dist) * (minDist - dist);
      entity.y += (dy / dist) * (minDist - dist);
    }
  }
}

// ---------- PARTÍCULAS ----------
function spawnDustOrSplash(x, y, footYOffset, heavy = false) {
  const fy = y + footYOffset;
  if (isInPond(x, fy)) {
    waterRipples.push({
      x: x + (Math.random() - 0.5) * 12, y: fy,
      r: heavy ? 4 : 2.5, maxR: heavy ? 24 : 16, alpha: 0.65
    });
  } else {
    dustParticles.push({
      x: x + (Math.random() - 0.5) * 10, y: fy,
      r: heavy ? 5 : 3.5 + Math.random() * 3.5,
      alpha: heavy ? 0.52 : 0.42
    });
  }
}

function spawnDripDrop(originX, originY, spreadX, groundOffsetY) {
  dripDrops.push({
    x: originX + (Math.random() - 0.5) * spreadX,
    y: originY - 2 + Math.random() * 6,
    groundY: originY + groundOffsetY + (Math.random() - 0.5) * 4,
    vy: 75 + Math.random() * 35,
    size: 2.6 + Math.random() * 2.8
  });
}

// ---------- MONTARIA ----------
function toggleMount() {
  if (player.dead) return;
  if (player.mounted) {
    player.mounted = false;
    const sideAngle = horse.angle - Math.PI / 2;
    player.x = horse.x + Math.cos(sideAngle) * 38;
    player.y = horse.y + Math.sin(sideAngle) * 38;
    resolveObstacles(player);
    resolveWorldBounds(player);
    player.angle = horse.angle;
    player.facingX = Math.cos(player.angle);
    player.facingY = Math.sin(player.angle);
    player.dir = horse.dir;
  } else {
    if (Math.hypot(player.x - horse.x, player.y - horse.y) > 65) return;
    player.mounted = true;
    horse.whistled = false;
    syncRiderToHorse();
  }
  updateHudStatus();
}

function syncRiderToHorse() {
  ['x', 'y', 'angle', 'facingX', 'facingY', 'dir', 'walkCycle'].forEach((k) => {
    player[k] = horse[k];
  });
}

function whistleHorse() {
  if (player.dead) return;
  whistleRipple = { x: player.x, y: player.y + 8, r: 10, alpha: 1 };
  if (!player.mounted) {
    horse.whistled = true;
    callState.stuck = callState.detour = callState.total = 0;
  }
}

// ---------- VIDA E MORTE ----------
function triggerPlayerDeath() {
  if (player.dead) return;
  Object.assign(player, {
    dead: true, mounted: false, moving: false, sprinting: false,
    hp: 0, deathPhase: 'banner', deathTimer: 0
  });
  updateVitalsHud();
  updateHudStatus();
  deathOverlay.classList.remove('hidden');
  requestAnimationFrame(() => {
    deathOverlay.classList.add('visible');
    setTimeout(() => deathBanner.classList.add('show'), 180);
  });
}

function respawn() {
  Object.assign(player, {
    x: playerCabin.doorX, y: playerCabin.doorY + 14,
    hp: player.maxHp, stamina: player.maxStamina, staminaExhausted: false,
    wetTimer: 0, wasInWater: false, dir: 'down', walkCycle: 0
  });
  Object.assign(horse, {
    x: playerCabin.doorX + 68, y: playerCabin.doorY + 22,
    stamina: horse.maxStamina, staminaExhausted: false,
    whistled: false, moving: false, wetTimer: 0, wasInWater: false, dir: 'left'
  });
}

function updateDeathSequence(dt) {
  player.deathTimer += dt;
  if (player.deathPhase === 'banner' && player.deathTimer >= 1.2) {
    player.deathPhase = 'blackout';
  } else if (player.deathPhase === 'blackout' && player.deathTimer >= 5) {
    respawn();
    updateVitalsHud();
    updateHudStatus();
    deathBanner.classList.remove('show');
    deathOverlay.classList.remove('visible');
    player.deathPhase = 'fading';
  } else if (player.deathPhase === 'fading' && player.deathTimer >= 5.8) {
    deathOverlay.classList.add('hidden');
    Object.assign(player, { dead: false, deathPhase: 'none', deathTimer: 0 });
  }
}

// ---------- ATUALIZAÇÃO ----------
function updateStamina(e, wantsSprint, dt, drain, regenMove, regenIdle, recover) {
  if (wantsSprint && !e.staminaExhausted && e.stamina > 0) {
    e.sprinting = true;
    e.stamina = Math.max(0, e.stamina - drain * dt);
    if (e.stamina <= 0) {
      e.staminaExhausted = true;
      e.sprinting = false;
    }
  } else {
    e.sprinting = false;
    e.stamina = Math.min(e.maxStamina, e.stamina + (e.moving ? regenMove : regenIdle) * dt);
    if (e.staminaExhausted && e.stamina >= e.maxStamina * recover) e.staminaExhausted = false;
  }
}

function moveEntity(e, mx, my, speed, dt) {
  e.x += mx * speed * dt;
  e.y += my * speed * dt;
  e.angle = Math.atan2(my, mx);
  e.facingX = mx;
  e.facingY = my;
  e.dir = dirFromVector(mx, my, e.dir);
}

function updateWetness(e, footY) {
  const inWater = isInPond(e.x, e.y + footY);
  if (inWater || e.wasInWater) e.wetTimer = e.maxWetTime;
  e.wasInWater = inWater;
}

function updateDrip(e, dt, dryRate, interval, spread, footY) {
  if (e.wetTimer <= 0) return;
  e.wetTimer = Math.max(0, e.wetTimer - dryRate * dt);
  e.dripAccumulator += dt;
  if (e.dripAccumulator >= interval) {
    e.dripAccumulator = 0;
    spawnDripDrop(e.x, e.y, spread, footY);
  }
}

function updateMounted(mx, my, len, wantsSprint, dt) {
  horse.moving = player.moving = len > 0.05;
  updateStamina(horse, wantsSprint, dt, 16, 8, 18, 0.28);
  player.sprinting = horse.sprinting;

  const wet = horse.wetTimer > 0
    ? (horse.sprinting ? horse.wetSprintMultiplier : horse.wetWalkMultiplier)
    : 1;

  if (horse.moving) {
    moveEntity(horse, mx, my, (horse.sprinting ? horse.sprintSpeed : horse.walkSpeed) * wet, dt);
    horse.walkCycle += dt * (horse.sprinting ? 20 : 12) * wet;
    if (Math.random() < (horse.sprinting ? 0.6 : 0.35)) {
      spawnDustOrSplash(horse.x, horse.y, 12, horse.sprinting);
    }
  } else {
    horse.walkCycle = 0;
  }

  resolveObstacles(horse);
  resolveWorldBounds(horse);
  updateWetness(horse, 11);
  updateDrip(horse, dt, horse.sprinting ? 2.4 : 0.62, horse.sprinting ? 0.16 : 0.25, 24, 13);
  syncRiderToHorse();
}

function updateCalledHorse(dt) {
  const dx = player.x - horse.x;
  const dy = player.y - horse.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= 58) {
    horse.whistled = false;
    horse.moving = false;
    horse.walkCycle = 0;
    return;
  }

  horse.moving = true;
  const nx = dx / dist;
  const ny = dy / dist;
  const speed = horse.walkSpeed * 1.25 * (horse.wetTimer > 0 ? horse.wetWalkMultiplier : 1);
  moveEntity(horse, nx, ny, speed, dt);
  horse.walkCycle += dt * 15;
  if (Math.random() < 0.35) spawnDustOrSplash(horse.x, horse.y, 12, true);
  resolveObstacles(horse);

  // Desvia quando fica preso atrás de um obstáculo
  callState.total += dt;
  const progress = dist - Math.hypot(player.x - horse.x, player.y - horse.y);
  callState.stuck = progress < 80 * dt ? callState.stuck + dt : 0;
  if (callState.stuck > 0.35) {
    callState.detour = 0.8;
    callState.side *= -1;
    callState.stuck = 0;
  }
  if (callState.detour > 0) {
    callState.detour -= dt;
    horse.x -= ny * callState.side * horse.walkSpeed * dt;
    horse.y += nx * callState.side * horse.walkSpeed * dt;
    resolveObstacles(horse);
  }
  // Último recurso: aparece ao lado do jogador
  if (callState.total > 7) {
    horse.x = player.x + 62;
    horse.y = player.y;
    resolveObstacles(horse);
    callState.total = 0;
  }
  resolveWorldBounds(horse);
  updateWetness(horse, 11);
}

function updateOnFoot(mx, my, len, wantsSprint, dt) {
  player.moving = len > 0.05;
  updateStamina(player, wantsSprint, dt, 28, 11, 24, 0.25);

  const wet = player.wetTimer > 0
    ? (player.sprinting ? player.wetSprintMultiplier : player.wetWalkMultiplier)
    : 1;

  if (player.moving) {
    moveEntity(player, mx, my, (player.sprinting ? player.sprintSpeed : player.walkSpeed) * wet, dt);
    player.walkCycle += dt * (player.sprinting ? 17.5 : 11.5) * wet;
    if (Math.random() < 0.28) spawnDustOrSplash(player.x, player.y, 14, player.sprinting);
  } else {
    player.walkCycle = 0;
  }

  resolveObstacles(player);
  resolveWorldBounds(player);
  updateWetness(player, 12);
  updateDrip(player, dt, 1, 0.26, 14, 14);

  if (horse.whistled) {
    updateCalledHorse(dt);
  } else {
    horse.moving = false;
    horse.sprinting = false;
    horse.walkCycle = 0;
    horse.stamina = Math.min(horse.maxStamina, horse.stamina + 18 * dt);
    if (horse.stamina >= horse.maxStamina * 0.28) horse.staminaExhausted = false;
  }
  updateDrip(horse, dt, horse.moving ? 1.15 : 0.62, 0.26, 24, 13);
}

function splashFire(count, offsetY, spread) {
  for (let i = 0; i < count; i++) {
    spawnDripDrop(campfire.x, campfire.y - offsetY, spread, offsetY * 2);
  }
}

function updateFireContact(dt) {
  if (fireState.douseCooldown <= 0 && fireState.intensity > 0) {
    if (horse.wetTimer > 0 && isNearCampfire(horse.x, horse.y, 38)) {
      fireState.intensity = 0;
      fireState.douseCooldown = 0.6;
      splashFire(6, 6, 18);
    } else if (!player.mounted && player.wetTimer > 0 && fireState.intensity > 0.35 &&
               isNearCampfire(player.x, player.y, 36)) {
      fireState.intensity = 0.35;
      fireState.douseCooldown = 0.7;
      splashFire(4, 4, 14);
    }
  }

  const who = player.mounted ? horse : player;
  if (fireState.intensity > 0 && isNearCampfire(who.x, who.y, 34)) {
    player.hp = Math.max(0, player.hp - 24 * fireState.intensity * dt);
    if (player.hp <= 0) triggerPlayerDeath();
  }
}

function updateGame(dt) {
  dayCycle.hour = (dayCycle.hour + dayCycle.speedHoursPerSec * dt) % 24;
  fireState.douseCooldown = Math.max(0, fireState.douseCooldown - dt);
  fireState.ignitePulse = Math.max(0, fireState.ignitePulse - dt * 2.5);

  if (player.dead) {
    updateDeathSequence(dt);
    updateParticlesAndSpots(dt);
    return;
  }

  let mx = 0;
  let my = 0;
  if (keys['w'] || keys['arrowup']) my -= 1;
  if (keys['s'] || keys['arrowdown']) my += 1;
  if (keys['a'] || keys['arrowleft']) mx -= 1;
  if (keys['d'] || keys['arrowright']) mx += 1;

  const len = Math.hypot(mx, my);
  if (len > 1) {
    mx /= len;
    my /= len;
  }
  const wantsSprint = Boolean(keys['shift']) && len > 0.05;

  if (player.mounted) updateMounted(mx, my, len, wantsSprint, dt);
  else updateOnFoot(mx, my, len, wantsSprint, dt);

  updateFireContact(dt);
  updateHudStatus();
  updateVitalsHud();
  updateParticlesAndSpots(dt);
}

function updateParticlesAndSpots(dt) {
  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    p.r += dt * 10;
    p.alpha -= dt * 1.1;
    if (p.alpha <= 0) dustParticles.splice(i, 1);
  }
  for (let i = waterRipples.length - 1; i >= 0; i--) {
    const w = waterRipples[i];
    w.r += dt * 24;
    w.alpha -= dt * 1.3;
    if (w.alpha <= 0 || w.r >= w.maxR) waterRipples.splice(i, 1);
  }
  for (let i = dripDrops.length - 1; i >= 0; i--) {
    const d = dripDrops[i];
    d.y += d.vy * dt;
    if (d.y < d.groundY) continue;
    if (!isInPond(d.x, d.groundY)) {
      wetSandSpots.push({ x: d.x, y: d.groundY, rx: d.size * 1.85, ry: d.size * 0.95, life: 6.5, maxLife: 6.5 });
    }
    dripDrops.splice(i, 1);
  }
  for (let i = wetSandSpots.length - 1; i >= 0; i--) {
    wetSandSpots[i].life -= dt;
    if (wetSandSpots[i].life <= 0) wetSandSpots.splice(i, 1);
  }
  if (whistleRipple) {
    whistleRipple.r += dt * 180;
    whistleRipple.alpha -= dt * 1.4;
    if (whistleRipple.alpha <= 0) whistleRipple = null;
  }
}
