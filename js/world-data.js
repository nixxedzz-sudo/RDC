// ==========================================
// DADOS DO MUNDO E ESTRUTURAS ÚNICAS - V0.5
// ==========================================

const WORLD = {
  width: 2400,
  height: 1700
};

// A casinha marrom original continua sendo a residência do jogador
const playerCabin = {
  id: 'player-cabin',
  kind: 'cabin',
  x: 620,
  y: 440,
  w: 164,
  h: 116,
  isPlayerHome: true,
  wallTop: '#9e6234',
  wallBot: '#7a4620',
  roofTop: '#8a4824',
  roofBot: '#542811',
  trim: '#4a2510',
  hasChimney: true,
  doorX: 620 + 164 / 2,
  doorY: 440 + 116 + 14
};

// Estruturas únicas do Velho Oeste espalhadas e organizadas pelas ruas
const worldBuildings = [
  playerCabin,
  {
    id: 'saloon',
    kind: 'saloon',
    x: 1260,
    y: 255,
    w: 224,
    h: 158,
    isPlayerHome: false
  },
  {
    id: 'general-store',
    kind: 'store',
    x: 1620,
    y: 335,
    w: 196,
    h: 132,
    isPlayerHome: false
  },
  {
    id: 'barn-stable',
    kind: 'barn',
    x: 310,
    y: 1110,
    w: 218,
    h: 148,
    isPlayerHome: false
  },
  {
    id: 'blacksmith',
    kind: 'blacksmith',
    x: 1050,
    y: 1160,
    w: 186,
    h: 124,
    isPlayerHome: false
  },
  {
    id: 'ranch-house',
    kind: 'ranch',
    x: 1750,
    y: 1120,
    w: 204,
    h: 126,
    isPlayerHome: false
  }
];

// Lago posicionado no oásis sudeste-central, com acesso natural pelas estradas
const pond = {
  x: 1450,
  y: 835,
  rx: 172,
  ry: 116
};

const campfire = {
  x: 832,
  y: 545
};

// Estruturas auxiliares do Velho Oeste (sem NPCs)
const westernProps = [
  { kind: 'watertower', x: 1165, y: 430, r: 28 },
  { kind: 'well', x: 965, y: 690, r: 24 },
  { kind: 'trough', x: 548, y: 1255, w: 54, h: 22 },
  { kind: 'wagon', x: 1960, y: 690, w: 66, h: 34 },
  { kind: 'signpost', x: 1045, y: 585, r: 10, label: 'SALOON' },
  { kind: 'signpost', x: 1245, y: 745, r: 10, label: 'OÁSIS' },
  { kind: 'hay', x: 265, y: 1225, r: 18 },
  { kind: 'hay', x: 295, y: 1252, r: 16 },
  { kind: 'barrels', x: 1585, y: 458, r: 18 },
  { kind: 'barrels', x: 1248, y: 405, r: 16 },
  { kind: 'anvil', x: 1018, y: 1268, r: 14 }
];

// Pedras ao redor do lago e pelo deserto
const rockDefinitions = [
  { x: 405, y: 370, r: 30, variant: 'jagged', seed: 11 },
  { x: 1085, y: 345, r: 25, variant: 'flat', seed: 23 },
  { x: 1295, y: 748, r: 26, variant: 'twin', seed: 37 },
  { x: 1612, y: 775, r: 24, variant: 'spire', seed: 43 },
  { x: 520, y: 905, r: 28, variant: 'spire', seed: 53 },
  { x: 890, y: 830, r: 24, variant: 'flat', seed: 61 },
  { x: 1965, y: 545, r: 32, variant: 'jagged', seed: 71 },
  { x: 760, y: 1350, r: 30, variant: 'twin', seed: 83 },
  { x: 2110, y: 940, r: 29, variant: 'spire', seed: 97 },
  { x: 1480, y: 1380, r: 27, variant: 'flat', seed: 109 }
];

const cactusDefinitions = [
  { x: 330, y: 610, r: 16, variant: 'saguaro', seed: 101 },
  { x: 540, y: 300, r: 15, variant: 'barrel', seed: 107 },
  { x: 960, y: 275, r: 17, variant: 'branched', seed: 113 },
  { x: 1890, y: 320, r: 15, variant: 'barrel', seed: 127 },
  { x: 1645, y: 935, r: 17, variant: 'saguaro', seed: 131 },
  { x: 755, y: 1020, r: 15, variant: 'branched', seed: 137 },
  { x: 230, y: 960, r: 16, variant: 'saguaro', seed: 149 },
  { x: 1230, y: 895, r: 14, variant: 'barrel', seed: 157 },
  { x: 2140, y: 420, r: 17, variant: 'saguaro', seed: 163 },
  { x: 2160, y: 1280, r: 15, variant: 'barrel', seed: 173 },
  { x: 1340, y: 1395, r: 17, variant: 'branched', seed: 179 },
  { x: 210, y: 1450, r: 16, variant: 'saguaro', seed: 181 },
  { x: 895, y: 1140, r: 14, variant: 'barrel', seed: 191 },
  { x: 1885, y: 880, r: 16, variant: 'branched', seed: 193 }
];

const obstacles = [
  ...worldBuildings.map((b) => ({
    type: 'box',
    x: b.x + 10,
    y: b.y + Math.round(b.h * 0.36),
    w: b.w - 20,
    h: b.h - Math.round(b.h * 0.34)
  })),
  ...westernProps.map((p) => {
    if (p.w && p.h) {
      return {
        type: 'box',
        x: p.x - p.w / 2,
        y: p.y - p.h / 2,
        w: p.w,
        h: p.h
      };
    }
    return {
      type: 'circle',
      x: p.x,
      y: p.y,
      r: p.r * 0.85
    };
  }),
  ...rockDefinitions.map((rk) => ({
    type: 'circle',
    kind: 'rock',
    x: rk.x,
    y: rk.y,
    r: rk.r * 0.88,
    variant: rk.variant,
    seed: rk.seed
  })),
  ...cactusDefinitions.map((ct) => ({
    type: 'circle',
    kind: 'cactus',
    x: ct.x,
    y: ct.y,
    r: ct.r * 0.92,
    variant: ct.variant,
    seed: ct.seed
  }))
];

const groundDetails = Array.from({ length: 210 }, (_, i) => {
  const mod = i % 5;
  const type =
    mod === 0 ? 'pebble' :
    mod === 1 ? 'sanddot' :
    mod === 2 ? 'tuft' :
    mod === 3 ? 'bone' : 'crack';
  return {
    x: 75 + ((i * 313) % (WORLD.width - 150)),
    y: 75 + ((i * 227) % (WORLD.height - 150)),
    type,
    rot: ((i * 37) % 360) * (Math.PI / 180)
  };
});
