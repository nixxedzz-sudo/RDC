// ==========================================
// CONTROLES: menu e teclado
// ==========================================
function syncMenuLabels() {
  playBtn.textContent = hasStartedSession ? 'Continuar' : 'Jogar';
}

function openMenuScreen() {
  if (player.dead) return;
  currentScreen = 'menu';
  syncMenuLabels();
  gameScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
}

function resumeOrStartGame() {
  if (player.dead) return;
  hasStartedSession = true;
  currentScreen = 'game';
  controlsPanel.classList.add('hidden');
  menuScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  updateHudStatus();
  updateVitalsHud();
}

playBtn.addEventListener('click', resumeOrStartGame);
controlsBtn.addEventListener('click', () => controlsPanel.classList.toggle('hidden'));
closeControlsBtn.addEventListener('click', () => controlsPanel.classList.add('hidden'));

const keys = {};

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat) return; // segurar a tecla não repete a ação

  if (e.code === 'Escape') {
    if (player.dead) return;
    if (currentScreen === 'game') {
      openMenuScreen();
    } else if (hasStartedSession) {
      if (!controlsPanel.classList.contains('hidden')) {
        controlsPanel.classList.add('hidden');
      } else {
        resumeOrStartGame();
      }
    }
    return;
  }

  if (currentScreen !== 'game' || player.dead) return;

  if (e.code === 'Space' || key === 'e') toggleMount();
  else if (key === 'f') whistleHorse();
  else if (key === 'y') tryRelightCampfire();
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

// Solta todas as teclas ao trocar de janela
window.addEventListener('blur', () => {
  Object.keys(keys).forEach((k) => (keys[k] = false));
});
