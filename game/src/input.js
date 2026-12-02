// Bloom Battle — mouse + keyboard input, translated into game actions.
// One clear job: turn raw events into calls on the state.
import { plotAt } from './world.js';
import { toolbarHit } from './render.js';

export function attachInput(canvas, state, actions) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    state.hover.x = p.x;
    state.hover.y = p.y;
    state.hover.plot = plotAt(p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    state.hover.plot = -1;
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    actions.onClick(p.x, p.y);
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    actions.onRightClick();
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'm') { actions.onMute(); return; }
    if (k === 'p') { actions.onPause(); return; }
    if (k === 'r') { actions.onRestart(); return; }
    if (k === 'escape') { actions.onRightClick(); return; }
    if (state.mode !== 'playing') return;
    const seedByKey = { 1: 'carrot', 2: 'tomato', 3: 'pumpkin', 4: 'sunflower' };
    const toolByKey = { 5: 'water', 6: 'fertilizer', 7: 'sprinkler', 8: 'scarecrow', 9: 'ladybug' };
    if (seedByKey[k]) actions.onSelect(seedByKey[k]);
    else if (toolByKey[k]) actions.onSelect(toolByKey[k]);
  });
}

export function toolbarSelectionAt(x, y) {
  return toolbarHit(x, y);
}
