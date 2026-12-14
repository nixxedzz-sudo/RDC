// ==========================================
// PERSONAGEM E CAVALO (modelos e animações)
// ==========================================
function shape(fill, path, width = 2.4) {
  ctx.beginPath();
  path(ctx);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (width) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

// Membro com contorno: linha que passa por vários pontos
function limb(pts, color, width) {
  line(ctx, pts, OUTLINE, width + 3);
  line(ctx, pts, color, width);
}

// ---------- VAQUEIRO ----------
function riderColors(wet) {
  const c = (hex) => darkenHex(hex, wet);
  return {
    coat: c('#3f6686'), coatDark: c('#2a455e'), shirt: c('#d8c6a0'), pants: c('#3a4560'),
    boot: c('#4a2410'), scarf: c('#c9342a'), hat: c('#9a5a26'), brim: c('#b9752f'),
    skin: '#e9b386', hair: '#3b2012'
  };
}

// Tronco, braços e cabeça, com o quadril em (0, 0)
function drawRiderBody(dir, swing, col, time, riding) {
  const side = dir === 'left' || dir === 'right';
  const back = dir === 'up';
  const breathe = Math.sin(time * 0.0025) * 0.6;
  const half = side ? 7 : 10;

  // Casaco comprido balançando
  if (!riding) {
    shape(col.coatDark, (c) => {
      c.moveTo(-half, -6);
      c.lineTo(-half - 3 - Math.abs(swing) * 0.3, 8);
      c.quadraticCurveTo(0, 5, half + 2, 8);
      c.lineTo(half, -6);
    });
  }
  // Braço de trás
  if (side) limb([[-1, -13 + breathe], [-3 + swing * 0.5, -7], [-1 + swing, -1]], col.coatDark, 4);

  shape(col.coat, (c) => {
    c.moveTo(-half + 1, 1);
    c.quadraticCurveTo(-half - 2, -12, -half + 2, -16 + breathe);
    c.quadraticCurveTo(0, -20 + breathe, half - 2, -16 + breathe);
    c.quadraticCurveTo(half + 2, -12, half - 1, 1);
  });

  if (!back) {
    const cx = side ? 4 : 0;
    shape(col.shirt, (c) => {
      c.moveTo(cx - 3, -15);
      c.lineTo(cx + 3, -15);
      c.lineTo(cx, -3);
    }, 1);
    [-10, -6].forEach((y) => oval(ctx, cx, y, 0.8, 0.8, OUTLINE));
  } else {
    line(ctx, [[0, -15], [0, -2]], col.coatDark, 2);
  }

  // Cinto, fivela e coldre
  line(ctx, [[-half + 1, 0], [half - 1, 0]], '#35190b', 3.5);
  if (!back) oval(ctx, side ? 4 : 0, 0, 2.4, 1.9, '#f0c35a');
  if (!riding) limb([[half - 1, 2], [half + 1, 8]], '#5a2f16', 3.5);

  // Braços da frente
  if (side) {
    const hand = riding ? [10, -5] : [1 - swing, -1];
    limb([[1, -13 + breathe], [riding ? 3 : 3 - swing * 0.5, -7], hand], col.coat, 4.2);
    oval(ctx, hand[0], hand[1] + 1, 2.4, 2.6, col.skin);
  } else {
    [-1, 1].forEach((s) => {
      const hy = riding ? -4 : 0 + swing * s * 0.6;
      limb([[s * 9, -13 + breathe], [s * 13, -7], [s * (riding ? 5 : 12), hy]], col.coat, 4);
      oval(ctx, s * (riding ? 5 : 12), hy + 1.5, 2.4, 2.6, col.skin);
    });
  }

  // Cabeça
  const hy = -23 + breathe;
  const hx = side ? 1.5 : 0;
  oval(ctx, hx, hy, 7.6, 8.2, OUTLINE);
  oval(ctx, hx, hy, 6.4, 7, back ? col.hair : col.skin);
  if (side) {
    oval(ctx, hx - 3.5, hy, 3.8, 6, col.hair);
    oval(ctx, hx + 3.6, hy - 1, 1.1, 1.4, OUTLINE);
    oval(ctx, hx + 6.8, hy + 1, 1.8, 1.6, col.skin);
    line(ctx, [[hx + 2, hy + 3.5], [hx + 7, hy + 3.5]], col.hair, 2);
  } else if (!back) {
    [-2.7, 2.7].forEach((x) => oval(ctx, x, hy - 0.5, 1.1, 1.4, OUTLINE));
    line(ctx, [[-4, hy + 4], [0, hy + 3], [4, hy + 4]], col.hair, 2.2);
  }

  // Lenço no pescoço
  shape(col.scarf, (c) => {
    c.moveTo(hx - 7, -17 + breathe);
    c.quadraticCurveTo(hx, -14, hx + 7, -17 + breathe);
    c.lineTo(hx + (back ? 0 : 1), -9 + breathe);
  }, 1.8);

  // Chapéu
  shape(col.brim, (c) => {
    c.moveTo(hx - 15, hy - 7);
    c.quadraticCurveTo(hx, hy - 12, hx + 15, hy - 7);
    c.quadraticCurveTo(hx + 8, hy - 2.5, hx, hy - 3.5);
    c.quadraticCurveTo(hx - 8, hy - 2.5, hx - 15, hy - 7);
  });
  shape(col.hat, (c) => {
    c.moveTo(hx - 7.5, hy - 7);
    c.quadraticCurveTo(hx - 8, hy - 18, hx - 3, hy - 17);
    c.quadraticCurveTo(hx, hy - 14, hx + 3, hy - 17);
    c.quadraticCurveTo(hx + 8, hy - 18, hx + 7.5, hy - 7);
  });
  line(ctx, [[hx - 7, hy - 8.5], [hx + 7, hy - 8.5]], '#35190b', 2.8);
}

function drawPlayer25D(x, y, dir, walkCycle, isMoving, isMounted) {
  const time = performance.now();
  const col = riderColors(Math.min(1, player.wetTimer / player.maxWetTime));
  const inWater = !isMounted && isInPond(x, y + 12);
  const step = isMoving ? Math.sin(walkCycle) : 0;
  const bob = isMoving && !isMounted ? Math.abs(Math.cos(walkCycle)) * 2 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = ctx.lineJoin = 'round';

  if (inWater) {
    ctx.beginPath();
    ctx.rect(-40, -70, 80, 82);
    ctx.clip();
    ctx.translate(0, 6);
  } else if (!isMounted) {
    oval(ctx, 0, 16, 14, 5.5, 'rgba(38,18,9,.35)');
  }
  if (player.dead && !isMounted) ctx.rotate(Math.PI / 2);
  if (dir === 'left') ctx.scale(-1, 1);

  if (!isMounted) {
    const side = dir === 'left' || dir === 'right';
    [-1, 1].forEach((s) => {
      const move = step * s;
      const lift = Math.max(0, Math.cos(walkCycle) * s) * (isMoving ? 4 : 0);
      const hip = [s * (side ? 1.5 : 4), 2 - bob];
      const foot = [side ? move * 9 : s * 4.5, 15 - lift];
      const knee = [(hip[0] + foot[0]) / 2 + (side ? 2 : 0), 9 - bob - lift * 0.5];
      limb([hip, knee, foot], col.pants, 4.2);
      limb([foot, [foot[0] + (side ? 3.5 : 0), foot[1] + 0.5]], col.boot, 4);
    });
    ctx.translate(0, 2 - bob);
    ctx.rotate(side && isMoving && player.sprinting ? 0.14 : 0);
  }

  drawRiderBody(dir, isMounted ? 0 : step * 6, col, time, isMounted);
  ctx.restore();
}

// ---------- CAVALO ----------
function horseColors(wet) {
  const c = (hex) => darkenHex(hex, wet);
  return {
    top: c('#b4652f'), mid: c('#90461f'), dark: c('#6a3014'), far: c('#55260f'),
    mane: c('#2a1208'), muzzle: c('#5a3424'), sock: c('#eadfca'),
    cloth: c('#a8362a'), saddle: c('#6b3a18'), leather: c('#3d200c')
  };
}

function horseLeg(hipX, hipY, phase, front, color, col, moving, sprint) {
  const stride = moving ? Math.sin(phase) * (sprint ? 13 : 7) : 0;
  const lift = moving ? Math.max(0, Math.cos(phase)) * (sprint ? 9 : 5) : 0;
  const foot = [hipX + stride, 13 - lift];
  const knee = [hipX + stride * 0.45 + (front ? lift * 0.6 + 0.5 : -3 - lift * 0.5), 3 - lift * 0.6];
  limb([[hipX, hipY], knee], color, 5.5);
  limb([knee, foot], color, 3.4);
  line(ctx, [[foot[0], foot[1] - 4], foot], col.sock, 3.4);
  shape('#1f0f07', (c) => {
    c.moveTo(foot[0] - 3, foot[1]);
    c.lineTo(foot[0] + 3, foot[1]);
    c.lineTo(foot[0] + 4, foot[1] + 3.5);
    c.lineTo(foot[0] - 3.5, foot[1] + 3.5);
  }, 1.4);
}

function drawHorseSide(time, col, bob, sprint) {
  const moving = horse.moving;
  const p = horse.walkCycle * 0.8;
  const phases = sprint ? [0, 0.6, 3.1, 3.7] : [0, 3.14, 4.71, 1.57];

  horseLeg(-17, -13 - bob, phases[1], false, col.far, col, moving, sprint);
  horseLeg(13, -13 - bob, phases[3], true, col.far, col, moving, sprint);

  // Cauda
  const wave = Math.sin(time * 0.006) * (moving ? 5 : 2);
  const lift = sprint ? 12 : 0;
  [[col.mane, 9], [col.dark, 3]].forEach(([color, width]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-24, -22 - bob);
    ctx.bezierCurveTo(-36, -24 - bob, -34 - lift, -8, -36 - lift + wave, 6 - lift);
    ctx.stroke();
  });

  const body = ctx.createLinearGradient(0, -30 - bob, 0, -4 - bob);
  body.addColorStop(0, col.top);
  body.addColorStop(0.6, col.mid);
  body.addColorStop(1, col.dark);
  shape(body, (c) => {
    c.moveTo(-26, -19 - bob);
    c.bezierCurveTo(-27, -31 - bob, -13, -32 - bob, -5, -27 - bob);
    c.bezierCurveTo(3, -24 - bob, 8, -28 - bob, 13, -29 - bob);
    c.bezierCurveTo(24, -26 - bob, 25, -14 - bob, 17, -8 - bob);
    c.bezierCurveTo(7, -3 - bob, -6, -5 - bob, -13, -9 - bob);
    c.bezierCurveTo(-20, -5 - bob, -27, -10 - bob, -26, -19 - bob);
  }, 2.8);
  oval(ctx, -17, -21 - bob, 7, 5, 'rgba(255,200,140,.18)', -0.3);
  oval(ctx, 13, -18 - bob, 4, 7, 'rgba(255,200,140,.14)', 0.4);

  horseLeg(-19, -12 - bob, phases[0], false, col.mid, col, moving, sprint);
  horseLeg(16, -12 - bob, phases[2], true, col.mid, col, moving, sprint);

  // Pescoço e cabeça
  const nod = moving ? Math.sin(p * 2) * 2 : Math.sin(time * 0.0015) * 1.5;
  ctx.save();
  ctx.translate(0, -bob);
  shape(col.mid, (c) => {
    c.moveTo(7, -27);
    c.quadraticCurveTo(18, -34, 22, -47 + nod);
    c.lineTo(31, -44 + nod);
    c.quadraticCurveTo(27, -28, 23, -17);
    c.quadraticCurveTo(15, -18, 7, -27);
  });
  shape(col.top, (c) => {
    c.moveTo(21, -48 + nod);
    c.quadraticCurveTo(28, -53 + nod, 33, -47 + nod);
    c.lineTo(44, -36 + nod);
    c.quadraticCurveTo(45, -30 + nod, 39, -31 + nod);
    c.quadraticCurveTo(31, -35 + nod, 26, -36 + nod);
    c.quadraticCurveTo(20, -40 + nod, 21, -48 + nod);
  });
  oval(ctx, 40.5, -34 + nod, 4.2, 3.6, col.muzzle);
  oval(ctx, 42, -34.5 + nod, 1.1, 1.3, OUTLINE);
  line(ctx, [[30, -47 + nod], [39, -38 + nod]], col.sock, 2.4);
  oval(ctx, 30, -44 + nod, 2, 2.2, '#140a04');
  oval(ctx, 30.6, -44.7 + nod, 0.7, 0.7, '#fff');
  [[21, col.far], [25, col.mid]].forEach(([x, color]) => shape(color, (c) => {
    c.moveTo(x - 2, -48 + nod);
    c.quadraticCurveTo(x - 1, -58 + nod, x + 2, -59 + nod);
    c.quadraticCurveTo(x + 5, -53 + nod, x + 3, -48 + nod);
  }, 1.8));
  // Rédea, cabresto e crina
  line(ctx, [[27, -49 + nod], [31, -36 + nod], [39, -39 + nod]], col.leather, 1.8);
  line(ctx, [[37, -33 + nod], [20, -22], [4, -30]], col.leather, 1.5);
  for (let i = 0; i < 7; i++) {
    const x = 22 - i * 2.4;
    const y = -48 + i * 3.4 + nod * (1 - i / 7);
    const flow = Math.sin(time * 0.008 + i) * (moving ? 3 : 1) - (sprint ? 6 : 0);
    line(ctx, [[x, y], [x - 6 + flow, y + 3], [x - 7 + flow * 1.3, y + 8]], col.mane, 3);
  }

  // Manta, sela e estribo
  shape(col.cloth, (c) => {
    c.moveTo(-13, -28);
    c.quadraticCurveTo(-2, -25, 9, -28);
    c.lineTo(8, -14);
    c.lineTo(-12, -15);
  }, 2);
  line(ctx, [[-11, -18], [7, -17]], '#f0c35a', 1.8);
  shape(col.saddle, (c) => {
    c.moveTo(-12, -32);
    c.quadraticCurveTo(-9, -25, -2, -26);
    c.quadraticCurveTo(5, -26, 7, -34);
    c.quadraticCurveTo(11, -30, 9, -24);
    c.quadraticCurveTo(-1, -19, -11, -24);
  });
  line(ctx, [[0, -23], [1, -9]], col.leather, 2.2);
  if (!player.mounted) line(ctx, [[-2, -7], [4, -7], [1, -11], [-2, -7]], '#b9bec2', 1.6);
  line(ctx, [[2, -12], [2, -4]], col.leather, 2.5);
  ctx.restore();
}

function drawHorseFrontBack(time, col, bob, sprint, facingDown, riderPose) {
  const moving = horse.moving;
  const p = horse.walkCycle * 0.8;
  const leg = (x, phase, color) => {
    const lift = moving ? Math.max(0, Math.sin(phase)) * (sprint ? 8 : 5) : 0;
    limb([[x * 0.9, -12 - bob], [x * 1.05, 1 - lift], [x, 13 - lift]], color, 4.4);
    line(ctx, [[x, 9 - lift], [x, 13 - lift]], col.sock, 4.4);
    oval(ctx, x, 15 - lift, 4, 2.8, '#1f0f07');
  };
  leg(-7, p + 1.6, col.far);
  leg(7, p + 4.7, col.far);

  const head = () => {
    const y = facingDown ? -30 - bob : -48 - bob;
    shape(col.mid, (c) => {
      c.moveTo(-8, -17 - bob);
      c.lineTo(-6, y - 7);
      c.lineTo(6, y - 7);
      c.lineTo(8, -17 - bob);
    });
    [-1, 1].forEach((s) => shape(col.mid, (c) => {
      c.moveTo(s * 3, y - 9);
      c.quadraticCurveTo(s * 8, y - 22, s * 10, y - 19);
      c.quadraticCurveTo(s * 10, y - 12, s * 7, y - 6);
    }, 1.8));
    if (facingDown) {
      shape(col.top, (c) => {
        c.moveTo(-8, y - 8);
        c.quadraticCurveTo(0, y - 13, 8, y - 8);
        c.quadraticCurveTo(9, y + 3, 5, y + 12);
        c.quadraticCurveTo(0, y + 18, -5, y + 12);
        c.quadraticCurveTo(-9, y + 3, -8, y - 8);
      });
      oval(ctx, 0, y + 12, 5.6, 4.6, col.muzzle);
      line(ctx, [[0, y - 8], [0, y + 6]], col.sock, 3);
      [-1, 1].forEach((s) => {
        oval(ctx, s * 5.6, y - 2, 1.7, 2.3, '#140a04');
        oval(ctx, s * 2.4, y + 12, 1.1, 1.5, OUTLINE);
      });
      line(ctx, [[-7, y + 5], [7, y + 5]], col.leather, 1.8);
      line(ctx, [[0, y - 11], [-3, y - 4]], col.mane, 3.5);
    } else {
      oval(ctx, 0, y - 6, 7.5, 7, col.mid);
      for (let i = 0; i < 5; i++) {
        line(ctx, [[0, y - 12 + i * 6], [Math.sin(time * 0.007 + i) * 3, y - 3 + i * 6]], col.mane, 4.5);
      }
    }
  };

  if (!facingDown) head();

  const body = ctx.createLinearGradient(-15, 0, 15, 0);
  body.addColorStop(0, col.dark);
  body.addColorStop(0.5, col.top);
  body.addColorStop(1, col.dark);
  shape(body, (c) => c.ellipse(0, -17 - bob, 14.5, 14, 0, 0, TAU), 2.8);
  shape(col.cloth, (c) => c.ellipse(0, -26 - bob, 13, 6, 0, 0, TAU), 2);

  leg(-9, p, col.mid);
  leg(9, p + 3.14, col.mid);

  if (facingDown) {
    riderPose();
    head();
  } else {
    const wave = Math.sin(time * 0.006) * (moving ? 6 : 2);
    limb([[0, -24 - bob], [wave * 0.4, -12 - bob], [wave, 6]], col.mane, 7);
    riderPose();
  }
}

function drawHorse25D(time) {
  const dir = horse.dir;
  const sprint = horse.moving && horse.sprinting;
  const col = horseColors(Math.min(1, horse.wetTimer / horse.maxWetTime));
  const riderCol = riderColors(Math.min(1, player.wetTimer / player.maxWetTime));
  const inWater = isInPond(horse.x, horse.y + 11);
  const bob = horse.moving
    ? Math.abs(Math.sin(horse.walkCycle * 0.8)) * (sprint ? 4.5 : 2.2)
    : Math.sin(time * 0.0025) * 0.6;

  ctx.save();
  ctx.translate(horse.x, horse.y);
  ctx.lineCap = ctx.lineJoin = 'round';

  if (inWater) {
    ctx.beginPath();
    ctx.rect(-60, -100, 120, 111);
    ctx.clip();
    ctx.translate(0, 7);
  } else {
    oval(ctx, 0, 16, dir === 'left' || dir === 'right' ? 31 : 18, 7.5, 'rgba(38,18,9,.35)');
  }

  if (dir === 'left' || dir === 'right') {
    if (dir === 'left') ctx.scale(-1, 1);
    drawHorseSide(time, col, bob, sprint);
    if (player.mounted) {
      ctx.translate(-3, -29 - bob * 1.3);
      ctx.save();
      ctx.rotate(sprint ? 0.22 : 0);
      drawRiderBody('right', 0, riderCol, time, true);
      ctx.restore();
      limb([[0, 0], [10, 6], [5, 19]], riderCol.pants, 4.6);
      limb([[5, 19], [10, 20]], riderCol.boot, 4.2);
    }
  } else {
    drawHorseFrontBack(time, col, bob, sprint, dir === 'down', () => {
      if (!player.mounted) return;
      ctx.save();
      ctx.translate(0, -28 - bob * 1.3);
      [-1, 1].forEach((s) => {
        limb([[s * 5, 0], [s * 16, 8], [s * 16, 19]], riderCol.pants, 4.4);
        limb([[s * 16, 19], [s * 16, 22]], riderCol.boot, 4.4);
      });
      drawRiderBody(dir, 0, riderCol, time, true);
      ctx.restore();
    });
  }
  ctx.restore();
}
