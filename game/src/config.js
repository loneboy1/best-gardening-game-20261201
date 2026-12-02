// Bloom Battle — static configuration: crops, pests, shop, days, layout.
// One clear job: every number the game balances on lives here.
export const CANVAS = { w: 1280, h: 800 };

export const GRID = {
  cols: 8, rows: 5,
  plotW: 104, plotH: 96, gap: 6,
  x0: 210, y0: 118,
};

export const HUD = { h: 100 };
export const TOOLBAR = { y: 648, h: 140 };
export const LEFT = { x: 12, w: 186 };
export const RIGHT = { x: 1096, w: 172 };

export const DAY_LENGTH = 75; // seconds per day
export const MAX_DAY = 5;
export const START_COINS = 40;
export const START_HEARTS = 5;

export const CROPS = {
  carrot: {
    name: 'Carrot', key: '1', cost: 5, grow: 12, value: 12,
    color: '#ff7a1a', leaf: '#3fae4a',
    blurb: 'Fast & cheap. Ready in a blink.',
  },
  tomato: {
    name: 'Tomato', key: '2', cost: 10, grow: 20, value: 28,
    color: '#e8392e', leaf: '#2f9e44',
    blurb: 'A garden classic. Solid earner.',
  },
  pumpkin: {
    name: 'Pumpkin', key: '3', cost: 20, grow: 32, value: 60,
    color: '#ff8c1a', leaf: '#2b8a3e',
    blurb: 'Slow, huge, worth the wait.',
  },
  sunflower: {
    name: 'Sunflower', key: '4', cost: 15, grow: 18, value: 20,
    color: '#ffd21f', leaf: '#3fae4a',
    blurb: 'Pays rent: +1 coin / 5s, bees love it.',
  },
};

export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin', 'sunflower'];

export const TOOLS = {
  water: { name: 'Water Can', key: '5', cost: 0, blurb: 'Click a thirsty plant to water it.' },
  fertilizer: { name: 'Fertilizer', key: '6', cost: 8, blurb: '+50% growth on one plot.' },
  sprinkler: { name: 'Sprinkler', key: '7', cost: 30, blurb: 'Auto-waters its 3x3 patch.' },
  scarecrow: { name: 'Scarecrow', key: '8', cost: 25, blurb: 'Scares crows within 2 plots.' },
  ladybug: { name: 'Ladybug', key: '9', cost: 20, blurb: 'Roams the garden eating aphids.' },
};

export const PESTS = {
  aphid: { name: 'Aphid', speed: 34, hp: 1, score: 2, color: '#7bc043', size: 9 },
  slug: { name: 'Slug', speed: 20, hp: 1, score: 3, color: '#8d6e63', size: 13 },
  crow: { name: 'Crow', speed: 95, hp: 2, score: 5, color: '#23272e', size: 15 },
};

export const WEATHER = {
  sunny: { label: 'Sunny', dryRate: 1.0 },
  cloudy: { label: 'Cloudy', dryRate: 0.6 },
  rain: { label: 'Rain shower', dryRate: 0.0 },
  heat: { label: 'Heatwave!', dryRate: 2.2 },
};

// Spawn pacing per day: [interval seconds, kinds allowed]
export const DAY_PLAN = {
  1: { interval: 7.0, kinds: ['aphid'], weedEvery: 16 },
  2: { interval: 6.0, kinds: ['aphid', 'slug'], weedEvery: 14 },
  3: { interval: 5.0, kinds: ['aphid', 'slug', 'crow'], weedEvery: 12 },
  4: { interval: 4.2, kinds: ['aphid', 'slug', 'crow'], weedEvery: 10 },
  5: { interval: 3.4, kinds: ['aphid', 'slug', 'crow'], weedEvery: 9 },
};

export const COMBO_WINDOW = 4; // seconds between harvests to keep the chain
export const COMBO_MAX = 5;
