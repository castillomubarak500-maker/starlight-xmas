(() => {
  'use strict';
  const S = (window.Starlight = window.Starlight || {});

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInOutCubic = t => {
    t = clamp(t);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutBack = t => {
    t = clamp(t);
    const c1 = 1.85, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const easeOutBounce = t => {
    t = clamp(t);
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  };

  function makeRng(seed) {
    let s = seed | 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  class AuroraTreeEngine {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks;
      this.theme = S.THEMES.aurora;
      this.wishes = [];
      this.W = 0;
      this.H = 0;
      this.DPR = 1;

      this.clock = 0;
      this.lastTs = 0;
      this.buildT = 0;
      this.BUILD_DONE = 8.4;
      this.paused = false;

      this.angle = 0;
      this.spinVel = 0.24;
      this.dragging = false;
      this.dragMoved = false;
      this.lastX = 0;
      this.pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false };
      this.wind = 0;

      this.firedStarBurst = false;
      this.firedOrns = new Set();
      this.fireworks = [];
      this.meteors = [];
      this.shockwaves = [];
      this.embers = [];
      this.flyingWish = null;

      this.lanternHits = [];
      this.giftHits = [];
      this.topperHit = { x: 0, y: 0, r: 30 };

      this._initGeometry();
      this._bindEvents();
      this.resize();
      this._raf = requestAnimationFrame(ts => this._frame(ts));
    }

    _initGeometry() {
      const rand = makeRng(20261225);

      // Background twinkling starfield
      this.stars = Array.from({ length: 110 }, () => ({
        x: rand(),
        y: rand() * 0.72,
        r: 0.55 + rand() * 1.55,
        phase: rand() * Math.PI * 2,
        speed: 1.1 + rand() * 2.4
      }));

      // 2,200 3D particles swirling bottom-to-top into a layered evergreen silhouette
      this.particles = [];
      for (let i = 0; i < 2200; i++) {
        const u = Math.pow(rand(), 0.76);
        const tierWave = 0.70 + 0.30 * Math.abs(Math.sin(u * Math.PI * 9.0));
        const maxR = (1 - u * 0.96) * 1.54 * tierWave;
        const r = maxR * (0.26 + 0.74 * Math.sqrt(rand()));
        const a = rand() * Math.PI * 2;
        const swirlA = a + (2.5 + rand() * 3.2) * (rand() > 0.2 ? 1 : -1);
        const scatterR = 2.6 + rand() * 3.6;
        const startT = 2.65 + u * 1.85 + rand() * 0.48;
        this.particles.push({
          tx: Math.cos(a) * r,
          tz: Math.sin(a) * r,
          ty: u * 4.02,
          sx: Math.cos(swirlA) * scatterR,
          sz: Math.sin(swirlA) * scatterR,
          sy: u * 3.1 + (rand() - 0.35) * 2.4,
          u,
          startT,
          dur: 0.88 + rand() * 0.48,
          size: 1.0 + rand() * 2.45,
          phase: rand() * Math.PI * 2,
          ci: Math.floor(rand() * 4),
          bright: rand() > 0.80
        });
      }

      // Dual glowing spiral garland ribbons
      this.ribbon = [];
      for (let i = 0; i < 300; i++) {
        const u = i / 299;
        const r = (1 - u * 0.94) * 1.58 + 0.04;
        const a = u * Math.PI * 2 * 4.75;
        this.ribbon.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.08 + u * 3.80, u });
      }

      // 14 luminous glass baubles on the tree
      this.baubles = [];
      const bColors = ['#ff6b7a', '#ffe066', '#74e8ff', '#ffa6e0', '#8ef5be'];
      for (let i = 0; i < 14; i++) {
        const u = 0.12 + (i / 13) * 0.74;
        const r = (1 - u * 0.92) * 1.48;
        const a = i * 2.39996 + 0.4;
        this.baubles.push({
          idx: i,
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          y: u * 3.84,
          popT: 4.95 + i * 0.11,
          color: bColors[i % bColors.length],
          phase: rand() * Math.PI * 2
        });
      }

      // 3 interactive blind-box gift boxes beneath the tree
      this.gifts = [
        { id: 0, dx: -0.92, dy: 8, size: 42, body: '#e5484d', rib: '#ffe17d', dropT: 6.95, hop: 0 },
        { id: 1, dx: 0.04, dy: 16, size: 36, body: '#3b82f6', rib: '#fff3d1', dropT: 7.12, hop: 0 },
        { id: 2, dx: 0.95, dy: 6, size: 40, body: '#10b981', rib: '#ffd86b', dropT: 7.28, hop: 0 }
      ];

      // 135 multi-depth pointer-reactive snowflakes
      this.snow = Array.from({ length: 135 }, () => {
        const depth = 0.35 + rand() * 0.95;
        return {
          x: rand(),
          y: rand(),
          r: (0.9 + rand() * 2.4) * depth,
          vy: (0.018 + rand() * 0.042) * depth,
          vx: (rand() - 0.5) * 0.012,
          depth,
          phase: rand() * Math.PI * 2,
          alpha: 0.25 + rand() * 0.58
        };
      });
    }

    setTheme(themeId) {
      this.theme = S.THEMES[themeId] || S.THEMES.aurora;
    }

    setWishes(list) {
      this.wishes = (list || []).slice(0, 12).map((w, i) => {
        const u = 0.18 + ((i * 0.6180339) % 1) * 0.62;
        const r = (1 - u * 0.90) * 1.56;
        const a = i * 2.39996 + 1.1;
        return {
          id: i,
          text: w.text,
          author: w.author || '匿名心愿',
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          y: u * 3.85,
          popT: 5.3 + Math.min(i, 6) * 0.14,
          phase: i * 1.7
        };
      });
    }

    launchWishAnimation(wish) {
      // Animate a golden comet streaking from bottom center onto the newly hung lantern
      const idx = this.wishes.length - 1;
      if (idx < 0) return;
      this.flyingWish = {
        idx,
        t: 0,
        dur: 1.05,
        sx: this.W * 0.5,
        sy: this.H * 0.88
      };
      this.spawnMeteor();
    }

    replay(instant = false) {
      this.buildT = instant ? this.BUILD_DONE : 0;
      this.firedStarBurst = instant;
      this.firedOrns = new Set(instant ? this.baubles.map(b => b.idx) : []);
      this.shockwaves = [];
      this.embers = [];
      this.spinVel = instant ? 0.22 : 0.65;
      if (this.cb.onBuildProgress) this.cb.onBuildProgress(this.buildT);
    }

    togglePause() {
      this.paused = !this.paused;
      return this.paused;
    }

    resize() {
      this.DPR = Math.min(window.devicePixelRatio || 1, 2);
      this.W = window.innerWidth;
      this.H = window.innerHeight;
      this.canvas.width = Math.round(this.W * this.DPR);
      this.canvas.height = Math.round(this.H * this.DPR);
      this.ctx.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
    }

    spawnFirework(x, y, count = 42, playSound = true) {
      const pal = this.theme.fireworks;
      const mainCol = pal[Math.floor(Math.random() * pal.length)];
      const subCol = pal[Math.floor(Math.random() * pal.length)];
      this.shockwaves.push({ x, y, maxR: 72 + Math.random() * 44, life: 0.72, maxLife: 0.72, color: mainCol });
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
        const sp = 55 + Math.random() * 210;
        const life = 0.75 + Math.random() * 0.7;
        this.fireworks.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 28,
          life, maxLife: life,
          size: 1.8 + Math.random() * 3.0,
          color: i % 3 === 0 ? '#ffffff' : (i % 2 ? mainCol : subCol)
        });
      }
      if (playSound && S.audio) S.audio.playFirework();
    }

    spawnMeteor() {
      const startX = this.W * (0.15 + Math.random() * 0.75);
      const startY = this.H * (0.04 + Math.random() * 0.22);
      const speed = 420 + Math.random() * 280;
      const ang = 2.48 + (Math.random() - 0.5) * 0.25;
      this.meteors.push({
        x: startX, y: startY,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed * -0.55 + 180,
        life: 0.85, maxLife: 0.85,
        len: 75 + Math.random() * 55
      });
    }

    celebrateBurst() {
      this.spawnFirework(this.W * 0.26, this.H * 0.28, 44, true);
      setTimeout(() => this.spawnFirework(this.W * 0.74, this.H * 0.24, 48, false), 220);
      setTimeout(() => this.spawnFirework(this.W * 0.50, this.H * 0.18, 54, false), 460);
      this.spawnMeteor();
    }

    _bindEvents() {
      window.addEventListener('resize', () => this.resize());

      this.canvas.addEventListener('pointerdown', e => {
        this.dragging = true;
        this.dragMoved = false;
        this.lastX = e.clientX;
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.active = true;
        try { this.canvas.setPointerCapture(e.pointerId); } catch {}
      });

      this.canvas.addEventListener('pointermove', e => {
        const dx = e.clientX - (this.pointer.x > -900 ? this.pointer.x : e.clientX);
        const dy = e.clientY - (this.pointer.y > -900 ? this.pointer.y : e.clientY);
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.vx = clamp(dx * 0.8, -32, 32);
        this.pointer.vy = clamp(dy * 0.8, -32, 32);
        this.pointer.active = true;
        this.wind = clamp(this.wind + dx * 0.0005, -0.06, 0.06);

        if (this.dragging) {
          const d = e.clientX - this.lastX;
          if (Math.abs(d) > 4) this.dragMoved = true;
          this.angle += d * 0.011;
          this.spinVel = d * 0.13;
          this.lastX = e.clientX;
        }
      });

      const end = e => {
        if (!this.dragging) return;
        this.dragging = false;
        if (!this.dragMoved && e.type === 'pointerup') {
          this._handleTap(e.clientX, e.clientY);
        }
      };
      this.canvas.addEventListener('pointerup', end);
      this.canvas.addEventListener('pointercancel', end);
      this.canvas.addEventListener('pointerleave', () => { this.pointer.active = false; });
    }

    _handleTap(x, y) {
      // 1) Check Wish Star Lantern hit
      for (let i = this.lanternHits.length - 1; i >= 0; i--) {
        const h = this.lanternHits[i];
        if (Math.hypot(x - h.x, y - h.y) <= h.r + 12) {
          this.spawnFirework(h.x, h.y, 24, true);
          if (this.cb.onWishClick) this.cb.onWishClick(h.wish);
          return;
        }
      }
      // 2) Check Gift Blind-Box hit
      for (const g of this.giftHits) {
        if (Math.abs(x - g.x) <= g.w * 0.65 && Math.abs(y - g.y) <= g.h * 0.65) {
          const gift = this.gifts[g.id];
          if (gift) gift.hop = 1;
          this.spawnFirework(g.x, g.y - 16, 36, false);
          if (this.cb.onGiftClick) this.cb.onGiftClick(g.id);
          return;
        }
      }
      // 3) Check Crown Star Topper hit
      if (this.buildT >= 6.8 && Math.hypot(x - this.topperHit.x, y - this.topperHit.y) <= this.topperHit.r + 14) {
        this.celebrateBurst();
        if (this.cb.onStarClick) this.cb.onStarClick();
        return;
      }
      // 4) Otherwise launch a gorgeous firework + occasional meteor right where user tapped!
      this.spawnFirework(x, y, 40, true);
      if (Math.random() < 0.45) this.spawnMeteor();
    }

    _drawAurora(ctx, W, H, t, beat) {
      const cols = this.theme.aurora;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let band = 0; band < 3; band++) {
        const baseH = H * (0.13 + band * 0.085);
        const amp = 26 + band * 14 + beat * 12;
        const grad = ctx.createLinearGradient(0, baseH - 70, 0, baseH + 145);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.45, cols[band]);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, baseH + 160);
        const segs = 28;
        for (let i = 0; i <= segs; i++) {
          const px = (i / segs) * W;
          const wave = Math.sin(i * 0.34 + t * (0.38 + band * 0.14) + band * 2.1) * amp
            + Math.cos(i * 0.62 - t * 0.25 + band) * (amp * 0.45);
          ctx.lineTo(px, baseH + wave);
        }
        ctx.lineTo(W, baseH + 160);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    _drawStarPath(ctx, cx, cy, outerR, innerR) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 ? innerR : outerR;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    _drawGiftBox(ctx, g, x, y, s, dropP) {
      if (dropP <= 0) return;
      const by = easeOutBounce(dropP);
      const hopOff = g.hop > 0 ? Math.sin(g.hop * Math.PI) * -22 : 0;
      const yOff = (1 - by) * -95 + hopOff;
      const sc = Math.min(1, dropP * 2.2);
      const gx = x;
      const gy = y + yOff;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(sc, sc);
      // Soft snow shadow
      ctx.fillStyle = 'rgba(2, 6, 18, 0.48)';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.48 - hopOff * 0.4, s * 0.56, s * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      // Box body
      ctx.fillStyle = g.body;
      ctx.shadowColor = g.rib;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(-s / 2, -s * 0.42, s, s * 0.86, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Lid lip
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.roundRect(-s * 0.54, -s * 0.47, s * 1.08, s * 0.20, 4);
      ctx.fill();
      // Ribbon cross
      ctx.fillStyle = g.rib;
      ctx.fillRect(-s * 0.11, -s * 0.47, s * 0.22, s * 0.91);
      ctx.fillRect(-s / 2, -s * 0.08, s, s * 0.18);
      // Bow
      ctx.strokeStyle = g.rib;
      ctx.lineWidth = Math.max(2, s * 0.085);
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, -s * 0.56, s * 0.17, s * 0.10, 0.35, 0, Math.PI * 2);
      ctx.ellipse(s * 0.18, -s * 0.56, s * 0.17, s * 0.10, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (dropP >= 0.8) {
        this.giftHits.push({ id: g.id, x: gx, y: gy, w: s * 1.15, h: s * 1.15 });
      }
    }

    _frame(ts) {
      this._raf = requestAnimationFrame(t => this._frame(t));
      const rawDt = Math.min((ts - (this.lastTs || ts)) / 1000, 0.05);
      this.lastTs = ts;
      const dt = this.paused ? 0 : rawDt;
      this.clock += dt;
      if (this.buildT < this.BUILD_DONE + 2) {
        this.buildT += dt;
        if (this.cb.onBuildProgress) this.cb.onBuildProgress(this.buildT);
      }

      const beat = S.audio ? S.audio.decayBeat(rawDt) : 0;
      this.wind *= Math.pow(0.92, rawDt * 60);
      this.pointer.vx *= 0.88;
      this.pointer.vy *= 0.88;

      if (!this.dragging) {
        const targetSpin = this.buildT < 5.4 ? 0.50 : 0.22 + beat * 0.08;
        this.angle += this.spinVel * dt;
        this.spinVel += (targetSpin - this.spinVel) * Math.min(1, rawDt * 2.0);
      }

      // Rare ambient shooting star
      if (!this.paused && this.buildT > 4 && Math.random() < rawDt * 0.16 && this.meteors.length < 2) {
        this.spawnMeteor();
      }

      const ctx = this.ctx, W = this.W, H = this.H;
      const theme = this.theme;

      // 1) Deep Polar Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, theme.sky[0]);
      sky.addColorStop(0.55, theme.sky[1]);
      sky.addColorStop(1, theme.sky[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 2) Flowing Northern Lights Aurora
      this._drawAurora(ctx, W, H, this.clock, beat);

      // 3) Twinkling Starfield
      ctx.fillStyle = '#fff9eb';
      for (const st of this.stars) {
        const tw = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin(this.clock * st.speed + st.phase));
        ctx.globalAlpha = tw;
        ctx.beginPath();
        ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4) Shooting Stars / Meteors
      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.life -= rawDt;
        if (m.life <= 0) { this.meteors.splice(i, 1); continue; }
        m.x += m.vx * rawDt;
        m.y += m.vy * rawDt;
        const alpha = clamp(m.life / m.maxLife);
        const norm = Math.hypot(m.vx, m.vy) || 1;
        const tx = m.x - (m.vx / norm) * m.len;
        const ty = m.y - (m.vy / norm) * m.len;
        const mg = ctx.createLinearGradient(m.x, m.y, tx, ty);
        mg.addColorStop(0, `rgba(255,250,224,${alpha})`);
        mg.addColorStop(1, 'rgba(255,250,224,0)');
        ctx.strokeStyle = mg;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      // 5) 3D Tree Projection Setup
      const treeH = Math.min(H * 0.54, W * 0.90, 470);
      const unit = treeH / 4.02;
      const cx = W * 0.5;
      const baseY = H * 0.785;
      const cos = Math.cos(this.angle), sin = Math.sin(this.angle);
      const project = (x, y, z) => {
        const rx = x * cos + z * sin;
        const rz = -x * sin + z * cos;
        const depth = 6.4 / (6.4 - rz * 0.52);
        return { x: cx + rx * unit * depth, y: baseY - (y + rz * 0.085) * unit * depth, z: rz, d: depth };
      };

      // Stage 1 (0.0-1.2s): Falling golden spark + dual snow halo rings
      if (this.buildT < 1.15) {
        const sp = clamp(this.buildT / 0.92);
        const sy = -24 + easeInOutCubic(sp) * (baseY + 24);
        const g = ctx.createRadialGradient(cx, sy, 1, cx, sy, 24);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, theme.star);
        g.addColorStop(1, 'rgba(255,230,140,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, sy, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,244,196,0.72)';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx, sy); ctx.lineTo(cx, sy - 48); ctx.stroke();
      }

      const groundP = easeOutCubic((this.buildT - 0.85) / 1.1);
      if (groundP > 0) {
        const auraP = easeOutCubic((this.buildT - 2.3) / 2.8);
        const glowR = treeH * (0.48 + 0.55 * auraP + beat * 0.08);
        const bgGlow = ctx.createRadialGradient(cx, baseY - treeH * 0.45, 8, cx, baseY - treeH * 0.45, glowR);
        bgGlow.addColorStop(0, theme.ground);
        bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = 0.28 + 0.72 * auraP;
        ctx.fillStyle = bgGlow;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();

        // Frosted snow stage ellipse + expanding starlight rings
        ctx.save();
        ctx.fillStyle = 'rgba(226, 240, 255, 0.12)';
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 12, Math.max(unit * 2.25, W * 0.34) * groundP, unit * 0.38 * groundP, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let k = 0; k < 2; k++) {
          const rp = clamp((this.buildT - (0.88 + k * 0.28)) / 1.35);
          if (rp > 0 && rp < 1) {
            ctx.strokeStyle = theme.accent;
            ctx.globalAlpha = (1 - rp) * 0.72;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(cx, baseY + 10, unit * 2.3 * rp, unit * 0.35 * rp, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Stage 2 (1.1-3.4s): Golden comet spiraling up the cone
      if (this.buildT >= 1.05 && this.buildT < 4.1) {
        const head = easeInOutCubic((this.buildT - 1.1) / 2.05);
        const fade = 1 - clamp((this.buildT - 3.1) / 1.0);
        if (head > 0 && fade > 0) {
          ctx.save();
          ctx.strokeStyle = theme.ribbon;
          ctx.shadowColor = theme.ribbonGlow;
          ctx.shadowBlur = 16;
          ctx.lineWidth = Math.max(2.2, unit * 0.032);
          ctx.globalAlpha = fade * 0.92;
          ctx.beginPath();
          const steps = Math.floor(head * 180);
          let tip = null;
          for (let i = 0; i <= steps; i++) {
            const u = i / 180;
            const r = (1 - u * 0.96) * 1.56;
            const a = u * Math.PI * 2 * 3.25;
            const q = project(Math.cos(a) * r, u * 4.02, Math.sin(a) * r);
            if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
            tip = q;
          }
          ctx.stroke();
          if (tip && this.buildT < 3.25) {
            const cg = ctx.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, 18);
            cg.addColorStop(0, '#ffffff');
            cg.addColorStop(0.5, theme.star);
            cg.addColorStop(1, 'rgba(255,220,110,0)');
            ctx.fillStyle = cg;
            ctx.beginPath(); ctx.arc(tip.x, tip.y, 18, 0, Math.PI * 2); ctx.fill();
            if (Math.random() < 0.72) {
              this.embers.push({
                x: tip.x, y: tip.y,
                vx: (Math.random() - 0.5) * 44, vy: 12 + Math.random() * 28,
                life: 0.55 + Math.random() * 0.35, size: 1.5 + Math.random() * 2.2
              });
            }
          }
          ctx.restore();
        }
      }

      // Stage 4 back ribbon
      const ribbonReveal = easeInOutCubic((this.buildT - 4.75) / 1.85);
      const drawRibbon = front => {
        if (ribbonReveal <= 0) return;
        ctx.save();
        ctx.lineWidth = Math.max(2, unit * (0.034 + beat * 0.012));
        ctx.strokeStyle = theme.ribbon;
        ctx.shadowColor = theme.ribbonGlow;
        ctx.shadowBlur = 14 + beat * 10;
        ctx.globalAlpha = front ? (0.85 + beat * 0.15) : 0.28;
        ctx.beginPath();
        let pen = false;
        const limit = Math.floor(ribbonReveal * (this.ribbon.length - 1));
        for (let i = 0; i <= limit; i++) {
          const p = this.ribbon[i];
          const q = project(p.x, p.y, p.z);
          if ((q.z >= 0) === front) {
            if (pen) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
            pen = true;
          } else pen = false;
        }
        ctx.stroke();
        if (front && ribbonReveal > 0.02 && ribbonReveal < 0.99) {
          const tq = project(this.ribbon[limit].x, this.ribbon[limit].y, this.ribbon[limit].z);
          ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(tq.x, tq.y, 4.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      };
      drawRibbon(false);

      // Stage 3 (2.7-5.8s): 2,200 3D particles swirling into tree silhouette (beat-reactive!)
      if (this.buildT > 2.1) {
        const beatBoost = 1 + beat * 0.28;
        for (const p of this.particles) {
          const appear = clamp((this.buildT - (p.startT - 0.5)) / 0.5);
          if (appear <= 0) continue;
          const mp = easeOutCubic((this.buildT - p.startT) / p.dur);
          const q = project(
            p.sx + (p.tx - p.sx) * mp,
            p.sy + (p.ty - p.sy) * mp,
            p.sz + (p.tz - p.sz) * mp
          );
          const tw = 0.58 + 0.42 * Math.sin(this.clock * 2.5 + p.phase);
          const sz = p.size * q.d * (unit / 96) * (mp < 1 ? 1 + (1 - mp) * 0.45 : (p.bright ? beatBoost : 1));
          ctx.fillStyle = theme.leaf[p.ci];
          ctx.globalAlpha = (q.z > 0 ? 0.94 : 0.42) * tw * appear;
          if (p.bright) {
            ctx.beginPath(); ctx.arc(q.x, q.y, sz * 1.15, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillRect(q.x - sz * 0.5, q.y - sz * 0.5, sz, sz);
          }
        }
        ctx.globalAlpha = 1;
      }
      drawRibbon(true);

      // Stage 4: Glowing baubles + clickable Wish Star Lanterns
      this.lanternHits = [];
      const drawItems = [];
      for (const b of this.baubles) drawItems.push({ kind: 'bauble', item: b, q: project(b.x, b.y, b.z) });
      for (const w of this.wishes) drawItems.push({ kind: 'wish', item: w, q: project(w.x, w.y, w.z) });
      drawItems.sort((a, b) => a.q.z - b.q.z);

      for (const entry of drawItems) {
        const { kind, item, q } = entry;
        const op = clamp((this.buildT - item.popT) / 0.42);
        if (op <= 0) continue;
        if (kind === 'bauble') {
          if (!this.firedOrns.has(item.idx)) {
            this.firedOrns.add(item.idx);
            this.spawnFirework(q.x, q.y, 9, false);
          }
          const sc = Math.max(0, easeOutBack(op)) * (1 + beat * 0.16);
          const r = Math.max(4.5, 6.8 * q.d * (unit / 100)) * sc;
          ctx.save();
          ctx.globalAlpha = (q.z > -0.25 ? 0.96 : 0.45) * Math.min(1, op * 2);
          ctx.fillStyle = item.color;
          ctx.shadowColor = item.color;
          ctx.shadowBlur = 12 + beat * 8;
          ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.68)';
          ctx.beginPath(); ctx.arc(q.x - r * 0.28, q.y - r * 0.28, r * 0.30, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          // Clickable Wish Star Lantern
          const sc = Math.max(0, easeOutBack(op));
          const pulse = 1 + 0.14 * Math.sin(this.clock * 3.4 + item.phase) + beat * 0.18;
          const r = Math.max(8, 11.5 * q.d * (unit / 100)) * sc * pulse;
          ctx.save();
          ctx.globalAlpha = q.z > -0.3 ? 0.98 : 0.48;
          const lg = ctx.createRadialGradient(q.x, q.y, 1, q.x, q.y, r * 2.2);
          lg.addColorStop(0, 'rgba(255, 248, 186, 0.95)');
          lg.addColorStop(0.45, 'rgba(255, 206, 86, 0.42)');
          lg.addColorStop(1, 'rgba(255, 206, 86, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(q.x, q.y, r * 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff3ad';
          this._drawStarPath(ctx, q.x, q.y, r, r * 0.46);
          ctx.fill();
          ctx.restore();
          if (q.z > -0.35 && op >= 0.8) {
            this.lanternHits.push({ x: q.x, y: q.y, r: Math.max(16, r * 1.4), wish: item });
          }
        }
      }

      // Flying wish comet animation when user submits a new wish
      if (this.flyingWish) {
        const fw = this.flyingWish;
        fw.t += rawDt;
        const targetW = this.wishes[fw.idx];
        const p = clamp(fw.t / fw.dur);
        if (targetW && p < 1) {
          const tq = project(targetW.x, targetW.y, targetW.z);
          const ep = easeInOutCubic(p);
          const fx = fw.sx + (tq.x - fw.sx) * ep + Math.sin(p * Math.PI) * 55;
          const fy = fw.sy + (tq.y - fw.sy) * ep - Math.sin(p * Math.PI) * 45;
          const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 26);
          fg.addColorStop(0, '#ffffff');
          fg.addColorStop(0.45, '#ffe57a');
          fg.addColorStop(1, 'rgba(255,220,100,0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(fx, fy, 26, 0, Math.PI * 2); ctx.fill();
        } else {
          if (targetW) {
            const tq = project(targetW.x, targetW.y, targetW.z);
            this.spawnFirework(tq.x, tq.y, 30, true);
          }
          this.flyingWish = null;
        }
      }

      // Stage 5 (6.8-7.9s): Crown Star Burst + 3 Clickable Blind-Box Gift Boxes
      const top = project(0, 4.20, 0);
      this.topperHit = { x: top.x, y: top.y, r: Math.max(26, unit * 0.34) };
      const starP = clamp((this.buildT - 6.75) / 0.72);
      if (starP > 0) {
        if (!this.firedStarBurst) {
          this.firedStarBurst = true;
          this.spawnFirework(top.x, top.y, 48, false);
          this.shockwaves.push({ x: top.x, y: top.y, maxR: unit * 1.85, life: 0.9, maxLife: 0.9, color: theme.starGlow });
          if (S.audio) S.audio.playChime();
          if (this.cb.onTreeComplete) this.cb.onTreeComplete();
        }
        const sc = easeOutBack(starP);
        const pulse = (1 + 0.08 * Math.sin(this.clock * 3.0) + beat * 0.18) * sc;
        ctx.save();
        ctx.translate(top.x, top.y);
        ctx.rotate((1 - easeOutCubic(starP)) * -1.4);
        const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, unit * 0.62 * pulse);
        sg.addColorStop(0, 'rgba(255, 250, 200, 0.98)');
        sg.addColorStop(0.45, theme.accentSoft);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(0, 0, unit * 0.62 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = theme.star;
        this._drawStarPath(ctx, 0, 0, unit * 0.24 * pulse, unit * 0.105 * pulse);
        ctx.fill();
        ctx.restore();
      }

      // Bouncing clickable blind-box gifts
      this.giftHits = [];
      const gs = Math.max(0.72, Math.min(1.06, unit / 102));
      for (const g of this.gifts) {
        if (g.hop > 0) g.hop = Math.max(0, g.hop - rawDt * 2.8);
        this._drawGiftBox(ctx, g, cx + g.dx * unit, baseY + g.dy, g.size * gs, clamp((this.buildT - g.dropT) / 0.8));
      }

      // Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= rawDt;
        if (sw.life <= 0) { this.shockwaves.splice(i, 1); continue; }
        const p = 1 - sw.life / sw.maxLife;
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = (1 - p) * 0.72;
        ctx.lineWidth = 3 * (1 - p) + 0.5;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.maxR * easeOutCubic(p), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Comet embers
      for (let i = this.embers.length - 1; i >= 0; i--) {
        const e = this.embers[i];
        e.life -= rawDt;
        if (e.life <= 0) { this.embers.splice(i, 1); continue; }
        e.x += e.vx * rawDt;
        e.y += e.vy * rawDt;
        ctx.globalAlpha = clamp(e.life * 1.5);
        ctx.fillStyle = theme.star;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Fireworks particles
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const f = this.fireworks[i];
        f.life -= rawDt;
        if (f.life <= 0) { this.fireworks.splice(i, 1); continue; }
        f.x += f.vx * rawDt;
        f.y += f.vy * rawDt;
        f.vx *= 0.985;
        f.vy = f.vy * 0.985 + 165 * rawDt;
        ctx.globalAlpha = clamp(f.life / (f.maxLife * 0.65));
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size * (0.4 + 0.6 * (f.life / f.maxLife)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Pointer-reactive multi-depth snowfall
      ctx.fillStyle = '#ffffff';
      for (const s of this.snow) {
        s.y += s.vy * rawDt;
        let dx = (s.vx + this.wind * s.depth + Math.sin(this.clock * 0.9 + s.phase) * 0.008) * rawDt;
        if (this.pointer.active) {
          const sx = s.x * W, sy = s.y * H;
          const dist = Math.hypot(sx - this.pointer.x, sy - this.pointer.y);
          if (dist < 110) {
            const push = (1 - dist / 110) * 0.0045 * s.depth;
            dx += (sx >= this.pointer.x ? 1 : -1) * push + this.pointer.vx * 0.00018;
          }
        }
        s.x += dx;
        if (s.y > 1.03) { s.y = -0.03; s.x = Math.random(); }
        if (s.x < -0.02) s.x = 1.02;
        if (s.x > 1.02) s.x = -0.02;
        ctx.globalAlpha = s.alpha;
        ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  S.AuroraTreeEngine = AuroraTreeEngine;
})();
