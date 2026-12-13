(() => {
  'use strict';
  const S = (window.Starlight = window.Starlight || {});

  // 100% original procedural winter-window artwork renderer for the 3D greeting card cover
  class ProceduralCardCover {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.theme = S.THEMES.aurora;
      this.clock = 0;
      this.active = false;
      this.raf = 0;
      this.flakes = Array.from({ length: 48 }, (_, i) => ({
        x: ((i * 73.1) % 100) / 100,
        y: ((i * 37.7) % 100) / 100,
        r: 1.1 + (i % 4) * 0.65,
        vy: 0.04 + (i % 5) * 0.015,
        ph: i * 0.9
      }));
    }

    setTheme(id) {
      this.theme = S.THEMES[id] || S.THEMES.aurora;
      if (this.active) this.draw(0);
    }

    start() {
      if (this.active) return;
      this.active = true;
      let last = performance.now();
      const loop = now => {
        if (!this.active) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        this.clock += dt;
        this.draw(dt);
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }

    stop() {
      this.active = false;
      cancelAnimationFrame(this.raf);
    }

    draw(dt) {
      const c = this.canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = c.clientWidth || 300;
      const ch = c.clientHeight || 420;
      if (c.width !== Math.round(cw * dpr) || c.height !== Math.round(ch * dpr)) {
        c.width = Math.round(cw * dpr);
        c.height = Math.round(ch * dpr);
      }
      const ctx = this.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = this.clock;
      const th = this.theme;

      // Sky gradient inside card
      const sky = ctx.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, th.cardBg[0]);
      sky.addColorStop(0.55, th.cardBg[1]);
      sky.addColorStop(1, th.cardBg[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, cw, ch);

      // Arched gold foil window clip
      ctx.save();
      const pad = cw * 0.08;
      const wx = pad, wy = pad, ww = cw - pad * 2, wh = ch * 0.72;
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh);
      ctx.lineTo(wx, wy + ww * 0.48);
      ctx.arc(wx + ww / 2, wy + ww * 0.48, ww / 2, Math.PI, 0, false);
      ctx.lineTo(wx + ww, wy + wh);
      ctx.closePath();
      ctx.save();
      ctx.clip();

      // Inner window sky + aurora ribbon
      const wg = ctx.createLinearGradient(0, wy, 0, wy + wh);
      wg.addColorStop(0, th.sky[0]);
      wg.addColorStop(0.65, th.sky[1]);
      wg.addColorStop(1, th.sky[2]);
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, ww, wh);

      // Soft aurora veil inside arch
      ctx.globalCompositeOperation = 'screen';
      const ag = ctx.createLinearGradient(wx, wy + wh * 0.15, wx + ww, wy + wh * 0.55);
      ag.addColorStop(0, 'rgba(0,0,0,0)');
      ag.addColorStop(0.5, th.aurora[0]);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh * 0.52);
      for (let i = 0; i <= 16; i++) {
        const px = wx + (i / 16) * ww;
        const py = wy + wh * 0.30 + Math.sin(i * 0.5 + t * 1.1) * 14;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(wx + ww, wy + wh * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // Glowing full moon
      const mx = wx + ww * 0.72, my = wy + wh * 0.25;
      const mg = ctx.createRadialGradient(mx, my, 4, mx, my, ww * 0.24);
      mg.addColorStop(0, '#fff9de');
      mg.addColorStop(0.35, 'rgba(255, 240, 180, 0.35)');
      mg.addColorStop(1, 'rgba(255, 240, 180, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(mx, my, ww * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff9df';
      ctx.beginPath(); ctx.arc(mx, my, ww * 0.085, 0, Math.PI * 2); ctx.fill();

      // Layered snow hills (paper-cut parallax depth look)
      const hill = (yFrac, amp, col, offset) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(wx, wy + wh);
        for (let i = 0; i <= 20; i++) {
          const px = wx + (i / 20) * ww;
          const py = wy + wh * yFrac + Math.sin(i * 0.32 + offset) * amp;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(wx + ww, wy + wh);
        ctx.closePath();
        ctx.fill();
      };
      hill(0.76, 12, 'rgba(180, 214, 240, 0.28)', 0.5);
      hill(0.83, 9, 'rgba(220, 236, 250, 0.48)', 2.4);
      hill(0.90, 6, 'rgba(244, 248, 255, 0.88)', 4.1);

      // Silhouetted pine trees & glowing cabin
      const drawPine = (px, py, h, col) => {
        ctx.fillStyle = col;
        for (let tier = 0; tier < 3; tier++) {
          const ty = py - h * (0.28 + tier * 0.26);
          const tw = h * (0.34 - tier * 0.075);
          ctx.beginPath();
          ctx.moveTo(px, ty - h * 0.32);
          ctx.lineTo(px - tw, ty);
          ctx.lineTo(px + tw, ty);
          ctx.closePath();
          ctx.fill();
        }
      };
      drawPine(wx + ww * 0.18, wy + wh * 0.87, wh * 0.26, 'rgba(12, 24, 42, 0.86)');
      drawPine(wx + ww * 0.30, wy + wh * 0.89, wh * 0.20, 'rgba(18, 34, 56, 0.82)');
      drawPine(wx + ww * 0.84, wy + wh * 0.87, wh * 0.28, 'rgba(12, 24, 42, 0.86)');

      // Cozy glowing winter cabin at center-right
      const hx = wx + ww * 0.56, hy = wy + wh * 0.84, hw = ww * 0.22, hh = wh * 0.11;
      ctx.fillStyle = '#1b2238';
      ctx.fillRect(hx - hw / 2, hy - hh, hw, hh);
      ctx.beginPath();
      ctx.moveTo(hx - hw * 0.64, hy - hh);
      ctx.lineTo(hx, hy - hh * 1.68);
      ctx.lineTo(hx + hw * 0.64, hy - hh);
      ctx.closePath();
      ctx.fill();
      // Warm lit cabin windows
      const winGlow = 0.78 + 0.22 * Math.sin(t * 2.8);
      ctx.fillStyle = `rgba(255, 220, 125, ${winGlow})`;
      ctx.shadowColor = '#ffd27a';
      ctx.shadowBlur = 12;
      ctx.fillRect(hx - hw * 0.28, hy - hh * 0.68, hw * 0.20, hh * 0.34);
      ctx.fillRect(hx + hw * 0.08, hy - hh * 0.68, hw * 0.20, hh * 0.34);
      ctx.shadowBlur = 0;

      // Miniature glowing golden tree beside cabin
      const tx = wx + ww * 0.42, ty = wy + wh * 0.88;
      drawPine(tx, ty, wh * 0.25, '#194542');
      ctx.fillStyle = th.star;
      ctx.shadowColor = th.starGlow;
      ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(tx, ty - wh * 0.27, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Animated falling snow inside the window
      ctx.fillStyle = '#ffffff';
      for (const f of this.flakes) {
        f.y = (f.y + f.vy * dt) % 1;
        const fx = wx + ((f.x + Math.sin(t * 0.8 + f.ph) * 0.02 + 1) % 1) * ww;
        const fy = wy + f.y * wh;
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 2 + f.ph);
        ctx.beginPath(); ctx.arc(fx, fy, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Gold foil arch border stroke
      ctx.strokeStyle = 'rgba(255, 224, 148, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Subtle corner star accents
      ctx.strokeStyle = 'rgba(255, 224, 148, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, cw - 20, ch - 20);
    }
  }

  S.ProceduralCardCover = ProceduralCardCover;
})();
