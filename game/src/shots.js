// Bloom Battle — staged scenes for screenshots (?shot=start|play|pests|win)
// and the living demo garden behind the title screen. One clear job: scenes.
import { CROPS } from './config.js';
import { plotCenter } from './world.js';

function setCrop(world, i, type, growth, moisture, ripe) {
  world.plots[i].crop = { type, growth, moisture, ripe: !!ripe, nibbled: 0 };
}

function lushGarden(world) {
  // A garden that already looks alive: mixed crops at every stage.
  const plan = [
    [0, 'carrot', 1, true], [1, 'tomato', 0.8, false], [2, 'pumpkin', 0.6, false],
    [3, 'sunflower', 1, true], [4, 'tomato', 1, true], [5, 'carrot', 0.4, false],
    [6, 'pumpkin', 1, true], [7, 'sunflower', 0.7, false],
    [8, 'tomato', 0.5, false], [9, 'carrot', 1, true], [10, 'sunflower', 1, true],
    [11, 'pumpkin', 0.9, false], [12, 'tomato', 1, true], [13, 'carrot', 0.7, false],
    [14, 'sunflower', 0.5, false], [15, 'pumpkin', 1, true],
    [16, 'carrot', 0.9, false], [17, 'tomato', 1, true], [18, 'pumpkin', 0.4, false],
    [19, 'sunflower', 1, true], [20, 'carrot', 1, true], [21, 'tomato', 0.6, false],
    [22, 'pumpkin', 1, true], [23, 'sunflower', 0.8, false],
    [24, 'tomato', 1, true], [25, 'carrot', 0.5, false], [26, 'sunflower', 1, true],
    [27, 'pumpkin', 0.7, false], [28, 'tomato', 0.9, false], [29, 'carrot', 1, true],
    [30, 'sunflower', 1, true], [31, 'pumpkin', 1, true], [32, 'tomato', 0.4, false],
    [33, 'carrot', 1, true], [34, 'sunflower', 0.6, false], [35, 'pumpkin', 1, true],
    [36, 'tomato', 1, true], [37, 'carrot', 0.8, false], [38, 'sunflower', 1, true],
    [39, 'pumpkin', 0.9, false],
  ];
  for (const [i, type, growth, ripe] of plan) {
    setCrop(world, i, type, growth, 0.8, ripe);
  }
  world.plots[5].item = 'sprinkler';
  world.plots[34].item = 'scarecrow';
}

// The demo garden behind the title screen: lush, a few ripe crops, no pests.
export function stageDemo(state) {
  lushGarden(state.world);
  state.world.coins = 120;
  state.world.score = 0;
}

export function stageShot(state, shot) {
  const world = state.world;
  if (shot === 'start') {
    stageDemo(state);
    state.mode = 'title';
    return;
  }
  if (shot === 'play') {
    lushGarden(world);
    world.day = 2;
    world.dayTime = 30;
    world.score = 340;
    world.coins = 120;
    world.combo = 3;
    world.comboTimer = 3;
    world.orders = [
      { crop: 'tomato', need: 4, have: 3, reward: 30, done: false },
      { crop: 'pumpkin', need: 3, have: 1, reward: 30, done: false },
      { crop: 'carrot', need: 5, have: 5, reward: 30, done: true },
    ];
    world.plots[13].weed = { age: 4 };
    world.pests.push(
      { kind: 'aphid', x: 420, y: 300, hp: 1, state: 'walk', eatT: 0, target: 10, retarget: 1, wob: 1 },
      { kind: 'slug', x: 760, y: 420, hp: 1, state: 'eat', eatT: 2, target: 22, retarget: 1, wob: 2 },
      { kind: 'crow', x: 900, y: 240, hp: 2, state: 'walk', eatT: 0, target: 7, retarget: 1, wob: 0.5 },
    );
    world.ladybugs.push({ x: 500, y: 380, wob: 1, retarget: 0, target: null });
    world.stats = { planted: 28, harvested: 19, squashed: 12, eaten: 2, weedsPulled: 5, watered: 22 };
    state.mode = 'playing';
    return;
  }
  if (shot === 'pests') {
    lushGarden(world);
    world.day = 3;
    world.dayTime = 55;
    world.score = 520;
    world.coins = 86;
    world.hearts = 3;
    world.weather = 'heat';
    world.plots[9].weed = { age: 8 };
    world.plots[27].weed = { age: 3 };
    const spots = [
      ['aphid', 380, 260, 9], ['aphid', 640, 300, 12], ['slug', 700, 460, 21],
      ['slug', 480, 520, 28], ['crow', 880, 200, 6], ['crow', 1020, 380, 15],
      ['aphid', 560, 420, 20],
    ];
    for (const [kind, x, y, target] of spots) {
      world.pests.push({ kind, x, y, hp: kind === 'crow' ? 2 : 1, state: 'eat', eatT: 1.5, target, retarget: 1, wob: 1 });
    }
    world.stats = { planted: 41, harvested: 30, squashed: 23, eaten: 4, weedsPulled: 9, watered: 35 };
    state.mode = 'playing';
    return;
  }
  if (shot === 'win') {
    lushGarden(world);
    for (let i = 0; i < world.plots.length; i++) {
      if (world.plots[i].crop) world.plots[i].crop.ripe = true;
    }
    world.day = 5;
    world.dayTime = 74;
    world.score = 1250;
    world.coins = 214;
    world.stats = { planted: 63, harvested: 52, squashed: 41, eaten: 3, weedsPulled: 14, watered: 58 };
    // confetti
    for (let i = 0; i < 80; i++) {
      world.particles.push({
        x: 200 + world.rng() * 880, y: 100 + world.rng() * 300,
        vx: (world.rng() - 0.5) * 40, vy: 20 + world.rng() * 40,
        color: ['#ffd21f', '#ff9ec6', '#7dff8a', '#7dd8ff'][i % 4],
        r: 3 + world.rng() * 3, t: 0, life: 3, kind: 'petal',
      });
    }
    state.mode = 'win';
    state.overAt = -10;
    return;
  }
}
