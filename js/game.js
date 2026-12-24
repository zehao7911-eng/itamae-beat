import * as THREE from '../vendor/three.module.min.js';
import { createItamaeTextures } from './textures.js';
import { ITAMAE_TRACKS, ItamaeAudio } from './audio.js';
import { ItamaePostFX } from './postfx.js';
import { ItamaeKitchenScene } from './kitchen.js';

const IS_MOBILE = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 520;
const MAX_DPR = IS_MOBILE ? 1.25 : 1.5;

const stageEl = document.getElementById('portrait-stage');
const webglCanvas = document.getElementById('webgl-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');

const hudScoreEl = document.getElementById('hud-score');
const hudCourseEl = document.getElementById('hud-course');
const hudPlatedEl = document.getElementById('hud-plated');
const hudBarFillEl = document.getElementById('hud-bar-fill');
const btnSoundEl = document.getElementById('btn-sound');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

const hudStreakEl = document.getElementById('hud-streak');
const streakNumEl = document.getElementById('streak-num');
const streakMultEl = document.getElementById('streak-mult');

const cueBannerEl = document.getElementById('cue-banner');
const cueIconEl = document.getElementById('cue-icon');
const cueTextEl = document.getElementById('cue-text');
const judgePopEl = document.getElementById('judge-pop');
const courseToastEl = document.getElementById('course-toast');

const trackPillEls = Array.from(document.querySelectorAll('.track-pill'));
const btnStartEl = document.getElementById('btn-start');
const padSliceEl = document.getElementById('pad-slice');
const padChopEl = document.getElementById('pad-chop');
const padSearEl = document.getElementById('pad-sear');

const revealRankEl = document.getElementById('reveal-rank');
const revealHeadingEl = document.getElementById('reveal-heading');
const revealSubEl = document.getElementById('reveal-sub');
const statScoreEl = document.getElementById('stat-score');
const statPlatedEl = document.getElementById('stat-plated');
const statAccEl = document.getElementById('stat-acc');
const btnReplayEl = document.getElementById('btn-replay');
const btnNextEl = document.getElementById('btn-next');

// Renderer setup
const renderer = new THREE.WebGLRenderer({
  canvas: webglCanvas,
  antialias: !IS_MOBILE,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NoToneMapping; // ACES Filmic handled cleanly in ItamaePostFX!
renderer.outputColorSpace = THREE.SRGBColorSpace;

const textures = createItamaeTextures(renderer);
const audio = new ItamaeAudio();
const kitchen = new ItamaeKitchenScene(renderer, textures);
const postFX = new ItamaePostFX(renderer, 390, 844);

// Declare adaptiveReduced BEFORE handleResize() — start false so phones get full warm lantern bloom!
let adaptiveReduced = false;
let stageW = 390;
let stageH = 844;
let frameCount = 0;

function handleResize() {
  const rect = stageEl.getBoundingClientRect();
  stageW = Math.max(280, Math.floor(rect.width));
  stageH = Math.max(440, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, adaptiveReduced ? 1.15 : MAX_DPR);

  renderer.setPixelRatio(dpr);
  renderer.setSize(stageW, stageH, false);
  postFX.resize(Math.floor(stageW * dpr), Math.floor(stageH * dpr));
  kitchen.updateCameraAspect(stageW / stageH);

  fxCanvas.width = Math.floor(stageW * dpr);
  fxCanvas.height = Math.floor(stageH * dpr);
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', handleResize);
handleResize();

// =========================================================================
// GAMEPLAY STATE & SLICING RHYTHM ENGINE
// =========================================================================
let state = 'ready'; // 'ready' | 'play' | 'reveal'
let trackIndex = 0;
let events = [];
let eventIdx = 0;
let score = 0;
let streak = 0;
let maxStreak = 0;
let hits = 0;
let perfectHits = 0;
let misses = 0;
let platedCount = 0;
let currentCourse = 1;
let lastWholeBeat = -1;
let judgeTimer = 0;
let toastTimer = 0;

// Aburi Flame Sear Hold State
let isHoldingSear = false;
let activeSearEvent = null;
let searHeldTime = 0;
let searRequiredTime = 1;

// Pointer Swipe & Razor Katana 2D Trail FX
let pointerDown = false;
let pointerStartX = 0;
let pointerStartY = 0;
let pointerStartTime = 0;
let swipeConsumed = false;
const slashPoints = [];
const burstRings = [];

function setBodyState(next) {
  state = next;
  document.body.className = `state-${next}`;
}

function selectTrack(idx) {
  trackIndex = ((idx % ITAMAE_TRACKS.length) + ITAMAE_TRACKS.length) % ITAMAE_TRACKS.length;
  audio.selectTrack(trackIndex);
  trackPillEls.forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.track) === trackIndex);
  });
}

function showJudge(text, kind) {
  judgePopEl.textContent = text;
  judgePopEl.className = `show ${kind}`;
  judgeTimer = 0.60;
}

function showCourseToast(text) {
  courseToastEl.textContent = text;
  courseToastEl.classList.add('show');
  toastTimer = 1.65;
}

function updateScoreUI() {
  hudScoreEl.textContent = score.toLocaleString();
  hudPlatedEl.textContent = `${platedCount} PCS`;
  const mult = Math.min(4, 1 + Math.floor(streak / 4));
  if (streak >= 2) {
    streakNumEl.textContent = String(streak);
    streakMultEl.textContent = `x${mult}`;
    hudStreakEl.classList.add('show');
  } else {
    hudStreakEl.classList.remove('show');
  }
}

function getDefaultCueText(ev) {
  if (ev.label) return ev.label;
  if (ev.type === 'chop') return 'TAP · CHOP TON!';
  if (ev.type === 'sear') return 'HOLD · ABURI SEAR!';
  if (ev.type === 'grand') return 'SWIPE · GRAND CUT!';
  if (ev.ingredient === 'salmon') return 'SWIPE · SLICE SALMON!';
  if (ev.ingredient === 'tuna') return 'SWIPE · SLICE TUNA!';
  if (ev.ingredient === 'tamago') return 'SWIPE · SLICE TAMAGO!';
  if (ev.ingredient === 'dragon') return 'SWIPE · DRAGON ROLL!';
  return 'SWIPE · SLICE MAKI!';
}

function startTrack(idx = trackIndex) {
  selectTrack(idx);
  const track = ITAMAE_TRACKS[trackIndex];
  events = track.events.map((ev) => ({ ...ev, resolved: false, started: false }));
  eventIdx = 0;
  score = 0;
  streak = 0;
  maxStreak = 0;
  hits = 0;
  perfectHits = 0;
  misses = 0;
  platedCount = 0;
  currentCourse = 1;
  lastWholeBeat = -1;
  judgeTimer = 0;
  toastTimer = 0;
  isHoldingSear = false;
  activeSearEvent = null;
  searHeldTime = 0;

  judgePopEl.className = '';
  courseToastEl.classList.remove('show');
  cueBannerEl.className = '';
  hudCourseEl.textContent = 'COURSE I · MAKI';
  hudBarFillEl.style.width = '0%';

  kitchen.resetForTrack();
  if (events.length > 0) kitchen.ensureIngredientForEvent(events[0]);
  audio.startTrack(trackIndex);
  setBodyState('play');
  updateScoreUI();
}

function advanceEventIdx() {
  while (eventIdx < events.length && events[eventIdx].resolved) {
    eventIdx++;
  }
  if (eventIdx < events.length) {
    kitchen.ensureIngredientForEvent(events[eventIdx]);
  }
}

function registerHit(ev, quality) {
  ev.resolved = true;
  const isPerfect = quality === 'perfect';
  hits++;
  if (isPerfect) perfectHits++;
  streak++;
  if (streak > maxStreak) maxStreak = streak;
  platedCount += ev.type === 'grand' ? 2 : 1;

  const mult = Math.min(4, 1 + Math.floor(streak / 4));
  const basePts = ev.type === 'grand' ? 650 : (ev.type === 'sear' ? 380 : 260);
  score += Math.round((isPerfect ? basePts : basePts * 0.68) * mult);
  updateScoreUI();

  if (ev.type === 'grand') {
    showJudge('GRAND MASTER CUT!', 'perfect');
    audio.playGrandCut();
    kitchen.triggerSliceHit(true, true);
    addBurstRing(stageW * 0.52, stageH * 0.56, '#fff0a4');
  } else if (ev.type === 'slice') {
    showJudge(isPerfect ? 'RAZOR SLICE!' : 'CLEAN SLICE', isPerfect ? 'perfect' : 'good');
    audio.playSliceHit(isPerfect);
    kitchen.triggerSliceHit(isPerfect, false);
    addBurstRing(stageW * 0.54, stageH * 0.58, '#ffe280');
  } else if (ev.type === 'chop') {
    showJudge(isPerfect ? 'CRISP TON!' : 'GOOD CHOP', isPerfect ? 'perfect' : 'good');
    audio.playChopHit(isPerfect);
    kitchen.triggerChopHit(isPerfect);
    addBurstRing(stageW * 0.50, stageH * 0.58, '#a6f088');
  } else {
    showJudge(isPerfect ? 'GOLDEN ABURI!' : 'GOOD SEAR', isPerfect ? 'perfect' : 'good');
    audio.playSearComplete(isPerfect);
    kitchen.triggerSearComplete(isPerfect);
    addBurstRing(stageW * 0.50, stageH * 0.56, '#ff9d38');
  }

  advanceEventIdx();
}

function registerMiss(ev, msg = 'MISS') {
  if (ev) {
    ev.resolved = true;
    advanceEventIdx();
  }
  misses++;
  streak = 0;
  updateScoreUI();
  showJudge(msg, 'miss');
  audio.playMiss();
  kitchen.triggerMiss();
}

function finishGame() {
  audio.stopTrack();
  isHoldingSear = false;
  activeSearEvent = null;

  // Immediately clear play popups & streak pill so Reveal screen is spotless!
  judgeTimer = 0;
  toastTimer = 0;
  judgePopEl.className = '';
  courseToastEl.classList.remove('show');
  hudStreakEl.classList.remove('show');
  cueBannerEl.className = '';
  padSliceEl.classList.remove('cue-ready', 'cue-hot', 'pressed');
  padChopEl.classList.remove('cue-ready', 'cue-hot', 'pressed');
  padSearEl.classList.remove('cue-ready', 'cue-hot', 'pressed');

  const total = Math.max(1, events.length);
  const acc = Math.round((hits / total) * 100);
  const failed = acc < 50;
  let rank = 'C';
  if (acc >= 92 && perfectHits >= Math.floor(total * 0.55)) rank = 'S';
  else if (acc >= 75) rank = 'A';
  else if (acc >= 50) rank = 'B';

  const track = ITAMAE_TRACKS[trackIndex];
  revealRankEl.textContent = rank;
  revealRankEl.className = failed ? 'chaos' : '';
  revealHeadingEl.textContent = failed ? 'KITCHEN CHAOS!' : (rank === 'S' ? 'MICHELIN OMAKASE!' : 'OMAKASE SERVED!');
  revealSubEl.textContent = `${track.name} · ${track.bpm} BPM`;
  statScoreEl.textContent = score.toLocaleString();
  statPlatedEl.textContent = `${platedCount} PCS`;
  statAccEl.textContent = `${acc}%`;
  btnReplayEl.textContent = failed ? 'TRY AGAIN' : 'PLAY AGAIN';

  kitchen.startEnding(failed);
  audio.playEndingFanfare(failed);
  setBodyState('reveal');
}

// =========================================================================
// PLAYER ACTIONS (Swipe anywhere / Tap anywhere / Hold anywhere + Thumb Bar + Keys)
// =========================================================================
function findMatchingEvent(beat, allowedTypes, earlyWin = 0.74, lateWin = 0.58) {
  for (let i = eventIdx; i < events.length; i++) {
    const ev = events[i];
    if (ev.resolved) continue;
    const diff = beat - ev.beat;
    if (diff < -earlyWin) break;
    if (diff <= lateWin && allowedTypes.includes(ev.type)) {
      return { ev, diff };
    }
  }
  return null;
}

function drawAutoBladeArc() {
  const yBase = stageH * 0.56;
  for (let i = 0; i <= 7; i++) {
    const u = i / 7;
    slashPoints.push({
      x: stageW * (0.18 + u * 0.66),
      y: yBase + (0.5 - u) * 58 + Math.sin(u * Math.PI) * -22,
      life: 1.0,
    });
  }
}

function handleSliceAction(fromPad = false) {
  if (state === 'ready') {
    drawAutoBladeArc();
    startTrack(trackIndex);
    return;
  }
  if (state !== 'play') return;
  if (fromPad) drawAutoBladeArc();

  const beat = audio.getBeat();
  const match = findMatchingEvent(beat, ['slice', 'grand'], 0.76, 0.60);
  if (match) {
    const absD = Math.abs(match.diff);
    registerHit(match.ev, absD <= 0.32 ? 'perfect' : 'good');
  } else if (fromPad) {
    kitchen.knifeAnim = 0.7;
    kitchen.knifeAnimType = 'slice';
  }
}

function handleChopAction(fromPad = false) {
  if (state === 'ready') {
    startTrack(trackIndex);
    return;
  }
  if (state !== 'play') return;

  const beat = audio.getBeat();
  // Allow tapping 'grand' as well so the finale never misses!
  const match = findMatchingEvent(beat, ['chop', 'grand'], 0.74, 0.58);
  if (match) {
    const absD = Math.abs(match.diff);
    registerHit(match.ev, absD <= 0.30 ? 'perfect' : 'good');
  } else if (fromPad) {
    kitchen.knifeAnim = 0.65;
    kitchen.knifeAnimType = 'chop';
  }
}

function beginHoldSear() {
  if (state !== 'play') return;
  isHoldingSear = true;
  padSearEl.classList.add('pressed');

  const beat = audio.getBeat();
  const match = findMatchingEvent(beat, ['sear'], 0.88, 0.65);
  if (match && !activeSearEvent) {
    activeSearEvent = match.ev;
    activeSearEvent.started = true;
    const spb = 60 / ITAMAE_TRACKS[trackIndex].bpm;
    searRequiredTime = Math.max(0.45, (activeSearEvent.dur || 2) * spb * 0.76);
    searHeldTime = 0;
  }
}

function endHoldSear() {
  isHoldingSear = false;
  padSearEl.classList.remove('pressed');
  if (activeSearEvent && !activeSearEvent.resolved) {
    const frac = searHeldTime / Math.max(0.1, searRequiredTime);
    if (frac >= 0.70) {
      registerHit(activeSearEvent, frac >= 0.88 ? 'perfect' : 'good');
    } else {
      registerMiss(activeSearEvent, 'UNDER-SEARED');
    }
    activeSearEvent = null;
    searHeldTime = 0;
  }
}

// 2D Blazing Silver-Gold Katana Blade Slash & Impact Rings on #fx-canvas
function addBurstRing(x, y, color) {
  burstRings.push({ x, y, r: 12, alpha: 0.96, color });
}

function draw2DFX(dt) {
  fxCtx.clearRect(0, 0, stageW, stageH);

  // Silver-Gold Damascus Slash Trail!
  for (let i = slashPoints.length - 1; i >= 0; i--) {
    slashPoints[i].life -= dt * 4.4;
    if (slashPoints[i].life <= 0) slashPoints.splice(i, 1);
  }
  if (slashPoints.length >= 2) {
    fxCtx.save();
    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';
    for (let i = 1; i < slashPoints.length; i++) {
      const p0 = slashPoints[i - 1];
      const p1 = slashPoints[i];
      const a = Math.max(0, Math.min(p0.life, p1.life));
      // Outer golden glow
      fxCtx.strokeStyle = `rgba(255, 206, 102, ${a * 0.55})`;
      fxCtx.lineWidth = Math.max(2, a * 13);
      fxCtx.beginPath();
      fxCtx.moveTo(p0.x, p0.y);
      fxCtx.lineTo(p1.x, p1.y);
      fxCtx.stroke();
      // Razor white-silver steel core
      fxCtx.strokeStyle = `rgba(255, 253, 245, ${a * 0.96})`;
      fxCtx.lineWidth = Math.max(1.2, a * 4.2);
      fxCtx.beginPath();
      fxCtx.moveTo(p0.x, p0.y);
      fxCtx.lineTo(p1.x, p1.y);
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  for (let i = burstRings.length - 1; i >= 0; i--) {
    const b = burstRings[i];
    b.r += dt * 175;
    b.alpha -= dt * 2.6;
    if (b.alpha <= 0) {
      burstRings.splice(i, 1);
      continue;
    }
    fxCtx.save();
    fxCtx.globalAlpha = b.alpha;
    fxCtx.strokeStyle = b.color;
    fxCtx.lineWidth = 3.2;
    fxCtx.beginPath();
    fxCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }
}

// =========================================================================
// INPUT LISTENERS (Full-Stage Touch + Ergonomic Thumb Bar + Keyboard)
// =========================================================================
function stageCoords(e) {
  const rect = stageEl.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

webglCanvas.addEventListener('pointerdown', (e) => {
  if (state === 'ready') {
    drawAutoBladeArc();
    startTrack(trackIndex);
    return;
  }
  if (state !== 'play') return;
  const pt = stageCoords(e);
  pointerDown = true;
  pointerStartX = pt.x;
  pointerStartY = pt.y;
  pointerStartTime = performance.now();
  swipeConsumed = false;
  slashPoints.push({ x: pt.x, y: pt.y, life: 1 });

  // Auto-engage Aburi Torch hold when upcoming cue is 'sear'!
  const beat = audio.getBeat();
  const upcomingSear = findMatchingEvent(beat, ['sear'], 0.88, 0.55);
  if (upcomingSear) {
    beginHoldSear();
  }
});

webglCanvas.addEventListener('pointermove', (e) => {
  if (!pointerDown || state !== 'play') return;
  const pt = stageCoords(e);
  slashPoints.push({ x: pt.x, y: pt.y, life: 1 });
  if (slashPoints.length > 22) slashPoints.shift();

  const dx = pt.x - pointerStartX;
  const dy = pt.y - pointerStartY;
  if (!swipeConsumed && Math.hypot(dx, dy) > 32) {
    swipeConsumed = true;
    if (isHoldingSear) endHoldSear();
    handleSliceAction(false);
  }
});

const finishCanvasPointer = () => {
  if (!pointerDown) return;
  pointerDown = false;
  const heldMs = performance.now() - pointerStartTime;
  if (isHoldingSear) {
    endHoldSear();
  } else if (!swipeConsumed && heldMs < 260) {
    handleChopAction(false);
  }
};
webglCanvas.addEventListener('pointerup', finishCanvasPointer);
webglCanvas.addEventListener('pointercancel', finishCanvasPointer);

// Bottom Ergonomic Thumb Pads
padSliceEl.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  padSliceEl.classList.add('pressed');
  handleSliceAction(true);
});
padSliceEl.addEventListener('pointerup', () => padSliceEl.classList.remove('pressed'));
padSliceEl.addEventListener('pointerleave', () => padSliceEl.classList.remove('pressed'));

padChopEl.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  padChopEl.classList.add('pressed');
  handleChopAction(true);
});
padChopEl.addEventListener('pointerup', () => padChopEl.classList.remove('pressed'));
padChopEl.addEventListener('pointerleave', () => padChopEl.classList.remove('pressed'));

padSearEl.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  beginHoldSear();
});
padSearEl.addEventListener('pointerup', () => endHoldSear());
padSearEl.addEventListener('pointerleave', () => {
  if (isHoldingSear) endHoldSear();
});
padSearEl.addEventListener('pointercancel', () => endHoldSear());

// Track Selection, Start, Replay & Sound Toggle
trackPillEls.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectTrack(Number(btn.dataset.track));
  });
});

btnStartEl.addEventListener('click', (e) => {
  e.stopPropagation();
  drawAutoBladeArc();
  startTrack(trackIndex);
});

btnReplayEl.addEventListener('click', () => startTrack(trackIndex));
btnNextEl.addEventListener('click', () => startTrack((trackIndex + 1) % ITAMAE_TRACKS.length));

btnSoundEl.addEventListener('click', (e) => {
  e.stopPropagation();
  const muted = audio.toggleMute();
  iconSoundOn.style.display = muted ? 'none' : 'block';
  iconSoundOff.style.display = muted ? 'block' : 'none';
});

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyJ') {
    e.preventDefault();
    padSliceEl.classList.add('pressed');
    handleSliceAction(true);
  } else if (e.code === 'Space' || e.code === 'KeyK') {
    e.preventDefault();
    padChopEl.classList.add('pressed');
    handleChopAction(true);
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL' || e.code === 'ArrowDown') {
    e.preventDefault();
    beginHoldSear();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyJ') padSliceEl.classList.remove('pressed');
  if (e.code === 'Space' || e.code === 'KeyK') padChopEl.classList.remove('pressed');
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL' || e.code === 'ArrowDown') endHoldSear();
});

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
let prevNow = performance.now();
let slowFrameCount = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - prevNow) / 1000);
  prevNow = now;
  const elapsedSec = now / 1000;

  if (dt > 0.036) {
    slowFrameCount++;
    if (slowFrameCount > 24 && !adaptiveReduced) {
      adaptiveReduced = true;
      handleResize();
    }
  } else if (slowFrameCount > 0) {
    slowFrameCount--;
  }

  let beat = 0;
  let activeCue = null;
  let searFrac = 0;
  let upcomingIsSear = false;
  const comboHeat = THREE.MathUtils.clamp(streak / 10, 0, 1);

  if (state === 'play') {
    const track = ITAMAE_TRACKS[trackIndex];
    beat = audio.getBeat();
    const frac = THREE.MathUtils.clamp(beat / track.totalBeats, 0, 1);
    hudBarFillEl.style.width = `${(frac * 100).toFixed(1)}%`;
    audio.update(dt, comboHeat, isHoldingSear && !!activeSearEvent);

    const whole = Math.floor(beat);
    if (whole > lastWholeBeat) {
      lastWholeBeat = whole;
      kitchen.triggerPulse(whole % 2 === 0 ? 0.9 : 0.45);
    }

    if (currentCourse < 2 && beat >= track.course2Beat) {
      currentCourse = 2;
      hudCourseEl.textContent = 'COURSE II · ABURI';
      kitchen.setCourse(2);
      audio.playCourseAdvance();
      showCourseToast('COURSE II · ABURI SALMON!');
    } else if (currentCourse < 3 && beat >= track.course3Beat) {
      currentCourse = 3;
      hudCourseEl.textContent = 'COURSE III · MASTER';
      kitchen.setCourse(3);
      audio.playCourseAdvance();
      showCourseToast('COURSE III · GOLDEN OMAKASE!');
    }

    // Active HOLD · SEAR progression
    if (isHoldingSear && !activeSearEvent) {
      const m = findMatchingEvent(beat, ['sear'], 0.88, 0.55);
      if (m) {
        activeSearEvent = m.ev;
        activeSearEvent.started = true;
        const spb = 60 / track.bpm;
        searRequiredTime = Math.max(0.45, (activeSearEvent.dur || 2) * spb * 0.76);
        searHeldTime = 0;
      }
    }

    if (activeSearEvent && !activeSearEvent.resolved && isHoldingSear) {
      searHeldTime += dt;
      searFrac = THREE.MathUtils.clamp(searHeldTime / searRequiredTime, 0, 1);
      if (searFrac >= 1) {
        registerHit(activeSearEvent, 'perfect');
        activeSearEvent = null;
        searHeldTime = 0;
        isHoldingSear = false;
        padSearEl.classList.remove('pressed');
      }
    }

    // Expire missed events cleanly
    while (eventIdx < events.length) {
      const ev = events[eventIdx];
      if (ev.resolved) {
        eventIdx++;
        continue;
      }
      const expireBeat = ev.type === 'sear' ? ev.beat + (ev.dur || 2) + 0.55 : ev.beat + 0.62;
      if (beat > expireBeat && ev !== activeSearEvent) {
        registerMiss(ev, 'TOO LATE');
      } else {
        break;
      }
    }

    // Active Cue Banner & Two-Stage Thumb-Pad Glow (cue-ready telegraph -> cue-hot exact strike window!)
    activeCue = activeSearEvent || (eventIdx < events.length ? events[eventIdx] : null);
    padSliceEl.classList.remove('cue-ready', 'cue-hot');
    padChopEl.classList.remove('cue-ready', 'cue-hot');
    padSearEl.classList.remove('cue-ready', 'cue-hot');

    if (activeCue && (activeCue.beat - beat <= 2.4 || activeCue === activeSearEvent)) {
      upcomingIsSear = activeCue.type === 'sear';
      cueTextEl.textContent = getDefaultCueText(activeCue);
      cueIconEl.textContent = activeCue.type === 'chop' ? '●' : (activeCue.type === 'sear' ? '▲' : '⚡');
      cueBannerEl.className = `show cue-${activeCue.type}`;

      const inStrikeWin = activeCue === activeSearEvent || (activeCue.beat - beat <= 0.72);
      const cls = inStrikeWin ? 'cue-hot' : 'cue-ready';
      if (activeCue.type === 'chop') padChopEl.classList.add(cls);
      else if (activeCue.type === 'sear') padSearEl.classList.add(cls);
      else padSliceEl.classList.add(cls);
    } else {
      cueBannerEl.className = '';
    }

    kitchen.updateCueVisual(activeCue, beat, isHoldingSear && !!activeSearEvent, searFrac);

    if (beat >= track.totalBeats) {
      finishGame();
    }
  } else {
    kitchen.updateCueVisual(null, 0, false, 0);
  }

  if (judgeTimer > 0) {
    judgeTimer -= dt;
    if (judgeTimer <= 0) judgePopEl.className = '';
  }
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) courseToastEl.classList.remove('show');
  }

  kitchen.update(dt, elapsedSec, beat, state === 'play', comboHeat, upcomingIsSear);

  frameCount++;
  if (frameCount % 2 === 0) {
    renderer.shadowMap.needsUpdate = true;
  }

  const fever = state === 'play'
    ? THREE.MathUtils.clamp((streak - 4) / 8, 0, 1)
    : (state === 'reveal' && kitchen.endingMode === 'victory' ? 0.55 : 0);
  postFX.render(kitchen.scene, kitchen.camera, fever, adaptiveReduced);
  draw2DFX(dt);
}

requestAnimationFrame(tick);

// Read-only QA inspection hook
window.__ITAMAE_BEAT__ = {
  getState: () => {
    const track = ITAMAE_TRACKS[trackIndex];
    const nextEv = eventIdx < events.length ? events[eventIdx] : null;
    return {
      state,
      trackId: track.id,
      trackName: track.name,
      bpm: track.bpm,
      course: currentCourse,
      beat: state === 'play' ? Number(audio.getBeat().toFixed(2)) : 0,
      totalBeats: track.totalBeats,
      score,
      streak,
      maxStreak,
      hits,
      perfectHits,
      misses,
      platedCount,
      totalEvents: events.length,
      endingMode: kitchen.endingMode,
      nextEvent: nextEv ? { type: nextEv.type, ingredient: nextEv.ingredient, beat: nextEv.beat, dur: nextEv.dur || 0 } : null,
      stageW,
      stageH,
      adaptiveReduced,
    };
  },
};
