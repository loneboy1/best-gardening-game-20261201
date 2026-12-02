// Bloom Battle — pests, ladybugs and scarecrows: spawning, movement,
// eating and squashing. One clear job: everything that attacks the garden.
import { DAY_PLAN, GRID, PESTS } from './config.js';
import { cropEaten, neighbors, plotCenter } from './world.js';
import { burst, addFloat } from './world.js';

export function spawnPest(world) {
  const plan = DAY_PLAN[world.day];
  const kind = plan.kinds[Math.floor(world.rng() * plan.kinds.length)];
  const def = PESTS[kind];
  // Pests enter from a random edge and walk to a crop plot.
  const side = Math.floor(world.rng() * 4);
  let x, y;
  if (side === 0) { x = 210 + world.rng() * 880; y = 60; }
  else if (side === 1) { x = 210 + world.rng() * 880; y = 640; }
  else if (side === 2) { x = 180; y = 120 + world.rng() * 500; }
  else { x = 1110; y = 120 + world.rng() * 500; }
  world.pests.push({
    kind, x, y, hp: def.hp, state: 'walk', eatT: 0, target: -1,
    retarget: 0, wob: world.rng() * Math.PI * 2,
  });
}

function nearestCropPlot(world, x, y, ripeOnly) {
  let best = -1, bestD = Infinity;
  for (let i = 0; i < world.plots.length; i++) {
    const p = world.plots[i];
    if (!p.crop) continue;
    if (ripeOnly && !p.crop.ripe) continue;
    const c = plotCenter(i);
    const d = (c.x - x) ** 2 + (c.y - y) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

function scarecrowNear(world, i, radiusPlots) {
  for (let j = 0; j < world.plots.length; j++) {
    if (world.plots[j].item !== 'scarecrow') continue;
    const a = { c: j % GRID.cols, r: Math.floor(j / GRID.cols) };
    const b = { c: i % GRID.cols, r: Math.floor(i / GRID.cols) };
    if (Math.abs(a.c - b.c) <= radiusPlots && Math.abs(a.r - b.r) <= radiusPlots) return true;
  }
  return false;
}

export function updatePests(world, dt) {
  const plan = DAY_PLAN[world.day];
  world.pestTimer -= dt;
  if (world.pestTimer <= 0) {
    world.pestTimer = plan.interval * (0.8 + world.rng() * 0.5);
    spawnPest(world);
  }

  let gameOver = false;
  for (const pest of world.pests) {
    const def = PESTS[pest.kind];
    pest.wob += dt * 6;
    pest.retarget -= dt;
    if (pest.state === 'flee') {
      pest.y -= 120 * dt;
      pest.x += Math.sin(pest.wob) * 20 * dt;
      continue;
    }
    if (pest.retarget <= 0 || pest.target < 0 || !world.plots[pest.target].crop) {
      pest.retarget = 1.2;
      const ripeOnly = pest.kind !== 'aphid';
      pest.target = nearestCropPlot(world, pest.x, pest.y, ripeOnly);
      if (pest.target < 0) pest.target = nearestCropPlot(world, pest.x, pest.y, false);
    }
    if (pest.target < 0) {
      // No crops at all: wander off the top.
      pest.y -= def.speed * 0.5 * dt;
      continue;
    }
    const c = plotCenter(pest.target);
    const dx = c.x - pest.x, dy = c.y - pest.y;
    const d = Math.hypot(dx, dy);
    const arrive = pest.kind === 'crow' ? 26 : 34;
    if (d > arrive) {
      const sp = def.speed * (pest.kind === 'crow' ? 1 : 1);
      pest.x += (dx / d) * sp * dt;
      pest.y += (dy / d) * sp * dt;
      if (pest.kind !== 'crow') pest.x += Math.sin(pest.wob) * 8 * dt;
    } else if (pest.state === 'walk') {
      if (pest.kind === 'crow' && scarecrowNear(world, pest.target, 2)) {
        pest.state = 'flee';
        addFloat(world, pest.x, pest.y - 20, 'SCARED OFF!', '#fff');
        continue;
      }
      pest.state = 'eat';
      pest.eatT = 0;
    }
    if (pest.state === 'eat') {
      pest.eatT += dt;
      const plot = world.plots[pest.target];
      if (!plot.crop) { pest.state = 'walk'; pest.target = -1; continue; }
      if (pest.kind === 'aphid') {
        // Aphids nibble growth away, slowly.
        plot.crop.growth = Math.max(0, plot.crop.growth - dt * 0.06);
        plot.crop.ripe = false;
        if (world.rng() < dt * 2) {
          world.particles.push({
            x: pest.x + (world.rng() - 0.5) * 10, y: pest.y - 6,
            vx: 0, vy: -30, color: '#7bc043', r: 2, t: 0, life: 0.5, kind: 'dot',
          });
        }
        if (pest.eatT > 12) { pest.state = 'walk'; pest.target = -1; pest.eatT = 0; }
      } else {
        const eatTime = pest.kind === 'slug' ? 4 : 3;
        if (pest.eatT >= eatTime) {
          if (cropEaten(world, pest.target, PESTS[pest.kind].name)) gameOver = true;
          pest.state = 'walk';
          pest.target = -1;
          pest.eatT = 0;
        }
      }
    }
  }
  world.pests = world.pests.filter((p) => p.y > -40 && p.y < 700 && p.x > 120 && p.x < 1180);

  // Ladybugs hunt aphids.
  for (const bug of world.ladybugs) {
    bug.retarget -= dt;
    if (bug.retarget <= 0 || !bug.target || bug.target.hp <= 0) {
      bug.retarget = 1;
      let best = null, bestD = Infinity;
      for (const p of world.pests) {
        if (p.kind !== 'aphid' || p.state === 'flee') continue;
        const d = (p.x - bug.x) ** 2 + (p.y - bug.y) ** 2;
        if (d < bestD) { bestD = d; best = p; }
      }
      bug.target = best;
    }
    if (bug.target) {
      const dx = bug.target.x - bug.x, dy = bug.target.y - bug.y;
      const d = Math.hypot(dx, dy);
      if (d < 16) {
        squashPest(world, bug.target, true);
        bug.target = null;
      } else {
        bug.x += (dx / d) * 150 * dt;
        bug.y += (dy / d) * 150 * dt;
      }
    } else {
      // Idle wander around the garden.
      bug.x += Math.cos(bug.wob) * 30 * dt;
      bug.y += Math.sin(bug.wob * 0.7) * 20 * dt;
      bug.wob += dt;
      bug.x = Math.max(200, Math.min(1090, bug.x));
      bug.y = Math.max(110, Math.min(630, bug.y));
    }
  }
  return gameOver;
}

export function squashPest(world, pest, byLadybug) {
  const def = PESTS[pest.kind];
  pest.hp -= 1;
  if (pest.hp > 0) {
    addFloat(world, pest.x, pest.y - 18, 'HIT!', '#fff');
    return 'hit';
  }
  world.pests = world.pests.filter((p) => p !== pest);
  world.score += def.score;
  world.stats.squashed++;
  if (!byLadybug) {
    world.combo = Math.min(world.combo + 1, 5);
    world.comboTimer = 4;
  }
  addFloat(world, pest.x, pest.y - 18, `+${def.score}`, '#ffe27a');
  burst(world, pest.x, pest.y, def.color, 10, 90);
  return 'squashed';
}

// Click handling for pests: returns 'squashed' | 'hit' | null.
export function clickPests(world, x, y) {
  for (const pest of [...world.pests]) {
    const def = PESTS[pest.kind];
    if (Math.hypot(pest.x - x, pest.y - y) <= def.size + 12) {
      return squashPest(world, pest, false);
    }
  }
  return null;
}

export function releaseLadybug(world, x, y) {
  world.ladybugs.push({
    x, y, wob: world.rng() * Math.PI * 2, retarget: 0, target: null,
  });
}
