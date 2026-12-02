// Bloom Battle — all drawing: sky, garden, plants, pests, HUD, panels,
// toolbar, title / pause / game-over / win screens. One clear job: pixels.
import { CANVAS, CROPS, CROP_ORDER, DAY_LENGTH, GRID, MAX_DAY, PESTS, TOOLS, TOOLBAR } from './config.js';
import { dayProgress, plotCenter } from './world.js';

const TOOLBAR_ITEMS = [
  ...CROP_ORDER.map((t) => ({ kind: 'seed', id: t })),
  ...['water', 'fertilizer', 'sprinkler', 'scarecrow', 'ladybug'].map((t) => ({ kind: 'tool', id: t })),
];

export function toolbarLayout() {
  const w = 124, h = 96, gap = 10;
  const total = TOOLBAR_ITEMS.length * w + (TOOLBAR_ITEMS.length - 1) * gap;
  const x0 = (CANVAS.w - total) / 2;
  return TOOLBAR_ITEMS.map((it, i) => ({ ...it, x: x0 + i * (w + gap), y: TOOLBAR.y + 16, w, h }));
}

export function toolbarHit(x, y) {
  for (const it of toolbarLayout()) {
    if (x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) return it.id;
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function heart(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 16, s / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -5);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function coinIcon(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd21f';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#c89300';
  ctx.stroke();
  ctx.fillStyle = '#c89300';
  ctx.font = `bold ${Math.round(r * 1.1)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C', x, y + 1);
}

// --- plants ---

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, type, cx, cy, growth, ripe, moisture, t, rngPhase) {
  const def = CROPS[type];
  const droop = moisture < 0.25 ? 0.5 : 0;
  const sway = Math.sin(t * 1.4 + rngPhase) * 3;
  ctx.save();
  ctx.translate(cx + sway * 0.3, cy);
  if (type === 'carrot') {
    const s = ripe ? 1.25 : 0.6 + growth * 0.5;
    ctx.fillStyle = '#3fae4a';
    drawLeaf(ctx, 0, -14 * s, 20 * s, -0.5 - droop, '#3fae4a');
    drawLeaf(ctx, 0, -14 * s, 20 * s, 0.5 + droop, '#57c465');
    drawLeaf(ctx, 0, -16 * s, 18 * s, 0, '#2f9e44');
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.moveTo(-7 * s, -8);
    ctx.lineTo(7 * s, -8);
    ctx.lineTo(0, 14 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(-4 * s, -6, 2.5 * s, 10 * s);
  } else if (type === 'tomato') {
    const s = 0.55 + growth * 0.55;
    ctx.fillStyle = '#2f9e44';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + rngPhase;
      drawLeaf(ctx, Math.cos(a) * 10 * s, -6 + Math.sin(a) * 6 * s, 18 * s, a, i % 2 ? '#2f9e44' : '#3fae4a');
    }
    const n = ripe ? 3 : growth > 0.6 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const fx = (i - 1) * 13 * s, fy = -4 - (i % 2) * 8 * s;
      ctx.beginPath();
      ctx.arc(fx, fy, (ripe ? 9 : 6) * s, 0, Math.PI * 2);
      ctx.fillStyle = ripe ? def.color : '#7ec850';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath();
      ctx.arc(fx - 2.5 * s, fy - 2.5 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'pumpkin') {
    const s = ripe ? 1.15 : 0.5 + growth * 0.5;
    ctx.fillStyle = '#2b8a3e';
    drawLeaf(ctx, -14 * s, -8, 16 * s, -0.9, '#2b8a3e');
    drawLeaf(ctx, 14 * s, -8, 16 * s, 0.9, '#3fae4a');
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.ellipse(0, 4, 24 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d96a00';
    ctx.lineWidth = 2;
    for (const off of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.ellipse(off * s, 4, 5 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(-2, -14 * s, 4, 8 * s);
  } else if (type === 'sunflower') {
    const s = 0.6 + growth * 0.55;
    const h = 34 * s;
    ctx.strokeStyle = '#2f9e44';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(4, -h / 2, 0, -h);
    ctx.stroke();
    drawLeaf(ctx, -4, -h * 0.5, 14 * s, -0.8, '#3fae4a');
    const hx = 0, hy = -h;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.ellipse(hx + Math.cos(a) * 13 * s, hy + Math.sin(a) * 13 * s, 7 * s, 3.4 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(hx, hy, (ripe ? 10 : 8) * s, 0, Math.PI * 2);
    ctx.fillStyle = '#6b4423';
    ctx.fill();
    ctx.fillStyle = '#ffd21f';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.arc(hx + Math.cos(a) * 4 * s, hy + Math.sin(a) * 4 * s, 1.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    if (ripe) {
      ctx.fillStyle = 'rgba(255,240,150,.8)';
      ctx.beginPath();
      ctx.arc(hx, hy, 15 * s + Math.sin(t * 3) * 2, 0, Math.PI * 2);
      ctx.globalAlpha = 0.25;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

// --- pests ---

function drawPest(ctx, pest, t) {
  const def = PESTS[pest.kind];
  ctx.save();
  ctx.translate(pest.x, pest.y + Math.sin(pest.wob) * 1.5);
  if (pest.state === 'eat') ctx.rotate(Math.sin(t * 14) * 0.08);
  if (pest.kind === 'aphid') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a7a26';
    ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 4, -5); ctx.lineTo(s * 7, -11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 6, 0); ctx.lineTo(s * 11, 2); ctx.stroke();
    }
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(5, -2, 1.4, 0, Math.PI * 2); ctx.fill();
  } else if (pest.kind === 'slug') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a1887f';
    ctx.beginPath();
    ctx.ellipse(-2, -2, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6d4c41';
    ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(8 + s * 2, -6); ctx.lineTo(10 + s * 3, -13); ctx.stroke();
    }
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(10, -13, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -13, 1.6, 0, Math.PI * 2); ctx.fill();
  } else if (pest.kind === 'crow') {
    const flap = Math.sin(t * 10 + pest.wob) * 0.5;
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(-4, -4);
    ctx.rotate(-0.5 - flap * 0.4);
    ctx.beginPath();
    ctx.ellipse(-6, 0, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3a3f47';
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(11, -5, 6, 0, Math.PI * 2);
    ctx.fillStyle = def.color;
    ctx.fill();
    ctx.fillStyle = '#ffb300';
    ctx.beginPath();
    ctx.moveTo(16, -6); ctx.lineTo(23, -4); ctx.lineTo(16, -2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(12, -7, 1.8, 0, Math.PI * 2); ctx.fill();
    if (pest.hp > 1) {
      ctx.fillStyle = '#ff5a5a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('x2', 0, -18);
    }
  }
  ctx.restore();
}

function drawLadybug(ctx, bug, t) {
  ctx.save();
  ctx.translate(bug.x, bug.y);
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#e8392e';
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
  ctx.fillStyle = '#222';
  for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawBee(ctx, bee, t) {
  const x = bee.cx + Math.cos(t * bee.sp + bee.ph) * bee.rx;
  const y = bee.cy + Math.sin(t * bee.sp * 1.3 + bee.ph) * bee.ry;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ctx.beginPath();
  ctx.ellipse(-2, -6, 5, 2.5, -0.5 + Math.sin(t * 30) * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd21f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(-2, -4, 2, 8);
  ctx.fillRect(2, -4, 2, 8);
  ctx.restore();
}

function drawButterfly(ctx, bf, t) {
  const x = bf.cx + Math.cos(t * bf.sp + bf.ph) * bf.rx;
  const y = bf.cy + Math.sin(t * bf.sp * 0.8 + bf.ph) * bf.ry;
  const flap = Math.sin(t * 12 + bf.ph) * 0.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = bf.color;
  ctx.save(); ctx.rotate(-0.4 - flap); ctx.beginPath(); ctx.ellipse(-4, -2, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.rotate(0.4 + flap); ctx.beginPath(); ctx.ellipse(4, -2, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#333';
  ctx.fillRect(-1, -4, 2, 8);
  ctx.restore();
}

// --- main draw ---

export function draw(ctx, state) {
  const { world } = state;
  const t = state.time;
  ctx.save();
  if (world.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawSky(ctx, state);
  drawGarden(ctx, state);
  drawPanels(ctx, state);
  drawHUD(ctx, state);
  drawToolbar(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'paused') drawPaused(ctx, state);
  if (state.mode === 'over') drawEnd(ctx, state, false);
  if (state.mode === 'win') drawEnd(ctx, state, true);
  drawToast(ctx, state);
  ctx.restore();
}

function drawSky(ctx, state) {
  const { world } = state;
  const prog = dayProgress(world);
  const dayFrac = (world.day - 1 + prog) / MAX_DAY;
  const top = prog < 0.85 ? '#7ec8f2' : '#ff9e7a';
  const bot = prog < 0.85 ? '#d8f3c8' : '#ffd9a0';
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS.w, 640);

  // sun arcs across the sky through the day
  const sunX = 120 + prog * 1040;
  const sunY = 92 - Math.sin(prog * Math.PI) * 46;
  ctx.fillStyle = '#ffdf3d';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,223,61,.35)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 42 + Math.sin(state.time * 2) * 2, 0, Math.PI * 2); ctx.fill();

  // clouds
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  for (const c of state.clouds) {
    const cx = ((c.x + state.time * c.sp) % 1400) - 60;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, 46, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 28, c.y + 4, 34, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 28, c.y + 5, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // rain streaks
  if (world.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,180,255,.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i++) {
      const rx = (i * 97 + state.time * 300) % 1300;
      const ry = (i * 53 + state.time * 520) % 640;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }
  // heatwave shimmer tint
  if (world.weather === 'heat') {
    ctx.fillStyle = 'rgba(255,120,40,.07)';
    ctx.fillRect(0, 0, CANVAS.w, 640);
  }
  // dusk tint late in the day
  if (prog > 0.85) {
    ctx.fillStyle = `rgba(80,40,120,${(prog - 0.85) * 1.2})`;
    ctx.fillRect(0, 0, CANVAS.w, 640);
  }
}

function drawGarden(ctx, state) {
  const { world } = state;
  const t = state.time;

  // lawn
  ctx.fillStyle = '#69b455';
  ctx.fillRect(0, 100, CANVAS.w, 548);
  ctx.fillStyle = '#5da84e';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 137) % 1280, gy = 120 + ((i * 89) % 480);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // fence
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 6;
  ctx.strokeRect(196, 104, 892, 532);
  ctx.fillStyle = '#a06a33';
  for (let x = 196; x <= 1088; x += 74) {
    ctx.fillRect(x - 3, 96, 7, 20);
    ctx.fillRect(x - 3, 624, 7, 20);
  }

  // plots
  for (let i = 0; i < world.plots.length; i++) {
    const p = world.plots[i];
    const c = plotCenter(i);
    const hover = state.hover.plot === i && state.mode === 'playing';
    ctx.save();
    if (p.flash > 0) ctx.globalAlpha = 0.6 + p.flash * 0.4;
    rr(ctx, c.x - GRID.plotW / 2, c.y - GRID.plotH / 2, GRID.plotW, GRID.plotH, 12);
    ctx.fillStyle = p.wet > 0.4 ? '#5d3a1e' : '#7a4a26';
    ctx.fill();
    if (hover) {
      ctx.strokeStyle = '#ffe27a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // soil dots
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    for (let d = 0; d < 5; d++) {
      ctx.beginPath();
      ctx.arc(c.x - 36 + d * 18, c.y + 30 - (d % 2) * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (p.crop) {
      drawPlant(ctx, p.crop.type, c.x, c.y + 18, p.crop.growth, p.crop.ripe, p.crop.moisture, t, i * 1.7);
      if (p.crop.ripe) {
        ctx.fillStyle = '#ffe27a';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        const bob = Math.sin(t * 4 + i) * 3;
        ctx.fillText('★', c.x + 34, c.y - 34 + bob);
      } else if (p.crop.moisture < 0.25) {
        // thirsty marker
        ctx.fillStyle = '#5ec8f2';
        ctx.beginPath();
        ctx.arc(c.x + 36, c.y - 30, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', c.x + 36, c.y - 26);
      }
    }
    if (p.weed) {
      ctx.strokeStyle = '#2f7a26';
      ctx.lineWidth = 3;
      for (const a of [-0.6, 0, 0.6]) {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y + 20);
        ctx.quadraticCurveTo(c.x + Math.sin(a) * 12, c.y - 6, c.x + Math.sin(a) * 18, c.y - 22 - (p.weed.age % 3) * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WEED!', c.x, c.y - 34);
    }
    if (p.item === 'sprinkler') {
      ctx.fillStyle = '#8d9aa5';
      ctx.beginPath(); ctx.arc(c.x, c.y + 10, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5ec8f2';
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2 + t * 2;
        ctx.beginPath();
        ctx.arc(c.x + Math.cos(ang) * 16, c.y + 10 + Math.sin(ang) * 10, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (p.item === 'scarecrow') {
      ctx.strokeStyle = '#6d4c41';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(c.x, c.y + 24); ctx.lineTo(c.x, c.y - 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c.x - 18, c.y - 8); ctx.lineTo(c.x + 18, c.y - 8); ctx.stroke();
      ctx.fillStyle = '#ffb300';
      ctx.beginPath(); ctx.arc(c.x, c.y - 28, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8392e';
      ctx.beginPath(); ctx.moveTo(c.x - 16, c.y - 10); ctx.lineTo(c.x + 16, c.y - 10); ctx.lineTo(c.x, c.y + 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a4a26';
      ctx.fillRect(c.x - 12, c.y - 38, 24, 4);
    }
  }

  // ladybugs, pests, bees, butterflies
  for (const bug of world.ladybugs) drawLadybug(ctx, bug, t);
  for (const pest of world.pests) drawPest(ctx, pest, t);
  for (const bee of state.bees) drawBee(ctx, bee, t);
  for (const bf of state.butterflies) drawButterfly(ctx, bf, t);

  // particles
  for (const pt of world.particles) {
    const a = 1 - pt.t / pt.life;
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    if (pt.kind === 'petal') {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.t * 5);
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.r, pt.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // floating texts
  for (const f of world.floats) {
    const a = 1 - f.t / f.life;
    ctx.globalAlpha = a;
    ctx.fillStyle = f.color;
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y - f.t * 34);
    ctx.fillText(f.text, f.x, f.y - f.t * 34);
  }
  ctx.globalAlpha = 1;

  // hover tooltip for a plot
  if (state.mode === 'playing' && state.hover.plot >= 0) {
    const p = world.plots[state.hover.plot];
    const c = plotCenter(state.hover.plot);
    let label = '';
    if (p.weed) label = 'Weed! Click to pull it.';
    else if (p.crop && p.crop.ripe) label = `${CROPS[p.crop.type].name} is RIPE — click to harvest!`;
    else if (p.crop) label = `${CROPS[p.crop.type].name} growing ${Math.round(p.crop.growth * 100)}%` + (p.crop.moisture < 0.25 ? ' — THIRSTY, click to water' : '');
    else if (p.item) label = p.item === 'sprinkler' ? 'Sprinkler — auto-waters nearby' : 'Scarecrow — crows stay away';
    else label = `Empty soil — plant ${CROPS[state.selectedSeed] ? CROPS[state.selectedSeed].name : 'a seed'} (click)`;
    if (label) {
      ctx.font = '13px sans-serif';
      const w = ctx.measureText(label).width + 20;
      const tx = Math.max(200, Math.min(1080 - w, c.x - w / 2));
      rr(ctx, tx, c.y - 72, w, 26, 8);
      ctx.fillStyle = 'rgba(20,30,15,.88)';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx + w / 2, c.y - 59);
      ctx.textBaseline = 'alphabetic';
    }
  }
}

function drawHUD(ctx, state) {
  const { world } = state;
  ctx.fillStyle = 'rgba(24,42,20,.92)';
  ctx.fillRect(0, 0, CANVAS.w, 100);
  ctx.fillStyle = '#7dff8a';
  ctx.fillRect(0, 100, CANVAS.w, 4);

  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  // little sunflower mark, then the title
  ctx.save();
  ctx.translate(38, 34);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.fillStyle = '#ffd21f';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 11, Math.sin(a) * 11, 6, 3, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#6b4423';
  ctx.fill();
  ctx.restore();
  ctx.fillText('BLOOM BATTLE', 58, 42);
  ctx.fillStyle = '#bfe8b0';
  ctx.font = '15px sans-serif';
  ctx.fillText('Plant • Water • Harvest • Squash the pests!', 20, 68);

  // score
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SCORE', 330, 30);
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(world.score), 330, 64);

  // coins
  coinIcon(ctx, 500, 48, 15);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(world.coins), 522, 57);

  // hearts
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('GARDEN', 640, 30);
  for (let i = 0; i < 5; i++) {
    heart(ctx, 656 + i * 26, 50, 20, i < world.hearts ? '#ff5a6e' : 'rgba(255,255,255,.18)');
  }

  // day + progress
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`DAY ${world.day} / ${MAX_DAY}`, 800, 30);
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  rr(ctx, 800, 40, 170, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffb300';
  rr(ctx, 800, 40, 170 * dayProgress(world), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#bfe8b0';
  ctx.font = '13px sans-serif';
  ctx.fillText(`${Math.ceil(DAY_LENGTH - world.dayTime)}s left today`, 800, 74);

  // weather
  const wlabel = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain', heat: 'Heatwave!' }[world.weather];
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(wlabel, 1010, 40);
  ctx.fillStyle = '#bfe8b0';
  ctx.font = '13px sans-serif';
  ctx.fillText(world.weather === 'rain' ? 'Free watering!' : world.weather === 'heat' ? 'Plants dry fast!' : world.weather === 'cloudy' ? 'Slow drying' : 'A fine day', 1010, 64);

  // combo (bottom-right, clear of the weather label above it)
  if (world.combo >= 2) {
    ctx.fillStyle = '#ff9ec6';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`COMBO x${1 + Math.min(world.combo, 4) * 0.25}  (${world.combo} chain)`, 1260, 88);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#8fae86';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('M mute • P pause • R restart', 1260, 88);
    ctx.textAlign = 'left';
  }
}

function drawPanels(ctx, state) {
  const { world } = state;
  // left: orders
  ctx.fillStyle = 'rgba(24,42,20,.88)';
  rr(ctx, 12, 118, 186, 240, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("TODAY'S ORDERS", 24, 144);
  let y = 172;
  for (const o of world.orders) {
    ctx.fillStyle = o.done ? '#7dff8a' : '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`${o.done ? '✓' : '•'} ${CROPS[o.crop].name} ${o.have}/${o.need}`, 24, y);
    ctx.fillStyle = o.done ? '#7dff8a' : '#ffd21f';
    ctx.font = '12px sans-serif';
    ctx.fillText(`reward ${o.reward} coins`, 24, y + 16);
    y += 46;
  }
  ctx.fillStyle = '#8fae86';
  ctx.font = '12px sans-serif';
  ctx.fillText('Finish orders for', 24, y + 6);
  ctx.fillText('bonus coins + score!', 24, y + 22);

  // left bottom: tips
  const tips = [
    'Sunflowers pay rent: +1 coin every 5s when ripe.',
    'Ripe sunflowers make nearby crops grow 20% faster.',
    'Sprinklers water their whole 3x3 patch for free.',
    'Scarecrows keep crows 2 plots away.',
    'Ladybugs hunt aphids on their own.',
    'Harvest fast to build a combo — up to +100% value!',
    'Weeds choke crops: pull them before 15 seconds!',
    'Rain waters everything for free. Enjoy it.',
  ];
  const tip = tips[((Math.floor(state.time / 8) % tips.length) + tips.length) % tips.length];
  ctx.fillStyle = 'rgba(24,42,20,.88)';
  rr(ctx, 12, 372, 186, 110, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('GARDENER’S TIP', 24, 396);
  ctx.fillStyle = '#d8f3c8';
  ctx.font = '13px sans-serif';
  wrapText(ctx, tip, 24, 416, 162, 17);

  // right: pest watch
  ctx.fillStyle = 'rgba(24,42,20,.88)';
  rr(ctx, 1096, 118, 172, 150, 12);
  ctx.fill();
  ctx.fillStyle = '#ff9e9e';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('PEST WATCH', 1108, 144);
  const counts = { aphid: 0, slug: 0, crow: 0 };
  for (const p of world.pests) counts[p.kind]++;
  let py = 170;
  for (const [kind, n] of Object.entries(counts)) {
    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${PESTS[kind].name}s: ${n}`, 1108, py);
    py += 24;
  }
  ctx.fillStyle = '#8fae86';
  ctx.font = '12px sans-serif';
  ctx.fillText('Click a pest to squash it!', 1108, py + 8);
  ctx.fillText('Crows take 2 clicks.', 1108, py + 24);

  // right bottom: stats
  ctx.fillStyle = 'rgba(24,42,20,.88)';
  rr(ctx, 1096, 282, 172, 200, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('HARVEST LOG', 1108, 308);
  const s = world.stats;
  const lines = [
    `Planted: ${s.planted}`,
    `Harvested: ${s.harvested}`,
    `Pests squashed: ${s.squashed}`,
    `Crops lost: ${s.eaten}`,
    `Weeds pulled: ${s.weedsPulled}`,
    `Watered: ${s.watered}`,
  ];
  ctx.fillStyle = '#d8f3c8';
  ctx.font = '14px sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, 1108, 334 + i * 24));
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawToolbar(ctx, state) {
  const { world } = state;
  ctx.fillStyle = 'rgba(24,42,20,.94)';
  ctx.fillRect(0, TOOLBAR.y, CANVAS.w, TOOLBAR.h);
  ctx.fillStyle = '#7dff8a';
  ctx.fillRect(0, TOOLBAR.y, CANVAS.w, 3);
  ctx.fillStyle = '#bfe8b0';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CLICK A SEED OR TOOL, THEN CLICK A PLOT  •  click a pest to squash it  •  ripe crops sparkle ★', 24, TOOLBAR.y + 13);

  for (const it of toolbarLayout()) {
    const selected = state.selected === it.id;
    const isSeed = it.kind === 'seed';
    const def = isSeed ? CROPS[it.id] : TOOLS[it.id];
    const afford = world.coins >= def.cost;
    ctx.save();
    rr(ctx, it.x, it.y, it.w, it.h, 10);
    ctx.fillStyle = selected ? '#2f6b2f' : 'rgba(255,255,255,.08)';
    ctx.fill();
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeStyle = selected ? '#ffd21f' : 'rgba(255,255,255,.25)';
    ctx.stroke();
    if (!afford && def.cost > 0) ctx.globalAlpha = 0.45;

    // icon (drawn shapes only — no emoji, so headless renders stay clean)
    if (isSeed) {
      drawPlant(ctx, it.id, it.x + it.w / 2, it.y + 52, 1, true, 1, state.time, it.x);
    } else if (it.id === 'water') {
      ctx.fillStyle = '#5ec8f2';
      ctx.beginPath();
      ctx.arc(it.x + it.w / 2, it.y + 46, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(it.x + it.w / 2 - 10, it.y + 44);
      ctx.lineTo(it.x + it.w / 2, it.y + 24);
      ctx.lineTo(it.x + it.w / 2 + 10, it.y + 44);
      ctx.closePath();
      ctx.fill();
    } else if (it.id === 'fertilizer') {
      ctx.fillStyle = '#c8ff5e';
      ctx.beginPath();
      const fx = it.x + it.w / 2, fy = it.y + 44;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + Math.cos(a) * 16, fy + Math.sin(a) * 16);
        ctx.lineTo(fx + Math.cos(a + 0.8) * 6, fy + Math.sin(a + 0.8) * 6);
      }
      ctx.fill();
    } else if (it.id === 'sprinkler') {
      ctx.fillStyle = '#8d9aa5';
      ctx.beginPath(); ctx.arc(it.x + it.w / 2, it.y + 46, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5ec8f2';
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2 + state.time * 2;
        ctx.beginPath();
        ctx.arc(it.x + it.w / 2 + Math.cos(ang) * 17, it.y + 46 + Math.sin(ang) * 11, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (it.id === 'scarecrow') {
      const sx = it.x + it.w / 2, sy = it.y + 44;
      ctx.strokeStyle = '#6d4c41';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, sy + 16); ctx.lineTo(sx, sy - 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx - 13, sy - 2); ctx.lineTo(sx + 13, sy - 2); ctx.stroke();
      ctx.fillStyle = '#ffb300';
      ctx.beginPath(); ctx.arc(sx, sy - 16, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8392e';
      ctx.beginPath(); ctx.moveTo(sx - 12, sy - 4); ctx.lineTo(sx + 12, sy - 4); ctx.lineTo(sx, sy + 12); ctx.closePath(); ctx.fill();
    } else if (it.id === 'ladybug') {
      drawLadybug(ctx, { x: it.x + it.w / 2, y: it.y + 44 }, state.time);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(def.name, it.x + it.w / 2, it.y + 76);
    ctx.fillStyle = afford || def.cost === 0 ? '#ffd21f' : '#ff7a7a';
    ctx.font = '12px sans-serif';
    ctx.fillText(def.cost === 0 ? 'FREE' : `${def.cost} coins  [${def.key}]`, it.x + it.w / 2, it.y + 90);
    ctx.restore();
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,10,.55)';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 84px sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,.55)';
  ctx.lineWidth = 8;
  ctx.strokeText('BLOOM BATTLE', 640, 250);
  ctx.fillText('BLOOM BATTLE', 640, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Garden Guardians', 640, 300);
  ctx.fillStyle = '#d8f3c8';
  ctx.font = '19px sans-serif';
  ctx.fillText('Plant seeds, water them, harvest the ripe ones —', 640, 350);
  ctx.fillText('and squash every aphid, slug and crow before they eat your garden.', 640, 378);
  ctx.fillText('Survive all 5 days to win the Harvest Festival!', 640, 406);
  const pulse = 0.65 + Math.sin(state.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('— CLICK TO START —', 640, 480);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#bfe8b0';
  ctx.font = '15px sans-serif';
  ctx.fillText('Mouse: everything  •  Keys 1–4 seeds, 5–9 tools  •  M mute  •  P pause', 640, 530);
  ctx.fillText('Best score this session: ' + state.best, 640, 556);
  ctx.textAlign = 'left';
}

function drawPaused(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,10,.6)';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('PAUSED', 640, 380);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#d8f3c8';
  ctx.fillText('Press P to keep gardening', 640, 420);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, state, won) {
  const { world } = state;
  ctx.fillStyle = won ? 'rgba(20,50,15,.72)' : 'rgba(40,10,10,.72)';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffd21f' : '#ff7a7a';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(won ? 'HARVEST FESTIVAL!' : 'THE GARDEN FELL', 640, 240);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText(
    won ? 'Five days of sun, rain and very rude crows — you made it!' : 'The pests ate the last of your garden. The soil remembers you.',
    640, 290,
  );
  ctx.fillStyle = '#bfe8b0';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('FINAL SCORE', 640, 360);
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(String(world.score), 640, 450);
  const s = world.stats;
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText(
    `Days survived: ${won ? MAX_DAY : world.day} / ${MAX_DAY}    •    Harvested: ${s.harvested}    •    Pests squashed: ${s.squashed}    •    Crops lost: ${s.eaten}`,
    640, 510,
  );
  ctx.fillText(`Coins banked: ${world.coins}    •    Orders finished: ${world.orders.filter((o) => o.done).length} / ${world.orders.length}`, 640, 544);
  const pulse = 0.65 + Math.sin(state.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd21f';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Press R or CLICK to play again', 640, 610);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawToast(ctx, state) {
  if (!state.toast || state.toast.t <= 0) return;
  const a = Math.min(1, state.toast.t);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = 'bold 20px sans-serif';
  const w = ctx.measureText(state.toast.text).width + 36;
  rr(ctx, 640 - w / 2, 116, w, 38, 10);
  ctx.fillStyle = 'rgba(20,30,15,.9)';
  ctx.fill();
  ctx.fillStyle = '#ffd21f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, 640, 136);
  ctx.restore();
}
