// Captain Wren's Tidepool Observatory — a spot-the-difference patrol.
// Six harbour scenes, eight differences each (48 in all), three hint
// lanterns per scene (18 in all), twelve feats, Timed and Zen modes.
// The pictures are painted procedurally in draw.js; this file owns the
// game state, clicking, scoring, timer, hints, overlays and sound.

import { SCENES, PANEL_W, PANEL_H, paintScene } from './draw.js';

const $ = (id) => document.getElementById(id);
const panelA = $('panelA');
const panelB = $('panelB');
const ctxA = panelA.getContext('2d');
const ctxB = panelB.getContext('2d');

const SECONDS_PER_SCENE = 240;
const POINTS_FIND = 100;
const PENALTY_WRONG = 15;
const HINTS_PER_SCENE = 3;

const FEATS = [
  { id: 'first-find', name: 'First Light', how: 'Find your first difference' },
  { id: 'scene-clear', name: 'Scene Swept', how: 'Clear any one scene' },
  { id: 'no-hint-scene', name: 'Lantern Unlit', how: 'Clear a scene without a hint' },
  { id: 'flawless-scene', name: 'Steady Eye', how: 'Clear a scene with no wrong clicks' },
  { id: 'halfway', name: 'Half the Harbour', how: 'Find 24 of the 48 differences' },
  { id: 'cat-spotter', name: 'Biscuit Watch', how: 'Spot every difference involving Biscuit the cat' },
  { id: 'swift', name: 'Before the Ferry', how: 'Clear a timed scene with 2:00 or more to spare' },
  { id: 'streak-5', name: 'On a Roll', how: 'Find 5 differences in a row without a miss' },
  { id: 'all-scenes', name: 'Dawn Patrol', how: 'Clear all 6 harbour scenes' },
  { id: 'all-diffs', name: 'Eagle of the Observatory', how: 'Find all 48 differences' },
  { id: 'score-4000', name: 'Harbour Legend', how: 'Reach a score of 4,000' },
  { id: 'zen-master', name: 'Zen Keeper', how: 'Clear a scene in Zen mode' },
];

const state = {
  scene: 0,
  found: SCENES.map(() => new Set()),
  hintsLeft: SCENES.map(() => HINTS_PER_SCENE),
  hintUsed: SCENES.map(() => false),
  wrongInScene: SCENES.map(() => 0),
  cleared: SCENES.map(() => false),
  score: 0,
  clicks: 0,
  correctClicks: 0,
  streak: 0,
  bestStreak: 0,
  catFound: 0,
  mode: 'timed',
  muted: false,
  secondsLeft: SECONDS_PER_SCENE,
  timerRunning: true,
  hintTarget: null,
  hintUntil: 0,
  wrongMark: null,
  feats: new Set(),
  startedAt: Date.now(),
};

const totalFound = () => state.found.reduce((n, s) => n + s.size, 0);
const scene = () => SCENES[state.scene];
const sceneFound = () => state.found[state.scene];

// ------------------------------------------------------------------- sound
let audioCtx = null;
function beep(freq, dur = 0.14, type = 'sine', gain = 0.05) {
  if (state.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch { /* sound is a garnish, never a blocker */ }
}
const sndFind = () => { beep(880, 0.16); setTimeout(() => beep(1318, 0.2), 90); };
const sndWrong = () => beep(196, 0.18, 'triangle', 0.045);
const sndClear = () => [659, 880, 1108, 1318].forEach((f, i) => setTimeout(() => beep(f, 0.24), i * 120));

// ------------------------------------------------------------------ render
function drawMarkers(g, now) {
  for (const diff of scene().diffs) {
    if (!sceneFound().has(diff.id)) continue;
    g.strokeStyle = '#2ee66b';
    g.lineWidth = 4;
    g.beginPath(); g.arc(diff.x, diff.y, diff.r * 0.82, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.lineWidth = 1.6;
    g.beginPath(); g.arc(diff.x, diff.y, diff.r * 0.82 + 3.5, 0, Math.PI * 2); g.stroke();
    const bx = diff.x + diff.r * 0.58;
    const by = diff.y - diff.r * 0.58;
    g.fillStyle = '#1d9e4b';
    g.beginPath(); g.arc(bx, by, 10, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(bx - 4.5, by); g.lineTo(bx - 1.2, by + 3.6); g.lineTo(bx + 5, by - 3.8);
    g.stroke();
  }
  if (state.hintTarget && now < state.hintUntil) {
    const d = state.hintTarget;
    const pulse = 1 + Math.sin(now / 160) * 0.16;
    g.strokeStyle = '#ffd23d';
    g.lineWidth = 4.5;
    g.setLineDash([9, 7]);
    g.beginPath(); g.arc(d.x, d.y, d.r * 1.05 * pulse, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(255,210,61,.16)';
    g.beginPath(); g.arc(d.x, d.y, d.r * 1.05 * pulse, 0, Math.PI * 2); g.fill();
  }
  if (state.wrongMark && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    g.strokeStyle = '#ff5a5a'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 11, y - 11); g.lineTo(x + 11, y + 11);
    g.moveTo(x + 11, y - 11); g.lineTo(x - 11, y + 11);
    g.stroke();
  }
}

function render(now = performance.now()) {
  paintScene(ctxA, state.scene, false);
  paintScene(ctxB, state.scene, true);
  drawMarkers(ctxA, now);
  drawMarkers(ctxB, now);
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function refreshHud() {
  const found = sceneFound().size;
  $('sceneName').textContent = `${state.scene + 1} · ${scene().name}`;
  $('sceneNote').textContent = scene().note;
  $('counter').textContent = `${found} of 8 found · ${8 - found} remain`;
  $('score').textContent = state.score.toLocaleString('en-US');
  $('hints').textContent = `🏮 ${state.hintsLeft[state.scene]}`;
  $('hintBtn').disabled = state.hintsLeft[state.scene] <= 0 || found >= 8;
  $('timerLab').textContent = state.mode === 'zen' ? 'Zen mode' : 'Time left';
  $('timer').textContent = state.mode === 'zen' ? '∞' : fmtTime(Math.max(0, state.secondsLeft));
  $('timer').style.color = state.mode === 'timed' && state.secondsLeft <= 30 ? '#ff8a8a' : '';
  $('progressBar').style.width = `${(totalFound() / 48) * 100}%`;
  $('modeBtn').textContent = `Mode: ${state.mode === 'timed' ? 'Timed' : 'Zen'}`;
  $('muteBtn').textContent = state.muted ? '🔇 Muted' : '🔊 Sound';
  document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.className = 'dot' + (i === state.scene ? ' now' : state.cleared[i] ? ' done' : '');
    dot.textContent = state.cleared[i] && i !== state.scene ? '✓' : String(i + 1);
  });
  $('status').textContent =
    `${scene().name}: ${found} of 8 differences found, score ${state.score}.`;
}

function toast(msg) { $('toast').textContent = msg; }

// ------------------------------------------------------------------- feats
function unlockFeat(id) {
  if (state.feats.has(id)) return;
  state.feats.add(id);
  const feat = FEATS.find((f) => f.id === id);
  toast(`★ Feat unlocked: ${feat.name} — ${feat.how}.`);
  beep(1046, 0.22);
}

function checkFeats() {
  if (totalFound() >= 1) unlockFeat('first-find');
  if (totalFound() >= 24) unlockFeat('halfway');
  if (totalFound() >= 48) unlockFeat('all-diffs');
  if (state.cleared.some(Boolean)) unlockFeat('scene-clear');
  if (state.cleared.every(Boolean)) unlockFeat('all-scenes');
  if (state.bestStreak >= 5) unlockFeat('streak-5');
  if (state.score >= 4000) unlockFeat('score-4000');
  const catTotal = SCENES.reduce(
    (n, s) => n + s.diffs.filter((d) => d.label.includes('Biscuit')).length, 0);
  if (state.catFound >= catTotal) unlockFeat('cat-spotter');
}

// ------------------------------------------------------------------ scenes
function goToScene(index, announce = true) {
  state.scene = Math.max(0, Math.min(SCENES.length - 1, index));
  state.secondsLeft = SECONDS_PER_SCENE;
  state.timerRunning = !state.cleared[state.scene];
  state.hintTarget = null;
  state.wrongMark = null;
  closeOverlays();
  render();
  refreshHud();
  if (announce) {
    toast(state.cleared[state.scene]
      ? `${scene().name} is already swept — admire your work, or pick another stop.`
      : `Scene ${state.scene + 1}: ${scene().name}. ${8 - sceneFound().size} differences to spot.`);
  }
}

function sceneCleared() {
  const i = state.scene;
  state.cleared[i] = true;
  state.timerRunning = false;
  let bonus = 0;
  if (state.mode === 'timed') {
    bonus = Math.floor(state.secondsLeft / 6) * 10;
    state.score += bonus;
    if (state.secondsLeft >= 120) unlockFeat('swift');
  } else {
    unlockFeat('zen-master');
  }
  if (!state.hintUsed[i]) unlockFeat('no-hint-scene');
  if (state.wrongInScene[i] === 0) unlockFeat('flawless-scene');
  checkFeats();
  sndClear();
  refreshHud();
  const allDone = state.cleared.every(Boolean);
  const accuracy = state.clicks ? Math.round((state.correctClicks / state.clicks) * 100) : 100;
  const next = SCENES.findIndex((_, k) => !state.cleared[k]);
  $('endSheet').innerHTML = allDone
    ? `<h2>🔭 The observatory is open!</h2>
       <p>Wren raises the telescope, Biscuit settles on the warm dome, and the ferry
       sails out past the lighthouse. All <b>48 differences</b> across
       <b>6 harbour scenes</b> are accounted for.</p>
       <p class="bigscore">${state.score.toLocaleString('en-US')} points</p>
       <p>Click accuracy ${accuracy}% · best streak ${state.bestStreak} ·
       feats unlocked ${state.feats.size} of 12.</p>
       <div class="btns">
         <button type="button" class="primary" id="againBtn">↺ Patrol again</button>
         <button type="button" id="endFeatsBtn">★ See your feats</button>
         <button type="button" data-close>Admire the roof</button>
       </div>`
    : `<h2>✓ ${scene().name} swept!</h2>
       <p>All 8 differences found${bonus ? `, with a <b>+${bonus}</b> time bonus` : ''}.
       Harbour progress: <b>${totalFound()} of 48</b> differences,
       ${state.cleared.filter(Boolean).length} of 6 scenes.</p>
       <p class="bigscore">${state.score.toLocaleString('en-US')} points</p>
       <div class="btns">
         <button type="button" class="primary" id="nextBtn">Next: ${SCENES[next].name} →</button>
         <button type="button" data-close>Stay and admire</button>
       </div>`;
  $('endOverlay').classList.add('open');
  const nextBtn = $('nextBtn');
  if (nextBtn) nextBtn.addEventListener('click', () => goToScene(next));
  const againBtn = $('againBtn');
  if (againBtn) againBtn.addEventListener('click', resetGame);
  const endFeatsBtn = $('endFeatsBtn');
  if (endFeatsBtn) endFeatsBtn.addEventListener('click', () => { closeOverlays(); openFeats(); });
  wireCloseButtons();
}

function resetGame() {
  state.found = SCENES.map(() => new Set());
  state.hintsLeft = SCENES.map(() => HINTS_PER_SCENE);
  state.hintUsed = SCENES.map(() => false);
  state.wrongInScene = SCENES.map(() => 0);
  state.cleared = SCENES.map(() => false);
  state.score = 0;
  state.clicks = 0;
  state.correctClicks = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.catFound = 0;
  state.feats = new Set();
  goToScene(0);
}

// ------------------------------------------------------------------ clicks
function panelPoint(event, canvas) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * PANEL_W,
    y: ((event.clientY - box.top) / box.height) * PANEL_H,
  };
}

function handleClick(event, canvas) {
  if (document.querySelector('.overlay.open')) return;
  const p = panelPoint(event, canvas);
  const hit = scene().diffs.find(
    (d) => !sceneFound().has(d.id) && Math.hypot(p.x - d.x, p.y - d.y) <= d.r);
  state.clicks += 1;
  if (hit) {
    sceneFound().add(hit.id);
    state.correctClicks += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.score += POINTS_FIND;
    if (hit.label.includes('Biscuit')) state.catFound += 1;
    if (state.hintTarget && state.hintTarget.id === hit.id) state.hintTarget = null;
    sndFind();
    toast(`✓ +${POINTS_FIND} — ${hit.label}. ${8 - sceneFound().size} remain in ${scene().name}.`);
    checkFeats();
    render();
    refreshHud();
    if (sceneFound().size >= 8) setTimeout(sceneCleared, 650);
  } else {
    const already = scene().diffs.some(
      (d) => sceneFound().has(d.id) && Math.hypot(p.x - d.x, p.y - d.y) <= d.r);
    if (already) {
      toast('That one is already circled — keep looking.');
      return;
    }
    state.streak = 0;
    state.wrongInScene[state.scene] += 1;
    state.score = Math.max(0, state.score - PENALTY_WRONG);
    state.wrongMark = { x: p.x, y: p.y, until: performance.now() + 700 };
    sndWrong();
    toast(`✗ Nothing changed there (−${PENALTY_WRONG}). Compare the two pictures again.`);
    render();
    refreshHud();
  }
}
panelA.addEventListener('click', (e) => handleClick(e, panelA));
panelB.addEventListener('click', (e) => handleClick(e, panelB));

// ------------------------------------------------------------------- hints
function useHint() {
  const remaining = scene().diffs.filter((d) => !sceneFound().has(d.id));
  if (!remaining.length) { toast('Nothing left to hint at here.'); return; }
  if (state.hintsLeft[state.scene] <= 0) {
    toast('No hint lanterns left in this scene — trust your eyes.');
    return;
  }
  state.hintsLeft[state.scene] -= 1;
  state.hintUsed[state.scene] = true;
  state.hintTarget = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintUntil = performance.now() + 4200;
  beep(1568, 0.18);
  toast(`🏮 A lantern flares over one ${state.hintTarget.kind} difference…`);
  refreshHud();
}
$('hintBtn').addEventListener('click', useHint);

// ---------------------------------------------------------------- overlays
function closeOverlays() {
  document.querySelectorAll('.overlay').forEach((o) => o.classList.remove('open'));
}
function wireCloseButtons() {
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.onclick = closeOverlays;
  });
}
function openMap() {
  $('mapGrid').innerHTML = SCENES.map((s, i) => `
    <button type="button" class="mapcard" data-scene="${i}">
      <b>${i + 1} · ${s.name} ${state.cleared[i] ? '✓' : ''}</b>
      <span>${s.note}</span>
      <span>${state.found[i].size} of 8 found · 🏮 ${state.hintsLeft[i]} lanterns left</span>
    </button>`).join('');
  document.querySelectorAll('[data-scene]').forEach((btn) => {
    btn.addEventListener('click', () => goToScene(Number(btn.dataset.scene)));
  });
  closeOverlays();
  $('mapOverlay').classList.add('open');
  wireCloseButtons();
}
function openFeats() {
  $('featsSummary').innerHTML =
    `You have unlocked <b>${state.feats.size} of 12 feats</b> · ` +
    `${totalFound()} of 48 differences found · score ${state.score.toLocaleString('en-US')}.`;
  $('featsGrid').innerHTML = FEATS.map((f) => `
    <div class="feat ${state.feats.has(f.id) ? 'on' : ''}">
      <b>${state.feats.has(f.id) ? '★' : '☆'} ${f.name}</b>${f.how}
    </div>`).join('');
  closeOverlays();
  $('featsOverlay').classList.add('open');
  wireCloseButtons();
}
$('mapBtn').addEventListener('click', openMap);
$('featsBtn').addEventListener('click', openFeats);
$('modeBtn').addEventListener('click', () => {
  state.mode = state.mode === 'timed' ? 'zen' : 'timed';
  toast(state.mode === 'zen'
    ? 'Zen mode: no clock, just the harbour at dawn.'
    : 'Timed mode: 4:00 per scene, time bonuses for speed.');
  refreshHud();
});
$('muteBtn').addEventListener('click', () => { state.muted = !state.muted; refreshHud(); });

// scene dots
const dots = $('dots');
SCENES.forEach((s, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dot';
  btn.title = s.name;
  btn.setAttribute('aria-label', `Scene ${i + 1}: ${s.name}`);
  btn.addEventListener('click', () => goToScene(i));
  dots.appendChild(btn);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeOverlays();
  else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'n' || e.key === 'N') {
    const next = SCENES.findIndex((_, k) => k > state.scene && !state.cleared[k]);
    goToScene(next === -1 ? (state.scene + 1) % SCENES.length : next);
  } else if (/^[1-6]$/.test(e.key)) goToScene(Number(e.key) - 1);
});

// ------------------------------------------------------------------- timer
setInterval(() => {
  if (state.mode !== 'timed' || !state.timerRunning) return;
  if (document.querySelector('.overlay.open')) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.timerRunning = false;
    toast('⏰ The ferry bell rings! No time bonus here, but keep spotting — or switch to Zen.');
    beep(523, 0.3);
  }
  refreshHud();
}, 1000);

// gentle animation loop so hint rings pulse and wrong marks fade
(function loop(now) {
  if ((state.hintTarget && now < state.hintUntil)
      || (state.wrongMark && now < state.wrongMark.until)) {
    render(now);
  }
  requestAnimationFrame(loop);
})(performance.now());

// ------------------------------------------------- screenshot staging (?shot=)
// ?shot=1  scene 1 mid-play, three finds circled
// ?shot=2  scene 4 with a hint lantern flaring
// ?shot=3  harbour map over scene 2 progress
// ?shot=4  feats sheet with several feats unlocked
// Normal play (no parameter) starts scene 1 immediately, untouched.
function stageShot(which) {
  const mark = (sceneIdx, count) => {
    SCENES[sceneIdx].diffs.slice(0, count).forEach((d) => state.found[sceneIdx].add(d.id));
  };
  if (which === '1') {
    [0, 2, 4].forEach((k) => state.found[0].add(SCENES[0].diffs[k].id));
    state.score = 300; state.clicks = 3; state.correctClicks = 3;
    state.secondsLeft = 197;
    goToScene(0, false);
    state.secondsLeft = 197;
    toast('✓ +100 — The blue cottage door turned green. 5 remain in Lighthouse Steps.');
  } else if (which === '2') {
    mark(0, 8); mark(1, 8); mark(2, 5); mark(3, 2);
    state.cleared[0] = true; state.cleared[1] = true;
    state.score = 2450; state.clicks = 24; state.correctClicks = 23;
    goToScene(3, false);
    state.hintsLeft[3] = 2;
    state.hintUsed[3] = true;
    state.hintTarget = SCENES[3].diffs[3];
    state.hintUntil = performance.now() + 60000;
    state.secondsLeft = 164;
    toast('🏮 A lantern flares over one vanished difference…');
  } else if (which === '3') {
    mark(0, 8); mark(1, 5); mark(2, 2);
    state.cleared[0] = true;
    state.score = 1580;
    goToScene(1, false);
    openMap();
  } else if (which === '4') {
    mark(0, 8); mark(1, 8); mark(2, 8); mark(3, 6);
    state.cleared[0] = state.cleared[1] = state.cleared[2] = true;
    state.score = 3380; state.bestStreak = 7; state.catFound = 3;
    ['first-find', 'scene-clear', 'no-hint-scene', 'flawless-scene',
     'halfway', 'swift', 'streak-5'].forEach((id) => state.feats.add(id));
    goToScene(3, false);
    openFeats();
  }
  render();
  refreshHud();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const startScene = Number(params.get('scene'));
if (shot) stageShot(shot);
else if (startScene >= 1 && startScene <= SCENES.length) goToScene(startScene - 1, false);
else goToScene(0, false);
if (!shot && !(startScene >= 1 && startScene <= SCENES.length)) {
  toast('Scene 1: Lighthouse Steps. Click anything that changed between the two pictures!');
}
wireCloseButtons();
