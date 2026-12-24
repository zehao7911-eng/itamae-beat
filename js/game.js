import * as THREE from '../vendor/three.module.min.js';
import { createItamaeTextures } from './textures.js?v=26';
import { ITAMAE_TRACKS, ItamaeAudio } from './audio.js?v=26';
import { ItamaePostFX } from './postfx.js?v=26';
import { ItamaeKitchenScene } from './kitchen.js?v=26';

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
const padSliceFill = padSliceEl.querySelector('.pad-fill');
const padChopFill = padChopEl.querySelector('.pad-fill');
const padSearFill = padSearEl.querySelector('.pad-fill');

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
let hitstopTimer = 0; // Crisp 38ms arcade action hitstop on Perfect / Grand slices (audio never drifts!)
let screenFlashAlpha = 0;
let screenFlashColor = '255, 240, 190';
let streakPopTimer = 0;

// Aburi Flame Sear Hold State
let isHoldingSear = false;
let activeSearEvent = null;
let searHeldTime = 0;
let searRequiredTime = 1;

// Pointer Swipe & Razor Katana 2D Trail + Flying Sparks + Floating Score Popups
let pointerDown = false;
let pointerStartX = 0;
let pointerStartY = 0;
let pointerStartTime = 0;
let swipeConsumed = false;
const slashPoints = [];
const burstRings = [];
const fxSparks = [];
const floatingPts = [];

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
  if (ev.type === 'chop') return ev.ingredient === 'ebi' ? 'TAP · EBI SHRIMP!' : 'TAP · CHOP TON!';
  if (ev.type === 'sear') return 'HOLD · ABURI SEAR!';
  if (ev.type === 'grand') return 'SWIPE · GRAND CUT!';
  if (ev.ingredient === 'salmon') return 'SWIPE · SLICE SALMON!';
  if (ev.ingredient === 'tuna') return 'SWIPE · SLICE TUNA!';
  if (ev.ingredient === 'tamago') return 'SWIPE · SLICE TAMAGO!';
  if (ev.ingredient === 'ebi') return 'SWIPE · EBI SHRIMP!';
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
  const gained = Math.round((isPerfect ? basePts : basePts * 0.68) * mult);
  score += gained;
  streakPopTimer = 0.22;
  hudStreakEl.classList.add('pop');
  updateScoreUI();

  const fxX = stageW * 0.54;
  const fxY = stageH * 0.58;

  if (ev.type === 'grand') {
    hitstopTimer = 0.068;
    triggerScreenFlash('255, 242, 180', 0.26);
    showJudge('GRAND MASTER CUT!', 'perfect');
    audio.playGrandCut();
    kitchen.triggerSliceHit(true, true);
    addBurstRing(fxX, fxY, '#fff2a4', 86);
    spawn2DSparks(fxX, fxY, 26, '#ffe888');
    spawnFloatingPts(fxX, fxY - 26, `+${gained} ★`, '#fff2a0');
  } else if (ev.type === 'slice') {
    if (isPerfect) {
      hitstopTimer = 0.036;
      triggerScreenFlash('255, 244, 206', 0.14);
    }
    showJudge(isPerfect ? 'RAZOR SLICE!' : 'CLEAN SLICE', isPerfect ? 'perfect' : 'good');
    audio.playSliceHit(isPerfect);
    kitchen.triggerSliceHit(isPerfect, false);
    addBurstRing(fxX, fxY, isPerfect ? '#ffe682' : '#ffcf80', isPerfect ? 72 : 54);
    spawn2DSparks(fxX, fxY, isPerfect ? 16 : 9, isPerfect ? '#ffe278' : '#ffb866');
    spawnFloatingPts(fxX, fxY - 22, `+${gained}`, isPerfect ? '#ffe98a' : '#c6f4b4');
  } else if (ev.type === 'chop') {
    if (isPerfect) {
      hitstopTimer = 0.028;
      triggerScreenFlash('220, 255, 196', 0.11);
    }
    showJudge(isPerfect ? 'CRISP TON!' : 'GOOD CHOP', isPerfect ? 'perfect' : 'good');
    audio.playChopHit(isPerfect);
    kitchen.triggerChopHit(isPerfect);
    addBurstRing(stageW * 0.50, fxY, '#a6f488', isPerfect ? 66 : 50);
    spawn2DSparks(stageW * 0.50, fxY, isPerfect ? 14 : 8, '#a6f488');
    spawnFloatingPts(stageW * 0.50, fxY - 22, `+${gained}`, '#b8f79e');
  } else {
    hitstopTimer = 0.032;
    triggerScreenFlash('255, 182, 86', 0.16);
    showJudge(isPerfect ? 'GOLDEN ABURI!' : 'GOOD SEAR', isPerfect ? 'perfect' : 'good');
    audio.playSearComplete(isPerfect);
    kitchen.triggerSearComplete(isPerfect);
    addBurstRing(stageW * 0.50, fxY - 12, '#ff9d38', 76);
    spawn2DSparks(stageW * 0.50, fxY - 12, 18, '#ffae3c');
    spawnFloatingPts(stageW * 0.50, fxY - 30, `+${gained}`, '#ffc970');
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
  triggerScreenFlash('230, 52, 42', 0.18);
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
  padSliceEl.classList.remove('cue-ready', 'cue-hot', 'cue-dim', 'pressed');
  padChopEl.classList.remove('cue-ready', 'cue-hot', 'cue-dim', 'pressed');
  padSearEl.classList.remove('cue-ready', 'cue-hot', 'cue-dim', 'pressed');
  padSliceFill.style.width = '0%';
  padChopFill.style.width = '0%';
  padSearFill.style.width = '0%';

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

// 2D Blazing Silver-Gold Katana Blade Slash, Directional Sparks, Floating Score Callouts & Screen Flash!
function triggerScreenFlash(rgb, alpha) {
  screenFlashColor = rgb;
  screenFlashAlpha = Math.max(screenFlashAlpha, alpha);
}

function addBurstRing(x, y, color, maxR = 68) {
  burstRings.push({ x, y, r: 10, maxR, alpha: 0.96, color });
}

function spawn2DSparks(x, y, count = 14, color = '#ffe278') {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 110 + Math.random() * 260;
    fxSparks.push({
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 45,
      len: 10 + Math.random() * 14,
      life: 1.0,
      color,
    });
  }
}

function spawnFloatingPts(x, y, text, color) {
  floatingPts.push({ x, y, text, color, life: 1.0 });
}

// Crystal-Clear Projected Retina On-Sushi Gesture Guide (SWIPE arrows / TAP bounce / HOLD gauge!)
function drawOnSushiCueGuide(cue, beat, isSearing, searFrac, elapsedSec) {
  if (!cue || state !== 'play') return;
  const beatsUntil = cue.beat - beat;
  if (beatsUntil > 2.35 && !isSearing) return;

  const isSear = cue.type === 'sear';
  const anchor = kitchen.getCueScreenAnchor(isSear);
  const cx = THREE.MathUtils.clamp(anchor.nx * stageW, 74, stageW - 74);
  const cy = THREE.MathUtils.clamp(anchor.ny * stageH, 165, stageH - 165);

  const approach = THREE.MathUtils.clamp(beatsUntil / 2.0, 0, 1);
  const inStrike = isSearing || beatsUntil <= 0.72;
  const baseR = cue.type === 'grand' ? 48 : 38;
  const outerR = baseR + approach * 54;

  fxCtx.save();

  // 1. GESTURE-SPECIFIC ANIMATED ACTION GRAPHIC RIGHT OVER THE SUSHI!
  if (cue.type === 'slice' || cue.type === 'grand') {
    const lineHalf = cue.type === 'grand' ? 92 : 76;
    const tilt = -0.24; // Crisp dynamic diagonal katana cut angle!
    const dx = Math.cos(tilt) * lineHalf;
    const dy = Math.sin(tilt) * lineHalf;

    // Glowing dashed cut trajectory path across the fish
    fxCtx.save();
    fxCtx.strokeStyle = inStrike ? 'rgba(255, 246, 176, 0.96)' : 'rgba(255, 212, 102, 0.78)';
    fxCtx.lineWidth = inStrike ? 4.5 : 3.2;
    fxCtx.setLineDash([10, 7]);
    fxCtx.lineDashOffset = -elapsedSec * 72;
    fxCtx.beginPath();
    fxCtx.moveTo(cx - dx, cy - dy);
    fxCtx.lineTo(cx + dx, cy + dy);
    fxCtx.stroke();
    fxCtx.setLineDash([]);

    // 3 Animated Sweeping Chevron Arrows (>>>) racing across the cut line!
    for (let i = 0; i < 3; i++) {
      const phase = ((elapsedSec * 1.9 + i * 0.33) % 1) * 2 - 1; // -1 -> +1 along line
      const ax = cx + dx * phase * 0.85;
      const ay = cy + dy * phase * 0.85;
      const alpha = Math.sin(((phase + 1) * 0.5) * Math.PI);
      fxCtx.save();
      fxCtx.translate(ax, ay);
      fxCtx.rotate(tilt);
      fxCtx.strokeStyle = inStrike ? `rgba(255, 255, 240, ${alpha})` : `rgba(255, 226, 122, ${alpha * 0.95})`;
      fxCtx.lineWidth = 3.8;
      fxCtx.lineCap = 'round';
      fxCtx.lineJoin = 'round';
      fxCtx.beginPath();
      fxCtx.moveTo(-7, -10);
      fxCtx.lineTo(6, 0);
      fxCtx.lineTo(-7, 10);
      fxCtx.stroke();
      fxCtx.restore();
    }
    fxCtx.restore();
  } else if (cue.type === 'chop') {
    // Bouncing Emerald Downward Impact Arrows (vv) pointing STRAIGHT onto the sushi!
    const bounce = Math.abs(Math.sin(elapsedSec * 9.5)) * 12;
    fxCtx.save();
    fxCtx.strokeStyle = inStrike ? '#e6ffcf' : '#96f67e';
    fxCtx.lineWidth = 4.2;
    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';
    [0, 13].forEach((offY) => {
      const ay = cy - baseR - 26 - bounce + offY;
      fxCtx.beginPath();
      fxCtx.moveTo(cx - 12, ay - 8);
      fxCtx.lineTo(cx, ay + 4);
      fxCtx.lineTo(cx + 12, ay - 8);
      fxCtx.stroke();
    });
    fxCtx.restore();
  } else if (isSear) {
    // Pulsing Fiery Amber Radial Hold Meter!
    const pulse = Math.sin(elapsedSec * 10) * 4;
    fxCtx.strokeStyle = 'rgba(255, 148, 36, 0.32)';
    fxCtx.lineWidth = 10;
    fxCtx.beginPath();
    fxCtx.arc(cx, cy, baseR + 4 + (isSearing ? pulse * 0.4 : 0), 0, Math.PI * 2);
    fxCtx.stroke();

    if (isSearing || searFrac > 0.01) {
      fxCtx.strokeStyle = '#ffbc42';
      fxCtx.lineWidth = 9;
      fxCtx.lineCap = 'round';
      fxCtx.beginPath();
      fxCtx.arc(cx, cy, baseR + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.03, searFrac));
      fxCtx.stroke();
    }
  }

  // 2. RAZOR-CRISP CONTRACTING TIMING RING + INNER STRIKE TARGET RING!
  const ringCol = cue.type === 'chop' ? '#9cf682' : (isSear ? '#ffad38' : '#ffe278');
  const hotCol = cue.type === 'chop' ? '#eaffdc' : (isSear ? '#fff0b8' : '#fff9dc');

  // Target inner ring (bold glow when inside strike window!)
  fxCtx.strokeStyle = inStrike ? hotCol : 'rgba(255, 250, 232, 0.85)';
  fxCtx.lineWidth = inStrike ? 4.5 : 2.6;
  fxCtx.beginPath();
  fxCtx.arc(cx, cy, baseR, 0, Math.PI * 2);
  fxCtx.stroke();

  if (!isSearing) {
    // Contracting approach ring
    fxCtx.strokeStyle = inStrike ? hotCol : ringCol;
    fxCtx.lineWidth = inStrike ? 5.0 : 3.2;
    fxCtx.beginPath();
    fxCtx.arc(cx, cy, Math.max(baseR, outerR), 0, Math.PI * 2);
    fxCtx.stroke();
  }

  // 3. UNMISTAKABLE ON-SUSHI FLOATING ACTION BADGE (No need to look away from the board!)
  let badgeText = '';
  let badgeBg = 'rgba(138, 22, 24, 0.94)';
  let badgeBorder = '#ffe278';
  if (cue.type === 'grand') {
    badgeText = inStrike ? '★ SLICE NOW! ★' : '⇄ SWIPE GRAND!';
    badgeBg = 'rgba(168, 18, 30, 0.96)';
    badgeBorder = '#fff2a4';
  } else if (cue.type === 'slice') {
    badgeText = inStrike ? '⚡ SWIPE NOW!' : '⇄ SWIPE';
  } else if (cue.type === 'chop') {
    badgeText = inStrike ? '⬇ TAP NOW!' : '⬇ TAP';
    badgeBg = 'rgba(22, 96, 40, 0.94)';
    badgeBorder = '#a8f88e';
  } else {
    badgeText = isSearing
      ? `▲ HOLD ${Math.round(searFrac * 100)}%`
      : (inStrike ? '▲ HOLD NOW!' : '▲ HOLD SEAR');
    badgeBg = 'rgba(166, 68, 12, 0.95)';
    badgeBorder = '#ffcf68';
  }

  const py = cy + baseR + 22;
  fxCtx.font = '900 12.5px "Segoe UI", system-ui, sans-serif';
  const tw = fxCtx.measureText(badgeText).width;
  const pw = tw + 22;
  const ph = 24;

  fxCtx.fillStyle = badgeBg;
  fxCtx.strokeStyle = inStrike ? '#ffffff' : badgeBorder;
  fxCtx.lineWidth = inStrike ? 2.2 : 1.6;
  fxCtx.beginPath();
  fxCtx.roundRect(cx - pw * 0.5, py - ph * 0.5, pw, ph, 999);
  fxCtx.fill();
  fxCtx.stroke();

  fxCtx.fillStyle = '#fffcf0';
  fxCtx.textAlign = 'center';
  fxCtx.textBaseline = 'middle';
  fxCtx.fillText(badgeText, cx, py + 0.5);

  fxCtx.restore();
}

function draw2DFX(dt, cue = null, beat = 0, isSearing = false, searFrac = 0, elapsedSec = 0) {
  fxCtx.clearRect(0, 0, stageW, stageH);

  // Subtle Instant Screen Hit/Miss Flash
  if (screenFlashAlpha > 0.005) {
    fxCtx.fillStyle = `rgba(${screenFlashColor}, ${screenFlashAlpha})`;
    fxCtx.fillRect(0, 0, stageW, stageH);
    screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 1.45);
  }

  // Projected Retina On-Sushi Gesture Guides!
  drawOnSushiCueGuide(cue, beat, isSearing, searFrac, elapsedSec);

  // Silver-Gold (or Crimson-Gold Fever!) Damascus Slash Trail!
  for (let i = slashPoints.length - 1; i >= 0; i--) {
    slashPoints[i].life -= dt * 4.2;
    if (slashPoints[i].life <= 0) slashPoints.splice(i, 1);
  }
  if (slashPoints.length >= 2) {
    const inFever = streak >= 4;
    fxCtx.save();
    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';
    for (let i = 1; i < slashPoints.length; i++) {
      const p0 = slashPoints[i - 1];
      const p1 = slashPoints[i];
      const a = Math.max(0, Math.min(p0.life, p1.life));
      fxCtx.strokeStyle = inFever ? `rgba(255, 92, 54, ${a * 0.65})` : `rgba(255, 206, 102, ${a * 0.62})`;
      fxCtx.lineWidth = Math.max(2.5, a * 16);
      fxCtx.beginPath();
      fxCtx.moveTo(p0.x, p0.y);
      fxCtx.lineTo(p1.x, p1.y);
      fxCtx.stroke();

      fxCtx.strokeStyle = `rgba(255, 254, 246, ${a * 0.98})`;
      fxCtx.lineWidth = Math.max(1.5, a * 5.2);
      fxCtx.beginPath();
      fxCtx.moveTo(p0.x, p0.y);
      fxCtx.lineTo(p1.x, p1.y);
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  // Crisp Expanding Hit Shockwave Rings
  for (let i = burstRings.length - 1; i >= 0; i--) {
    const b = burstRings[i];
    b.r += dt * 210;
    b.alpha -= dt * 2.8;
    if (b.alpha <= 0) {
      burstRings.splice(i, 1);
      continue;
    }
    fxCtx.save();
    fxCtx.globalAlpha = b.alpha;
    fxCtx.strokeStyle = b.color;
    fxCtx.lineWidth = 3.6;
    fxCtx.beginPath();
    fxCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // Directional Velocity-Aligned Blade Sparks!
  for (let i = fxSparks.length - 1; i >= 0; i--) {
    const s = fxSparks[i];
    s.life -= dt * 3.1;
    if (s.life <= 0) {
      fxSparks.splice(i, 1);
      continue;
    }
    s.vy += 420 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const speed = Math.hypot(s.vx, s.vy) || 1;
    const dx = (s.vx / speed) * s.len * s.life;
    const dy = (s.vy / speed) * s.len * s.life;
    fxCtx.save();
    fxCtx.globalAlpha = s.life;
    fxCtx.strokeStyle = s.color;
    fxCtx.lineWidth = 2.6;
    fxCtx.lineCap = 'round';
    fxCtx.beginPath();
    fxCtx.moveTo(s.x, s.y);
    fxCtx.lineTo(s.x - dx, s.y - dy);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // Floating Crispy Score Callouts (+520!)
  for (let i = floatingPts.length - 1; i >= 0; i--) {
    const f = floatingPts[i];
    f.life -= dt * 1.65;
    if (f.life <= 0) {
      floatingPts.splice(i, 1);
      continue;
    }
    f.y -= dt * 52;
    fxCtx.save();
    fxCtx.globalAlpha = Math.min(1, f.life * 1.4);
    fxCtx.font = '900 18px "Segoe UI", system-ui, sans-serif';
    fxCtx.textAlign = 'center';
    fxCtx.strokeStyle = 'rgba(20, 10, 6, 0.88)';
    fxCtx.lineWidth = 4;
    fxCtx.strokeText(f.text, f.x, f.y);
    fxCtx.fillStyle = f.color;
    fxCtx.fillText(f.text, f.x, f.y);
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

    // Active Cue Banner & High-Clarity Thumb-Pad Highlights (dims inactive pads + live countdown bar + NOW! pop!)
    activeCue = activeSearEvent || (eventIdx < events.length ? events[eventIdx] : null);
    padSliceEl.classList.remove('cue-ready', 'cue-hot', 'cue-dim');
    padChopEl.classList.remove('cue-ready', 'cue-hot', 'cue-dim');
    padSearEl.classList.remove('cue-ready', 'cue-hot', 'cue-dim');
    padSliceFill.style.width = '0%';
    padChopFill.style.width = '0%';
    padSearFill.style.width = '0%';

    if (activeCue && (activeCue.beat - beat <= 2.35 || activeCue === activeSearEvent)) {
      upcomingIsSear = activeCue.type === 'sear';
      const inStrikeWin = activeCue === activeSearEvent || (activeCue.beat - beat <= 0.72);
      const fillPct = activeCue === activeSearEvent
        ? Math.round(searFrac * 100)
        : Math.round(THREE.MathUtils.clamp(1 - (activeCue.beat - beat) / 2.2, 0, 1) * 100);

      cueTextEl.textContent = inStrikeWin && activeCue !== activeSearEvent
        ? `${getDefaultCueText(activeCue)} · NOW!`
        : getDefaultCueText(activeCue);
      cueIconEl.textContent = activeCue.type === 'chop' ? '⬇' : (activeCue.type === 'sear' ? '▲' : '⇄');
      cueBannerEl.className = `show cue-${activeCue.type}${inStrikeWin ? ' cue-hot-banner' : ''}`;

      const cls = inStrikeWin ? 'cue-hot' : 'cue-ready';
      if (activeCue.type === 'chop') {
        padChopEl.classList.add(cls);
        padChopFill.style.width = `${fillPct}%`;
        padSliceEl.classList.add('cue-dim');
        padSearEl.classList.add('cue-dim');
      } else if (activeCue.type === 'sear') {
        padSearEl.classList.add(cls);
        padSearFill.style.width = `${fillPct}%`;
        padSliceEl.classList.add('cue-dim');
        padChopEl.classList.add('cue-dim');
      } else {
        padSliceEl.classList.add(cls);
        padSliceFill.style.width = `${fillPct}%`;
        padChopEl.classList.add('cue-dim');
        padSearEl.classList.add('cue-dim');
      }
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
  if (streakPopTimer > 0) {
    streakPopTimer -= dt;
    if (streakPopTimer <= 0) hudStreakEl.classList.remove('pop');
  }

  // Crisp Arcade Action Hitstop (freezes 3D motion ~36ms on Perfect / Grand slices without drifting audio!)
  let visualDt = dt;
  if (hitstopTimer > 0) {
    hitstopTimer -= dt;
    visualDt = dt * 0.08;
  }

  kitchen.update(visualDt, elapsedSec, beat, state === 'play', comboHeat, upcomingIsSear);

  frameCount++;
  if (frameCount % 2 === 0) {
    renderer.shadowMap.needsUpdate = true;
  }

  const fever = state === 'play'
    ? THREE.MathUtils.clamp((streak - 4) / 8, 0, 1)
    : (state === 'reveal' && kitchen.endingMode === 'victory' ? 0.55 : 0);
  postFX.render(kitchen.scene, kitchen.camera, fever, adaptiveReduced);
  draw2DFX(dt, activeCue, beat, isHoldingSear && !!activeSearEvent, searFrac, elapsedSec);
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
