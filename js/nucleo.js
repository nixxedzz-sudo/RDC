// ==========================================
// NÚCLEO: canvas, estado global e utilitários
// ==========================================
const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');
const playBtn = document.getElementById('play-btn');
const controlsBtn = document.getElementById('controls-btn');
const closeControlsBtn = document.getElementById('close-controls-btn');
const controlsPanel = document.getElementById('controls-panel');
const statusBadge = document.getElementById('status-badge');
const timeBadge = document.getElementById('time-badge');

const hpBarFill = document.getElementById('hp-bar-fill');
const hpText = document.getElementById('hp-text');
const staminaBarFill = document.getElementById('stamina-bar-fill');
const staminaText = document.getElementById('stamina-text');

const deathOverlay = document.getElementById('death-overlay');
const deathBanner = document.getElementById('death-banner');

const menuCanvas = document.getElementById('menu-bg');
const menuCtx = menuCanvas.getContext('2d');
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas.getContext('2d');
const lightCanvas = document.createElement('canvas');
const lightCtx = lightCanvas.getContext('2d');

let currentScreen = 'menu';
let hasStartedSession = false;
let lastTime = 0;

// Horas do jogo (0 a 24)
const dayCycle = { hour: 11.5, speedHoursPerSec: 0.22 };

// Fogueira: 1 = normal, 0.35 = reduzida, 0 = apagada
const fireState = { intensity: 1, douseCooldown: 0, ignitePulse: 0 };

function resizeCanvases() {
  [menuCanvas, canvas, lightCanvas].forEach((c) => {
    c.width = window.innerWidth;
    c.height = window.innerHeight;
  });
}
window.addEventListener('resize', resizeCanvases);
resizeCanvases();

function darkenHex(hex, wetness) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  const factor = 1 - wetness * 0.34;
  const nr = Math.round(r * factor);
  const ng = Math.round(g * (factor * 0.98));
  const nb = Math.round(b * (factor * 0.95));
  return `rgb(${nr}, ${ng}, ${nb})`;
}

function getLightingState(hour) {
  if (hour >= 7.5 && hour < 17) {
    return { darkness: 0, tint: 'rgba(0,0,0,0)', label: '☀️ Dia' };
  }
  if (hour >= 5 && hour < 7.5) {
    const t = (hour - 5) / 2.5;
    return {
      darkness: (1 - t) * 0.52,
      tint: `rgba(255, 168, 110, ${(1 - Math.abs(t - 0.5) * 2) * 0.14})`,
      label: '🌅 Amanhecer'
    };
  }
  if (hour >= 17 && hour < 20) {
    const t = (hour - 17) / 3;
    return {
      darkness: t * 0.62,
      tint: `rgba(235, 102, 42, ${Math.sin(t * Math.PI) * 0.2})`,
      label: '🌇 Entardecer'
    };
  }
  return { darkness: 0.72, tint: 'rgba(14, 22, 54, 0.28)', label: '🌙 Noite' };
}

function formatGameClock(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function dirFromVector(vx, vy, prevDir = 'right') {
  if (Math.hypot(vx, vy) < 0.05) return prevDir;
  if (Math.abs(vx) >= Math.abs(vy)) return vx >= 0 ? 'right' : 'left';
  return vy >= 0 ? 'down' : 'up';
}
