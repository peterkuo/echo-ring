'use strict';

// Global work-in-progress guard read by site.js canApplyUpdate()
var count = 0;

(() => {
  const Engine = window.EchoRingEngine;
  const Audio = window.EchoRingAudio;
  const el = id => document.getElementById(id);

  const LANG_KEY = 'echo-ring.language';
  const BEST_KEY = 'echo-ring.best.v1';

  const UI_TEXT = {
    en: {
      brand: 'ECHO RING',
      modeEndless: 'Endless',
      modeDaily: 'Daily Melody',
      exitChallenge: 'Exit',
      hudRings: 'RINGS',
      hudScore: 'SCORE',
      hudMult: 'CHARGE',
      resMaxMult: 'PEAK',
      controlHint: 'Swipe / Drag or ← → to spin rings',
      introEyebrow: 'SINGLE-FINGER RHYTHM PHYSICS',
      introTitle: 'ECHO RING',
      introDesc: 'Spin the neon rings to bounce the melody ball. Charge your multiplier off solid walls, shatter the glowing gold arc before the ring crushes you, and avoid the fatal gap.',
      legWall: 'Solid Wall: Play note & charge ×N',
      legGold: 'Gold Arc: Shatter ring & cash in',
      legGap: 'Fatal Gap: Escape = Game Over',
      startBtn: 'Play Now',
      retryBtn: 'Play Again (Space)',
      copyChallenge: 'Copy Challenge Link (Start 2 Rings Before)',
      copiedOk: 'Challenge link copied! Friend starts at Ring {r}.',
      copiedFallback: 'Link ready in address bar — share it!',
      newBest: 'NEW BEST',
      bestLabel: 'Best: {r} rings · {s}',
      deathGap: 'ESCAPED THROUGH GAP',
      deathCrushed: 'CRUSHED BY RING',
      headlineNormal: 'Ring {r} Reached',
      headlineBeaten: 'Challenge Beaten!',
      challengeBanner: '⚔ Challenge: Start Ring {start} · Beat Ring {target} ({score})',
      challengeWonToast: '🏆 CHALLENGE BEATEN!',
      helpHowTitle: 'How to Play',
      helpHowBody: 'Swipe horizontally (or drag / press ← →) to spin the concentric rings. Every wall bounce plays the next note in the melody and charges your score multiplier. Aim the ball into the glowing gold arc to shatter the ring before it shrinks and crushes the ball. Never let the ball escape through the dark gap.',
      helpChallengeBody: 'Challenge links encode your exact melody seed and drop your friend 2 rings before the ring where you fell.',
      soundOn: 'Mute sound',
      soundOff: 'Unmute sound'
    },
    'zh-TW': {
      brand: '迴響之環',
      modeEndless: '無盡模式',
      modeDaily: '每日一曲',
      exitChallenge: '離開踢館',
      hudRings: '破環數',
      hudScore: '分數',
      hudMult: '蓄能倍乘',
      resMaxMult: '最高倍乘',
      controlHint: '單指左右滑動或 ← → 鍵旋轉圓環',
      introEyebrow: '單指節奏物理彈球',
      introTitle: '迴響之環 ECHO RING',
      introDesc: '旋轉同心霓虹圓環，讓光球在實壁反彈演奏旋律並累積倍乘；趁圓環收縮夾死前精準砸碎「共鳴金弧」破環結算，絕不能讓球從致命缺口飛出！',
      legWall: '霓虹實壁：演奏下一個音符並蓄能 ×N',
      legGold: '共鳴金弧：震碎圓環、音爆結算倍乘',
      legGap: '致命缺口：光球飛出即結束',
      startBtn: '開始演奏',
      retryBtn: '再來一局（空白鍵）',
      copyChallenge: '複製踢館連結（從死前 2 環開打）',
      copiedOk: '已複製踢館連結！朋友將從第 {r} 環起跳開幹。',
      copiedFallback: '已更新網址列踢館連結，直接複製分享即可！',
      newBest: '刷新紀錄',
      bestLabel: '最高紀錄：{r} 環 · {s} 分',
      deathGap: '從致命缺口飛出',
      deathCrushed: '圓環收縮夾碎',
      headlineNormal: '突破至第 {r} 環',
      headlineBeaten: '🏆 踢館成功！',
      challengeBanner: '⚔ 踢館模式：第 {start} 環起跳 · 目標超越第 {target} 環（{score} 分）',
      challengeWonToast: '🏆 踢館成功！',
      helpHowTitle: '玩法說明',
      helpHowBody: '單指左右滑動（桌機可拖曳或按 ← → 方向鍵）絲滑旋轉圓環。球每撞實壁一次就彈出下一個旋律音符並疊加倍乘，同時圓環會持續向內收縮。抓準時機讓球砸中「共鳴金弧」震碎圓環並結算分數，避開致命缺口！',
      helpChallengeBody: '踢館連結會把這局的旋律種子與「你死掉的前 2 環難度」編進網址，朋友點開就能直接接手踢館。',
      soundOn: '靜音',
      soundOff: '開啟音效'
    }
  };

  function uiLang() {
    const lang = document.documentElement.lang || 'en';
    return lang.startsWith('zh') ? 'zh-TW' : 'en';
  }

  function tr(key, vars) {
    const dict = UI_TEXT[uiLang()] || UI_TEXT.en;
    let s = dict[key] || UI_TEXT.en[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) s = s.replaceAll('{' + k + '}', String(v));
    }
    return s;
  }

  // Language setup (preserving webapp-kit 18-language structure)
  const language = el('language');
  const dialog = document.querySelector('dialog');
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  el('version').textContent = RELEASE + ' · Beta';
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  function translate() {
    const code = choice || detectLanguage(navigator.languages, navigator.language);
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
    for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
    applyGameTranslations();
  }

  function applyGameTranslations() {
    el('brandTitle').textContent = tr('brand');
    for (const node of document.querySelectorAll('[data-i18n]')) {
      node.textContent = tr(node.dataset.i18n);
    }
    updateMuteButton();
    if (state) {
      updateMelodyTag();
      updateChallengeBanner();
      updateBestBadge();
      if (state.status === 'gameover') renderGameOverText();
    }
  }

  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });
  el('help').onclick = () => dialog.showModal();

  // Mute button
  function updateMuteButton() {
    const muted = Audio.isMuted();
    const btn = el('muteBtn');
    btn.textContent = muted ? '🔇' : '🔊';
    btn.setAttribute('aria-label', tr(muted ? 'soundOff' : 'soundOn'));
  }
  el('muteBtn').onclick = () => {
    Audio.toggleMute();
    updateMuteButton();
  };

  // High score persistence
  function loadBest() {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { endless: { rings: 0, score: 0 }, daily: {} };
  }

  function saveBest(data) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(data)); } catch {}
  }

  let bestData = loadBest();

  function getCurrentBest() {
    if (!state) return { rings: 0, score: 0 };
    if (state.mode === 'daily') {
      return bestData.daily[state.dateKey] || { rings: 0, score: 0 };
    }
    return bestData.endless || { rings: 0, score: 0 };
  }

  function recordRunBest() {
    const cur = getCurrentBest();
    const isNew = state.score > cur.score || state.ringsCleared > cur.rings;
    if (isNew) {
      const updated = {
        rings: Math.max(cur.rings, state.ringsCleared),
        score: Math.max(cur.score, state.score)
      };
      if (state.mode === 'daily') bestData.daily[state.dateKey] = updated;
      else bestData.endless = updated;
      saveBest(bestData);
    }
    return isNew;
  }

  function updateBestBadge() {
    const b = getCurrentBest();
    el('bestBadge').textContent = tr('bestLabel', { r: b.rings, s: b.score });
  }

  // Game state & mode management
  let activeMode = 'endless';
  let activeChallenge = null;
  let state = null;
  let isNewBestThisRun = false;

  // Parse URL challenge hash `#c=...`
  function checkHashChallenge() {
    const h = location.hash || '';
    if (h.startsWith('#c=')) {
      const decoded = Engine.decodeChallenge(h);
      if (decoded) {
        activeChallenge = decoded;
        activeMode = decoded.mode;
      }
    }
  }

  function updateModePills() {
    const isDaily = activeMode === 'daily';
    el('modeEndless').classList.toggle('active', !isDaily);
    el('modeEndless').setAttribute('aria-selected', String(!isDaily));
    el('modeDaily').classList.toggle('active', isDaily);
    el('modeDaily').setAttribute('aria-selected', String(isDaily));
  }

  function updateMelodyTag() {
    if (!state) return;
    const isZh = uiLang() === 'zh-TW';
    const mName = isZh ? state.melody.nameZh : state.melody.nameEn;
    el('melodyTag').textContent = state.mode === 'daily'
      ? `♪ ${mName} · ${state.dateKey}`
      : `♪ ${mName}`;
  }

  function updateChallengeBanner() {
    const banner = el('challengeBanner');
    if (activeChallenge) {
      banner.hidden = false;
      el('challengeText').textContent = tr('challengeBanner', {
        start: activeChallenge.startRing,
        target: activeChallenge.targetRing,
        score: activeChallenge.targetScore
      });
    } else {
      banner.hidden = true;
    }
  }

  function initRun(autoStart) {
    isNewBestThisRun = false;
    el('copyFeedback').textContent = '';
    const opts = { mode: activeMode };
    if (activeChallenge) {
      opts.mode = activeChallenge.mode;
      opts.seed = activeChallenge.seed;
      opts.startRing = activeChallenge.startRing;
      opts.dateKey = activeChallenge.dateKey || Engine.getDailyDateKey();
      opts.challenge = activeChallenge;
    }
    state = Engine.createGameState(opts);
    if (autoStart) {
      state.status = 'playing';
      count = 1;
      el('readyOverlay').hidden = true;
      el('overOverlay').hidden = true;
    } else {
      count = 0;
      el('readyOverlay').hidden = false;
      el('overOverlay').hidden = true;
    }
    updateModePills();
    updateMelodyTag();
    updateChallengeBanner();
    updateBestBadge();
    syncHud();
  }

  function startRun() {
    Audio.unlock();
    if (!state || state.status === 'gameover') {
      initRun(true);
    } else {
      state.status = 'playing';
      count = 1;
      el('readyOverlay').hidden = true;
      el('overOverlay').hidden = true;
    }
  }

  el('startBtn').onclick = startRun;
  el('retryBtn').onclick = () => {
    Audio.unlock();
    initRun(true);
  };

  el('modeEndless').onclick = () => {
    activeChallenge = null;
    if (location.hash.startsWith('#c=')) history.replaceState(null, '', location.pathname + location.search);
    activeMode = 'endless';
    initRun(false);
  };

  el('modeDaily').onclick = () => {
    activeChallenge = null;
    if (location.hash.startsWith('#c=')) history.replaceState(null, '', location.pathname + location.search);
    activeMode = 'daily';
    initRun(false);
  };

  el('exitChallenge').onclick = () => {
    activeChallenge = null;
    if (location.hash.startsWith('#c=')) history.replaceState(null, '', location.pathname + location.search);
    initRun(false);
  };

  el('challengeBtn').onclick = async () => {
    if (!state) return;
    // Drop friend 2 rings before the ring where the player fell (min Ring 1)
    const startRing = Math.max(1, state.ringsCleared - 1);
    const code = Engine.encodeChallenge({
      mode: state.mode,
      seed: state.seed,
      startRing,
      targetRing: Math.max(startRing, state.ringsCleared),
      targetScore: state.score,
      dateKey: state.mode === 'daily' ? state.dateKey : ''
    });
    const baseUrl = location.origin !== 'null'
      ? location.origin + location.pathname
      : location.href.split('#')[0];
    const shareUrl = baseUrl + '#c=' + code;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        el('copyFeedback').textContent = tr('copiedOk', { r: startRing });
        return;
      }
    } catch {}
    try {
      history.replaceState(null, '', '#c=' + code);
    } catch {}
    el('copyFeedback').textContent = tr('copiedFallback');
  };

  function syncHud() {
    if (!state) return;
    el('hudRingsVal').textContent = String(state.ringsCleared);
    el('hudScoreVal').textContent = String(state.score);
    el('hudMultVal').textContent = '×' + state.multiplier;
  }

  function renderGameOverText() {
    el('deathTag').textContent = tr(state.deathReason === 'crushed' ? 'deathCrushed' : 'deathGap');
    el('resultHeadline').textContent = state.challengeBeaten
      ? tr('headlineBeaten')
      : tr('headlineNormal', { r: state.ringsCleared });
    el('newBestTag').hidden = !isNewBestThisRun;
    el('resRings').textContent = String(state.ringsCleared);
    el('resScore').textContent = String(state.score);
    el('resMaxMult').textContent = '×' + state.maxMultiplier;
  }

  // Unique concentric soundwave crest rendered on Game Over card
  function drawEchoCrest() {
    const c = el('crestCanvas');
    const ctx = c.getContext('2d');
    if (!ctx || !state) return;
    const w = c.width, h = c.height, cx = w / 2, cy = h / 2;
    ctx.clearRect(0, 0, w, h);

    const rng = Engine.mulberry32(state.seed ^ (state.score + 17));
    const rings = Math.min(8, Math.max(3, state.ringsCleared + 2));
    const baseHue = state.melody.hue;

    for (let i = 0; i < rings; i++) {
      const r = 14 + (i / rings) * 52;
      const start = rng() * Engine.TAU;
      const span = 1.2 + rng() * 3.8;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + span);
      ctx.strokeStyle = i === rings - 1 ? '#ffd166' : `hsla(${(baseHue + i * 24) % 360}, 95%, 65%, ${0.42 + i * 0.07})`;
      ctx.lineWidth = i === rings - 1 ? 3.5 : 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Center harmonic core
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Engine.TAU);
    ctx.fillStyle = state.challengeBeaten ? '#ffd166' : '#ffffff';
    ctx.fill();
  }

  function showGameOver() {
    count = 0;
    isNewBestThisRun = recordRunBest();
    updateBestBadge();
    renderGameOverText();
    drawEchoCrest();
    el('overOverlay').hidden = false;
  }

  // Pointer & Keyboard controls (single-finger swipe / drag + arrows)
  const canvas = el('arena');
  const ctx = canvas.getContext('2d');
  let pointerActive = false;
  let lastPointerX = 0;
  let pendingDragDelta = 0;
  const keys = { left: false, right: false };

  canvas.addEventListener('pointerdown', e => {
    Audio.unlock();
    pointerActive = true;
    lastPointerX = e.clientX;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (!pointerActive) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.max(180, rect.width);
    // Horizontal swipe smoothly rotates rings (~2.6 rad per full arena width)
    pendingDragDelta += (dx / scale) * 3.4;
  });

  function endPointer(e) {
    pointerActive = false;
    if (e && canvas.releasePointerCapture) {
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', e => {
    if (dialog.open) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      keys.left = true;
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      keys.right = true;
      e.preventDefault();
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (state && (state.status === 'ready' || state.status === 'gameover')) {
        e.preventDefault();
        Audio.unlock();
        if (state.status === 'gameover') initRun(true);
        else startRun();
      }
    }
  });

  window.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  // High-DPI Canvas sizing
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.max(240, Math.round(rect.width * dpr));
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }
  }
  window.addEventListener('resize', resizeCanvas);

  // Drawing helpers
  function drawRingArcs(ring, radiusPx, rotation, alpha, lineWidth, dangerRatio) {
    const gapStart = rotation + ring.gapCenter - ring.gapHalf;
    const gapEnd = rotation + ring.gapCenter + ring.gapHalf;
    const goldStart = rotation + ring.goldCenter - ring.goldHalf;
    const goldEnd = rotation + ring.goldCenter + ring.goldHalf;

    // 1. Solid neon wall (full circle minus fatal gap)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radiusPx, gapEnd, gapStart + Engine.TAU);
    const wallHue = dangerRatio > 0.72 ? 350 : ring.hue;
    const wallLight = 62 + ring.pulse * 18;
    ctx.strokeStyle = `hsla(${wallHue}, 95%, ${wallLight}%, ${alpha})`;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.shadowColor = `hsla(${wallHue}, 100%, 60%, ${alpha * 0.85})`;
    ctx.shadowBlur = lineWidth * 1.9;
    ctx.stroke();

    // 2. Glowing Resonant Gold Arc
    ctx.beginPath();
    ctx.arc(0, 0, radiusPx, goldStart, goldEnd);
    ctx.strokeStyle = `rgba(255, 214, 102, ${Math.min(1, alpha + 0.15)})`;
    ctx.lineWidth = lineWidth * 1.32;
    ctx.lineCap = 'round';
    ctx.shadowColor = `rgba(255, 196, 61, ${alpha})`;
    ctx.shadowBlur = lineWidth * 3.2;
    ctx.stroke();

    // Crisp bright inner gold filament
    ctx.beginPath();
    ctx.arc(0, 0, radiusPx, goldStart + 0.03, goldEnd - 0.03);
    ctx.strokeStyle = `rgba(255, 250, 224, ${alpha * 0.9})`;
    ctx.lineWidth = Math.max(1.5, lineWidth * 0.35);
    ctx.shadowBlur = 0;
    ctx.stroke();

    // 3. Fatal gap endpoint warning pips
    if (alpha > 0.6) {
      for (const ang of [gapStart, gapEnd]) {
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * radiusPx, Math.sin(ang) * radiusPx, lineWidth * 0.52, 0, Engine.TAU);
        ctx.fillStyle = '#ff4d6d';
        ctx.shadowColor = '#ff4d6d';
        ctx.shadowBlur = 10;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function renderFrame() {
    if (!ctx || !state) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const unit = w * 0.48;

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    // Screen shake offset
    let sx = 0, sy = 0;
    if (state.shake > 0.01) {
      const mag = state.shake * w * 0.014;
      sx = (Math.random() - 0.5) * mag;
      sy = (Math.random() - 0.5) * mag;
    }
    ctx.translate(cx + sx, cy + sy);

    const ring = state.activeRing;
    const shrinkRatio = Math.max(0, Math.min(1,
      (ring.startRadius - ring.radius) / Math.max(0.05, ring.startRadius - ring.minRadius)
    ));

    // Ambient center glow (pulses red when ring is critically tight)
    const grad = ctx.createRadialGradient(0, 0, unit * 0.05, 0, 0, unit * 0.95);
    if (shrinkRatio > 0.72) {
      grad.addColorStop(0, `rgba(255, 77, 109, ${0.18 + (shrinkRatio - 0.72) * 0.6})`);
    } else {
      grad.addColorStop(0, `hsla(${ring.hue}, 90%, 55%, ${0.11 + ring.pulse * 0.1})`);
    }
    grad.addColorStop(1, 'rgba(7, 10, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.96, 0, Engine.TAU);
    ctx.fill();

    // Crush danger core indicator
    ctx.beginPath();
    ctx.arc(0, 0, ring.minRadius * unit, 0, Engine.TAU);
    ctx.strokeStyle = shrinkRatio > 0.72
      ? 'rgba(255, 77, 109, 0.45)'
      : 'rgba(147, 164, 196, 0.14)';
    ctx.lineWidth = Math.max(1, w * 0.003);
    ctx.setLineDash([4, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer preview rings (concentric upcoming layers)
    state.previewRings.forEach((pRing, idx) => {
      const pRadius = Math.min(0.98, ring.radius + (idx + 1) * 0.11) * unit;
      const alpha = idx === 0 ? 0.34 : 0.14;
      const lw = Math.max(2, w * (idx === 0 ? 0.0085 : 0.0055));
      drawRingArcs(pRing, pRadius, state.rotation * (idx === 0 ? 1 : 0.85), alpha, lw, 0);
    });

    // Active ring
    const activeLW = Math.max(5, w * 0.017);
    drawRingArcs(ring, ring.radius * unit, state.rotation, 0.96, activeLW, shrinkRatio);

    // Shockwaves
    for (const sw of state.shockwaves) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.beginPath();
      ctx.arc(sw.x * unit, sw.y * unit, sw.radius * unit, 0, Engine.TAU);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.75;
      ctx.lineWidth = Math.max(2, w * 0.008 * a);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Particles
    for (const p of state.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x * unit, p.y * unit, p.size * unit * (0.4 + 0.6 * a), 0, Engine.TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ball glowing ribbon trail
    const trail = state.ball.trail;
    for (let i = 1; i < trail.length; i++) {
      const t = i / trail.length;
      const p0 = trail[i - 1], p1 = trail[i];
      ctx.beginPath();
      ctx.moveTo(p0.x * unit, p0.y * unit);
      ctx.lineTo(p1.x * unit, p1.y * unit);
      ctx.strokeStyle = state.multiplier >= 4
        ? `rgba(255, 209, 102, ${t * 0.78})`
        : `hsla(${ring.hue}, 100%, 72%, ${t * 0.72})`;
      ctx.lineWidth = state.ball.radius * unit * 1.65 * t;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Neon ball core
    const bx = state.ball.x * unit;
    const by = state.ball.y * unit;
    const br = state.ball.radius * unit;
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Engine.TAU);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = state.multiplier >= 4 ? '#ffd166' : '#38f2ff';
    ctx.shadowBlur = br * 2.2;
    ctx.fill();
    ctx.restore();

    // Floating score / clutch popups
    ctx.font = `800 ${Math.max(13, Math.round(w * 0.042))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    for (const ft of state.floatingTexts) {
      const a = Math.max(0, ft.life / ft.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x * unit, ft.y * unit);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  // Main animation loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    if (state) {
      if (state.status === 'ready') {
        // Gentle idle showcase spin
        state.rotation = Engine.normalizeAngle(state.rotation + dt * 0.28);
      } else {
        const keyDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        const dragDelta = pendingDragDelta;
        pendingDragDelta = 0;

        const events = Engine.stepState(state, dt, { dragDelta, keyDir });
        for (const ev of events) {
          if (ev.type === 'bounce') {
            Audio.playBounce(ev.note, ev.bass, ev.multiplier, ev.ringsCleared, ev.bounces);
          } else if (ev.type === 'shatter') {
            Audio.playShatter(ev.note, ev.isClutch);
            if (ev.beatChallengeNow) {
              state.floatingTexts.push({
                x: 0, y: -0.25,
                text: tr('challengeWonToast'),
                color: '#ffd166',
                life: 1.4, maxLife: 1.4
              });
            }
          } else if (ev.type === 'escape') {
            Audio.playGameOver('gap');
          } else if (ev.type === 'gameover') {
            if (ev.reason === 'crushed') Audio.playGameOver('crushed');
            showGameOver();
          }
        }
        syncHud();
      }
      renderFrame();
    }

    requestAnimationFrame(loop);
  }

  // Boot
  checkHashChallenge();
  translate();
  initRun(false);
  resizeCanvas();
  requestAnimationFrame(loop);
})();
