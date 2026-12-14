// Starlight Letter · Application Controller
import { PRESETS, COVERS, DEFAULT_CARD, DEFAULT_WISHES, FORTUNES, getPreset } from './themes.js';
import { StarlightTreeEngine } from './gl-tree.js';
import { StarlightCardEngine, StarlightEnvelopeStage } from './gl-card.js';
import { musicBox } from './audio.js';
import { renderPostcardPoster } from './poster.js';

const STORAGE_KEY = 'starlight_letter_v6';
const CDN_TAG = 'cdn-20261214v3';
const IS_LOCAL = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(location.hostname) || location.protocol === 'file:';
const CDN_PREFIXES = IS_LOCAL
  ? ['./']
  : [
      `https://cdn.jsdmirror.com/gh/castillomubarak500-maker/starlight-xmas@${CDN_TAG}/`,
      `https://testingcf.jsdelivr.net/gh/castillomubarak500-maker/starlight-xmas@${CDN_TAG}/`,
      './'
    ];

const $ = id => document.getElementById(id);

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function defaultState() {
  const p = getPreset('silver-snow');
  return {
    presetId: p.id,
    tree: { ...p },
    card: { ...DEFAULT_CARD },
    wishes: DEFAULT_WISHES.map(w => ({ ...w })),
    photos: []
  };
}

function loadInitialState() {
  const base = defaultState();
  let startEnvelope = false;

  // 1) Local draft
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved.presetId) base.presetId = saved.presetId;
      if (saved.tree) base.tree = { ...getPreset(base.presetId), ...saved.tree };
      if (saved.card) base.card = { ...base.card, ...saved.card };
      if (Array.isArray(saved.wishes) && saved.wishes.length) base.wishes = saved.wishes.slice(0, 16);
      if (Array.isArray(saved.photos)) base.photos = saved.photos.slice(0, 6);
    }
  } catch (_) {}

  // 2) Share URL payload (#g=... opens Wax-Seal Envelope ceremony; #s=... opens Tree directly)
  const hash = location.hash || '';
  const m = hash.match(/^#(g|s)=([A-Za-z0-9_-]+)$/);
  if (m) {
    try {
      const data = JSON.parse(fromBase64Url(m[2]));
      if (data.p) {
        base.presetId = data.p;
        base.tree = { ...getPreset(data.p) };
      }
      if (data.tp) base.tree.topper = data.tp;
      if (data.sh) base.tree.shape = data.sh;
      if (data.c) base.card.cover = data.c;
      if (data.r) base.card.recipient = data.r;
      if (data.t) base.card.title = data.t;
      if (data.m) base.card.message = data.m;
      if (data.f) base.card.sender = data.f;
      if (data.d) base.card.date = data.d;
      if (Array.isArray(data.w) && data.w.length) {
        base.wishes = data.w.slice(0, 6).map((item, idx) => ({
          id: `sw-${idx}`,
          text: String(item[0] || '').slice(0, 36),
          author: String(item[1] || '星光邮差').slice(0, 14),
          color: item[2] || '#ffe09c'
        }));
      }
      startEnvelope = m[1] === 'g';
    } catch (_) {}
  }

  return { state: base, startEnvelope };
}

function buildCompactShareUrl(state, mode = 'g', maxLen = 340) {
  const originBase = `${location.origin}${location.pathname}`;
  const payload = {
    p: state.presetId,
    tp: state.tree.topper,
    sh: state.tree.shape,
    c: state.card.cover,
    r: (state.card.recipient || '').slice(0, 16),
    t: (state.card.title || '').slice(0, 20),
    m: (state.card.message || '').slice(0, 72),
    f: (state.card.sender || '').slice(0, 14),
    d: state.card.date || '2026-12-25'
  };
  let url = `${originBase}#${mode}=${toBase64Url(JSON.stringify(payload))}`;
  if (url.length > maxLen) {
    payload.m = payload.m.slice(0, 36);
    url = `${originBase}#${mode}=${toBase64Url(JSON.stringify(payload))}`;
  }
  if (url.length > maxLen) {
    delete payload.m;
    url = `${originBase}#${mode}=${toBase64Url(JSON.stringify(payload))}`;
  }
  return url;
}

// Toast helper
let toastTimer = null;
function showToast(msg, ms = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

// Modal helpers
function openModal(id) {
  $(id).hidden = false;
}
function closeModal(id) {
  $(id).hidden = true;
}

function init() {
  const { state, startEnvelope } = loadInitialState();
  let currentScene = 'tree';
  let clearScreen = false;
  let selectedWishColor = '#ffe09c';
  let lastPosterUrl = '';

  const saveDraft = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        presetId: state.presetId,
        tree: state.tree,
        card: state.card,
        wishes: state.wishes,
        photos: state.photos
      }));
    } catch (_) {}
  };

  // 1) Initialize WebGL2 HDR Bloom Tree Engine
  const treeEngine = new StarlightTreeEngine($('tree-canvas'), {
    initialParams: state.tree,
    onWishClick: wish => {
      musicBox.playChime();
      $('view-wish-text').textContent = `“${wish.text}”`;
      $('view-wish-author').textContent = `—— ${wish.author || '匿名守星人'}`;
      openModal('modal-wish-view');
    },
    onGiftClick: () => {
      drawBlindBox();
    },
    onPhotoClick: idx => {
      const p = state.photos[idx];
      if (!p) return;
      $('lightbox-img').src = p.dataUrl;
      $('lightbox-caption').textContent = p.caption || `冬日留影 #${idx + 1}`;
      openModal('modal-photo');
    },
    onFirework: () => {
      musicBox.playFirework();
    },
    onBuildComplete: () => {
      $('tree-overlay').classList.add('visible');
      const sub = $('whisper-sub');
      sub.classList.remove('faded');
      setTimeout(() => sub.classList.add('faded'), 6500);
    }
  });
  treeEngine.setWishes(state.wishes);
  treeEngine.setPhotos(state.photos);

  // 2) Initialize Three.js 3D Paper-Cut Card Engine
  const cardEngine = new StarlightCardEngine($('card-canvas'), {
    initialCard: state.card,
    cdnPrefixes: CDN_PREFIXES,
    onToggleOpen: isOpen => {
      $('card-open-btn').textContent = isOpen ? '合上贺卡' : '打开贺卡';
      if (isOpen) musicBox.playChime();
    }
  });

  // 3) Initialize Wax-Seal Envelope Opening Stage
  const envelopeStage = new StarlightEnvelopeStage($('envelope-canvas'), () => {
    $('envelope-scene').hidden = true;
    switchScene('card', false);
    setTimeout(() => cardEngine.setOpen(true), 320);
  });

  // Beat-reactive bridge from MusicBox -> Tree Engine
  let prevBeatTs = performance.now();
  function tickBeat(now) {
    const dt = Math.min(0.05, (now - prevBeatTs) / 1000);
    prevBeatTs = now;
    treeEngine.setBeatEnergy(musicBox.decayBeat(dt));
    requestAnimationFrame(tickBeat);
  }
  requestAnimationFrame(tickBeat);

  // Scene switcher
  function switchScene(scene, instantTree = false) {
    currentScene = scene;
    document.body.dataset.scene = scene;
    $('tree-scene').hidden = scene !== 'tree';
    $('card-scene').hidden = scene !== 'card';
    $('envelope-scene').hidden = scene !== 'envelope';

    treeEngine.setActive(scene === 'tree');
    cardEngine.setActive(scene === 'card');
    if (scene !== 'envelope') envelopeStage.hide();

    document.querySelectorAll('.scene-tabs button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.scene === scene));
    });

    if (scene === 'tree' && instantTree) {
      treeEngine.replay();
      $('tree-overlay').classList.remove('visible');
    }
  }

  // Launch Wax-Seal Envelope Ceremony
  function startCeremony() {
    closeShareMenu();
    closeEditor();
    switchScene('envelope');
    envelopeStage.show(state.card.recipient, state.card.sender);
  }

  // Blind-box fortune draw
  function drawBlindBox() {
    musicBox.playGiftPop();
    if (currentScene === 'tree') treeEngine.launchCelebrationBurst();
    const f = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    $('fortune-rarity').textContent = `${f.rarity} · ${f.tag}`;
    $('fortune-title').textContent = f.title;
    $('fortune-body').textContent = f.body;
    $('fortune-lucky').textContent = `今日冬日幸运物：${f.lucky}`;
    openModal('modal-fortune');
  }

  // Live Christmas Countdown
  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    const isXmas = now.getMonth() === 11 && now.getDate() === 25;
    if (isXmas) {
      $('countdown-pill').textContent = '✦ 圣诞快乐！';
      return;
    }
    let target = new Date(year, 11, 25, 0, 0, 0);
    if (now > target) target = new Date(year + 1, 11, 25, 0, 0, 0);
    const diff = target - now;
    const days = Math.floor(diff / 86400000);
    const hrs = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    $('countdown-pill').textContent = `距圣诞 ${days}天 ${hrs}:${mins}`;
  }
  updateCountdown();
  setInterval(updateCountdown, 30000);

  // Build Presets & Covers UI
  function renderPresetButtons() {
    const grid = $('preset-grid');
    grid.innerHTML = '';
    PRESETS.forEach(p => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-btn${state.presetId === p.id ? ' active' : ''}`;
      btn.innerHTML = `<span class="preset-dot" style="background:linear-gradient(135deg,${p.swatch[1]},${p.swatch[2]})"></span><span>${p.name}</span>`;
      btn.addEventListener('click', () => {
        state.presetId = p.id;
        state.tree = { ...p };
        treeEngine.applyParams(state.tree, true);
        syncEditorInputs();
        renderPresetButtons();
        saveDraft();
        showToast(`已切换氛围：${p.name}`);
      });
      grid.appendChild(btn);
    });
  }

  function renderCoverButtons() {
    const grid = $('cover-grid');
    grid.innerHTML = '';
    COVERS.forEach(c => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cover-item${state.card.cover === c.id ? ' active' : ''}`;
      const thumbPath = c.file.replace('.webp', '-thumb.webp');
      const img = document.createElement('img');
      img.alt = c.name;
      img.src = CDN_PREFIXES[0] + thumbPath;
      img.onerror = () => { if (!img.dataset.fb) { img.dataset.fb = '1'; img.src = './' + thumbPath; } };
      const label = document.createElement('span');
      label.textContent = c.name;
      btn.append(img, label);
      btn.addEventListener('click', () => {
        state.card.cover = c.id;
        cardEngine.updateCard(state.card, true);
        renderCoverButtons();
        saveDraft();
        if (currentScene !== 'card') switchScene('card');
      });
      grid.appendChild(btn);
    });
  }

  function renderPhotoList() {
    $('photo-count').textContent = String(state.photos.length);
    const list = $('photo-list');
    list.innerHTML = '';
    state.photos.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = 'photo-row';
      const img = document.createElement('img');
      img.src = p.dataUrl;
      img.alt = '';
      const inp = document.createElement('input');
      inp.value = p.caption || '';
      inp.maxLength = 24;
      inp.placeholder = '写一句小配文…';
      inp.addEventListener('input', () => { p.caption = inp.value; saveDraft(); });
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '移除';
      del.addEventListener('click', () => {
        state.photos.splice(idx, 1);
        treeEngine.setPhotos(state.photos);
        renderPhotoList();
        saveDraft();
      });
      row.append(img, inp, del);
      list.appendChild(row);
    });
  }

  function syncEditorInputs() {
    const t = state.tree;
    $('in-bodyColor').value = t.bodyColor || '#c4dcf6';
    $('in-accentColor').value = t.accentColor || '#fff4dc';
    $('in-pointSize').value = t.pointSize ?? 100;
    $('out-pointSize').textContent = `${t.pointSize ?? 100}%`;
    $('in-brightness').value = t.brightness ?? 105;
    $('out-brightness').textContent = `${t.brightness ?? 105}%`;
    $('in-glow').value = t.glow ?? 68;
    $('out-glow').textContent = `${t.glow ?? 68}%`;

    $('in-ribbon').checked = t.ribbon !== false;
    $('in-ribbonColor').value = t.ribbonColor || '#e4f0ff';
    $('in-ribbonWidth').value = t.ribbonWidth ?? 100;
    $('out-ribbonWidth').textContent = `${t.ribbonWidth ?? 100}%`;
    $('in-ribbonLoops').value = t.ribbonLoops ?? 5.5;
    $('out-ribbonLoops').textContent = `${Number(t.ribbonLoops ?? 5.5).toFixed(1)}`;
    $('in-ribbonGlow').value = t.ribbonGlow ?? 105;
    $('out-ribbonGlow').textContent = `${t.ribbonGlow ?? 105}%`;

    $('in-topperColor').value = t.topperColor || '#f5fbff';
    $('in-topperSize').value = t.topperSize ?? 100;
    $('out-topperSize').textContent = `${t.topperSize ?? 100}%`;
    $('in-topperGlow').value = t.topperGlow ?? 110;
    $('out-topperGlow').textContent = `${t.topperGlow ?? 110}%`;

    $('in-speed').value = t.speed ?? 100;
    $('out-speed').textContent = `${t.speed ?? 100}%`;
    $('in-rotate').checked = t.rotate !== false;

    document.querySelectorAll('#shape-segs button').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.shape === (t.shape || 'classic')))
    );
    document.querySelectorAll('#topper-segs button').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.topper === (t.topper || 'star')))
    );

    $('in-recipient').value = state.card.recipient || '';
    $('in-title').value = state.card.title || '';
    $('in-message').value = state.card.message || '';
    $('in-sender').value = state.card.sender || '';
    $('in-date').value = state.card.date || '2026-12-25';
  }

  // Editor drawer & share menu toggling
  const closeEditor = () => {
    $('editor-drawer').hidden = true;
    $('edit-btn').setAttribute('aria-expanded', 'false');
  };
  const closeShareMenu = () => {
    $('share-menu').hidden = true;
    $('share-btn').setAttribute('aria-expanded', 'false');
  };

  $('edit-btn').addEventListener('click', () => {
    closeShareMenu();
    const open = $('editor-drawer').hidden;
    $('editor-drawer').hidden = !open;
    $('edit-btn').setAttribute('aria-expanded', String(open));
  });
  $('editor-close').addEventListener('click', closeEditor);

  $('share-btn').addEventListener('click', () => {
    closeEditor();
    const open = $('share-menu').hidden;
    $('share-menu').hidden = !open;
    $('share-btn').setAttribute('aria-expanded', String(open));
  });

  // Editor tabs
  document.querySelectorAll('.editor-tabs button').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.editor-tabs button').forEach(b =>
        b.setAttribute('aria-selected', String(b === tab))
      );
      $('panel-scene').hidden = target !== 'scene';
      $('panel-card').hidden = target !== 'card';
      $('panel-photos').hidden = target !== 'photos';
      if (target === 'card' && currentScene !== 'card') switchScene('card');
      if (target === 'scene' && currentScene !== 'tree') switchScene('tree');
    });
  });

  // Scene control bindings
  const bindTreeControl = (id, key, isNum = false, outId = null, suffix = '%') => {
    $(id).addEventListener('input', e => {
      const val = e.target.type === 'checkbox' ? e.target.checked : (isNum ? Number(e.target.value) : e.target.value);
      state.tree[key] = val;
      if (outId) $(outId).textContent = key === 'ribbonLoops' ? Number(val).toFixed(1) : `${val}${suffix}`;
      treeEngine.applyParams(state.tree);
      saveDraft();
    });
  };
  bindTreeControl('in-bodyColor', 'bodyColor');
  bindTreeControl('in-accentColor', 'accentColor');
  bindTreeControl('in-pointSize', 'pointSize', true, 'out-pointSize');
  bindTreeControl('in-brightness', 'brightness', true, 'out-brightness');
  bindTreeControl('in-glow', 'glow', true, 'out-glow');
  bindTreeControl('in-ribbon', 'ribbon');
  bindTreeControl('in-ribbonColor', 'ribbonColor');
  bindTreeControl('in-ribbonWidth', 'ribbonWidth', true, 'out-ribbonWidth');
  bindTreeControl('in-ribbonLoops', 'ribbonLoops', true, 'out-ribbonLoops', '');
  bindTreeControl('in-ribbonGlow', 'ribbonGlow', true, 'out-ribbonGlow');
  bindTreeControl('in-topperColor', 'topperColor');
  bindTreeControl('in-topperSize', 'topperSize', true, 'out-topperSize');
  bindTreeControl('in-topperGlow', 'topperGlow', true, 'out-topperGlow');
  bindTreeControl('in-speed', 'speed', true, 'out-speed');
  bindTreeControl('in-rotate', 'rotate');

  document.querySelectorAll('#shape-segs button').forEach(b => {
    b.addEventListener('click', () => {
      state.tree.shape = b.dataset.shape;
      treeEngine.applyParams(state.tree, true);
      syncEditorInputs();
      saveDraft();
    });
  });
  document.querySelectorAll('#topper-segs button').forEach(b => {
    b.addEventListener('click', () => {
      state.tree.topper = b.dataset.topper;
      treeEngine.applyParams(state.tree, true);
      syncEditorInputs();
      saveDraft();
    });
  });

  $('reset-scene-btn').addEventListener('click', () => {
    state.tree = { ...getPreset(state.presetId) };
    treeEngine.applyParams(state.tree, true);
    syncEditorInputs();
    saveDraft();
    showToast('已恢复默认样式');
  });

  // Card text bindings
  ['recipient', 'title', 'message', 'sender', 'date'].forEach(field => {
    $(`in-${field}`).addEventListener('input', e => {
      state.card[field] = e.target.value;
      cardEngine.updateCard(state.card);
      saveDraft();
    });
  });

  // Photo uploader (compresses locally to 512px JPEG so 6 photos fit smoothly)
  $('photo-input').addEventListener('change', async e => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      if (state.photos.length >= 6) {
        showToast('最多可挂 6 张照片');
        break;
      }
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const maxSide = 512;
              const sc = Math.min(1, maxSide / Math.max(img.width, img.height));
              const c = document.createElement('canvas');
              c.width = Math.round(img.width * sc);
              c.height = Math.round(img.height * sc);
              c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
              resolve(c.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = reject;
            img.src = reader.result;
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        state.photos.push({ dataUrl, caption: '' });
      } catch (_) {}
    }
    e.target.value = '';
    treeEngine.setPhotos(state.photos);
    renderPhotoList();
    saveDraft();
    showToast(`已挂上 ${state.photos.length} 张照片到圣诞树`);
  });

  // Top Header Controls
  $('replay-btn').addEventListener('click', () => {
    if (currentScene !== 'tree') switchScene('tree');
    $('tree-overlay').classList.remove('visible');
    treeEngine.replay();
    showToast('重播 6 阶段建成动画');
  });

  $('pause-btn').addEventListener('click', e => {
    const next = !treeEngine.paused;
    treeEngine.setPaused(next);
    e.currentTarget.setAttribute('aria-pressed', String(next));
    e.currentTarget.textContent = next ? '继续' : '暂停';
  });

  $('music-btn').addEventListener('click', e => {
    const on = musicBox.toggle();
    e.currentTarget.setAttribute('aria-pressed', String(on));
    e.currentTarget.textContent = on ? '静音' : '音乐';
    if (on) showToast(`正在播放：${musicBox.getSong().name}`);
  });

  $('song-btn').addEventListener('click', e => {
    const song = musicBox.nextSong();
    e.currentTarget.textContent = `♪ ${song.name}`;
    if (!musicBox.playing) {
      musicBox.start();
      $('music-btn').setAttribute('aria-pressed', 'true');
      $('music-btn').textContent = '静音';
    }
    showToast(`切换八音盒：${song.name}`);
  });

  function setClearScreen(flag) {
    clearScreen = !!flag;
    document.body.classList.toggle('clear-screen', clearScreen);
    $('clear-btn').setAttribute('aria-pressed', String(clearScreen));
    $('clear-hint').hidden = !clearScreen;
    if (clearScreen) {
      closeEditor();
      closeShareMenu();
      setTimeout(() => { if (clearScreen) $('clear-hint').hidden = true; }, 2200);
    }
  }
  $('clear-btn').addEventListener('click', () => setClearScreen(!clearScreen));
  $('stage')?.addEventListener('click', () => {});
  document.addEventListener('pointerdown', e => {
    if (clearScreen && !e.target.closest('button, a')) {
      setClearScreen(false);
    }
  }, true);

  // Dock Scene Switch
  document.querySelectorAll('.scene-tabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      closeShareMenu();
      switchScene(btn.dataset.scene);
    });
  });

  // Card action buttons
  $('card-open-btn').addEventListener('click', () => cardEngine.toggleOpen());
  $('card-to-tree-btn').addEventListener('click', () => {
    musicBox.playChime();
    cardEngine.playDissolveToTree(() => {
      switchScene('tree', true);
    });
  });

  // Wax-Seal Envelope actions
  $('seal-hit').addEventListener('click', () => {
    musicBox.playChime();
    envelopeStage.triggerOpen();
  });
  $('skip-envelope-btn').addEventListener('click', () => {
    switchScene('tree', true);
  });

  // Wish Lantern Modal
  $('wish-btn').addEventListener('click', () => {
    closeShareMenu();
    openModal('modal-wish');
    $('wish-text').focus();
  });
  document.querySelectorAll('#wish-colors .swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      selectedWishColor = sw.dataset.color;
      document.querySelectorAll('#wish-colors .swatch').forEach(s => s.classList.toggle('active', s === sw));
    });
  });
  $('submit-wish-btn').addEventListener('click', () => {
    const text = $('wish-text').value.trim();
    if (!text) { showToast('先写一句你的冬日心愿吧'); return; }
    const wish = {
      id: `w-${Date.now()}`,
      text,
      author: $('wish-author').value.trim() || '匿名守星人',
      color: selectedWishColor
    };
    state.wishes.push(wish);
    if (state.wishes.length > 16) state.wishes.shift();
    saveDraft();
    closeModal('modal-wish');
    $('wish-text').value = '';
    if (currentScene !== 'tree') switchScene('tree');
    treeEngine.skipBuildToDone();
    treeEngine.addWishAnimated(wish);
    musicBox.playChime();
    showToast('许愿星灯已飞上圣诞树 ✦');
  });

  // Blind-box button
  $('blindbox-btn').addEventListener('click', () => {
    closeShareMenu();
    drawBlindBox();
  });
  $('redraw-fortune-btn').addEventListener('click', drawBlindBox);

  // Share Menu Actions
  $('poster-btn').addEventListener('click', () => {
    closeShareMenu();
    if (currentScene !== 'tree') {
      switchScene('tree');
      treeEngine.skipBuildToDone();
      treeEngine.renderFrame();
    } else if (treeEngine.buildTime < 7.6) {
      treeEngine.skipBuildToDone();
      treeEngine.renderFrame();
    }
    const shareUrl = buildCompactShareUrl(state, 'g', 340);
    const posterCanvas = renderPostcardPoster($('tree-canvas'), state, shareUrl);
    lastPosterUrl = posterCanvas.toDataURL('image/png');
    $('poster-preview').src = lastPosterUrl;
    openModal('modal-poster');
  });

  $('download-poster-btn').addEventListener('click', () => {
    if (!lastPosterUrl) return;
    const a = document.createElement('a');
    a.href = lastPosterUrl;
    a.download = `星光来信-微信邀请海报-${Date.now().toString().slice(-4)}.png`;
    a.click();
    showToast('已开始保存高清二维码海报');
  });

  $('copy-link-btn').addEventListener('click', async () => {
    closeShareMenu();
    const url = buildCompactShareUrl(state, 'g', 420);
    try {
      await navigator.clipboard.writeText(url);
      showToast('已复制微信直开链接（对方打开即拆火漆信封）');
    } catch (_) {
      prompt('复制下方链接发送给微信好友：', url);
    }
  });

  $('ceremony-btn').addEventListener('click', startCeremony);

  $('png-btn').addEventListener('click', () => {
    closeShareMenu();
    if (currentScene !== 'tree') switchScene('tree');
    const url = treeEngine.captureSnapshot();
    const a = document.createElement('a');
    a.href = url;
    a.download = `星光圣诞树-${state.presetId}.png`;
    a.click();
    showToast('已保存高清圣诞树截图');
  });

  $('export-style-btn').addEventListener('click', () => {
    closeShareMenu();
    const blob = new Blob([JSON.stringify({ presetId: state.presetId, tree: state.tree }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `starlight-tree-style-${state.presetId}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('已导出树样式 JSON');
  });

  $('import-style').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const obj = JSON.parse(await file.text());
      if (obj.presetId) state.presetId = obj.presetId;
      if (obj.tree) state.tree = { ...getPreset(state.presetId), ...obj.tree };
      treeEngine.applyParams(state.tree, true);
      renderPresetButtons();
      syncEditorInputs();
      saveDraft();
      closeShareMenu();
      showToast('已导入树样式配置');
    } catch (_) {
      showToast('样式文件格式无效');
    }
    e.target.value = '';
  });

  $('about-btn').addEventListener('click', () => {
    closeShareMenu();
    openModal('modal-about');
  });

  // Modal close handlers
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach(bd => {
    bd.addEventListener('click', e => {
      if (e.target === bd) bd.hidden = true;
    });
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (clearScreen) setClearScreen(false);
      document.querySelectorAll('.modal-backdrop').forEach(m => { m.hidden = true; });
      closeShareMenu();
      closeEditor();
    } else if (e.key === 'Enter' && currentScene === 'card' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      cardEngine.toggleOpen();
    }
  });

  // Initial render of UI panels
  renderPresetButtons();
  renderCoverButtons();
  renderPhotoList();
  syncEditorInputs();

  if (startEnvelope) {
    startCeremony();
  } else {
    switchScene('tree');
  }

  // Register Service Worker for instant repeat loads
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

window.addEventListener('DOMContentLoaded', init);
