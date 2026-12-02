// Bloom Battle — the garden itself: plots, crops, growth, water, weeds,
// coins, days, orders and weather. One clear job: the world simulation.
import { CROPS, CROP_ORDER, DAY_LENGTH, DAY_PLAN, GRID, MAX_DAY, START_COINS, START_HEARTS, TOOLS, WEATHER } from './config.js';
import { chance, intRange, makeRng, pick, range } from './random.js';

export function plotCenter(i) {
  const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
  return {
    x: GRID.x0 + col * (GRID.plotW + GRID.gap) + GRID.plotW / 2,
    y: GRID.y0 + row * (GRID.plotH + GRID.gap) + GRID.plotH / 2,
  };
}

export function plotAt(px, py) {
  for (let i = 0; i < GRID.cols * GRID.rows; i++) {
    const c = plotCenter(i);
    if (Math.abs(px - c.x) <= GRID.plotW / 2 && Math.abs(py - c.y) <= GRID.plotH / 2) return i;
  }
  return -1;
}

export function neighbors(i) {
  const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
  const out = [];
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (!dc && !dr) continue;
      const c = col + dc, r = row + dr;
      if (c >= 0 && c < GRID.cols && r >= 0 && r < GRID.rows) out.push(r * GRID.cols + c);
    }
  }
  return out;
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i++) {
    plots.push({ crop: null, weed: null, item: null, wet: 0, flash: 0 });
  }
  return {
    rng,
    plots,
    pests: [],
    ladybugs: [],
    day: 1,
    dayTime: 0,
    score: 0,
    coins: START_COINS,
    hearts: START_HEARTS,
    combo: 0,
    comboTimer: 0,
    weather: 'sunny',
    weatherT: 22,
    pestTimer: 5,
    weedTimer: 12,
    orders: makeOrders(rng, 1),
    stats: { planted: 0, harvested: 0, squashed: 0, eaten: 0, weedsPulled: 0, watered: 0 },
    floats: [], // {x,y,text,color,t,life}
    particles: [], // {x,y,vx,vy,color,r,t,life,kind}
    shake: 0,
    dayBonus: 0,
    sunflowerTick: 0,
  };
}

export function makeOrders(rng, day) {
  const kinds = [...CROP_ORDER].sort(() => rng() - 0.5).slice(0, 3);
  return kinds.map((crop) => ({
    crop,
    need: 2 + day + intRange(rng, 0, 1),
    have: 0,
    reward: (2 + day) * 10,
    done: false,
  }));
}

export function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, color: color || '#fff', t: 0, life: 1.4 });
}

export function burst(world, x, y, color, n, speed) {
  for (let i = 0; i < (n || 10); i++) {
    const a = world.rng() * Math.PI * 2;
    const s = (speed || 90) * (0.4 + world.rng() * 0.8);
    world.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
      color, r: 2 + world.rng() * 3, t: 0, life: 0.6 + world.rng() * 0.5, kind: 'dot',
    });
  }
}

export function petalBurst(world, x, y) {
  for (let i = 0; i < 8; i++) {
    world.particles.push({
      x: x + range(world.rng, -14, 14), y: y + range(world.rng, -10, 10),
      vx: range(world.rng, -25, 25), vy: range(world.rng, 10, 45),
      color: pick(world.rng, ['#ff9ec6', '#ffd21f', '#fff3f6', '#ffb3d1']),
      r: 3 + world.rng() * 3, t: 0, life: 1.2 + world.rng(), kind: 'petal',
    });
  }
}

// --- player actions (return a short status string for the HUD toast) ---

export function plantAt(world, i, type) {
  const plot = world.plots[i];
  const def = CROPS[type];
  if (!plot || plot.crop || plot.weed) return 'blocked';
  if (world.coins < def.cost) return 'broke';
  world.coins -= def.cost;
  plot.crop = { type, growth: 0, moisture: 0.7, ripe: false, nibbled: 0 };
  plot.wet = 0.4;
  world.stats.planted++;
  burst(world, plotCenter(i).x, plotCenter(i).y, '#8a5a2b', 6, 60);
  return 'planted';
}

export function waterAt(world, i) {
  const plot = world.plots[i];
  if (!plot || !plot.crop) return 'blocked';
  plot.crop.moisture = 1;
  plot.wet = 1;
  world.stats.watered++;
  const c = plotCenter(i);
  for (let k = 0; k < 6; k++) {
    world.particles.push({
      x: c.x + range(world.rng, -20, 20), y: c.y - 20,
      vx: range(world.rng, -12, 12), vy: range(world.rng, 60, 120),
      color: '#5ec8f2', r: 2 + world.rng() * 2, t: 0, life: 0.5, kind: 'drop',
    });
  }
  return 'watered';
}

export function harvestAt(world, i) {
  const plot = world.plots[i];
  if (!plot || !plot.crop || !plot.crop.ripe) return 'blocked';
  const def = CROPS[plot.crop.type];
  const mult = 1 + Math.min(world.combo, 4) * 0.25;
  const value = Math.round(def.value * mult);
  world.coins += value;
  world.score += value;
  world.combo = Math.min(world.combo + 1, 5);
  world.comboTimer = 4;
  world.stats.harvested++;
  const c = plotCenter(i);
  addFloat(world, c.x, c.y - 30, `+${value}`, '#ffd21f');
  petalBurst(world, c.x, c.y);
  for (const o of world.orders) {
    if (!o.done && o.crop === plot.crop.type) {
      o.have++;
      if (o.have >= o.need) {
        o.done = true;
        world.coins += o.reward;
        world.score += o.reward;
        addFloat(world, 640, 300, `ORDER DONE! +${o.reward} coins`, '#7dff8a');
      }
    }
  }
  plot.crop = null;
  return 'harvested';
}

export function pullWeedAt(world, i) {
  const plot = world.plots[i];
  if (!plot || !plot.weed) return 'blocked';
  plot.weed = null;
  world.stats.weedsPulled++;
  world.score += 1;
  const c = plotCenter(i);
  addFloat(world, c.x, c.y - 24, '+1', '#9dff9d');
  burst(world, c.x, c.y, '#4c9a3f', 6, 70);
  return 'pulled';
}

export function fertilizeAt(world, i) {
  const plot = world.plots[i];
  if (!plot || !plot.crop || plot.crop.ripe) return 'blocked';
  if (world.coins < TOOLS.fertilizer.cost) return 'broke';
  world.coins -= TOOLS.fertilizer.cost;
  plot.crop.growth = Math.min(1, plot.crop.growth + 0.5);
  plot.crop.moisture = 1;
  if (plot.crop.growth >= 1) plot.crop.ripe = true;
  const c = plotCenter(i);
  burst(world, c.x, c.y, '#c8ff5e', 10, 80);
  return 'fed';
}

export function placeItemAt(world, i, item) {
  const plot = world.plots[i];
  if (!plot || plot.item) return 'blocked';
  const def = TOOLS[item];
  if (world.coins < def.cost) return 'broke';
  if (item === 'sprinkler' || item === 'scarecrow') {
    world.coins -= def.cost;
    plot.item = item;
    return 'placed';
  }
  return 'blocked';
}

// A pest ate a crop: lose a heart, shake the screen, mark the loss.
export function cropEaten(world, i, byWhat) {
  const plot = world.plots[i];
  if (!plot || !plot.crop) return false;
  const c = plotCenter(i);
  plot.crop = null;
  world.hearts = Math.max(0, world.hearts - 1);
  world.combo = 0;
  world.stats.eaten++;
  world.shake = 10;
  addFloat(world, c.x, c.y - 30, `${byWhat} ate it! -1 ♥`, '#ff5a5a');
  burst(world, c.x, c.y, '#ff5a5a', 12, 110);
  return world.hearts <= 0;
}

export function weedKills(world, i) {
  const plot = world.plots[i];
  if (!plot || !plot.crop) return false;
  const c = plotCenter(i);
  plot.crop = null;
  plot.weed = null;
  world.hearts = Math.max(0, world.hearts - 1);
  world.stats.eaten++;
  world.shake = 10;
  addFloat(world, c.x, c.y - 30, 'Weeds choked it! -1 ♥', '#ff5a5a');
  return world.hearts <= 0;
}

// --- per-frame simulation ---

export function updateWorld(world, dt) {
  const weather = WEATHER[world.weather];
  world.dayTime += dt;
  world.weatherT -= dt;
  if (world.weatherT <= 0) {
    const roll = world.rng();
    world.weather = roll < 0.55 ? 'sunny' : roll < 0.75 ? 'cloudy' : roll < 0.9 ? 'rain' : 'heat';
    world.weatherT = 14 + world.rng() * 14;
    if (world.weather === 'rain') {
      for (const p of world.plots) if (p.crop) p.crop.moisture = 1;
    }
  }

  // combo decay
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // sunflower rent
  world.sunflowerTick += dt;
  if (world.sunflowerTick >= 5) {
    world.sunflowerTick = 0;
    let n = 0;
    for (const p of world.plots) if (p.crop && p.crop.type === 'sunflower' && p.crop.ripe) n++;
    if (n > 0) {
      world.coins += n;
      world.score += n;
    }
  }

  // crops grow; moisture drains; weeds choke
  const plan = DAY_PLAN[world.day];
  for (let i = 0; i < world.plots.length; i++) {
    const p = world.plots[i];
    p.flash = Math.max(0, p.flash - dt * 3);
    p.wet = Math.max(0, p.wet - dt * 0.05);
    if (p.crop) {
      const def = CROPS[p.crop.type];
      p.crop.moisture = Math.max(0, p.crop.moisture - dt * 0.018 * weather.dryRate);
      const beeBoost = nearSunflower(world, i) ? 1.2 : 1;
      const choked = p.weed ? 0.35 : 1;
      if (!p.crop.ripe && p.crop.moisture > 0.05) {
        p.crop.growth += (dt / def.grow) * beeBoost * choked;
        if (p.crop.growth >= 1) {
          p.crop.growth = 1;
          p.crop.ripe = true;
          const c = plotCenter(i);
          addFloat(world, c.x, c.y - 34, 'RIPE!', '#ffe27a');
          petalBurst(world, c.x, c.y);
        }
      }
    }
    if (p.weed) {
      p.weed.age += dt;
      if (p.weed.age > 15 && p.crop) {
        weedKills(world, i);
      }
    }
  }

  // sprinklers auto-water their 3x3
  for (let i = 0; i < world.plots.length; i++) {
    if (world.plots[i].item === 'sprinkler') {
      for (const j of [i, ...neighbors(i)]) {
        const q = world.plots[j];
        if (q.crop) q.crop.moisture = Math.min(1, q.crop.moisture + dt * 0.25);
        q.wet = Math.max(q.wet, 0.5);
      }
    }
  }

  // weed spawns
  world.weedTimer -= dt;
  if (world.weedTimer <= 0) {
    world.weedTimer = plan.weedEvery * (0.8 + world.rng() * 0.4);
    const empties = world.plots.map((p, i) => (p.weed ? -1 : i)).filter((i) => i >= 0);
    if (empties.length) {
      const i = empties[Math.floor(world.rng() * empties.length)];
      world.plots[i].weed = { age: 0 };
    }
  }

  // floats + particles age
  for (const f of world.floats) f.t += dt;
  world.floats = world.floats.filter((f) => f.t < f.life);
  for (const pt of world.particles) {
    pt.t += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 60 * dt;
  }
  world.particles = world.particles.filter((pt) => pt.t < pt.life);
  world.shake = Math.max(0, world.shake - dt * 30);

  // day end?
  if (world.dayTime >= DAY_LENGTH) {
    if (world.day >= MAX_DAY) return 'win';
    world.day++;
    world.dayTime = 0;
    const bonus = 10 * world.day;
    world.dayBonus = bonus;
    world.coins += bonus;
    world.score += bonus;
    world.orders = makeOrders(world.rng, world.day);
    world.pestTimer = 4;
    return 'newday';
  }
  return 'playing';
}

function nearSunflower(world, i) {
  for (const j of neighbors(i)) {
    const q = world.plots[j];
    if (q.crop && q.crop.type === 'sunflower' && q.crop.ripe) return true;
  }
  return false;
}

export function dayProgress(world) {
  return Math.min(1, world.dayTime / DAY_LENGTH);
}
