// Starlight Letter · Original Three.js 3D Layered Paper-Cut Greeting Card & Wax-Seal Envelope
// Built cleanly on MIT-licensed Three.js — 100% original geometry, textures & spring physics.
import * as THREE from '../vendor/three.module.min.js';
import { getCover } from './themes.js';

// Subtle tactile cotton-paper grain bump map
function createCottonPaperBump() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(256, 256);
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 112 + Math.floor(rnd() * 34);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // Subtle organic paper fibers
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 120; i++) {
    const x = rnd() * 256, y = rnd() * 256, a = rnd() * Math.PI * 2, l = 5 + rnd() * 14;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  return tex;
}

// Create extruded cotton-paper mat with a graceful Roman arch shadowbox window cutout
function createArchMatGeometry(outerW, outerH, innerW, innerH, archTopY, depth) {
  const hw = outerW / 2;
  const hh = outerH / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const hole = new THREE.Path();
  const r = innerW / 2;
  const bottomY = archTopY - innerH;
  const arcCenterY = archTopY - r;
  hole.moveTo(-r, bottomY);
  hole.lineTo(-r, arcCenterY);
  hole.absarc(0, arcCenterY, r, Math.PI, 0, true);
  hole.lineTo(r, bottomY);
  hole.closePath();
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 42
  });
}

// Create delicate raised metallic gold-foil outline ring around the arched window
function createArchFoilTrim(innerW, innerH, archTopY) {
  const r = innerW / 2;
  const pad = 0.032;
  const rOut = r + pad;
  const bottomY = archTopY - innerH;
  const arcCenterY = archTopY - r;

  const shape = new THREE.Shape();
  shape.moveTo(-rOut, bottomY - pad);
  shape.lineTo(-rOut, arcCenterY);
  shape.absarc(0, arcCenterY, rOut, Math.PI, 0, true);
  shape.lineTo(rOut, bottomY - pad);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-r, bottomY);
  hole.lineTo(-r, arcCenterY);
  hole.absarc(0, arcCenterY, r, Math.PI, 0, true);
  hole.lineTo(r, bottomY);
  hole.closePath();
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 42
  });
}

function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    if (!para.trim()) { lines.push(''); continue; }
    let line = '';
    for (const ch of para) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

export class StarlightCardEngine {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.onToggleOpen = opts.onToggleOpen || null;
    this.cardData = { ...opts.initialCard };
    this.active = false;
    this.isOpen = false;
    this.openAngle = 0;
    this.openVelocity = 0;

    // Subtle 3D tilt / inspect orbit
    this.tiltX = 0;
    this.tiltY = 0;
    this.targetTiltX = 0;
    this.targetTiltY = 0;
    this.pointer = { x: 0, y: 0 };
    this.dragging = false;
    this.dragMoved = false;
    this.lastPtr = { x: 0, y: 0 };

    // Dissolve transition particles
    this.dissolving = false;
    this.dissolveT = 0;
    this.dissolveCallback = null;

    this.texLoader = new THREE.TextureLoader();
    this.coverCache = new Map();
    this.cdnPrefixes = opts.cdnPrefixes || [''];

    this.initRenderer();
    this.initScene();
    this.bindEvents();
    this.updateCard(this.cardData, true);

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    this.rafId = requestAnimationFrame(this.loop);
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
  }

  initScene() {
    this.scene = new THREE.Scene();
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(34, w / Math.max(1, h), 0.1, 40);
    this.camera.position.set(0, 0.08, w < 640 ? 9.8 : 7.8);

    // Warm editorial gallery studio lighting
    const hemi = new THREE.HemisphereLight(0xf6f0e4, 0x162238, 0.92);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e4, 1.45);
    key.position.set(3.5, 4.8, 6.2);
    this.scene.add(key);

    const rim = new THREE.PointLight(0xeac98a, 1.35, 16);
    rim.position.set(-3.8, 2.2, 3.6);
    this.scene.add(rim);

    const warmBack = new THREE.PointLight(0xffcf88, 0.75, 12);
    warmBack.position.set(0, -0.5, 2.2);
    this.scene.add(warmBack);

    this.paperBump = createCottonPaperBump();
    this.cardRoot = new THREE.Group();
    this.scene.add(this.cardRoot);

    const W = 3.05;
    const H = 4.24;
    const halfW = W / 2;

    // Right page (stationary base holding the inner letter)
    this.letterCanvas = document.createElement('canvas');
    this.letterCanvas.width = 1024;
    this.letterCanvas.height = 1424;
    this.letterTex = new THREE.CanvasTexture(this.letterCanvas);
    this.letterTex.colorSpace = THREE.SRGBColorSpace;
    this.letterTex.anisotropy = 4;

    // Gold-gilt luxury page edges (like bespoke Smythson / Cartier holiday stationery)
    const giltEdge = new THREE.MeshStandardMaterial({
      color: 0xd9ba78,
      metalness: 0.78,
      roughness: 0.28
    });
    this.basePage = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, 0.052),
      [
        giltEdge,
        giltEdge,
        giltEdge,
        giltEdge,
        new THREE.MeshStandardMaterial({
          map: this.letterTex,
          bumpMap: this.paperBump,
          bumpScale: 0.008,
          roughness: 0.84,
          metalness: 0.02
        }),
        new THREE.MeshStandardMaterial({
          color: 0x141f32,
          bumpMap: this.paperBump,
          bumpScale: 0.01,
          roughness: 0.78
        })
      ]
    );
    this.basePage.position.set(0, 0, -0.030);
    this.cardRoot.add(this.basePage);

    // Left spine hinge pivot for the 3D Shadowbox Front Cover
    this.coverPivot = new THREE.Group();
    this.coverPivot.position.set(-halfW, 0, 0.008);
    this.cardRoot.add(this.coverPivot);

    this.coverContent = new THREE.Group();
    this.coverContent.position.set(halfW, 0, 0);
    this.coverPivot.add(this.coverContent);

    // Recessed diorama artwork plane inside shadowbox
    this.artMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.48,
      metalness: 0.06
    });
    this.artPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 3.38), this.artMat);
    this.artPlane.position.set(0, 0.22, 0.010);
    this.coverContent.add(this.artPlane);

    // Mid-depth recessed ambient-occlusion shadow veil (creates realistic 3D shadowbox cavity depth!)
    const aoCanvas = document.createElement('canvas');
    aoCanvas.width = 256; aoCanvas.height = 340;
    const aoCtx = aoCanvas.getContext('2d');
    const aoGrad = aoCtx.createRadialGradient(128, 170, 58, 128, 170, 178);
    aoGrad.addColorStop(0, 'rgba(0,0,0,0)');
    aoGrad.addColorStop(0.72, 'rgba(4,8,18,0.16)');
    aoGrad.addColorStop(1, 'rgba(2,5,12,0.68)');
    aoCtx.fillStyle = aoGrad;
    aoCtx.fillRect(0, 0, 256, 340);
    const aoTex = new THREE.CanvasTexture(aoCanvas);
    this.shadowVeil = new THREE.Mesh(
      new THREE.PlaneGeometry(2.44, 3.08),
      new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false })
    );
    this.shadowVeil.position.set(0, 0.24, 0.036);
    this.coverContent.add(this.shadowVeil);

    // Subtle interior gold-paper shadowbox side recess liner
    this.recessBack = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.02, H - 0.02),
      new THREE.MeshStandardMaterial({ color: 0x0f1a2b, roughness: 0.85 })
    );
    this.recessBack.position.set(0, 0, 0.004);
    this.coverContent.add(this.recessBack);

    // Real 3D interactive snow particles floating inside the shadowbox recess!
    this.buildWindowSnow();

    // Sculpted 3D cotton-paper outer arch mat framing the diorama
    this.matMaterial = new THREE.MeshStandardMaterial({
      color: 0x172338,
      bumpMap: this.paperBump,
      bumpScale: 0.014,
      roughness: 0.76,
      metalness: 0.06
    });
    const archGeom = createArchMatGeometry(W, H, 2.34, 2.98, 1.76, 0.075);
    this.archMatMesh = new THREE.Mesh(archGeom, this.matMaterial);
    this.archMatMesh.position.set(0, 0, 0.02);
    this.coverContent.add(this.archMatMesh);

    // Gleaming raised metallic gold-foil arch bevel trim
    this.foilMat = new THREE.MeshStandardMaterial({
      color: 0xebd09a,
      emissive: 0x4e3a16,
      emissiveIntensity: 0.35,
      metalness: 0.86,
      roughness: 0.24
    });
    const trimGeom = createArchFoilTrim(2.34, 2.98, 1.76);
    this.foilTrimMesh = new THREE.Mesh(trimGeom, this.foilMat);
    this.foilTrimMesh.position.set(0, 0, 0.088);
    this.coverContent.add(this.foilTrimMesh);

    // Front cover gold-foil title plaque along the bottom paper margin
    this.frontCopyCanvas = document.createElement('canvas');
    this.frontCopyCanvas.width = 1024;
    this.frontCopyCanvas.height = 280;
    this.frontCopyTex = new THREE.CanvasTexture(this.frontCopyCanvas);
    this.frontCopyTex.colorSpace = THREE.SRGBColorSpace;
    this.frontCopyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 0.9, 0.78),
      new THREE.MeshBasicMaterial({ map: this.frontCopyTex, transparent: true })
    );
    this.frontCopyPlane.position.set(0, -1.66, 0.112);
    this.coverContent.add(this.frontCopyPlane);

    // Back of front cover (visible on the left when card is opened!)
    this.insideLeftCanvas = document.createElement('canvas');
    this.insideLeftCanvas.width = 768;
    this.insideLeftCanvas.height = 1068;
    this.insideLeftTex = new THREE.CanvasTexture(this.insideLeftCanvas);
    this.insideLeftTex.colorSpace = THREE.SRGBColorSpace;
    this.insideLeftPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      new THREE.MeshStandardMaterial({
        map: this.insideLeftTex,
        bumpMap: this.paperBump,
        bumpScale: 0.01,
        roughness: 0.82
      })
    );
    this.insideLeftPlane.rotation.y = Math.PI;
    this.insideLeftPlane.position.set(0, 0, -0.002);
    this.coverContent.add(this.insideLeftPlane);

    // Ambient floating stardust around the 3D card stage
    this.buildAmbientDust();
  }

  createSoftSnowDisc() {
    if (this._snowDiscTex) return this._snowDiscTex;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.72)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    this._snowDiscTex = new THREE.CanvasTexture(c);
    return this._snowDiscTex;
  }

  buildWindowSnow() {
    const count = 160;
    const pos = new Float32Array(count * 3);
    this.winSnowMeta = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 2.22;
      const y = -1.16 + Math.random() * 2.86;
      const z = 0.032 + Math.random() * 0.048;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      this.winSnowMeta.push({ speed: 0.25 + Math.random() * 0.45, phase: Math.random() * Math.PI * 2 });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.winSnowMat = new THREE.PointsMaterial({
      color: 0xf4f9ff,
      map: this.createSoftSnowDisc(),
      size: 0.068,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.winSnow = new THREE.Points(g, this.winSnowMat);
    this.coverContent.add(this.winSnow);
  }

  buildAmbientDust() {
    const count = 280;
    const pos = new Float32Array(count * 3);
    this.dustVel = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = -2.2 + Math.random() * 4.2;
      this.dustVel.push({
        vx: (Math.random() - 0.5) * 0.08,
        vy: -0.14 - Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: 0xffe8ba,
      map: this.createSoftSnowDisc(),
      size: 0.088,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.ambientDust = new THREE.Points(g, this.dustMat);
    this.scene.add(this.ambientDust);
  }

  loadCoverArtwork(cover) {
    if (this.coverCache.has(cover.id)) {
      this.artMat.map = this.coverCache.get(cover.id);
      this.artMat.needsUpdate = true;
      return;
    }
    const candidates = this.cdnPrefixes.map(p => p + cover.file);
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) return;
      const url = candidates[idx++];
      this.texLoader.load(
        url,
        tex => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          this.coverCache.set(cover.id, tex);
          if (this.cardData.cover === cover.id) {
            this.artMat.map = tex;
            this.artMat.needsUpdate = true;
          }
        },
        undefined,
        () => tryNext()
      );
    };
    tryNext();
  }

  renderCoverTypography(cover) {
    const ctx = this.frontCopyCanvas.getContext('2d');
    const W = this.frontCopyCanvas.width;
    const H = this.frontCopyCanvas.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle hairline gold ornament
    ctx.strokeStyle = 'rgba(235, 208, 154, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.26, 26); ctx.lineTo(W * 0.45, 26);
    ctx.moveTo(W * 0.55, 26); ctx.lineTo(W * 0.74, 26);
    ctx.stroke();

    // Small star diamond divider
    ctx.fillStyle = cover.foilColor;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 16); ctx.lineTo(W * 0.5 + 8, 26);
    ctx.lineTo(W * 0.5, 36); ctx.lineTo(W * 0.5 - 8, 26);
    ctx.closePath();
    ctx.fill();

    // Title in warm gold-foil serif
    ctx.fillStyle = cover.foilColor;
    ctx.textAlign = 'center';
    ctx.font = '600 54px "Songti SC", "Noto Serif SC", "PingFang SC", Georgia, serif';
    ctx.fillText((this.cardData.title || '冬日星光来信').slice(0, 18), W / 2, 118);

    // Recipient subtitle
    ctx.fillStyle = 'rgba(246, 238, 224, 0.84)';
    ctx.font = '400 32px "PingFang SC", "Microsoft YaHei", sans-serif';
    const rec = this.cardData.recipient ? `To · ${this.cardData.recipient}` : 'Merry Christmas';
    ctx.fillText(rec.slice(0, 24), W / 2, 186);

    this.frontCopyTex.needsUpdate = true;
  }

  renderInsideLeft(cover) {
    const ctx = this.insideLeftCanvas.getContext('2d');
    const W = this.insideLeftCanvas.width;
    const H = this.insideLeftCanvas.height;
    ctx.fillStyle = cover.matColor;
    ctx.fillRect(0, 0, W, H);

    // Elegant double hairline border
    ctx.strokeStyle = 'rgba(235, 208, 154, 0.32)';
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = 'rgba(235, 208, 154, 0.16)';
    ctx.strokeRect(62, 62, W - 124, H - 124);

    // Minimalist embossed gold star & script emblem
    ctx.save();
    ctx.translate(W / 2, H * 0.44);
    ctx.strokeStyle = cover.foilColor;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? 74 : 42;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.fillStyle = cover.foilColor;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = cover.foilColor;
    ctx.textAlign = 'center';
    ctx.font = '400 66px "Pinyon Script", Georgia, cursive';
    ctx.fillText('Merry Christmas', W / 2, H * 0.58);

    const year = (this.cardData.date || '2026-12-25').slice(0, 4);
    ctx.fillStyle = 'rgba(235, 208, 154, 0.65)';
    ctx.font = '400 28px Georgia, serif';
    ctx.fillText(`WINTER EDITION · ${year}`, W / 2, H * 0.65);

    this.insideLeftTex.needsUpdate = true;
  }

  renderLetterPage(cover) {
    const ctx = this.letterCanvas.getContext('2d');
    const W = this.letterCanvas.width;
    const H = this.letterCanvas.height;

    // Warm ivory museum cotton paper
    ctx.fillStyle = cover.paperBg || '#f6f2ea';
    ctx.fillRect(0, 0, W, H);

    // Subtle warm vignette around paper edges
    const edge = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.84);
    edge.addColorStop(0, 'rgba(255,255,255,0)');
    edge.addColorStop(1, 'rgba(138, 114, 82, 0.10)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, W, H);

    // Fine gold frame rule
    ctx.strokeStyle = 'rgba(176, 144, 90, 0.36)';
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, W - 116, H - 116);

    // Corner tiny stars
    ctx.fillStyle = 'rgba(176, 144, 90, 0.65)';
    [[78, 78], [W - 78, 78], [78, H - 78], [W - 78, H - 78]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Top calligraphy script header
    ctx.fillStyle = '#9e7c48';
    ctx.textAlign = 'center';
    ctx.font = '400 72px "Pinyon Script", Georgia, cursive';
    ctx.fillText('Starlight Letter', W / 2, 168);

    // Divider line
    ctx.strokeStyle = 'rgba(176, 144, 90, 0.35)';
    ctx.beginPath();
    ctx.moveTo(220, 206); ctx.lineTo(W - 220, 206);
    ctx.stroke();

    // Recipient salutation
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5c4b37';
    ctx.font = '500 38px "Songti SC", "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText(`${this.cardData.recipient || '亲爱的你'}：`, 112, 304);

    // Title
    ctx.fillStyle = '#251e18';
    ctx.font = '600 50px "Songti SC", "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText(this.cardData.title || '冬日星光来信', 112, 386);

    // Body text with generous editorial line height
    ctx.fillStyle = '#3b322a';
    ctx.font = '400 36px "Songti SC", "Noto Serif SC", "PingFang SC", sans-serif';
    const lines = wrapTextLines(ctx, this.cardData.message || '', W - 224);
    let y = 478;
    const maxLines = 11;
    lines.slice(0, maxLines).forEach(ln => {
      ctx.fillText(ln, 112, y);
      y += 62;
    });

    // Signature & Date anchored cleanly at bottom right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2b221a';
    ctx.font = '500 38px "Songti SC", "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText(`—— ${this.cardData.sender || '星光邮差'}`, W - 112, H - 188);

    ctx.fillStyle = '#8b7760';
    ctx.font = '400 28px Georgia, "PingFang SC", serif';
    ctx.fillText(this.cardData.date || '2026-12-25', W - 112, H - 134);

    this.letterTex.needsUpdate = true;
  }

  updateCard(data, forceArt = false) {
    const prevCover = this.cardData.cover;
    this.cardData = { ...this.cardData, ...data };
    const cover = getCover(this.cardData.cover);

    this.matMaterial.color.set(cover.matColor);
    this.foilMat.color.set(cover.foilColor);
    this.winSnowMat.color.set(cover.snowTint || '#ffffff');

    if (forceArt || this.cardData.cover !== prevCover) {
      this.loadCoverArtwork(cover);
    }
    this.renderCoverTypography(cover);
    this.renderInsideLeft(cover);
    this.renderLetterPage(cover);
  }

  setOpen(open) {
    this.isOpen = !!open;
    if (this.onToggleOpen) this.onToggleOpen(this.isOpen);
  }

  toggleOpen() {
    this.setOpen(!this.isOpen);
    return this.isOpen;
  }

  setActive(flag) {
    this.active = !!flag;
    if (flag) {
      this.dissolving = false;
      this.dissolveT = 0;
      this.tiltX = 0;
      this.tiltY = 0;
      this.targetTiltX = 0;
      this.targetTiltY = 0;
      this.cardRoot.rotation.set(0, 0, 0);
      this.cardRoot.scale.setScalar(1);
      this.cardRoot.visible = true;
      this.resize();
      this.lastTs = performance.now();
    }
  }

  playDissolveToTree(onDone) {
    this.isOpen = false;
    this.dissolving = true;
    this.dissolveT = 0;
    this.dissolveCallback = onDone;
  }

  bindEvents() {
    const el = this.canvas;
    const getXY = e => (e.touches && e.touches[0]) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };

    const onDown = e => {
      const p = getXY(e);
      this.dragging = true;
      this.dragMoved = false;
      this.lastPtr = p;
    };

    const onMove = e => {
      if (!this.active) return;
      const p = getXY(e);
      const rect = el.getBoundingClientRect();
      this.pointer.x = ((p.x - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      this.pointer.y = -((p.y - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      if (this.dragging) {
        const dx = p.x - this.lastPtr.x;
        const dy = p.y - this.lastPtr.y;
        if (Math.hypot(dx, dy) > 5) this.dragMoved = true;
        this.targetTiltY = THREE.MathUtils.clamp(this.targetTiltY + dx * 0.006, -0.78, 0.78);
        this.targetTiltX = THREE.MathUtils.clamp(this.targetTiltX + dy * 0.005, -0.38, 0.38);
        this.lastPtr = p;
      } else {
        this.targetTiltY = this.pointer.x * 0.16;
        this.targetTiltX = -this.pointer.y * 0.10;
      }
    };

    const onUp = () => {
      if (!this.dragging) return;
      this.dragging = false;
      if (!this.dragMoved) {
        this.toggleOpen();
      }
    };

    el.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    el.addEventListener('touchstart', onDown, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: true });
    el.addEventListener('touchend', onUp, { passive: true });
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (w < 2 || h < 2) return;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Frame cleanly on both vertical phones and widescreen desktops
    const isNarrow = w / h < 0.78;
    const openDist = isNarrow ? 11.4 : 9.2;
    const closedDist = isNarrow ? 9.6 : 8.2;
    this.camera.position.z = this.isOpen ? openDist : closedDist;
    this.camera.updateProjectionMatrix();
  }

  loop(now) {
    this.rafId = requestAnimationFrame(this.loop);
    if (!this.active) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
    this.lastTs = now;
    const t = now * 0.001;

    // Critically damped spring hinge opening physics
    const targetAngle = this.isOpen ? -Math.PI * 0.76 : 0;
    const k = 42;
    const d = 11.5;
    const accel = (targetAngle - this.openAngle) * k - this.openVelocity * d;
    this.openVelocity += accel * dt;
    this.openAngle += this.openVelocity * dt;
    this.coverPivot.rotation.y = this.openAngle;

    // Smoothly center the spread when opened
    const openFrac = Math.min(1, Math.abs(this.openAngle) / (Math.PI * 0.76));
    const targetShiftX = openFrac * 1.18;
    this.cardRoot.position.x += (targetShiftX - this.cardRoot.position.x) * 0.08;

    // Smooth camera pull-back when opening spread
    const aspect = (this.canvas.clientWidth || 1) / Math.max(1, this.canvas.clientHeight || 1);
    const isNarrow = aspect < 0.78;
    const desiredZ = isNarrow ? (9.5 + openFrac * 2.6) : (8.1 + openFrac * 1.45);
    this.camera.position.z += (desiredZ - this.camera.position.z) * 0.07;

    // Smooth 3D card tilt + subtle floating motion (lifted slightly so bottom action pills never obscure cover copy)
    this.tiltX += (this.targetTiltX - this.tiltX) * 0.08;
    this.tiltY += (this.targetTiltY - this.tiltY) * 0.08;
    this.cardRoot.rotation.x = this.tiltX;
    this.cardRoot.rotation.y = this.tiltY + Math.sin(t * 0.65) * 0.025;
    this.cardRoot.position.y = 0.34 + Math.sin(t * 1.15) * 0.045;

    // Diorama recessed artwork subtle parallax inside the 3D window!
    this.artPlane.position.x = -this.tiltY * 0.14;
    this.artPlane.position.y = 0.22 + this.tiltX * 0.12;

    // Animate 3D snow inside recessed arched window
    const ws = this.winSnow.geometry.attributes.position;
    for (let i = 0; i < this.winSnowMeta.length; i++) {
      const m = this.winSnowMeta[i];
      let x = ws.getX(i) + Math.sin(t * 1.3 + m.phase) * 0.002 + this.pointer.x * 0.003;
      let y = ws.getY(i) - m.speed * dt;
      if (y < -1.2) { y = 1.68; x = (Math.random() - 0.5) * 2.22; }
      if (x > 1.15) x = -1.15;
      if (x < -1.15) x = 1.15;
      ws.setXYZ(i, x, y, ws.getZ(i));
    }
    ws.needsUpdate = true;

    // Animate ambient stardust around card
    const dp = this.ambientDust.geometry.attributes.position;
    for (let i = 0; i < this.dustVel.length; i++) {
      const v = this.dustVel[i];
      let x = dp.getX(i) + (v.vx + Math.sin(t + v.phase) * 0.05) * dt;
      let y = dp.getY(i) + v.vy * dt;
      if (y < -4.2) y = 4.2;
      if (x > 5.8) x = -5.8;
      if (x < -5.8) x = 5.8;
      dp.setXYZ(i, x, y, dp.getZ(i));
    }
    dp.needsUpdate = true;

    // Optional golden dissolve transition into the WebGL2 Christmas tree
    if (this.dissolving) {
      this.dissolveT += dt * 1.35;
      const p = Math.min(1, this.dissolveT);
      this.cardRoot.scale.setScalar(Math.max(0.001, 1 - p * 0.72));
      this.cardRoot.rotation.y += dt * 3.8 * p;
      this.dustMat.size = 0.055 + p * 0.14;
      this.dustMat.opacity = 0.55 + Math.sin(p * Math.PI) * 0.45;
      if (p >= 1) {
        this.dissolving = false;
        this.dustMat.size = 0.055;
        this.dustMat.opacity = 0.55;
        if (this.dissolveCallback) {
          const cb = this.dissolveCallback;
          this.dissolveCallback = null;
          cb();
        }
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Lightweight tactile 2.5D/3D Wax-Seal Envelope Opening Stage (0ms instant, zero network block!)
export class StarlightEnvelopeStage {
  constructor(canvas, onOpened) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onOpened = onOpened;
    this.active = false;
    this.opening = false;
    this.progress = 0;
    this.sparks = [];
    this.recipient = '亲爱的你';
    this.sender = '星光邮差';
    this.loop = this.loop.bind(this);
    this.rafId = requestAnimationFrame(this.loop);
  }

  show(recipient, sender) {
    this.recipient = recipient || '亲爱的你';
    this.sender = sender || '星光邮差';
    this.active = true;
    this.opening = false;
    this.progress = 0;
    this.sparks = [];
    this.resize();
  }

  hide() {
    this.active = false;
  }

  triggerOpen() {
    if (this.opening) return;
    this.opening = true;
    const w = this.canvas.width / (window.devicePixelRatio || 1);
    const h = this.canvas.height / (window.devicePixelRatio || 1);
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      this.sparks.push({
        x: w / 2, y: h / 2 + 12,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35,
        life: 0, max: 0.65 + Math.random() * 0.45,
        r: 2 + Math.random() * 3
      });
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  loop(now) {
    this.rafId = requestAnimationFrame(this.loop);
    if (!this.active) return;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const ctx = this.ctx;
    const t = now * 0.001;

    if (this.opening) {
      this.progress = Math.min(1, this.progress + 0.022);
      if (this.progress >= 1) {
        this.active = false;
        if (this.onOpened) this.onOpened();
        return;
      }
    }

    // Deep winter obsidian gradient background
    const bg = ctx.createRadialGradient(w / 2, h * 0.44, 20, w / 2, h / 2, Math.max(w, h) * 0.72);
    bg.addColorStop(0, '#101d32');
    bg.addColorStop(1, '#04070e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle twinkling background stars
    ctx.fillStyle = 'rgba(235, 245, 255, 0.55)';
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197.3) % 1) * w;
      const sy = ((i * 313.7) % 1) * h;
      const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Envelope dimensions
    const ew = Math.min(w * 0.84, 380);
    const eh = ew * 0.65;
    const cx = w / 2;
    const cy = h / 2 + Math.sin(t * 1.8) * (this.opening ? 0 : 4);
    const fadeOut = 1 - Math.max(0, (this.progress - 0.65) / 0.35);

    ctx.save();
    ctx.globalAlpha = fadeOut;

    // Soft drop shadow
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 20;

    // Envelope body (warm ivory cotton stock)
    ctx.fillStyle = '#f2ece0';
    ctx.beginPath();
    ctx.roundRect(cx - ew / 2, cy - eh / 2, ew, eh, 12);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Rising card peeking out as flap opens
    if (this.progress > 0.22) {
      const cardLift = Math.min(1, (this.progress - 0.22) / 0.58);
      const liftY = cardLift * (eh * 0.85);
      ctx.fillStyle = '#172338';
      ctx.beginPath();
      ctx.roundRect(cx - ew * 0.43, cy - eh * 0.44 - liftY, ew * 0.86, eh * 0.88, 8);
      ctx.fill();
      ctx.strokeStyle = '#e9cfa0';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cx - ew * 0.38, cy - eh * 0.37 - liftY, ew * 0.76, eh * 0.74);
    }

    // Bottom & side envelope folds
    ctx.fillStyle = '#ebe3d3';
    ctx.beginPath();
    ctx.moveTo(cx - ew / 2, cy - eh / 2);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx - ew / 2, cy + eh / 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + ew / 2, cy - eh / 2);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx + ew / 2, cy + eh / 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f6f0e4';
    ctx.beginPath();
    ctx.moveTo(cx - ew / 2, cy + eh / 2);
    ctx.lineTo(cx, cy - 6);
    ctx.lineTo(cx + ew / 2, cy + eh / 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(176, 146, 98, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Top triangular flap hinging open
    const flapFlip = Math.min(1, this.progress / 0.42);
    const flapTipY = cy - eh / 2 + (eh * 0.56) * Math.cos(flapFlip * Math.PI);
    ctx.fillStyle = flapFlip < 0.5 ? '#f8f3e8' : '#e5dccb';
    ctx.beginPath();
    ctx.moveTo(cx - ew / 2 + 2, cy - eh / 2 + 2);
    ctx.lineTo(cx, flapTipY);
    ctx.lineTo(cx + ew / 2 - 2, cy - eh / 2 + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(176, 146, 98, 0.4)';
    ctx.stroke();

    // Embossed crimson-gold Wax Seal
    const sealAlpha = 1 - Math.min(1, this.progress / 0.2);
    if (sealAlpha > 0.01) {
      const pulse = 1 + Math.sin(t * 3.2) * 0.045;
      const sr = 30 * pulse;
      const sy = cy + 10;
      ctx.save();
      ctx.globalAlpha = sealAlpha * fadeOut;
      const sg = ctx.createRadialGradient(cx - 8, sy - 8, 4, cx, sy, sr);
      sg.addColorStop(0, '#c83b48');
      sg.addColorStop(0.7, '#8f1d28');
      sg.addColorStop(1, '#5d0f17');
      ctx.fillStyle = sg;
      ctx.shadowColor = 'rgba(150, 28, 40, 0.55)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Inner wax rim + embossed gold 4-point star
      ctx.strokeStyle = 'rgba(244, 210, 144, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, sy, sr * 0.74, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#f5d99c';
      ctx.beginPath();
      ctx.moveTo(cx, sy - 12); ctx.lineTo(cx + 3.5, sy - 3.5);
      ctx.lineTo(cx + 12, sy); ctx.lineTo(cx + 3.5, sy + 3.5);
      ctx.lineTo(cx, sy + 12); ctx.lineTo(cx - 3.5, sy + 3.5);
      ctx.lineTo(cx - 12, sy); ctx.lineTo(cx - 3.5, sy - 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Recipient label below envelope
    ctx.fillStyle = 'rgba(242, 232, 212, 0.88)';
    ctx.textAlign = 'center';
    ctx.font = '500 18px "Songti SC", "PingFang SC", serif';
    ctx.fillText(`致 · ${this.recipient}`, cx, cy + eh / 2 + 42);
    ctx.fillStyle = 'rgba(235, 208, 154, 0.65)';
    ctx.font = '400 13px "PingFang SC", sans-serif';
    ctx.fillText(this.opening ? '正在展开星光来信…' : '轻点中央火漆印，拆开这封冬日来信', cx, cy + eh / 2 + 70);

    ctx.restore();

    // Golden wax-pop sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += 0.016;
      if (sp.life >= sp.max) { this.sparks.splice(i, 1); continue; }
      sp.x += sp.vx * 0.016;
      sp.y += sp.vy * 0.016;
      sp.vy += 120 * 0.016;
      const a = 1 - sp.life / sp.max;
      ctx.fillStyle = `rgba(255, 224, 152, ${a})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
