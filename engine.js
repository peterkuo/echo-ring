'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.EchoRingEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const TAU = Math.PI * 2;
  const MAX_SUBSTEP = 1 / 240;
  const MAX_SUBSTEPS = 8;

  const MELODIES = [
    {
      id: 'midnight',
      nameEn: 'Midnight Pentatonic',
      nameZh: '午夜五聲',
      hue: 192,
      // D minor pentatonic / synth arpeggio MIDI notes
      notes: [62, 65, 69, 72, 74, 72, 69, 65, 60, 64, 67, 72, 74, 72, 67, 64,
              58, 62, 65, 70, 72, 70, 65, 62, 57, 60, 64, 69, 72, 69, 64, 60],
      bass: [38, 36, 34, 33]
    },
    {
      id: 'synthwave',
      nameEn: 'Neon Synthwave',
      nameZh: '霓虹合成浪潮',
      hue: 312,
      // A minor synthwave progression (Am - F - C - G)
      notes: [69, 72, 76, 81, 79, 76, 72, 76, 65, 69, 72, 77, 76, 72, 69, 72,
              60, 64, 67, 72, 76, 72, 67, 64, 67, 71, 74, 79, 76, 74, 71, 67],
      bass: [45, 41, 36, 43]
    },
    {
      id: 'starlight',
      nameEn: 'Starlight Arpeggio',
      nameZh: '星光琶音',
      hue: 222,
      // E minor / G major dreamy arpeggio
      notes: [64, 67, 71, 74, 76, 74, 71, 67, 60, 64, 67, 71, 74, 71, 67, 64,
              67, 71, 74, 79, 78, 74, 71, 67, 62, 66, 69, 74, 76, 74, 69, 66],
      bass: [40, 36, 43, 38]
    },
    {
      id: 'dorian',
      nameEn: 'Cyber Dorian',
      nameZh: '賽博調式',
      hue: 168,
      // C dorian groove
      notes: [60, 63, 67, 70, 72, 70, 69, 67, 62, 65, 69, 72, 74, 72, 69, 65,
              63, 67, 70, 74, 75, 74, 70, 67, 58, 62, 65, 70, 72, 70, 65, 62],
      bass: [36, 38, 39, 34]
    },
    {
      id: 'aurora',
      nameEn: 'Aurora Lydian',
      nameZh: '極光利底亞',
      hue: 266,
      // F lydian bright shimmer
      notes: [65, 69, 72, 76, 79, 76, 72, 69, 67, 71, 74, 76, 79, 76, 74, 71,
              69, 72, 76, 81, 79, 76, 72, 69, 64, 67, 71, 76, 74, 71, 67, 64],
      bass: [41, 43, 45, 40]
    },
    {
      id: 'solar',
      nameEn: 'Solar Groove',
      nameZh: '日光律動',
      hue: 28,
      // G major pentatonic upbeat
      notes: [67, 69, 71, 74, 79, 76, 74, 71, 64, 67, 69, 71, 76, 74, 71, 69,
              60, 64, 67, 72, 74, 72, 67, 64, 62, 66, 69, 74, 76, 74, 71, 69],
      bass: [43, 40, 36, 38]
    }
  ];

  function normalizeAngle(a) {
    if (!Number.isFinite(a)) return 0;
    let r = a % TAU;
    if (r < 0) r += TAU;
    return r >= TAU ? 0 : r;
  }

  function angleDiff(a, b) {
    let d = normalizeAngle(a) - normalizeAngle(b);
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getDailyDateKey(date) {
    const d = date instanceof Date ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getDailySeed(dateKey) {
    return hashString('ECHO_RING_DAILY_' + String(dateKey || getDailyDateKey()));
  }

  function getMelodyForSeed(seed) {
    const idx = Math.abs(seed >>> 0) % MELODIES.length;
    return MELODIES[idx];
  }

  function clamp(v, min, max) {
    if (!Number.isFinite(v)) return min;
    return v < min ? min : (v > max ? max : v);
  }

  // Deterministic ring generator for a given (seed, ringIndex >= 1)
  function generateRing(seed, ringIndex, baseHue) {
    const idx = Math.max(1, Math.floor(ringIndex));
    const rng = mulberry32(hashString(`${seed >>> 0}:ring:${idx}`));
    const diff = Math.min(1, (idx - 1) / 22);

    // Normalized world units: arena radius = 1.0
    const startRadius = 0.86 - Math.min(0.08, (idx - 1) * 0.004);
    const minRadius = 0.21;
    // Shrink speed gently ramps up with ring count
    const shrinkRate = 0.024 + diff * 0.032 + Math.min(0.015, Math.max(0, idx - 22) * 0.0012);

    // Fatal gap gets slightly wider as difficulty increases, capped cleanly
    const gapHalf = clamp(0.24 + diff * 0.14, 0.22, 0.42);
    // Gold resonant arc gets slightly tighter as difficulty increases, stays fair
    const goldHalf = clamp(0.32 - diff * 0.11, 0.19, 0.34);

    const gapCenter = normalizeAngle(rng() * TAU);
    // Keep gold arc safely away from the fatal gap (at least 0.55 rad buffer between edges)
    const minSep = gapHalf + goldHalf + 0.55;
    const avail = Math.max(0.2, TAU - minSep * 2);
    const goldCenter = normalizeAngle(gapCenter + minSep + rng() * avail);

    const hueShift = ((idx - 1) * 23) % 360;
    const hue = (baseHue + hueShift) % 360;

    return {
      index: idx,
      radius: startRadius,
      startRadius,
      minRadius,
      shrinkRate,
      gapCenter,
      gapHalf,
      goldCenter,
      goldHalf,
      hue,
      pulse: 0
    };
  }

  // Classify a wall contact at localAngle relative to ring rotation
  function classifyContact(localAngle, ring) {
    const goldDist = Math.abs(angleDiff(localAngle, ring.goldCenter));
    const goldAssist = 0.032;
    if (goldDist <= ring.goldHalf + goldAssist) return 'gold';

    const gapDist = Math.abs(angleDiff(localAngle, ring.gapCenter));
    const gapForgiveness = 0.022;
    if (gapDist <= Math.max(0.05, ring.gapHalf - gapForgiveness)) return 'gap';

    return 'wall';
  }

  // Pure velocity reflection off inward unit normal (nx, ny) with tangential spin coupling
  function reflectVelocity(vx, vy, nx, ny, speedBoost, maxSpeed, spinCoupling) {
    const vn = vx * nx + vy * ny;
    let rvx = vx;
    let rvy = vy;
    if (vn < 0) {
      rvx = vx - 2 * vn * nx;
      rvy = vy - 2 * vn * ny;
    } else {
      // Ensure inward bounce even if numerical drift made vn >= 0
      const spd = Math.hypot(vx, vy) || 0.7;
      rvx = nx * spd;
      rvy = ny * spd;
    }

    // Tangential coupling from ring rotation: tangent is (-ny, nx)
    if (Number.isFinite(spinCoupling) && spinCoupling !== 0) {
      rvx += -ny * spinCoupling;
      rvy += nx * spinCoupling;
    }

    // Slight inward bias prevents infinite shallow-angle wall hugging
    const curSpd = Math.hypot(rvx, rvy) || 0.7;
    const inwardDot = (rvx * nx + rvy * ny) / curSpd;
    if (inwardDot < 0.24) {
      rvx += nx * curSpd * 0.22;
      rvy += ny * curSpd * 0.22;
    }

    const newSpd = Math.min(maxSpeed, Math.hypot(rvx, rvy) * speedBoost);
    const norm = Math.hypot(rvx, rvy) || 1;
    const outVx = (rvx / norm) * newSpd;
    const outVy = (rvy / norm) * newSpd;
    return {
      vx: Number.isFinite(outVx) ? outVx : 0,
      vy: Number.isFinite(outVy) ? outVy : -0.7
    };
  }

  function encodeChallenge(payload) {
    const mode = payload.mode === 'daily' ? 'd' : 'e';
    const seed = (payload.seed >>> 0).toString(36);
    const startRing = Math.max(1, Math.floor(payload.startRing || 1));
    const rawTarget = payload.targetRing !== undefined && payload.targetRing !== null
      ? Math.floor(payload.targetRing)
      : startRing;
    const targetRing = Math.max(0, rawTarget);
    const targetScore = Math.max(0, Math.floor(payload.targetScore || 0));
    const dateKey = mode === 'd' && payload.dateKey ? String(payload.dateKey).replace(/[^0-9-]/g, '') : '';
    const base = `${mode}_${seed}_${startRing}_${targetRing}_${targetScore}`;
    return dateKey ? `${base}_${dateKey}` : base;
  }

  function decodeChallenge(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim().replace(/^#?c=/, '');
    if (!trimmed || trimmed.length > 96) return null;
    const parts = trimmed.split('_');
    if (parts.length < 5 || parts.length > 6) return null;
    const mode = parts[0] === 'd' ? 'daily' : (parts[0] === 'e' ? 'endless' : null);
    if (!mode) return null;
    const seed = parseInt(parts[1], 36);
    const startRing = parseInt(parts[2], 10);
    const targetRing = parseInt(parts[3], 10);
    const targetScore = parseInt(parts[4], 10);
    if (!Number.isFinite(seed) || !Number.isFinite(startRing) || !Number.isFinite(targetRing) || !Number.isFinite(targetScore)) {
      return null;
    }
    if (startRing < 1 || startRing > 999 || targetRing < 0 || targetRing > 999 || targetScore < 0 || targetScore > 99999999) {
      return null;
    }
    const dateKey = parts[5] && /^\d{4}-\d{2}-\d{2}$/.test(parts[5]) ? parts[5] : null;
    return {
      mode,
      seed: seed >>> 0,
      startRing,
      targetRing: Math.max(startRing - 1, targetRing),
      targetScore,
      dateKey
    };
  }

  function createGameState(options) {
    const opts = options || {};
    const mode = opts.mode === 'daily' ? 'daily' : 'endless';
    const dateKey = opts.dateKey || getDailyDateKey();
    const seed = (opts.seed !== undefined && opts.seed !== null)
      ? (opts.seed >>> 0)
      : (mode === 'daily' ? getDailySeed(dateKey) : ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0));
    const startRing = Math.max(1, Math.floor(opts.startRing || 1));
    const melody = getMelodyForSeed(seed);
    const rng = mulberry32(hashString(`${seed}:init:${startRing}`));

    const activeRing = generateRing(seed, startRing, melody.hue);
    const previewRings = [
      generateRing(seed, startRing + 1, melody.hue),
      generateRing(seed, startRing + 2, melody.hue)
    ];

    // Launch ball toward solid wall first (away from gap) so start is always fair
    const launchAngle = normalizeAngle(activeRing.gapCenter + Math.PI + (rng() - 0.5) * 0.8);
    const baseSpeed = 0.72 + Math.min(0.32, (startRing - 1) * 0.018);

    return {
      mode,
      dateKey,
      seed,
      melody,
      startRing,
      challenge: opts.challenge || null,
      challengeBeaten: false,
      status: 'ready', // 'ready' | 'playing' | 'escaping' | 'gameover'
      deathReason: null, // 'gap' | 'crushed'
      time: 0,
      escapeTimer: 0,
      hitstop: 0,
      shake: 0,
      ringsCleared: startRing - 1,
      ringsBrokenThisRun: 0,
      score: 0,
      multiplier: 1,
      maxMultiplier: 1,
      noteIndex: 0,
      bounces: 0,
      rotation: 0,
      rawRotation: 0,
      angVel: 0,
      activeRing,
      previewRings,
      ball: {
        x: 0,
        y: -0.06,
        vx: Math.cos(launchAngle) * baseSpeed,
        vy: Math.sin(launchAngle) * baseSpeed,
        radius: 0.042,
        speed: baseSpeed,
        trail: []
      },
      particles: [],
      shockwaves: [],
      floatingTexts: []
    };
  }

  function stepState(state, dtRaw, input) {
    const events = [];
    if (!state || state.status === 'gameover') return events;
    const dt = clamp(dtRaw, 0, 0.05);
    if (dt <= 0) return events;

    const inp = input || {};
    // Apply rotation from direct drag delta and/or angular velocity (keyboard)
    let rotDelta = 0;
    if (Number.isFinite(inp.dragDelta) && inp.dragDelta !== 0) {
      rotDelta = inp.dragDelta;
      state.angVel = clamp(inp.dragDelta / Math.max(dt, 0.008), -10, 10);
    } else if (Number.isFinite(inp.keyDir) && inp.keyDir !== 0) {
      const targetVel = inp.keyDir * 3.8;
      state.angVel += (targetVel - state.angVel) * Math.min(1, dt * 18);
      rotDelta = state.angVel * dt;
    } else {
      state.angVel *= Math.pow(0.002, dt);
      if (Math.abs(state.angVel) < 0.005) state.angVel = 0;
      rotDelta = state.angVel * dt;
    }
    if (rotDelta !== 0) {
      state.rawRotation = (Number.isFinite(state.rawRotation) ? state.rawRotation : state.rotation) + rotDelta;
      state.rotation = normalizeAngle(state.rotation + rotDelta);
    }

    // Decay screen shake & pulse
    state.shake = Math.max(0, state.shake - dt * 3.8);
    if (state.activeRing.pulse > 0) state.activeRing.pulse = Math.max(0, state.activeRing.pulse - dt * 3.2);

    // Update particles & shockwaves even during hitstop / escaping
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) { state.particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.18, dt);
      p.vy *= Math.pow(0.18, dt);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) { state.shockwaves.splice(i, 1); continue; }
      sw.radius += sw.speed * dt;
    }
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) { state.floatingTexts.splice(i, 1); continue; }
      ft.y -= 0.22 * dt;
    }

    if (state.status === 'ready') return events;

    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return events;
    }

    if (state.status === 'escaping') {
      state.escapeTimer -= dt;
      state.ball.x += state.ball.vx * dt;
      state.ball.y += state.ball.vy * dt;
      recordTrail(state);
      if (state.escapeTimer <= 0 || Math.hypot(state.ball.x, state.ball.y) > 1.55) {
        state.status = 'gameover';
        state.deathReason = 'gap';
        events.push({ type: 'gameover', reason: 'gap' });
      }
      return events;
    }

    state.time += dt;
    const steps = Math.min(MAX_SUBSTEPS, Math.max(1, Math.ceil(dt / MAX_SUBSTEP)));
    const subDt = dt / steps;
    const gravity = 0.42;

    for (let s = 0; s < steps; s++) {
      if (state.status !== 'playing') break;

      const ring = state.activeRing;
      // Ring slowly shrinks inward
      ring.radius -= ring.shrinkRate * subDt;

      // Crushed check
      if (ring.radius <= ring.minRadius) {
        ring.radius = ring.minRadius;
        state.status = 'gameover';
        state.deathReason = 'crushed';
        state.shake = 0.9;
        spawnBurst(state, state.ball.x, state.ball.y, 0, 26, '#ff4d6d');
        events.push({ type: 'gameover', reason: 'crushed' });
        break;
      }

      // Gravity + movement
      state.ball.vy += gravity * subDt;
      state.ball.x += state.ball.vx * subDt;
      state.ball.y += state.ball.vy * subDt;

      const dist = Math.hypot(state.ball.x, state.ball.y);
      const maxBallDist = ring.radius - state.ball.radius;

      if (dist >= maxBallDist && dist > 1e-6) {
        const outNx = state.ball.x / dist;
        const outNy = state.ball.y / dist;
        const movingOutward = (state.ball.vx * outNx + state.ball.vy * outNy) > -0.02;

        if (movingOutward) {
          const hitAngle = Math.atan2(state.ball.y, state.ball.x);
          const localAngle = normalizeAngle(hitAngle - state.rotation);
          const contact = classifyContact(localAngle, ring);

          if (contact === 'gap') {
            state.status = 'escaping';
            state.escapeTimer = 0.28;
            state.shake = 0.45;
            events.push({ type: 'escape', angle: hitAngle });
            break;
          }

          // Snap inside ring boundary
          state.ball.x = outNx * maxBallDist;
          state.ball.y = outNy * maxBallDist;

          const inNx = -outNx;
          const inNy = -outNy;

          if (contact === 'gold') {
            // Shatter ring!
            const shrinkProgress = clamp(
              (ring.startRadius - ring.radius) / Math.max(0.05, ring.startRadius - ring.minRadius),
              0, 1
            );
            const isClutch = shrinkProgress >= 0.52;
            const ringScale = 1 + Math.floor(ring.index / 3) * 0.25;
            const gained = Math.round(100 * state.multiplier * ringScale * (isClutch ? 2 : 1));
            state.score += gained;
            state.ringsCleared += 1;
            state.ringsBrokenThisRun += 1;

            const note = state.melody.notes[state.noteIndex % state.melody.notes.length];
            state.noteIndex += 1;

            // Burst particles along the shattered ring + impact point
            spawnRingShatter(state, ring);
            state.shockwaves.push({
              x: 0, y: 0, radius: ring.radius, speed: 1.85,
              life: 0.36, maxLife: 0.36, color: isClutch ? '#ffd166' : `hsl(${ring.hue}, 95%, 65%)`
            });
            state.floatingTexts.push({
              x: state.ball.x * 0.72,
              y: state.ball.y * 0.72,
              text: isClutch ? `CLUTCH +${gained}` : `+${gained}`,
              color: isClutch ? '#ffe066' : '#7ef9ff',
              life: 0.85,
              maxLife: 0.85
            });

            // Advance to next ring
            const nextRing = state.previewRings.shift();
            const newPreviewIdx = (state.previewRings[state.previewRings.length - 1]?.index || nextRing.index) + 1;
            state.previewRings.push(generateRing(state.seed, newPreviewIdx, state.melody.hue));
            state.activeRing = nextRing;

            // Reflect ball cleanly inward into the wider new ring
            const maxSpd = 1.48 + Math.min(0.42, state.ringsCleared * 0.015);
            const reflected = reflectVelocity(state.ball.vx, state.ball.vy, inNx, inNy, 1.03, maxSpd, 0);
            state.ball.vx = reflected.vx;
            state.ball.vy = reflected.vy;
            state.ball.speed = Math.hypot(reflected.vx, reflected.vy);

            // Safe-angle guard: ensure new ring's fatal gap does not sit directly ahead of exit trajectory
            const outAngle = Math.atan2(reflected.vy, reflected.vx);
            const nextGapWorld = normalizeAngle(state.rotation + nextRing.gapCenter);
            const gapSafety = nextRing.gapHalf + 0.36;
            const dGap = angleDiff(outAngle, nextGapWorld);
            if (Math.abs(dGap) < gapSafety) {
              const shift = (dGap >= 0 ? -1 : 1) * (gapSafety - Math.abs(dGap) + 0.15);
              nextRing.gapCenter = normalizeAngle(nextRing.gapCenter + shift);
              nextRing.goldCenter = normalizeAngle(nextRing.goldCenter + shift);
            }

            // Reset multiplier (clutch keeps ×2 momentum!)
            state.multiplier = isClutch ? 2 : 1;
            if (state.multiplier > state.maxMultiplier) state.maxMultiplier = state.multiplier;

            state.hitstop = 0.052;
            state.shake = isClutch ? 0.65 : 0.45;

            let beatChallengeNow = false;
            if (state.challenge && !state.challengeBeaten && state.ringsCleared > state.challenge.targetRing) {
              state.challengeBeaten = true;
              beatChallengeNow = true;
            }

            events.push({
              type: 'shatter',
              ringIndex: ring.index,
              ringsCleared: state.ringsCleared,
              gained,
              isClutch,
              note,
              beatChallengeNow
            });
            break;
          }

          // Solid wall bounce: play melody note, charge multiplier, slight speed boost
          const maxSpd = 1.48 + Math.min(0.42, state.ringsCleared * 0.015);
          const spinCoupling = clamp(state.angVel * 0.065, -0.22, 0.22);
          const reflected = reflectVelocity(state.ball.vx, state.ball.vy, inNx, inNy, 1.028, maxSpd, spinCoupling);
          state.ball.vx = reflected.vx;
          state.ball.vy = reflected.vy;
          state.ball.speed = Math.hypot(reflected.vx, reflected.vy);

          state.bounces += 1;
          state.multiplier = Math.min(12, state.multiplier + 1);
          if (state.multiplier > state.maxMultiplier) state.maxMultiplier = state.multiplier;
          state.score += 10 * state.multiplier;
          ring.pulse = 1;

          const note = state.melody.notes[state.noteIndex % state.melody.notes.length];
          const bass = state.melody.bass[Math.floor(state.noteIndex / 8) % state.melody.bass.length];
          state.noteIndex += 1;

          spawnBurst(state, state.ball.x, state.ball.y, hitAngle + Math.PI, 8, `hsl(${ring.hue}, 95%, 68%)`);
          state.shockwaves.push({
            x: state.ball.x, y: state.ball.y, radius: 0.03, speed: 0.9,
            life: 0.22, maxLife: 0.22, color: `hsl(${ring.hue}, 95%, 72%)`
          });

          events.push({
            type: 'bounce',
            note,
            bass,
            multiplier: state.multiplier,
            ringsCleared: state.ringsCleared,
            bounces: state.bounces
          });
        }
      }
    }

    recordTrail(state);
    return events;
  }

  function recordTrail(state) {
    state.ball.trail.push({ x: state.ball.x, y: state.ball.y });
    if (state.ball.trail.length > 28) state.ball.trail.shift();
  }

  function spawnBurst(state, x, y, dirAngle, count, color) {
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.9;
      const a = dirAngle + spread;
      const spd = 0.28 + Math.random() * 0.85;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 0.008 + Math.random() * 0.012,
        life: 0.28 + Math.random() * 0.28,
        maxLife: 0.56,
        color
      });
    }
    if (state.particles.length > 140) state.particles.splice(0, state.particles.length - 140);
  }

  function spawnRingShatter(state, ring) {
    const count = 34;
    for (let i = 0; i < count; i++) {
      const local = (i / count) * TAU;
      if (classifyContact(local, ring) === 'gap') continue;
      const world = local + state.rotation;
      const isGold = classifyContact(local, ring) === 'gold';
      const spd = 0.45 + Math.random() * 0.95;
      state.particles.push({
        x: Math.cos(world) * ring.radius,
        y: Math.sin(world) * ring.radius,
        vx: Math.cos(world) * spd + (Math.random() - 0.5) * 0.25,
        vy: Math.sin(world) * spd + (Math.random() - 0.5) * 0.25,
        size: isGold ? 0.016 : 0.011,
        life: 0.42 + Math.random() * 0.34,
        maxLife: 0.76,
        color: isGold ? '#ffd166' : `hsl(${ring.hue}, 95%, 68%)`
      });
    }
    if (state.particles.length > 160) state.particles.splice(0, state.particles.length - 160);
  }

  return {
    TAU,
    MELODIES,
    normalizeAngle,
    angleDiff,
    hashString,
    mulberry32,
    getDailyDateKey,
    getDailySeed,
    getMelodyForSeed,
    generateRing,
    classifyContact,
    reflectVelocity,
    encodeChallenge,
    decodeChallenge,
    createGameState,
    stepState
  };
});
