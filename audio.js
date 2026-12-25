'use strict';

(function (root, factory) {
  root.EchoRingAudio = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const MUTE_KEY = 'echo-ring.muted';
  let ctx = null;
  let master = null;
  let filter = null;
  let delay = null;
  let delayFeedback = null;
  let noiseBuffer = null;
  let muted = false;

  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch {}

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.65;

      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2600;
      filter.Q.value = 1.2;

      // Subtle stereo echo tail for the "Echo Ring" vibe
      delay = ctx.createDelay(0.6);
      delay.delayTime.value = 0.24;
      delayFeedback = ctx.createGain();
      delayFeedback.gain.value = 0.26;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.24;

      filter.connect(master);
      filter.connect(delay);
      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(master);
      master.connect(ctx.destination);

      // Create reusable crisp noise buffer for hi-hat & glass shatter
      const len = Math.floor(ctx.sampleRate * 0.25);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    return ensureContext();
  }

  function isMuted() {
    return muted;
  }

  function setMuted(next) {
    muted = Boolean(next);
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {}
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.65, ctx.currentTime, 0.02);
    }
    return muted;
  }

  function toggleMute() {
    const m = setMuted(!muted);
    if (!m) ensureContext();
    return m;
  }

  // FM electric piano / marimba pluck on wall bounce
  function playBounce(noteMidi, bassMidi, multiplier, ringsCleared, bounceCount) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const freq = midiToFreq(noteMidi);

    // Brighten lowpass filter as player breaks more rings & charges multiplier
    const targetCutoff = Math.min(9500, 2000 + ringsCleared * 340 + multiplier * 260);
    filter.frequency.setTargetAtTime(targetCutoff, now, 0.05);

    // Carrier + FM Modulator (Marimba / EP bell texture)
    const car = ac.createOscillator();
    const mod = ac.createOscillator();
    const modGain = ac.createGain();
    const env = ac.createGain();

    car.type = 'sine';
    car.frequency.setValueAtTime(freq, now);
    mod.type = 'triangle';
    mod.frequency.setValueAtTime(freq * 2, now);

    const fmDepth = freq * (0.9 + Math.min(1.6, multiplier * 0.14));
    modGain.gain.setValueAtTime(fmDepth, now);
    modGain.gain.exponentialRampToValueAtTime(1, now + 0.14);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.26, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);

    mod.connect(modGain);
    modGain.connect(car.frequency);
    car.connect(env);
    env.connect(filter);

    car.start(now);
    mod.start(now);
    car.stop(now + 0.38);
    mod.stop(now + 0.38);

    // Add shimmering octave harmonic once >= 3 rings cleared
    if (ringsCleared >= 3) {
      const oct = ac.createOscillator();
      const octEnv = ac.createGain();
      oct.type = 'triangle';
      oct.frequency.setValueAtTime(freq * 2, now);
      octEnv.gain.setValueAtTime(0.001, now);
      octEnv.gain.linearRampToValueAtTime(0.075, now + 0.01);
      octEnv.gain.exponentialRampToValueAtTime(0.0006, now + 0.28);
      oct.connect(octEnv);
      octEnv.connect(filter);
      oct.start(now);
      oct.stop(now + 0.3);
    }

    // Soft bass pulse every 4 bounces
    if (bassMidi && bounceCount % 4 === 1) {
      const sub = ac.createOscillator();
      const subEnv = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(midiToFreq(bassMidi), now);
      subEnv.gain.setValueAtTime(0.001, now);
      subEnv.gain.linearRampToValueAtTime(0.16, now + 0.012);
      subEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
      sub.connect(subEnv);
      subEnv.connect(master);
      sub.start(now);
      sub.stop(now + 0.44);
    }

    // Groove drums unlock at >= 5 rings cleared!
    if (ringsCleared >= 5) {
      if (bounceCount % 2 === 1) playKick(ac, now, 0.24);
      else playHiHat(ac, now, 0.09);
    }
  }

  function playKick(ac, time, gainPeak) {
    const osc = ac.createOscillator();
    const env = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.11);
    env.gain.setValueAtTime(gainPeak, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(env);
    env.connect(master);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  function playHiHat(ac, time, gainPeak) {
    if (!noiseBuffer) return;
    const noiseNode = ac.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);
    const env = ac.createGain();
    env.gain.setValueAtTime(gainPeak, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.055);
    noiseNode.connect(hp);
    hp.connect(env);
    env.connect(master);
    noiseNode.start(time);
    noiseNode.stop(time + 0.06);
  }

  // Ring shatter: glass burst + sub-bass shockwave + resonant chord arpeggio
  function playShatter(noteMidi, isClutch) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    // 1. Sub-bass impact
    const sub = ac.createOscillator();
    const subEnv = ac.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isClutch ? 115 : 95, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.26);
    subEnv.gain.setValueAtTime(isClutch ? 0.42 : 0.34, now);
    subEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    sub.connect(subEnv);
    subEnv.connect(master);
    sub.start(now);
    sub.stop(now + 0.34);

    // 2. Glass shatter noise transient
    if (noiseBuffer) {
      const noiseNode = ac.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(4200, now);
      bp.Q.value = 1.6;
      const nEnv = ac.createGain();
      nEnv.gain.setValueAtTime(0.24, now);
      nEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      noiseNode.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(master);
      noiseNode.start(now);
      noiseNode.stop(now + 0.2);
    }

    // 3. Sparkling triad chime
    const intervals = isClutch ? [0, 7, 12, 19] : [0, 7, 12];
    intervals.forEach((semi, idx) => {
      const t = now + idx * 0.028;
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(noteMidi + semi), t);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.15, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0008, t + 0.44);
      osc.connect(env);
      env.connect(filter);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  // Escape / Crush power-down sweep
  function playGameOver(reason) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const lp = ac.createBiquadFilter();
    const env = ac.createGain();

    osc.type = reason === 'crushed' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(reason === 'crushed' ? 180 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.42);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1200, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.42);

    env.gain.setValueAtTime(0.24, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(lp);
    lp.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  return {
    unlock,
    isMuted,
    setMuted,
    toggleMute,
    playBounce,
    playShatter,
    playGameOver
  };
});
