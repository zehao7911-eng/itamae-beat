// Authentic Tsugaru Shamisen, Taiko Drum, Hyoshigi Clapper, Funk Bass & Culinary Knife/Aburi ASMR Audio Engine!

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// 3 Joyful Escalating Omakase Rhythm Courses (~39–42s each):
// Actions:
//  - 'slice' (SWIPE -> Damascus blade streaks across cutting board, slicing real 3D sashimi/maki onto the Geta plate!)
//  - 'chop'  (TAP   -> Crisp vertical Hinoki woodblock "TON!" chop / garnish stamp!)
//  - 'sear'  (HOLD  -> Roaring Brass Culinary Torch Aburi-sears salmon/wagyu nigiri with golden flames!)
//  - 'grand' (FINAL SWIPE/TAP -> Slow-mo Golden Dragon Roll Master Cut!)
export const ITAMAE_TRACKS = [
  {
    id: 'kyoto',
    name: 'KYOTO SWING',
    shortName: 'KYOTO',
    subtitle: 'Shamisen Groove · 112 BPM',
    bpm: 112,
    rootMidi: 57, // A Yo/In-sen Japanese Pentatonic!
    totalBeats: 72,
    course2Beat: 24, // Aburi Flame Torch + Salmon & Toro arrive!
    course3Beat: 48, // Golden Omakase Frenzy + Gold-Leaf Festival!
    events: [
      // COURSE 1: CRISP CUCUMBER MAKI, GOLDEN TAMAGO & EBI SHRIMP!
      { beat: 6, type: 'slice', ingredient: 'cucumber', label: 'SWIPE · SLICE MAKI!' },
      { beat: 8, type: 'slice', ingredient: 'cucumber' },
      { beat: 10, type: 'chop', ingredient: 'cucumber', label: 'TAP · CHOP TON!' },
      { beat: 13, type: 'slice', ingredient: 'tamago', label: 'SWIPE · SLICE TAMAGO!' },
      { beat: 15, type: 'slice', ingredient: 'tamago' },
      { beat: 17, type: 'chop', ingredient: 'ebi', label: 'TAP · EBI SHRIMP!' },
      { beat: 20, type: 'slice', ingredient: 'tuna', label: 'SWIPE · BLUEFIN TUNA!' },
      { beat: 22, type: 'chop', ingredient: 'tuna' },
      // COURSE 2: KING SALMON & ABURI TORCH SEARING!
      { beat: 27, type: 'slice', ingredient: 'salmon', label: 'SWIPE · KING SALMON!' },
      { beat: 29, type: 'slice', ingredient: 'salmon' },
      { beat: 32, type: 'sear', ingredient: 'salmon', dur: 2, label: 'HOLD · ABURI TORCH!' },
      { beat: 37, type: 'chop', ingredient: 'ebi' },
      { beat: 39, type: 'slice', ingredient: 'tuna' },
      { beat: 42, type: 'sear', ingredient: 'salmon', dur: 2 },
      { beat: 46, type: 'slice', ingredient: 'salmon' },
      // COURSE 3: MASTER OMAKASE FRENZY -> GOLDEN DRAGON FINALE!
      { beat: 51, type: 'slice', ingredient: 'salmon' },
      { beat: 52.5, type: 'chop', ingredient: 'ebi' },
      { beat: 54.5, type: 'slice', ingredient: 'tuna' },
      { beat: 56, type: 'chop', ingredient: 'tuna' },
      { beat: 59, type: 'sear', ingredient: 'salmon', dur: 2.5, label: 'HOLD · GOLDEN SEAR!' },
      { beat: 64, type: 'slice', ingredient: 'dragon' },
      { beat: 65.5, type: 'chop', ingredient: 'dragon' },
      { beat: 68, type: 'grand', ingredient: 'dragon', label: 'SWIPE · GRAND CUT!' },
    ],
  },
  {
    id: 'tokyo',
    name: 'TOKYO RUSH',
    shortName: 'TOKYO',
    subtitle: 'Izakaya Funk · 122 BPM',
    bpm: 122,
    rootMidi: 55, // G Pentatonic
    totalBeats: 80,
    course2Beat: 26,
    course3Beat: 54,
    events: [
      // COURSE 1
      { beat: 6, type: 'slice', ingredient: 'cucumber', label: 'SWIPE · SLICE MAKI!' },
      { beat: 7.5, type: 'slice', ingredient: 'cucumber' },
      { beat: 9.5, type: 'chop', ingredient: 'cucumber', label: 'TAP · CHOP TON!' },
      { beat: 12, type: 'slice', ingredient: 'tamago' },
      { beat: 14, type: 'chop', ingredient: 'tamago' },
      { beat: 16, type: 'slice', ingredient: 'tuna' },
      { beat: 18, type: 'slice', ingredient: 'tuna' },
      { beat: 20, type: 'chop', ingredient: 'tuna' },
      { beat: 23, type: 'slice', ingredient: 'tamago' },
      // COURSE 2
      { beat: 29, type: 'slice', ingredient: 'salmon', label: 'SWIPE · KING SALMON!' },
      { beat: 31, type: 'chop', ingredient: 'salmon' },
      { beat: 34, type: 'sear', ingredient: 'salmon', dur: 2, label: 'HOLD · ABURI TORCH!' },
      { beat: 39, type: 'slice', ingredient: 'tuna' },
      { beat: 40.5, type: 'slice', ingredient: 'tuna' },
      { beat: 42.5, type: 'chop', ingredient: 'tuna' },
      { beat: 45.5, type: 'sear', ingredient: 'salmon', dur: 2 },
      { beat: 50, type: 'slice', ingredient: 'salmon' },
      { beat: 52, type: 'chop', ingredient: 'salmon' },
      // COURSE 3
      { beat: 57, type: 'slice', ingredient: 'salmon' },
      { beat: 58.5, type: 'chop', ingredient: 'salmon' },
      { beat: 60.5, type: 'slice', ingredient: 'tuna' },
      { beat: 62, type: 'chop', ingredient: 'tuna' },
      { beat: 65, type: 'sear', ingredient: 'salmon', dur: 2.5, label: 'HOLD · GOLDEN SEAR!' },
      { beat: 70, type: 'slice', ingredient: 'dragon' },
      { beat: 71.5, type: 'slice', ingredient: 'dragon' },
      { beat: 73, type: 'chop', ingredient: 'dragon' },
      { beat: 76, type: 'grand', ingredient: 'dragon', label: 'SWIPE · GRAND CUT!' },
    ],
  },
  {
    id: 'omakase',
    name: 'OMAKASE MASTER',
    shortName: 'MASTER',
    subtitle: 'Tsugaru Virtuoso · 132 BPM',
    bpm: 132,
    rootMidi: 60, // C Pentatonic
    totalBeats: 88,
    course2Beat: 28,
    course3Beat: 58,
    events: [
      // COURSE 1
      { beat: 6, type: 'slice', ingredient: 'cucumber', label: 'SWIPE · SLICE MAKI!' },
      { beat: 7.5, type: 'slice', ingredient: 'cucumber' },
      { beat: 9, type: 'chop', ingredient: 'cucumber', label: 'TAP · CHOP TON!' },
      { beat: 11.5, type: 'slice', ingredient: 'tamago' },
      { beat: 13, type: 'chop', ingredient: 'tamago' },
      { beat: 15, type: 'slice', ingredient: 'tuna' },
      { beat: 16.5, type: 'slice', ingredient: 'tuna' },
      { beat: 18, type: 'chop', ingredient: 'tuna' },
      { beat: 20.5, type: 'slice', ingredient: 'cucumber' },
      { beat: 22.5, type: 'chop', ingredient: 'cucumber' },
      { beat: 25, type: 'slice', ingredient: 'tamago' },
      // COURSE 2
      { beat: 31, type: 'slice', ingredient: 'salmon', label: 'SWIPE · KING SALMON!' },
      { beat: 32.5, type: 'slice', ingredient: 'salmon' },
      { beat: 34.5, type: 'sear', ingredient: 'salmon', dur: 2, label: 'HOLD · ABURI TORCH!' },
      { beat: 39.5, type: 'chop', ingredient: 'tuna' },
      { beat: 41, type: 'slice', ingredient: 'tuna' },
      { beat: 42.5, type: 'chop', ingredient: 'tuna' },
      { beat: 45, type: 'slice', ingredient: 'salmon' },
      { beat: 47.5, type: 'sear', ingredient: 'salmon', dur: 2 },
      { beat: 52.5, type: 'slice', ingredient: 'tuna' },
      { beat: 54, type: 'chop', ingredient: 'tuna' },
      { beat: 55.5, type: 'slice', ingredient: 'salmon' },
      // COURSE 3
      { beat: 61, type: 'slice', ingredient: 'salmon' },
      { beat: 62.5, type: 'chop', ingredient: 'salmon' },
      { beat: 64, type: 'slice', ingredient: 'tuna' },
      { beat: 65.5, type: 'chop', ingredient: 'tuna' },
      { beat: 68, type: 'sear', ingredient: 'salmon', dur: 2.5, label: 'HOLD · GOLDEN SEAR!' },
      { beat: 73.5, type: 'slice', ingredient: 'dragon' },
      { beat: 75, type: 'slice', ingredient: 'dragon' },
      { beat: 76.5, type: 'chop', ingredient: 'dragon' },
      { beat: 78.5, type: 'slice', ingredient: 'dragon' },
      { beat: 80.5, type: 'chop', ingredient: 'dragon' },
      { beat: 83.5, type: 'grand', ingredient: 'dragon', label: 'SWIPE · GRAND CUT!' },
    ],
  },
];

// Upbeat Japanese Yo-Scale & Tsugaru Pentatonic Riff (A-C-D-E-G-A!)
const SHAMISEN_RIFF = [0, 3, 5, 7, 10, 7, 5, 3, 0, 5, 7, 12, 10, 7, 5, 3];
const BASS_ROOTS = [0, 0, 5, 7]; // I - I - IV - V groovy Japanese funk turnaround!

export class ItamaeAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.noiseBuf = null;
    this.muted = false;

    this.trackIndex = 0;
    this.track = ITAMAE_TRACKS[0];
    this.playing = false;
    this.startTime = 0;
    this.nextStepIndex = 0;
    this.comboHeat = 0;
    this.sizzleTimer = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.92;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 18;
      comp.ratio.value = 4.0;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.72;
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 1.0;

      this.musicBus.connect(comp);
      this.sfxBus.connect(comp);
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);

      const len = Math.floor(this.ctx.sampleRate * 1.4);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  selectTrack(idx) {
    this.trackIndex = ((idx % ITAMAE_TRACKS.length) + ITAMAE_TRACKS.length) % ITAMAE_TRACKS.length;
    this.track = ITAMAE_TRACKS[this.trackIndex];
  }

  startTrack(idx = this.trackIndex) {
    this.ensureContext();
    this.selectTrack(idx);
    this.playing = true;
    this.startTime = this.ctx.currentTime + 0.06;
    this.nextStepIndex = 0;
    this.comboHeat = 0;
  }

  stopTrack() {
    this.playing = false;
  }

  getBeat() {
    if (!this.playing || !this.ctx) return 0;
    const elapsed = Math.max(0, this.ctx.currentTime - this.startTime);
    return elapsed * (this.track.bpm / 60);
  }

  update(dt, comboHeat = 0, isSearing = false) {
    if (!this.playing || !this.ctx) return;
    this.comboHeat = comboHeat;

    // Live continuous Aburi Culinary Torch Flame Roar + Sizzling Oil Crackle while holding SEAR!
    if (isSearing) {
      this.sizzleTimer -= dt;
      if (this.sizzleTimer <= 0) {
        this.sizzleTimer = 0.075;
        this._playTorchSizzlePulse(this.ctx.currentTime);
      }
    }

    const spb = 60 / this.track.bpm;
    const lookahead = 0.14;
    const now = this.ctx.currentTime;

    while (true) {
      const beatWhole = Math.floor(this.nextStepIndex / 2);
      const isOffbeat = this.nextStepIndex % 2 === 1;
      const swing = isOffbeat ? 0.54 : 0.0;
      const stepBeat = beatWhole + swing;
      if (stepBeat > this.track.totalBeats + 1) break;

      const stepTime = this.startTime + stepBeat * spb;
      if (stepTime > now + lookahead) break;

      if (stepTime >= now - 0.03) {
        this._scheduleIzakayaStep(beatWhole, isOffbeat, stepTime, spb);
      }
      this.nextStepIndex++;
    }
  }

  _scheduleIzakayaStep(beat, isOffbeat, time, spb) {
    const t = this.track;
    const barBeat = beat % 4;
    const barIdx = Math.floor(beat / 4);
    const root = t.rootMidi;
    const bassShift = BASS_ROOTS[barIdx % BASS_ROOTS.length];
    const inCourse2 = beat >= t.course2Beat;
    const inCourse3 = beat >= t.course3Beat;

    // 1. Deep Warm Festival Taiko Drum on beats 1 & 3 (plus driving 8th push in Course 3!)
    if (!isOffbeat && (barBeat === 0 || barBeat === 2)) {
      this._playTaiko(time, barBeat === 0 ? 0.42 : 0.30);
    } else if (inCourse3 && isOffbeat && barBeat === 3) {
      this._playTaiko(time, 0.24);
    }

    // 2. Crisp Hyoshigi Wooden Clappers (拍子木) on beats 2 & 4!
    if (!isOffbeat && (barBeat === 1 || barBeat === 3)) {
      this._playHyoshigi(time, 0.20);
    }

    // 3. Funky Slap Upright Bass Groove
    if (!isOffbeat) {
      const bNote = barBeat === 0 ? bassShift : (barBeat === 2 ? bassShift + 7 : bassShift + 5);
      if (barBeat === 0 || barBeat === 2 || inCourse2) {
        this._playFunkBass(time, midiToFreq(root - 12 + bNote), spb * 0.65, 0.28);
      }
    }

    // 4. Plucked Tsugaru Shamisen Riff!
    if (beat >= 2) {
      const semi = SHAMISEN_RIFF[(beat * 2 + (isOffbeat ? 1 : 0)) % SHAMISEN_RIFF.length];
      if (!isOffbeat || (inCourse2 && barBeat % 2 === 1) || inCourse3) {
        this._playShamisen(
          time,
          midiToFreq(root + 12 + semi + (bassShift === 5 ? 2 : 0)),
          spb * 0.48,
          0.14 + this.comboHeat * 0.05
        );
      }
    }

    // 5. Sparkling High Koto Harmonics in Course 2 & 3!
    if ((inCourse2 && !isOffbeat && barBeat === 0) || (inCourse3 && !isOffbeat && barBeat === 2)) {
      this._playKotoSparkle(time, midiToFreq(root + 24 + bassShift), 0.72, 0.13);
    }
  }

  _playTaiko(time, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(148, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.16);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  _playHyoshigi(time, vol) {
    const ctx = this.ctx;
    // Authentic dual-overtone hardwood clapper click
    [1680, 2740].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, time);
      osc.frequency.exponentialRampToValueAtTime(f * 0.85, time + 0.032);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(idx === 0 ? vol : vol * 0.55, time + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.048);
      osc.connect(g);
      g.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + 0.055);
    });
  }

  _playFunkBass(time, freq, dur, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.04, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.02);
    flt.type = 'lowpass';
    flt.frequency.value = 620;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  _playShamisen(time, freq, dur, vol, bus = null) {
    const ctx = this.ctx;
    // Percussive Tsugaru Shamisen bachi-sawari buzz pluck!
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 1.015, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.018);
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(2200, time);
    flt.frequency.exponentialRampToValueAtTime(980, time + dur);
    flt.Q.value = 1.6;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(bus || this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  _playKotoSparkle(time, freq, dur, vol, bus = null) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    osc.connect(g);
    g.connect(bus || this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  _playTorchSizzlePulse(time) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3400 + Math.random() * 1400;
    bp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(0.15, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.002, time + 0.09);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);
    src.start(time);
    src.stop(time + 0.10);
  }

  // ---- SIGNATURE CULINARY ASMR & KATANA SLICE FOLEY! ----

  // Crisp Damascus Steel "SHING!" + Hinoki Cutting Board "TOK!" + Shamisen Chord!
  playSliceHit(perfect = true) {
    this.ensureContext();
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // 1. High metallic blade gleam sweep
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, t);
    hp.frequency.exponentialRampToValueAtTime(6200, t + 0.09);
    hp.Q.value = 2.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(perfect ? 0.28 : 0.18, t + 0.008);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.16);

    // 2. Crisp Hinoki Cutting Board Wood-Knock "TOK!"
    const tok = ctx.createOscillator();
    const tg = ctx.createGain();
    tok.type = 'sine';
    tok.frequency.setValueAtTime(760, t + 0.018);
    tok.frequency.exponentialRampToValueAtTime(340, t + 0.065);
    tg.gain.setValueAtTime(0.001, t + 0.018);
    tg.gain.linearRampToValueAtTime(0.28, t + 0.022);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    tok.connect(tg);
    tg.connect(this.sfxBus);
    tok.start(t + 0.018);
    tok.stop(t + 0.09);

    // 3. Musical Shamisen Power Note!
    const root = this.track.rootMidi + 12;
    this._playShamisen(t, midiToFreq(root + (perfect ? 12 : 7)), 0.26, perfect ? 0.24 : 0.16, this.sfxBus);
    if (perfect) {
      this._playKotoSparkle(t + 0.015, midiToFreq(root + 19), 0.36, 0.14, this.sfxBus);
    }
  }

  // Ultra-Tactile Hinoki Rapid Chop "TON!" + Crisp Crunch!
  playChopHit(perfect = true) {
    this.ensureContext();
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.045);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(perfect ? 0.34 : 0.24, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.075);

    const root = this.track.rootMidi + 12;
    this._playKotoSparkle(t, midiToFreq(root + (perfect ? 15 : 12)), 0.24, 0.18, this.sfxBus);
  }

  // Aburi Culinary Sear Complete: Golden Caramelization Chime!
  playSearComplete(perfect = true) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const root = this.track.rootMidi + 12;
    [0, 5, 7, 12].forEach((semi, i) => {
      this._playKotoSparkle(t + i * 0.038, midiToFreq(root + 12 + semi), 0.55, perfect ? 0.20 : 0.13, this.sfxBus);
    });
  }

  // Final Grand Dragon Roll Master Cut!
  playGrandCut() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const root = this.track.rootMidi;
    this.playSliceHit(true);
    this._playTaiko(t, 0.52);
    [0, 3, 5, 7, 12, 15, 19].forEach((semi, i) => {
      this._playKotoSparkle(t + 0.03 + i * 0.042, midiToFreq(root + 12 + semi), 0.9, 0.17, this.sfxBus);
    });
  }

  playCourseAdvance() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    this._playHyoshigi(t, 0.28);
    this._playHyoshigi(t + 0.10, 0.32);
    this._playKotoSparkle(t + 0.12, midiToFreq(this.track.rootMidi + 24), 0.55, 0.18, this.sfxBus);
  }

  playMiss() {
    this.ensureContext();
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Dull clumsy board thud + comedic bent Shamisen twang
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.20);
    g.gain.setValueAtTime(0.20, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  playEndingFanfare(failed = false) {
    this.ensureContext();
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = this.track.rootMidi + 12;
    if (failed) {
      // Comical knife-stick THUNK + sad sliding Shamisen string!
      this._playTaiko(t, 0.38);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(115, t + 0.65);
      g.gain.setValueAtTime(0.20, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.70);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + 0.08);
      osc.stop(t + 0.72);
    } else {
      // Celebratory Kyoto Omakase Festival Fanfare (Hyoshigi + Koto Cascade + Taiko!)
      this._playHyoshigi(t, 0.30);
      this._playTaiko(t + 0.08, 0.45);
      [0, 5, 7, 12, 15, 19].forEach((semi, i) => {
        this._playKotoSparkle(t + 0.08 + i * 0.06, midiToFreq(root + semi), 0.95, 0.20, this.sfxBus);
      });
    }
  }
}
