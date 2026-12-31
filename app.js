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
      controlHint: 'Swipe or ← → to spin',
      swipeLaunch: 'Swipe anywhere or ← → to launch',
      startBtn: 'Play',
      retryBtn: 'Play Again',
      copyChallenge: 'Challenge',
      saveCrest: 'Save Card',
      resultSubHint: 'Space to retry · Challenge starts at Ring {r}',
      copiedOk: 'Challenge link copied (starts at Ring {r})',
      sharedOk: 'Challenge link shared!',
      copiedFallback: 'Challenge link ready in address bar',
      crestSaved: 'Soundwave crest card saved',
      modeConfirm: 'Tap again to switch mode & restart',
      newBest: 'NEW BEST',
      bestLabel: 'Best: {r} rings · {s}',
      deathGap: 'ESCAPED THROUGH GAP',
      deathCrushed: 'CRUSHED BY RING',
      headlineNormal: 'Ring {r} Reached',
      headlineBeaten: 'Challenge Beaten!',
      challengeBanner: 'Challenge: Start Ring {start} · Beat Ring {target}',
      challengeBannerZero: 'Challenge: Start Ring 1 · Break Ring 1',
      challengeWonToast: 'CHALLENGE BEATEN!',
      shareTitle: 'ECHO RING Challenge',
      shareText: 'I reached Ring {r} ({s} pts) in ECHO RING. Start from Ring {start} and beat me!',
      tagGold: 'GOLD',
      tagGap: 'GAP',
      layerMelody: 'Layer I: Melody',
      layerShimmer: 'Layer II: Octave Shimmer (Ring 3+)',
      layerDrums: 'Layer III: Groove Drums (Ring 5+)',
      helpHowTitle: 'How to Play',
      helpHowBody: 'Swipe anywhere on the stage (or drag / press ← →) to spin the concentric rings. Every wall bounce plays the next note in the melody and charges your multiplier. Shatter the glowing gold arc before the ring crushes you, and avoid the dark gap.',
      helpAudioBody: 'Dynamic Synth: Clear 3 rings to unlock octave shimmer harmonies, and 5 rings to unlock kick & hi-hat groove drums.',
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
      controlHint: '滑動或 ← → 旋轉圓環',
      swipeLaunch: '左右滑動或按 ← → 立即開球',
      startBtn: '開始',
      retryBtn: '再來一局',
      copyChallenge: '發起踢館',
      saveCrest: '存戰績卡',
      resultSubHint: '空白鍵重開 · 朋友將從第 {r} 環起跳',
      copiedOk: '已複製踢館連結（從第 {r} 環起跳）',
      sharedOk: '已開啟分享踢館連結',
      copiedFallback: '已更新網址列踢館連結，直接分享即可',
      crestSaved: '已匯出聲波紋章戰績卡',
      modeConfirm: '對局中，再點一次切換模式並重開',
      newBest: '刷新紀錄',
      bestLabel: '最高紀錄：{r} 環 · {s} 分',
      deathGap: '從致命缺口飛出',
      deathCrushed: '圓環收縮夾碎',
      headlineNormal: '突破至第 {r} 環',
      headlineBeaten: '踢館成功！',
      challengeBanner: '踢館模式：第 {start} 環起跳 · 目標超越 {target} 環',
      challengeBannerZero: '踢館模式：第 1 環起跳 · 目標突破第 1 環',
      challengeWonToast: '踢館成功！',
      shareTitle: '迴響之環 ECHO RING 踢館',
      shareText: '我在《迴響之環》突破 {r} 環（{s} 分）！從第 {start} 環接手來超越我！',
      tagGold: '金弧破環',
      tagGap: '缺口',
      layerMelody: '第一層：主旋律',
      layerShimmer: '第二層：八度泛音（破 3 環解鎖）',
      layerDrums: '第三層：鼓組律動（破 5 環解鎖）',
      helpHowTitle: '玩法說明',
      helpHowBody: '在舞台任意位置單指左右滑動（桌機可拖曳或按 ← → 方向鍵）旋轉圓環。球撞實壁演奏音符並蓄能倍乘，趁圓環夾死前砸碎「共鳴金弧」破環結算，避開致命缺口。',
      helpAudioBody: '動態編曲：破 3 環自動疊加八度泛音，破 5 環解鎖 Kick 與 Hi-hat 鼓組律動。',
      helpChallengeBody: '踢館連結會把本局旋律種子與你落敗前 2 環的難度編進網址，朋友點開即可直接接手挑戰。',
      soundOn: '靜音',
      soundOff: '開啟音效'
    },
    'zh-CN': {
      brand: '回响之环',
      modeEndless: '无尽模式',
      modeDaily: '每日一曲',
      exitChallenge: '退出踢馆',
      hudRings: '破环数',
      hudScore: '分数',
      hudMult: '蓄能倍乘',
      resMaxMult: '最高倍乘',
      controlHint: '滑动或 ← → 旋转圆环',
      swipeLaunch: '左右滑动或按 ← → 立即开球',
      startBtn: '开始',
      retryBtn: '再来一局',
      copyChallenge: '发起踢馆',
      saveCrest: '存战绩卡',
      resultSubHint: '空格键重开 · 好友将从第 {r} 环起跳',
      copiedOk: '已复制踢馆链接（从第 {r} 环起跳）',
      sharedOk: '已打开分享踢馆链接',
      copiedFallback: '已更新地址栏踢馆链接，直接分享即可',
      crestSaved: '已导出声波纹章战绩卡',
      modeConfirm: '对局中，再点一次切换模式并重开',
      newBest: '刷新纪录',
      bestLabel: '最高纪录：{r} 环 · {s} 分',
      deathGap: '从致命缺口飞出',
      deathCrushed: '圆环收缩夹碎',
      headlineNormal: '突破至第 {r} 环',
      headlineBeaten: '踢馆成功！',
      challengeBanner: '踢馆模式：第 {start} 环起跳 · 目标超越 {target} 环',
      challengeBannerZero: '踢馆模式：第 1 环起跳 · 目标突破第 1 环',
      challengeWonToast: '踢馆成功！',
      shareTitle: '回响之环 ECHO RING 踢馆',
      shareText: '我在《回响之环》突破 {r} 环（{s} 分）！从第 {start} 环接手来超越我！',
      tagGold: '金弧破环',
      tagGap: '缺口',
      layerMelody: '第一层：主旋律',
      layerShimmer: '第二层：八度泛音（破 3 环解锁）',
      layerDrums: '第三层：鼓组律动（破 5 环解锁）',
      helpHowTitle: '玩法说明',
      helpHowBody: '在舞台任意位置单指左右滑动（桌面端可拖拽或按 ← → 方向键）旋转圆环。球撞实壁演奏音符并蓄能倍乘，趁圆环夹死前砸碎「共鸣金弧」破环结算，避开致命缺口。',
      helpAudioBody: '动态编曲：破 3 环自动叠加八度泛音，破 5 环解锁底鼓与踩镲律动。',
      helpChallengeBody: '踢馆链接会把本局旋律种子与你落败前 2 环的难度编进网址，好友点开即可直接接手挑战。',
      soundOn: '静音',
      soundOff: '开启音效'
    }
  };

  function uiLang() {
    const lang = (document.documentElement.lang || 'en').toLowerCase();
    if (lang === 'zh-cn' || lang.startsWith('zh-hans')) return 'zh-CN';
    if (lang.startsWith('zh')) return 'zh-TW';
    return 'en';
  }

  function tr(key, vars) {
    const dict = UI_TEXT[uiLang()] || UI_TEXT.en;
    let s = dict[key] || UI_TEXT.en[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) s = s.replaceAll('{' + k + '}', String(v));
    }
    return s;
  }

  // Top Layer Toast helper (R098)
  const toastEl = el('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    if (typeof toastEl.showPopover === 'function') {
      try { toastEl.hidePopover(); } catch {}
      try { toastEl.showPopover(); } catch { toastEl.classList.add('open'); }
    } else {
      toastEl.classList.add('open');
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (typeof toastEl.hidePopover === 'function') {
        try { toastEl.hidePopover(); } catch {}
      }
      toastEl.classList.remove('open');
    }, 2400);
  }

  // Language setup (18-language structure housed inside Help dialog)
  const language = el('language');
  const dialog = document.querySelector('dialog');
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  el('version').textContent = RELEASE;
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
    for (const node of document.querySelectorAll('[data-i18n-title]')) {
      node.title = tr(node.dataset.i18nTitle);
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

  // Mute button (pure geometric SVG icons)
  function updateMuteButton() {
    const muted = Audio.isMuted();
    const btn = el('muteBtn');
    const onIco = btn.querySelector('.ico-sound-on');
    const offIco = btn.querySelector('.ico-sound-off');
    if (onIco) onIco.hidden = muted;
    if (offIco) offIco.hidden = !muted;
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
  let gameOverAt = 0;
  let overDelayTimer = null;
  let pendingModeSwitch = null;
  let pendingModeTimer = null;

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
    const isZh = uiLang().startsWith('zh');
    const mName = isZh ? state.melody.nameZh : state.melody.nameEn;
    el('melodyTag').textContent = state.mode === 'daily'
      ? `♪ ${mName} · ${state.dateKey}`
      : `♪ ${mName}`;
  }

  function updateSynthLayers() {
    if (!state) return;
    const dots = document.querySelectorAll('#synthLayers .layer-dot');
    const rings = state.ringsCleared;
    dots.forEach(dot => {
      const layer = Number(dot.dataset.layer);
      const on = layer === 1 || (layer === 2 && rings >= 3) || (layer === 3 && rings >= 5);
      dot.classList.toggle('active', on);
    });
  }

  function updateChallengeBanner() {
    const banner = el('challengeBanner');
    if (activeChallenge) {
      banner.hidden = false;
      el('challengeText').textContent = activeChallenge.targetRing === 0
        ? tr('challengeBannerZero')
        : tr('challengeBanner', {
            start: activeChallenge.startRing,
            target: activeChallenge.targetRing
          });
    } else {
      banner.hidden = true;
    }
  }

  function initRun(autoStart) {
    clearTimeout(overDelayTimer);
    overDelayTimer = null;
    pendingModeSwitch = null;
    clearTimeout(pendingModeTimer);
    isNewBestThisRun = false;
    el('copyFeedback').textContent = '';
    el('controlHint').classList.remove('faded');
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
      el('readyCue').hidden = true;
      el('overOverlay').hidden = true;
    } else {
      count = 0;
      el('readyCue').hidden = false;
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
    } else if (state.status === 'ready') {
      state.status = 'playing';
      count = 1;
      el('readyCue').hidden = true;
      el('overOverlay').hidden = true;
    }
  }

  function requestModeSwitch(targetMode) {
    if (activeMode === targetMode && !activeChallenge) return;
    const inProgress = state && (state.status === 'playing' || state.status === 'escaping') &&
      (state.bounces > 0 || state.ringsBrokenThisRun > 0);
    if (inProgress && pendingModeSwitch !== targetMode) {
      pendingModeSwitch = targetMode;
      showToast(tr('modeConfirm'));
      clearTimeout(pendingModeTimer);
      pendingModeTimer = setTimeout(() => { pendingModeSwitch = null; }, 3000);
      return;
    }
    pendingModeSwitch = null;
    clearTimeout(pendingModeTimer);
    activeChallenge = null;
    if (location.hash.startsWith('#c=')) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
    activeMode = targetMode;
    initRun(false);
  }

  el('startBtn').onclick = startRun;
  el('retryBtn').onclick = () => {
    Audio.unlock();
    initRun(true);
  };

  el('modeEndless').onclick = () => requestModeSwitch('endless');
  el('modeDaily').onclick = () => requestModeSwitch('daily');

  el('exitChallenge').onclick = () => {
    activeChallenge = null;
    if (location.hash.startsWith('#c=')) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
    initRun(false);
  };

  function getChallengeStartRing() {
    if (!state) return 1;
    return Math.max(1, state.ringsCleared - 1);
  }

  el('challengeBtn').onclick = async () => {
    if (!state) return;
    const startRing = getChallengeStartRing();
    const targetRing = state.ringsCleared;
    const code = Engine.encodeChallenge({
      mode: state.mode,
      seed: state.seed,
      startRing,
      targetRing,
      targetScore: state.score,
      dateKey: state.mode === 'daily' ? state.dateKey : ''
    });
    const baseUrl = location.origin !== 'null'
      ? location.origin + location.pathname
      : location.href.split('#')[0];
    const shareUrl = baseUrl + '#c=' + code;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: tr('shareTitle'),
          text: tr('shareText', { r: state.ringsCleared, s: state.score, start: startRing }),
          url: shareUrl
        });
        el('copyFeedback').textContent = tr('sharedOk');
        showToast(tr('sharedOk'));
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        const msg = tr('copiedOk', { r: startRing });
        el('copyFeedback').textContent = msg;
        showToast(msg);
        return;
      }
    } catch {}
    try {
      history.replaceState(null, '', '#c=' + code);
    } catch {}
    const fb = tr('copiedFallback');
    el('copyFeedback').textContent = fb;
    showToast(fb);
  };

  // Export 720x960 Soundwave Crest result card PNG
  function exportCrestCard() {
    if (!state) return;
    const card = document.createElement('canvas');
    card.width = 720;
    card.height = 960;
    const cctx = card.getContext('2d');
    if (!cctx) return;

    // Background radial glow
    const bg = cctx.createRadialGradient(360, 340, 40, 360, 480, 620);
    bg.addColorStop(0, '#142042');
    bg.addColorStop(1, '#070a14');
    cctx.fillStyle = bg;
    cctx.fillRect(0, 0, 720, 960);

    // Subtle border frame
    cctx.strokeStyle = 'rgba(56, 242, 255, 0.25)';
    cctx.lineWidth = 3;
    cctx.strokeRect(28, 28, 664, 904);

    // Title
    cctx.fillStyle = '#ffffff';
    cctx.font = '800 42px system-ui, sans-serif';
    cctx.textAlign = 'center';
    cctx.fillText(tr('brand'), 360, 110);

    const isZh = uiLang().startsWith('zh');
    const mName = isZh ? state.melody.nameZh : state.melody.nameEn;
    cctx.fillStyle = '#93a4c4';
    cctx.font = '600 24px system-ui, sans-serif';
    cctx.fillText(`♪ ${mName}`, 360, 152);

    // Large soundwave crest
    drawEchoCrestTo(cctx, 360, 390, 160);

    // Headline
    cctx.fillStyle = state.challengeBeaten ? '#ffd166' : '#38f2ff';
    cctx.font = '800 36px system-ui, sans-serif';
    const headline = state.challengeBeaten
      ? tr('headlineBeaten')
      : tr('headlineNormal', { r: state.ringsCleared });
    cctx.fillText(headline, 360, 625);

    // 3 stat boxes
    const stats = [
      { label: tr('hudRings'), val: String(state.ringsCleared) },
      { label: tr('hudScore'), val: String(state.score) },
      { label: tr('resMaxMult'), val: '×' + state.maxMultiplier }
    ];
    stats.forEach((st, i) => {
      const bx = 78 + i * 194;
      cctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      cctx.fillRect(bx, 676, 176, 120);
      cctx.strokeStyle = 'rgba(147, 164, 196, 0.25)';
      cctx.lineWidth = 2;
      cctx.strokeRect(bx, 676, 176, 120);
      cctx.fillStyle = '#93a4c4';
      cctx.font = '600 18px system-ui, sans-serif';
      cctx.fillText(st.label, bx + 88, 718);
      cctx.fillStyle = '#ffffff';
      cctx.font = '800 34px system-ui, sans-serif';
      cctx.fillText(st.val, bx + 88, 768);
    });

    // Footer credit
    cctx.fillStyle = '#93a4c4';
    cctx.font = '500 20px system-ui, sans-serif';
    cctx.fillText(`ECHO RING ${RELEASE} · by TaiOne`, 360, 886);

    const url = card.toDataURL('image/png');
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.download = `echo-ring-r${state.ringsCleared}-${state.score}.png`;
    a.click();
    showToast(tr('crestSaved'));
  }

  el('saveCrestBtn').onclick = exportCrestCard;

  function syncHud() {
    if (!state) return;
    el('hudRingsVal').textContent = String(state.ringsCleared);
    el('hudScoreVal').textContent = String(state.score);
    el('hudMultVal').textContent = '×' + state.multiplier;
    updateSynthLayers();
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
    el('resultSubHint').textContent = tr('resultSubHint', { r: getChallengeStartRing() });
  }

  function drawEchoCrestTo(cctx, cx, cy, maxR) {
    if (!cctx || !state) return;
    const rng = Engine.mulberry32(state.seed ^ (state.score + 17));
    const rings = Math.min(8, Math.max(3, state.ringsCleared + 2));
    const baseHue = state.melody.hue;
    const scale = maxR / 66;

    for (let i = 0; i < rings; i++) {
      const r = (14 + (i / rings) * 52) * scale;
      const start = rng() * Engine.TAU;
      const span = 1.2 + rng() * 3.8;
      cctx.beginPath();
      cctx.arc(cx, cy, r, start, start + span);
      cctx.strokeStyle = i === rings - 1 ? '#ffd166' : `hsla(${(baseHue + i * 24) % 360}, 95%, 65%, ${0.42 + i * 0.07})`;
      cctx.lineWidth = (i === rings - 1 ? 3.5 : 2.2) * scale;
      cctx.lineCap = 'round';
      cctx.stroke();
    }

    cctx.beginPath();
    cctx.arc(cx, cy, 6.5 * scale, 0, Engine.TAU);
    cctx.fillStyle = state.challengeBeaten ? '#ffd166' : '#ffffff';
    cctx.fill();
  }

  // Unique concentric soundwave crest rendered on Game Over card
  function drawEchoCrest() {
    const c = el('crestCanvas');
    const cctx = c.getContext('2d');
    if (!cctx || !state) return;
    cctx.clearRect(0, 0, c.width, c.height);
    drawEchoCrestTo(cctx, c.width / 2, c.height / 2, 66);
  }

  function showGameOver() {
    count = 0;
    isNewBestThisRun = recordRunBest();
    updateBestBadge();
    renderGameOverText();
    drawEchoCrest();
    clearTimeout(overDelayTimer);
    // Brief 380ms freeze-frame so the player sees how they died before result card appears
    overDelayTimer = setTimeout(() => {
      if (!state || state.status !== 'gameover') return;
      gameOverAt = performance.now();
      el('overOverlay').hidden = false;
    }, 380);
  }

  // Pointer & Keyboard controls (full .stage-wrap swipe hotspot + swipe-to-launch)
  const stageWrap = document.querySelector('.stage-wrap');
  const canvas = el('arena');
  const ctx = canvas.getContext('2d');
  let pointerActive = false;
  let lastPointerX = 0;
  let dragStartX = 0;
  let pendingDragDelta = 0;
  const keys = { left: false, right: false };

  stageWrap.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a, select, input, #overOverlay')) return;
    Audio.unlock();
    pointerActive = true;
    lastPointerX = e.clientX;
    dragStartX = e.clientX;
    if (stageWrap.setPointerCapture) {
      try { stageWrap.setPointerCapture(e.pointerId); } catch {}
    }
  });

  stageWrap.addEventListener('pointermove', e => {
    if (!pointerActive) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.max(180, rect.width);
    const delta = (dx / scale) * 3.4;

    if (state && state.status === 'ready') {
      // Swipe-to-launch: dragging 6px+ immediately starts the run and rotates the ring
      if (Math.abs(e.clientX - dragStartX) >= 6) {
        startRun();
        pendingDragDelta += delta;
      }
      return;
    }
    pendingDragDelta += delta;
  });

  function endPointer(e) {
    pointerActive = false;
    if (e && stageWrap.releasePointerCapture) {
      try { stageWrap.releasePointerCapture(e.pointerId); } catch {}
    }
  }
  stageWrap.addEventListener('pointerup', endPointer);
  stageWrap.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', e => {
    if (dialog.open) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      keys.left = true;
      e.preventDefault();
      if (state && state.status === 'ready') startRun();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      keys.right = true;
      e.preventDefault();
      if (state && state.status === 'ready') startRun();
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (state && state.status === 'ready') {
        e.preventDefault();
        startRun();
      } else if (state && state.status === 'gameover') {
        e.preventDefault();
        // 350ms post-death cooldown prevents accidental Space/Enter skip
        if (el('overOverlay').hidden || performance.now() - gameOverAt < 350) return;
        Audio.unlock();
        initRun(true);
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

    // Outer preview rings (use continuous rawRotation * 0.85 to eliminate 2π wrap snap bug)
    const rawRot = Number.isFinite(state.rawRotation) ? state.rawRotation : state.rotation;
    state.previewRings.forEach((pRing, idx) => {
      const pRadius = Math.min(0.98, ring.radius + (idx + 1) * 0.11) * unit;
      const alpha = idx === 0 ? 0.34 : 0.14;
      const lw = Math.max(2, w * (idx === 0 ? 0.0085 : 0.0055));
      const rot = idx === 0 ? state.rotation : rawRot * 0.85;
      drawRingArcs(pRing, pRadius, rot, alpha, lw, 0);
    });

    // Active ring
    const activeLW = Math.max(5, w * 0.017);
    drawRingArcs(ring, ring.radius * unit, state.rotation, 0.96, activeLW, shrinkRatio);

    // Subtle in-canvas Gold / Gap callouts during ready & first 3s of Ring 1
    if (state.ringsBrokenThisRun === 0 && (state.status === 'ready' || state.time < 3.0)) {
      const cueAlpha = state.status === 'ready' ? 0.85 : Math.max(0, 1 - state.time / 3.0) * 0.85;
      if (cueAlpha > 0.03) {
        const labelR = (ring.radius - 0.11) * unit;
        const goldAng = state.rotation + ring.goldCenter;
        const gapAng = state.rotation + ring.gapCenter;
        ctx.save();
        ctx.font = `700 ${Math.max(11, Math.round(w * 0.028))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = cueAlpha;
        ctx.fillStyle = '#ffd166';
        ctx.fillText(tr('tagGold'), Math.cos(goldAng) * labelR, Math.sin(goldAng) * labelR);
        ctx.fillStyle = '#ff6b85';
        ctx.fillText(tr('tagGap'), Math.cos(gapAng) * labelR, Math.sin(gapAng) * labelR);
        ctx.restore();
      }
    }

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

    // Neon ball core (gentle idle pulse when ready)
    const bx = state.ball.x * unit;
    const by = state.ball.y * unit;
    const pulseScale = state.status === 'ready' ? (1 + Math.sin(performance.now() * 0.006) * 0.12) : 1;
    const br = state.ball.radius * unit * pulseScale;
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
        // Gentle idle showcase spin (increment rawRotation continuously too)
        const step = dt * 0.28;
        state.rawRotation = (Number.isFinite(state.rawRotation) ? state.rawRotation : state.rotation) + step;
        state.rotation = Engine.normalizeAngle(state.rotation + step);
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
        if (state.status === 'playing' && state.time >= 3.0) {
          el('controlHint').classList.add('faded');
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

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
