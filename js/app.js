(() => {
  'use strict';
  const S = (window.Starlight = window.Starlight || {});
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = 'starlight-xmas-v1';

  // Compact UTF-8 Base64URL encoder/decoder for WeChat direct share links (#s=...)
  function encodePayload(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodePayload(raw) {
    try {
      let b = raw.replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      const bin = atob(b);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const data = JSON.parse(new TextDecoder().decode(bytes));
      return data && typeof data === 'object' ? data : null;
    } catch {
      return null;
    }
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  // Load initial state: URL #s=... gift link > localStorage > defaults
  let state = clone(S.DEFAULT_STATE);
  let openedFromShare = false;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') Object.assign(state, saved);
  } catch {}

  const hashMatch = String(location.hash || '').match(/^#s=([A-Za-z0-9_-]+)$/);
  if (hashMatch) {
    const shared = decodePayload(hashMatch[1]);
    if (shared) {
      openedFromShare = true;
      if (shared.th && S.THEMES[shared.th]) state.theme = shared.th;
      if (shared.sg && S.SONGS.some(s => s.id === shared.sg)) state.song = shared.sg;
      if (typeof shared.t === 'string') state.title = shared.t.slice(0, 24);
      if (typeof shared.to === 'string') state.recipient = shared.to.slice(0, 20);
      if (typeof shared.fr === 'string') state.sender = shared.fr.slice(0, 20);
      if (typeof shared.m === 'string') state.message = shared.m.slice(0, 220);
      if (Array.isArray(shared.w)) {
        state.wishes = shared.w.slice(0, 8).filter(x => x && x.t).map(x => ({
          text: String(x.t).slice(0, 80),
          author: String(x.a || '好友心愿').slice(0, 16)
        }));
      }
    }
  }

  function persist() {
    if (openedFromShare) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function buildShareUrl(forQr = false) {
    const base = /^https?:$/i.test(location.protocol)
      ? (location.origin + location.pathname)
      : 'https://castillomubarak500-maker.github.io/starlight-xmas/';
    const isDefault =
      state.theme === S.DEFAULT_STATE.theme &&
      state.song === S.DEFAULT_STATE.song &&
      state.title === S.DEFAULT_STATE.title &&
      !state.recipient &&
      state.sender === S.DEFAULT_STATE.sender &&
      state.message === S.DEFAULT_STATE.message &&
      JSON.stringify(state.wishes) === JSON.stringify(S.DEFAULT_WISHES);
    if (forQr && isDefault) return base;
    const compact = {
      th: state.theme,
      sg: state.song,
      t: state.title,
      to: state.recipient,
      fr: state.sender,
      m: forQr ? state.message.slice(0, 72) : state.message,
      w: (state.wishes || []).slice(0, forQr ? 1 : 5).map(w => ({ t: forQr ? w.text.slice(0, 28) : w.text, a: w.author }))
    };
    let url = base + '#s=' + encodePayload(compact);
    if (forQr && url.length > 340) {
      delete compact.w;
      url = base + '#s=' + encodePayload(compact);
    }
    if (forQr && url.length > 360) return base;
    return url;
  }

  let toastTimer = 0;
  function showToast(msg, ms = 3200) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  function openModal(id) {
    $(id).classList.add('open');
  }
  function closeModal(id) {
    $(id).classList.remove('open');
    if (id === 'card-modal') cardCover.stop();
  }

  // 1) Start Aurora 3D Tree Engine
  const engine = new S.AuroraTreeEngine($('stage'), {
    onBuildProgress(t) {
      const cap = $('stage-caption');
      let msg = '';
      if (t < 1.15) msg = '✨ 召唤第一缕极光星火…';
      else if (t < 3.1) msg = '🌠 极光彗星螺旋攀升中…';
      else if (t < 5.3) msg = '🎄 2,200 颗星尘正在聚拢成树…';
      else if (t < 6.8) msg = '🏮 缠绕极光丝带与许愿星灯…';
      else if (t < 7.8) msg = '⭐ 点亮树顶星芒，盲盒礼物空降！';
      else msg = '';
      if (msg) {
        if (cap.textContent !== msg) cap.textContent = msg;
        cap.classList.add('show');
      } else {
        cap.classList.remove('show');
      }
    },
    onTreeComplete() {
      $('hero').classList.add('visible');
    },
    onWishClick(wish) {
      showToast(`✨「${wish.text}」—— ${wish.author}`, 4200);
    },
    onGiftClick() {
      openBlindBox();
    },
    onStarClick() {
      showToast('⭐ 树顶星芒被点亮啦，漫天烟花送给你！');
    }
  });

  // 2) Procedural 3D Card Cover
  const cardCover = new S.ProceduralCardCover($('card-cover-canvas'));
  let cardFlipped = false;

  function applyTheme(id) {
    const th = S.THEMES[id] || S.THEMES.aurora;
    state.theme = th.id;
    document.documentElement.style.setProperty('--accent', th.accent);
    document.documentElement.style.setProperty('--accent-soft', th.accentSoft);
    engine.setTheme(th.id);
    cardCover.setTheme(th.id);
    for (const b of document.querySelectorAll('#theme-pills .pill-btn')) {
      b.setAttribute('aria-pressed', String(b.dataset.theme === th.id));
    }
  }

  function syncText() {
    $('hero-title').textContent = state.title || '星光圣诞 · 冬日来信';
    $('hero-sub').textContent = state.recipient
      ? `送给 ${state.recipient} 的专属极光圣诞树 · 点夜空放烟花 · 戳星灯与礼物盒`
      : '点夜空放烟花 · 戳树上星灯读心愿 · 点树下礼物盒抽盲盒签';
    document.title = (state.title || '星光圣诞') + ' · Starlight Xmas';
    $('card-cover-title').textContent = state.title || '星光圣诞 · 冬日来信';
    $('letter-to').textContent = state.recipient ? `亲爱的 ${state.recipient}：` : '致亲爱的你：';
    $('letter-title').textContent = state.title || '星光圣诞 · 冬日来信';
    $('letter-body').textContent = state.message || '';
    $('letter-sender').textContent = `—— ${state.sender || '星光邮差'}`;
    $('letter-date').textContent = (state.date || '2026-12-25').replace(/-/g, '.');
    $('envelope-label').textContent = state.recipient
      ? `寄给 ${state.recipient} · 轻点雪花火漆拆信`
      : '轻点雪花火漆 · 拆开冬日来信';
    engine.setWishes(state.wishes);
    renderWishList();
  }

  function renderWishList() {
    const box = $('wish-list');
    box.replaceChildren();
    (state.wishes || []).forEach(w => {
      const div = document.createElement('div');
      div.className = 'wish-item';
      div.textContent = `🌟 ${w.text}`;
      const sm = document.createElement('small');
      sm.textContent = `—— ${w.author || '匿名心愿'}`;
      div.appendChild(sm);
      box.appendChild(div);
    });
  }

  // 3) Live Christmas Countdown (auto-celebrates with fireworks at midnight!)
  let celebratedMidnight = false;
  function updateCountdown() {
    const now = new Date();
    let year = now.getFullYear();
    let target = new Date(year, 11, 25, 0, 0, 0);
    const christmasEnd = new Date(year, 11, 26, 0, 0, 0);
    if (now >= target && now < christmasEnd) {
      $('countdown-text').textContent = '🎄 圣诞快乐！';
      if (!celebratedMidnight) {
        celebratedMidnight = true;
        engine.celebrateBurst();
      }
      return;
    }
    if (now >= christmasEnd) target = new Date(year + 1, 11, 25, 0, 0, 0);
    const diff = Math.max(0, Math.floor((target - now) / 1000));
    const d = Math.floor(diff / 86400);
    const h = String(Math.floor((diff % 86400) / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    $('countdown-text').textContent = d > 0 ? `距圣诞 ${d}天 ${h}:${m}:${s}` : `距圣诞 ${h}:${m}:${s}`;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 4) 3D Wax-Seal Envelope & Centered Flip Card flow
  function openCardModal(withEnvelope = true) {
    openModal('card-modal');
    const env = $('envelope-wrap');
    const stage = $('card-flip-stage');
    const card = $('card-3d');
    const flipBtn = $('card-flip-btn');
    cardFlipped = false;
    card.classList.remove('flipped');
    env.classList.remove('opening');
    if (withEnvelope) {
      env.style.display = 'block';
      stage.classList.remove('show');
      flipBtn.textContent = '拆开火漆信封';
    } else {
      env.style.display = 'none';
      stage.classList.add('show');
      cardCover.start();
      flipBtn.textContent = '翻开阅读信件';
    }
  }

  function unsealEnvelope() {
    const env = $('envelope-wrap');
    if (env.style.display === 'none' || env.classList.contains('opening')) return;
    env.classList.add('opening');
    S.audio.playChime();
    setTimeout(() => {
      env.style.display = 'none';
      $('card-flip-stage').classList.add('show');
      cardCover.start();
      $('card-flip-btn').textContent = '翻开阅读信件';
    }, 560);
  }

  function toggleCardFlip() {
    if ($('envelope-wrap').style.display !== 'none') {
      unsealEnvelope();
      return;
    }
    cardFlipped = !cardFlipped;
    $('card-3d').classList.toggle('flipped', cardFlipped);
    $('card-flip-btn').textContent = cardFlipped ? '翻回封面雪窗' : '翻开阅读信件';
  }

  $('envelope-wrap').onclick = unsealEnvelope;
  $('card-3d').onclick = toggleCardFlip;
  $('card-flip-btn').onclick = toggleCardFlip;
  $('card-close-btn').onclick = () => {
    closeModal('card-modal');
    if (engine.buildT < 6.5) engine.replay(false);
    else engine.celebrateBurst();
  };

  // 5) Christmas Blind-Box Fortune Slip
  let lastFortuneIdx = -1;
  function openBlindBox() {
    S.audio.playGiftPop();
    let idx = Math.floor(Math.random() * S.FORTUNES.length);
    if (idx === lastFortuneIdx) idx = (idx + 1) % S.FORTUNES.length;
    lastFortuneIdx = idx;
    const f = S.FORTUNES[idx];
    $('fortune-rank').textContent = f.rank;
    $('fortune-rank').style.borderColor = f.color;
    $('fortune-rank').style.color = f.color;
    $('fortune-title').textContent = f.title;
    $('fortune-text').textContent = f.text;
    $('fortune-lucky').textContent = `🍀 今日圣诞幸运物：${f.lucky}`;
    openModal('fortune-modal');
  }

  // 6) Poster Generator
  let lastPosterCanvas = null;
  function openPosterModal() {
    if (engine.buildT < 7.8) engine.replay(true);
    setTimeout(() => {
      const shareUrl = buildShareUrl(true);
      lastPosterCanvas = S.renderPoster($('stage'), state, shareUrl);
      $('poster-img').src = lastPosterCanvas.toDataURL('image/png');
      openModal('poster-modal');
    }, 60);
  }

  async function copyShareUrl() {
    const url = buildShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast('专属微信直开链接已复制，发给好友直接拆信看树！', 3800);
    } catch {
      prompt('复制下方专属链接发给微信好友：', url);
    }
  }

  // Populate theme buttons in Customizer
  const pillBox = $('theme-pills');
  for (const key of S.THEME_ORDER) {
    const th = S.THEMES[key];
    const btn = document.createElement('button');
    btn.className = 'pill-btn';
    btn.dataset.theme = th.id;
    btn.textContent = th.name;
    btn.onclick = () => {
      applyTheme(th.id);
      persist();
    };
    pillBox.appendChild(btn);
  }

  // Wire Controls
  $('replay-btn').onclick = () => {
    $('hero').classList.remove('visible');
    engine.replay(false);
  };

  function syncAudioButtons() {
    $('music-btn').setAttribute('aria-pressed', String(S.audio.playing));
    $('music-btn').textContent = S.audio.playing ? '静音' : '音乐';
    $('song-btn').textContent = S.audio.getSong().name;
  }

  $('music-btn').onclick = () => {
    S.audio.toggle();
    syncAudioButtons();
    showToast(S.audio.playing ? `🎵 正在播放《${S.audio.getSong().name}》· 树灯已同步节拍` : '已静音');
  };

  $('song-btn').onclick = () => {
    const idx = S.SONGS.findIndex(s => s.id === state.song);
    const next = S.SONGS[(idx + 1) % S.SONGS.length];
    state.song = next.id;
    S.audio.setSong(next.id);
    if (!S.audio.playing) S.audio.start();
    syncAudioButtons();
    persist();
    showToast(`🎵 已切换为《${next.name}》`);
  };

  $('clean-btn').onclick = () => document.body.classList.add('clean');
  $('clean-exit').onclick = () => document.body.classList.remove('clean');

  $('open-card-btn').onclick = () => openCardModal(true);
  $('wish-btn').onclick = () => openModal('wish-modal');
  $('gift-box-btn').onclick = () => {
    engine.celebrateBurst();
    openBlindBox();
  };
  $('fortune-redraw-btn').onclick = () => {
    engine.celebrateBurst();
    openBlindBox();
  };
  $('theme-btn').onclick = () => {
    const idx = S.THEME_ORDER.indexOf(state.theme);
    const next = S.THEME_ORDER[(idx + 1) % S.THEME_ORDER.length];
    applyTheme(next);
    persist();
    engine.celebrateBurst();
    showToast(`🌌 已切换为「${S.THEMES[next].name}」`);
  };
  $('poster-btn').onclick = openPosterModal;

  $('edit-btn').onclick = () => {
    $('in-recipient').value = state.recipient || '';
    $('in-sender').value = state.sender || '';
    $('in-title').value = state.title || '';
    $('in-message').value = state.message || '';
    applyTheme(state.theme);
    openModal('edit-modal');
  };

  $('save-edit-btn').onclick = () => {
    state.recipient = $('in-recipient').value.trim().slice(0, 20);
    state.sender = $('in-sender').value.trim().slice(0, 20) || '星光邮差';
    state.title = $('in-title').value.trim().slice(0, 24) || '星光圣诞 · 冬日来信';
    state.message = $('in-message').value.trim().slice(0, 220) || S.DEFAULT_STATE.message;
    openedFromShare = false;
    syncText();
    persist();
    closeModal('edit-modal');
    engine.celebrateBurst();
    showToast('专属圣诞树与贺卡已保存！');
  };

  $('copy-link-btn').onclick = () => {
    $('save-edit-btn').click();
    copyShareUrl();
  };

  $('submit-wish-btn').onclick = () => {
    const text = $('in-wish-text').value.trim();
    if (!text) {
      showToast('先写下一句圣诞愿望吧 ✨');
      return;
    }
    const author = $('in-wish-author').value.trim() || state.sender || '匿名心愿';
    state.wishes = [...(state.wishes || []), { text: text.slice(0, 80), author: author.slice(0, 16) }].slice(-12);
    $('in-wish-text').value = '';
    syncText();
    persist();
    closeModal('wish-modal');
    if (engine.buildT < 6.5) engine.replay(true);
    engine.launchWishAnimation(state.wishes[state.wishes.length - 1]);
    showToast('🌠 愿望已化作星灯挂上圣诞树梢！');
  };

  $('firework-btn').onclick = () => {
    closeModal('wish-modal');
    engine.celebrateBurst();
  };

  $('download-poster-btn').onclick = () => {
    if (!lastPosterCanvas) return;
    const a = document.createElement('a');
    a.download = `星光圣诞明信片-${state.recipient || '2026'}.png`;
    a.href = lastPosterCanvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('高清明信片 PNG 已发起下载！');
  };
  $('poster-copy-btn').onclick = copyShareUrl;

  // Close modal buttons & backdrop click
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => closeModal(btn.dataset.close);
  });
  document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', e => {
      if (e.target === m) closeModal(m.id);
    });
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.body.classList.remove('clean');
      document.querySelectorAll('.modal.open').forEach(m => closeModal(m.id));
    }
  });

  // Init
  S.audio.setSong(state.song);
  applyTheme(state.theme);
  syncText();
  syncAudioButtons();

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  engine.replay(reduced);
  if (reduced) $('hero').classList.add('visible');
  if (openedFromShare) {
    engine.replay(true);
    $('hero').classList.add('visible');
    setTimeout(() => openCardModal(true), 240);
  }

  // Register offline Service Worker on HTTPS
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  window.StarlightApp = {
    getState: () => clone(state),
    buildShareUrl,
    replay: instant => engine.replay(Boolean(instant)),
    openCard: () => openCardModal(true),
    openBlindBox,
    openPoster: openPosterModal,
    celebrate: () => engine.celebrateBurst()
  };
})();
