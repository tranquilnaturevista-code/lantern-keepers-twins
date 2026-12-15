// The Lantern Keeper's Twins — game logic.
//
// Three hand-painted pictures (see scenes.js), each with a twin that
// differs in 8, 9 and 10 places. Click either panel where they differ:
// a golden ring marks the find on both pictures at once. Wrong clicks
// cost score and add five seconds; hints are limited and cool down;
// finishing a picture earns one to three stars and unlocks the next.
// Fully keyboard-playable: arrows aim a crosshair, Tab swaps panels,
// Enter marks, H hints, R restarts, M mutes.
//
// Screenshot scenes for the entry dossier are selected with ?shot=
// (cover / market / hint / win): they stage real game states — finds
// marked through the same code path as a click — and freeze the timer,
// so the screenshots are honest renders of play, never mock-ups.

import { SCENES, W, H } from './scenes.js';
import { sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-left'), $('panel-right')];
const canvases = [$('canvas-left'), $('canvas-right')];

const HINTS_PER_PICTURE = 3;
const HINT_COOLDOWN_MS = 20000;
const WRONG_TIME_PENALTY = 5; // seconds added to the clock
const WRONG_SCORE_PENALTY = 40;

const state = {
  level: 0,
  found: new Set(),
  mistakes: 0,
  hintsUsed: 0,
  hintReadyAt: 0,
  startedAt: null, // ms timestamp; null until the first mark attempt
  elapsedBefore: 0, // seconds banked across pauses (overlay, shot mode)
  finished: false,
  unlocked: 1, // how many pictures are open
  stars: [0, 0, 0],
  bestScore: [0, 0, 0],
  aim: { panel: 0, x: W / 2, y: H / 2, visible: false },
  frozen: false, // screenshot staging: timer held still
};

const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;

function elapsedSeconds() {
  if (state.startedAt === null || state.frozen) return state.elapsedBefore;
  return state.elapsedBefore + (performance.now() - state.startedAt) / 1000;
}

function score() {
  const foundPoints = state.found.size * 150;
  const timeCost = Math.floor(elapsedSeconds()) * 2;
  return Math.max(0, foundPoints - timeCost
    - state.mistakes * WRONG_SCORE_PENALTY - state.hintsUsed * 60);
}

function fmtTime(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------
// Painting and HUD
// ---------------------------------------------------------------------

function paintPanels() {
  canvases.forEach((canvas, i) => {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    scene().paint(ctx, i === 1);
  });
}

function renderLevelButtons() {
  const nav = $('levels');
  nav.innerHTML = '';
  SCENES.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-btn' + (i === state.level ? ' active' : '');
    btn.disabled = i >= state.unlocked;
    const stars = state.stars[i] ? ` <span class="stars">${'★'.repeat(state.stars[i])}</span>` : '';
    btn.innerHTML = `${i + 1}. ${s.name}${stars}`;
    btn.addEventListener('click', () => loadLevel(i));
    nav.appendChild(btn);
  });
}

function renderHud() {
  $('scene-name').textContent = scene().name;
  $('scene-keeper').textContent = scene().keeper;
  $('label-left').textContent = scene().name;
  $('label-right').textContent = `${scene().diffs.length} differences`;
  $('remaining').textContent = remaining();
  $('timer').textContent = fmtTime(elapsedSeconds());
  $('score').textContent = score().toLocaleString('en-US');
  const pips = $('pips');
  pips.innerHTML = '';
  scene().diffs.forEach((_, i) => {
    const pip = document.createElement('span');
    pip.className = 'pip' + (state.found.has(i) ? ' found' : '');
    pips.appendChild(pip);
  });
  const hintsLeft = HINTS_PER_PICTURE - state.hintsUsed;
  $('hint-count').textContent = `(${hintsLeft})`;
  $('hint-btn').disabled = hintsLeft <= 0 || state.finished
    || performance.now() < state.hintReadyAt;
}

function setMessage(html) {
  $('message').innerHTML = html;
}

// ---------------------------------------------------------------------
// Markers, mistakes, hints
// ---------------------------------------------------------------------

function placeInPanel(el, panel, x, y, sizePx) {
  el.style.left = `${(x / W) * 100}%`;
  el.style.top = `${(y / H) * 100}%`;
  if (sizePx) {
    el.style.width = `${(sizePx / W) * 100}%`;
    el.style.aspectRatio = '1';
  }
  panel.appendChild(el);
}

function addMarkers(diff) {
  for (const panel of panels) {
    const marker = document.createElement('div');
    marker.className = 'marker';
    placeInPanel(marker, panel, diff.x, diff.y, diff.r * 1.55);
    // The ring's height follows its width via aspect-ratio, but the
    // panel is 4:3, so convert: width% of panel width, height auto.
    marker.style.height = 'auto';
  }
}

function showWrong(panel, x, y) {
  const el = document.createElement('div');
  el.className = 'wrong-x';
  el.textContent = '✕';
  placeInPanel(el, panel, x, y);
  setTimeout(() => el.remove(), 720);
  panel.classList.remove('shake');
  void panel.offsetWidth; // restart the animation
  panel.classList.add('shake');
}

let hintEl = null;
function showHint(diff) {
  clearHint();
  hintEl = document.createElement('div');
  hintEl.className = 'hint-glow';
  // Deliberately imprecise: the glow is centred near, not on, the spot.
  const jx = diff.x + ((diff.x * 7) % 41) - 20;
  const jy = diff.y + ((diff.y * 11) % 41) - 20;
  placeInPanel(hintEl, panels[1], jx, jy, 150);
  setTimeout(clearHint, 3400);
}
function clearHint() {
  if (hintEl) { hintEl.remove(); hintEl = null; }
}

// The heart of the game: a mark attempt at picture coordinates (x, y)
// on either panel. Nearest unfound difference within its radius wins.
function attemptMark(panelIndex, x, y, { staged = false } = {}) {
  if (state.finished) return false;
  if (!staged) { sound.unlock(); sound.startMusic(); }
  if (state.startedAt === null && !state.frozen) state.startedAt = performance.now();

  let best = -1;
  let bestDist = Infinity;
  scene().diffs.forEach((diff, i) => {
    if (state.found.has(i)) return;
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d <= diff.r && d < bestDist) { best = i; bestDist = d; }
  });

  if (best >= 0) {
    state.found.add(best);
    addMarkers(scene().diffs[best]);
    clearHint();
    if (!staged) sound.found(state.found.size - 1);
    const stat = $('stat-remaining');
    stat.classList.remove('pulse');
    void stat.offsetWidth;
    stat.classList.add('pulse');
    if (remaining() === 0) {
      finishPicture();
    } else {
      setMessage(`Found — <b>${scene().diffs[best].label}</b>. `
        + `${remaining()} still hiding.`);
    }
    renderHud();
    return true;
  }

  // Already-found spots are not mistakes; only fresh misses count.
  const already = scene().diffs.some((diff, i) => state.found.has(i)
    && Math.hypot(diff.x - x, diff.y - y) <= diff.r);
  if (!already && !staged) {
    state.mistakes += 1;
    state.elapsedBefore += WRONG_TIME_PENALTY;
    showWrong(panels[panelIndex], x, y);
    sound.wrong();
    setMessage(`Nothing drifted there — <b>+${WRONG_TIME_PENALTY}s</b> on the clock.`);
    renderHud();
  }
  return false;
}

function useHint() {
  const now = performance.now();
  if (state.finished || state.hintsUsed >= HINTS_PER_PICTURE || now < state.hintReadyAt) return;
  const unfound = scene().diffs.filter((_, i) => !state.found.has(i));
  if (!unfound.length) return;
  state.hintsUsed += 1;
  state.hintReadyAt = now + HINT_COOLDOWN_MS;
  // Hint at the difference nearest the picture's centre of mass of the
  // unfound set — helpful without always pointing at the same corner.
  const cx = unfound.reduce((a, d) => a + d.x, 0) / unfound.length;
  const cy = unfound.reduce((a, d) => a + d.y, 0) / unfound.length;
  const target = unfound.reduce((a, d) => (
    Math.hypot(d.x - cx, d.y - cy) < Math.hypot(a.x - cx, a.y - cy) ? d : a));
  showHint(target);
  sound.unlock();
  sound.hint();
  setMessage('The keeper\u2019s lantern glows near one of them\u2026');
  renderHud();
}

// ---------------------------------------------------------------------
// Finishing a picture
// ---------------------------------------------------------------------

function starsFor() {
  const par = scene().diffs.length * 16; // seconds for a brisk solve
  const t = elapsedSeconds();
  let stars = 1;
  if (t <= par * 1.6 && state.mistakes <= 4) stars = 2;
  if (t <= par && state.mistakes <= 1 && state.hintsUsed === 0) stars = 3;
  return stars;
}

function finishPicture() {
  state.finished = true;
  state.elapsedBefore = elapsedSeconds();
  state.startedAt = null;
  const stars = starsFor();
  const finalScore = score() + 300; // completion bonus
  state.stars[state.level] = Math.max(state.stars[state.level], stars);
  state.bestScore[state.level] = Math.max(state.bestScore[state.level], finalScore);
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.level + 2));
  saveProgress();
  if (!state.frozen) sound.complete();
  renderLevelButtons();
  renderHud();

  const isLast = state.level === SCENES.length - 1;
  const totalStars = state.stars.reduce((a, b) => a + b, 0);
  const foundList = scene().diffs.map((d) => `· ${d.label}`).join('<br>');
  $('overlay-card').innerHTML = `
    <h2>${isLast ? 'Every twin reconciled' : 'Picture complete'}</h2>
    <div class="sub">${scene().name} — all ${scene().diffs.length} differences found</div>
    <div class="big-stars">${'★'.repeat(stars)}<span class="dim">${'★'.repeat(3 - stars)}</span></div>
    <div class="rows">
      Time <b>${fmtTime(state.elapsedBefore)}</b> &nbsp;·&nbsp;
      Mistakes <b>${state.mistakes}</b> &nbsp;·&nbsp;
      Hints <b>${state.hintsUsed}</b><br>
      Score <b>${finalScore.toLocaleString('en-US')}</b>
      ${isLast ? `&nbsp;·&nbsp; Campaign stars <b>${totalStars} / 9</b>` : ''}
    </div>
    <div class="found-list">${foundList}</div>
    <div class="buttons">
      ${isLast
        ? '<button class="primary-btn" id="ov-replay" type="button">Play the harbour again</button>'
        : '<button class="primary-btn" id="ov-next" type="button">Next picture →</button>'}
      <button class="ghost-btn" id="ov-again" type="button">Replay this one</button>
    </div>`;
  $('overlay').classList.add('show');
  const next = $('ov-next');
  if (next) next.addEventListener('click', () => loadLevel(state.level + 1));
  const replay = $('ov-replay');
  if (replay) replay.addEventListener('click', () => loadLevel(0));
  $('ov-again').addEventListener('click', () => loadLevel(state.level));
  setMessage(`<b>${scene().name}</b> complete — the twins agree again.`);
}

// ---------------------------------------------------------------------
// Level loading and saved progress
// ---------------------------------------------------------------------

function loadLevel(index) {
  state.level = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintReadyAt = 0;
  state.startedAt = null;
  state.elapsedBefore = 0;
  state.finished = false;
  clearHint();
  for (const panel of panels) {
    panel.querySelectorAll('.marker, .wrong-x, .hint-glow').forEach((el) => el.remove());
  }
  $('overlay').classList.remove('show');
  paintPanels();
  renderLevelButtons();
  renderHud();
  placeCrosshair();
  setMessage(`Two paintings of <b>${scene().name}</b> — `
    + `${scene().diffs.length} details drifted between them. Click where they differ.`);
}

function saveProgress() {
  try {
    localStorage.setItem('lantern-twins', JSON.stringify({
      unlocked: state.unlocked, stars: state.stars, bestScore: state.bestScore,
    }));
  } catch { /* file:// or private mode: progress simply won't persist */ }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem('lantern-twins');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Number.isInteger(data.unlocked)) {
      state.unlocked = Math.min(SCENES.length, Math.max(1, data.unlocked));
    }
    if (Array.isArray(data.stars)) state.stars = data.stars.slice(0, 3);
    if (Array.isArray(data.bestScore)) state.bestScore = data.bestScore.slice(0, 3);
  } catch { /* corrupted save: start fresh */ }
}

// ---------------------------------------------------------------------
// Input: mouse, touch, keyboard crosshair
// ---------------------------------------------------------------------

function panelCoords(panel, clientX, clientY) {
  const rect = panel.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

panels.forEach((panel, i) => {
  panel.addEventListener('pointerdown', (event) => {
    const { x, y } = panelCoords(panel, event.clientX, event.clientY);
    attemptMark(i, x, y);
  });
});

const crosshair = document.createElement('div');
crosshair.id = 'crosshair';
crosshair.innerHTML = '<span class="ring"></span>';

function placeCrosshair() {
  const panel = panels[state.aim.panel];
  if (crosshair.parentElement !== panel) panel.appendChild(crosshair);
  crosshair.style.display = state.aim.visible ? 'block' : 'none';
  crosshair.style.left = `${(state.aim.x / W) * 100}%`;
  crosshair.style.top = `${(state.aim.y / H) * 100}%`;
}

document.addEventListener('keydown', (event) => {
  const key = event.key;
  const step = event.shiftKey ? 26 : 9;
  const aim = state.aim;
  let handled = true;
  if (key === 'ArrowLeft' || key === 'a') aim.x -= step;
  else if (key === 'ArrowRight' || key === 'd') aim.x += step;
  else if (key === 'ArrowUp' || key === 'w') aim.y -= step;
  else if (key === 'ArrowDown' || key === 's') aim.y += step;
  else if (key === 'Tab') aim.panel = 1 - aim.panel;
  else if (key === 'Enter' || key === ' ') {
    if (!$('overlay').classList.contains('show')) attemptMark(aim.panel, aim.x, aim.y);
  } else if (key === 'h' || key === 'H') useHint();
  else if (key === 'r' || key === 'R') loadLevel(state.level);
  else if (key === 'm' || key === 'M') toggleSound();
  else if (key >= '1' && key <= '3') {
    const i = Number(key) - 1;
    if (i < state.unlocked) loadLevel(i);
  } else handled = false;

  if (handled) {
    event.preventDefault();
    aim.x = Math.min(W - 4, Math.max(4, aim.x));
    aim.y = Math.min(H - 4, Math.max(4, aim.y));
    if (key.startsWith('Arrow') || key === 'Tab') aim.visible = true;
    placeCrosshair();
  }
});

function toggleSound() {
  sound.unlock();
  const muted = sound.toggle();
  $('sound-btn').textContent = muted ? 'Sound off' : 'Sound on';
}

$('hint-btn').addEventListener('click', useHint);
$('restart-btn').addEventListener('click', () => loadLevel(state.level));
$('sound-btn').addEventListener('click', toggleSound);

// HUD clock + hint cooldown sweep, four times a second.
setInterval(() => {
  if (state.startedAt !== null && !state.finished) {
    $('timer').textContent = fmtTime(elapsedSeconds());
    $('score').textContent = score().toLocaleString('en-US');
  }
  const now = performance.now();
  const cool = $('hint-cool');
  if (now < state.hintReadyAt) {
    cool.style.transform = `scaleX(${(state.hintReadyAt - now) / HINT_COOLDOWN_MS})`;
    $('hint-btn').disabled = true;
  } else {
    cool.style.transform = 'scaleX(0)';
    if (!state.finished && state.hintsUsed < HINTS_PER_PICTURE) {
      $('hint-btn').disabled = false;
    }
  }
}, 120);

// ---------------------------------------------------------------------
// Screenshot staging (?shot=cover|market|hint|win) and a small test
// handle. Staged finds go through attemptMark itself, so markers, pips,
// counter and message are exactly what a player would see.
// ---------------------------------------------------------------------

function stageShot(name) {
  state.frozen = true;
  state.unlocked = SCENES.length;
  if (name === 'cover') {
    loadLevel(0);
    state.elapsedBefore = 47;
    for (const i of [0, 3, 6]) {
      const d = scene().diffs[i];
      attemptMark(1, d.x, d.y, { staged: true });
    }
    setMessage('Found — <b>the keeper\u2019s flag turned teal</b>. 5 still hiding.');
  } else if (name === 'market') {
    loadLevel(1);
    state.elapsedBefore = 83;
    for (const i of [2, 4, 7]) {
      const d = scene().diffs[i];
      attemptMark(0, d.x, d.y, { staged: true });
    }
    setMessage('Found — <b>the flowers bloomed white</b>. 6 still hiding.');
  } else if (name === 'hint') {
    loadLevel(2);
    state.elapsedBefore = 129;
    for (const i of [1, 3, 5, 8]) {
      const d = scene().diffs[i];
      attemptMark(1, d.x, d.y, { staged: true });
    }
    state.hintsUsed = 1;
    showHint(scene().diffs[7]);
    setMessage('The keeper\u2019s lantern glows near one of them\u2026');
  } else if (name === 'win') {
    loadLevel(0);
    state.elapsedBefore = 96;
    state.mistakes = 1;
    for (const d of [...scene().diffs]) attemptMark(0, d.x, d.y, { staged: true });
  }
  renderLevelButtons();
  renderHud();
  window.__shotReady = true;
}

loadProgress();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else loadLevel(0);

// Test handle: lets a headless playtest read state and click true
// difference coordinates through the real pointer path.
window.__twins = {
  state: () => ({
    level: state.level,
    found: state.found.size,
    remaining: remaining(),
    mistakes: state.mistakes,
    finished: state.finished,
    score: score(),
    diffs: scene().diffs.map((d) => ({ x: d.x / W, y: d.y / H, label: d.label })),
  }),
};
