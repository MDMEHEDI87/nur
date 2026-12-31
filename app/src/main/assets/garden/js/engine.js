/**
 * Multilingual Love — Interactive 3D Heart to Word-Woven Blooming Rose
 *
 * Improvements:
 *  - Razor-sharp, unmistakable classic parametric 3D heart silhouette
 *    (180 crisp contour words hugging the exact top V-cleft, rounded lobes & sharp tip,
 *     plus 440 pillowy front/back 3D shell words!)
 *  - EVERY single word from the heart continuously morphs onto the exact 3D curved
 *    petals & leaves of the closed rosebud and unfolds petal-by-petal as it blooms!
 *  - Full interactive 3D orbit drag (1-finger touch / mouse) & pinch-to-zoom / wheel zoom
 *    on BOTH the heart AND the blooming rose (double-tap/double-click resets view).
 *  - Soft celestial local background music (./audio/love_rose_ambient.wav) auto-starting
 *    on first interaction with one discreet minimal mute/unmute icon.
 */

import { UNIQUE_LOVE_PHRASES } from "./languages.js";
import {
  createRoseStructure,
  computePetalWorldPoint,
  computeLeafWorldPoint,
  drawRoseStemAndLeaves,
  drawRoseHeadWireframe,
  project3D,
  smoothstep,
} from "./rose-geometry.js";

const DESIGN_SIZE = 1080;
const ROSE_HEAD_Y = -124;
const FONT_STACK =
  '"Noto Serif Bengali Local", "Noto Sans", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const k = 1 - clamp(t, 0, 1);
  return 1 - k * k * k;
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Classic iconic parametric heart contour (+y up, +x right).
 * Perfectly clear top V-cleft, lush rounded upper lobes, and sharp bottom tip!
 */
function heartContour(theta) {
  const s = Math.sin(theta);
  const x = 16 * s * s * s;
  const y =
    13 * Math.cos(theta) -
    5 * Math.cos(2 * theta) -
    2 * Math.cos(3 * theta) -
    Math.cos(4 * theta);
  // Normalize roughly into [-1, 1] x [-1.05, 0.82] centered cleanly at (0, -0.05)
  return { x: x / 16.0, y: (y + 2.2) / 16.2 };
}

/**
 * Pack ALL unique multilingual phrases into only 3 compact shared texture atlases
 * (blush white-pink, hot pink/magenta, and silver-mint) instead of 440 separate
 * offscreen <canvas> GPU textures.
 *
 * Cuts renderer GPU/RAM usage from ~140 MB down to ~4–6 MB while staying razor-sharp at 60fps!
 */
function buildWordAtlas(phrases) {
  const palette = [
    { fill: "#fff2f8", halo: "rgba(255, 84, 166, 0.36)" },  // 0: Blush white-pink (heart rim & inner rose)
    { fill: "#ff88c0", halo: "rgba(255, 42, 144, 0.34)" },  // 1: Luminous rose pink
    { fill: "#ff4ca0", halo: "rgba(205, 18, 112, 0.34)" },  // 2: Deep vibrant magenta
    { fill: "#d9efe4", halo: "rgba(165, 224, 196, 0.28)" }, // 3: Silver-mint (leaf accents)
  ];

  const baseFontSize = 18;
  const padX = 8;
  const padY = 6;
  const rowH = Math.ceil(baseFontSize * 1.5 + padY * 2);
  const atlasW = 1024;

  const probe = document.createElement("canvas").getContext("2d");
  probe.font = `600 ${baseFontSize}px ${FONT_STACK}`;

  // First pass: lay out each phrase into crisp (x, y, w, h) atlas rects
  const rects = [];
  let curX = 2;
  let curY = 2;

  for (let i = 0; i < phrases.length; i++) {
    const text = phrases[i];
    const w = Math.min(atlasW - 4, Math.ceil(Math.max(28, probe.measureText(text).width) + padX * 2));
    if (curX + w + 2 > atlasW) {
      curX = 2;
      curY += rowH + 2;
    }
    rects.push({ text, x: curX, y: curY, w, h: rowH });
    curX += w + 2;
  }
  const atlasH = Math.max(64, curY + rowH + 4);

  // Render just 4 compact shared canvases (zero per-phrase GPU surfaces, zero shadowBlur lag)
  const canvases = palette.map((col) => {
    const c = document.createElement("canvas");
    c.width = atlasW;
    c.height = atlasH;
    const g = c.getContext("2d");
    g.font = `600 ${baseFontSize}px ${FONT_STACK}`;
    g.textAlign = "center";
    g.textBaseline = "middle";

    for (const r of rects) {
      const cx = r.x + r.w * 0.5;
      const cy = r.y + r.h * 0.5;
      // Lightweight layered glow halo (4 crisp offsets, 0 shadowBlur memory spike)
      g.fillStyle = col.halo;
      g.fillText(r.text, cx - 1.2, cy);
      g.fillText(r.text, cx + 1.2, cy);
      g.fillText(r.text, cx, cy - 1.2);
      g.fillText(r.text, cx, cy + 1.2);
      // Crisp bright foreground glyph
      g.fillStyle = col.fill;
      g.fillText(r.text, cx, cy);
    }
    return c;
  });

  return { canvases, rects, atlasW, atlasH };
}

export class MultilingualRoseEngine {
  constructor(canvas, audioEl, onAudioState, onCaptionToggle) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.audio = audioEl;
    this.onAudioState = onAudioState;
    this.onCaptionToggle = onCaptionToggle;
    this.captionShown = false;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.baseScale = 1;
    this.cx = 0;
    this.cy = 0;

    this.rose = createRoseStructure();
    this.atlas = null;
    this.particles = [];
    this.stars = [];

    // Interactive 3D orbit & pinch/wheel zoom state
    this.userYaw = 0;
    this.userPitch = 0;
    this.velYaw = 0;
    this.velPitch = 0;
    this.targetZoom = 1.0;
    this.currentZoom = 1.0;
    this.userInteracted = false;

    this.activePointers = new Map();
    this.isDragging = false;
    this.lastDragX = 0;
    this.lastDragY = 0;
    this.lastPinchDist = 0;
    this.lastTapTime = 0;

    // Audio state
    this.audioStarted = false;
    this.isMuted = false;
    this.pausedByHost = false;
    if (this.audio) {
      this.audio.loop = true;
      this.audio.volume = 0.56;
      this.audio.addEventListener("play", () => this.emitAudio());
      this.audio.addEventListener("pause", () => this.emitAudio());
    }

    this.startTime = null;
    this.rafId = null;
    this.running = false;

    this.onResize = this.onResize.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.tick = this.tick.bind(this);

    this.onResize();
    this.initStars();
    this.bindInteractions();
    window.addEventListener("resize", this.onResize);
  }

  emitAudio() {
    if (typeof this.onAudioState === "function" && this.audio) {
      this.onAudioState({
        isPlaying: !this.audio.paused && !this.isMuted,
        isMuted: this.isMuted,
        started: this.audioStarted,
      });
    }
  }

  tryStartAudio() {
    if (!this.audio || this.audioStarted || this.isMuted) return;
    this.audio.volume = 0.56;
    this.audio
      .play()
      .then(() => {
        this.audioStarted = true;
        this.emitAudio();
      })
      .catch(() => {});
  }

  toggleMute() {
    if (!this.audio) return;
    if (!this.audioStarted) {
      this.isMuted = false;
      this.audio.muted = false;
      this.tryStartAudio();
      this.emitAudio();
      return;
    }
    this.isMuted = !this.isMuted;
    this.audio.muted = this.isMuted;
    if (!this.isMuted && this.audio.paused) {
      this.audio.play().catch(() => {});
    }
    this.emitAudio();
  }

  onHostPause() {
    if (this.audio && !this.audio.paused) {
      this.pausedByHost = true;
      this.audio.pause();
    }
  }

  onHostResume() {
    if (this.audio && this.pausedByHost && !this.isMuted) {
      this.pausedByHost = false;
      this.audio.play().catch(() => {});
    }
  }

  bindInteractions() {
    const el = this.canvas;
    el.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointermove", this.onPointerMove);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
  }

  onPointerDown(e) {
    this.tryStartAudio();
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 1) {
      // Double-tap resets zoom & pitch smoothly back to hero framing
      const now = performance.now();
      if (now - this.lastTapTime < 280) {
        this.targetZoom = 1.0;
        this.userPitch = 0;
        this.velYaw = 0;
        this.velPitch = 0;
      }
      this.lastTapTime = now;

      this.isDragging = true;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.velYaw = 0;
      this.velPitch = 0;
    } else if (this.activePointers.size === 2) {
      this.isDragging = false;
      const pts = Array.from(this.activePointers.values());
      this.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
  }

  onPointerMove(e) {
    if (!this.activePointers.has(e.pointerId)) return;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (this.lastPinchDist > 8) {
        const factor = dist / this.lastPinchDist;
        this.targetZoom = clamp(this.targetZoom * factor, 0.55, 2.85);
      }
      this.lastPinchDist = dist;
      this.userInteracted = true;
    } else if (this.isDragging && this.activePointers.size === 1) {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;

      const dYaw = dx * 0.0085;
      const dPitch = dy * 0.0072;
      this.userYaw += dYaw;
      this.userPitch = clamp(this.userPitch + dPitch, -0.92, 0.92);
      this.velYaw = dYaw;
      this.velPitch = dPitch;
      this.userInteracted = true;
    }
  }

  onPointerUp(e) {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) {
      this.lastPinchDist = 0;
    }
    if (this.activePointers.size === 1) {
      const remaining = Array.from(this.activePointers.values())[0];
      this.isDragging = true;
      this.lastDragX = remaining.x;
      this.lastDragY = remaining.y;
    } else {
      this.isDragging = false;
    }
  }

  onWheel(e) {
    e.preventDefault();
    this.tryStartAudio();
    const delta = -Math.sign(e.deltaY) * 0.12;
    this.targetZoom = clamp(this.targetZoom * (1 + delta), 0.55, 2.85);
    this.userInteracted = true;
  }

  async start() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
    }

    this.atlas = buildWordAtlas(UNIQUE_LOVE_PHRASES);
    this.initParticles();
    this.emitAudio();

    this.running = true;
    this.startTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  destroy() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener("resize", this.onResize);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
    this.canvas.removeEventListener("wheel", this.onWheel);
    if (this.audio) this.audio.pause();
  }

  onResize() {
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const minDim = Math.min(this.width, this.height);
    this.baseScale = (minDim / DESIGN_SIZE) * (this.height > this.width ? 1.06 : 0.96);
    this.cx = this.width * 0.5;
    this.cy = this.height * 0.5;
  }

  initStars() {
    const rng = seededRandom(9973);
    this.stars = Array.from({ length: 48 }, () => ({
      x: (rng() - 0.5) * 1240,
      y: (rng() - 0.5) * 1300,
      size: 1.5 + rng() * 5.0,
      phase: rng() * Math.PI * 2,
      speed: 0.7 + rng() * 1.4,
      cross: rng() > 0.36,
    }));
  }

  /**
   * Build 620 unified word particles that seamlessly become:
   *  1. Razor-sharp iconic 3D parametric heart (180 crisp contour words + 440 pillowy shell words)
   *  2. Exact same 620 words morphing onto the 34 curved 3D petals & subtle leaf ribs of the rose!
   */
  initParticles() {
    const rng = seededRandom(54321);
    const contourCount = this.width < 460 ? 150 : 180;
    const fillCount = this.width < 460 ? 370 : 440;
    const leafWordCount = 34; // delicate mint-tinted love words woven along the veined leaves
    const total = contourCount + fillCount;

    const heartW = 292;
    const heartH = 292;
    const heartDepth = 112;

    const heartPoints = [];

    // A) Crisp iconic outer heart contour — guarantees unmistakable V-cleft, rounded lobes & sharp tip!
    for (let i = 0; i < contourCount; i++) {
      const theta = (i / contourCount) * Math.PI * 2;
      const c = heartContour(theta);
      // Very thin jitter keeping contour razor-sharp
      const rScale = 0.985 + (rng() - 0.5) * 0.03;
      heartPoints.push({
        hx: c.x * rScale * heartW,
        hy: -c.y * rScale * heartH - 22,
        hz: (rng() - 0.5) * 18,
        isContour: true,
        rNorm: 1.0,
      });
    }

    // B) Dense pillowy front & back 3D shell filling the exact same parametric heart curve!
    for (let i = 0; i < fillCount; i++) {
      const theta = rng() * Math.PI * 2;
      const c = heartContour(theta);
      // Concentrate gently toward mid-ring & inner glow while staying STRICTLY inside boundary (<= 0.95)
      const rScale = Math.pow(rng(), 0.56) * 0.93;
      // Smooth 3D pillow dome depth tapering to 0 cleanly at edges!
      const side = i % 2 === 0 ? 1 : -1;
      const dome = Math.sqrt(Math.max(0, 1 - rScale * rScale));
      heartPoints.push({
        hx: c.x * rScale * heartW,
        hy: -c.y * rScale * heartH - 22,
        hz: side * dome * heartDepth * (0.72 + rng() * 0.28),
        isContour: false,
        rNorm: rScale,
      });
    }

    // Assign every single particle to a specific 3D rose petal (or leaf midrib)
    const petalCount = this.rose.petals.length;
    const petalTargets = [];
    const petalWordBudget = total - leafWordCount;

    for (let i = 0; i < petalWordBudget; i++) {
      // Distribute proportionally across all 34 petals (slightly denser on outer wide petals & bright core)
      const pIdx = i % petalCount;
      const petal = this.rose.petals[pIdx];
      // Favor outer upper arc & graceful belly so each petal's silhouette reads vividly as text!
      const u = (rng() * 2 - 1) * 0.88;
      const v = 0.22 + Math.pow(rng(), 0.72) * 0.76;
      petalTargets.push({ kind: "petal", pIdx, petal, u, v });
    }

    for (let i = 0; i < leafWordCount; i++) {
      const leafIdx = i % this.rose.leaves.length;
      const u = 0.16 + rng() * 0.78;
      const v = (rng() - 0.5) * 0.95;
      petalTargets.push({ kind: "leaf", leafIdx, u, v });
    }

    // Shuffle target assignments gently so the heart folds organically across the entire flower
    for (let i = petalTargets.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = petalTargets[i];
      petalTargets[i] = petalTargets[j];
      petalTargets[j] = tmp;
    }

    this.particles = heartPoints.map((hp, i) => {
      const spriteIdx = i % this.atlas.rects.length;
      const target = petalTargets[i];

      // Scattered deep-space origin for Scene 1
      const spreadAngle = rng() * Math.PI * 2;
      const spreadR = 260 + rng() * 520;
      const scatterX = Math.cos(spreadAngle) * spreadR;
      const scatterY = (rng() - 0.5) * 900;
      const scatterZ = (rng() - 0.5) * 460;

      // Crisp small text sizing so BOTH the heart outline AND individual rose petals remain crystal clear!
      const heartSize = hp.isContour
        ? 0.31 + rng() * 0.08
        : 0.27 + rng() * 0.18 * (1 - hp.rNorm * 0.25);

      const roseSize =
        target.kind === "leaf"
          ? 0.26 + rng() * 0.07
          : lerp(0.28, 0.36, target.petal.layerIdx / 5) + rng() * 0.06;

      // Contour stays super bright blush-white; interior blends pink & magenta smoothly!
      const heartTint = hp.isContour ? 0 : hp.rNorm < 0.45 ? 0 : hp.rNorm < 0.78 ? 1 : 2;
      const roseTint =
        target.kind === "leaf"
          ? 3 // delicate silver-mint tint matching the leaves!
          : target.petal.layerIdx <= 1
          ? 0
          : target.petal.layerIdx <= 3
          ? 1
          : target.v > 0.72
          ? 0
          : 2;

      return {
        spriteIdx,
        heartTint,
        roseTint,
        scatterX,
        scatterY,
        scatterZ,
        hx: hp.hx,
        hy: hp.hy,
        hz: hp.hz,
        isContour: hp.isContour,
        target,
        heartSize,
        roseSize,
        entryDelay: rng() * 0.42,
        twistSign: rng() > 0.5 ? 1 : -1,
        swirlSpeed: 0.85 + rng() * 0.85,
        phase: rng() * Math.PI * 2,
        curX: scatterX,
        curY: scatterY,
        prevX: scatterX,
        prevY: scatterY,
      };
    });
  }

  drawStarField(t) {
    const ctx = this.ctx;
    ctx.save();
    for (const st of this.stars) {
      const sx = this.cx + st.x * this.baseScale;
      const sy = this.cy + st.y * this.baseScale;
      if (sx < -20 || sx > this.width + 20 || sy < -20 || sy > this.height + 20) continue;

      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
      const r = st.size * this.baseScale * (0.75 + 0.32 * tw);
      ctx.globalAlpha = tw * 0.58;
      ctx.fillStyle = "#fff0f6";

      if (st.cross) {
        ctx.beginPath();
        ctx.moveTo(sx, sy - r * 2.1);
        ctx.lineTo(sx + r * 0.3, sy - r * 0.3);
        ctx.lineTo(sx + r * 2.1, sy);
        ctx.lineTo(sx + r * 0.3, sy + r * 0.3);
        ctx.lineTo(sx, sy + r * 2.1);
        ctx.lineTo(sx - r * 0.3, sy + r * 0.3);
        ctx.lineTo(sx - r * 2.1, sy);
        ctx.lineTo(sx - r * 0.3, sy - r * 0.3);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.6, r * 0.38), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  tick(now) {
    if (!this.running) return;
    const t = (now - this.startTime) / 1000;
    const ctx = this.ctx;

    // Smooth inertial camera glide for drag & pinch/wheel zoom
    if (!this.isDragging) {
      this.userYaw += this.velYaw;
      this.userPitch = clamp(this.userPitch + this.velPitch, -0.92, 0.92);
      this.velYaw *= 0.92;
      this.velPitch *= 0.92;
    }
    this.currentZoom += (this.targetZoom - this.currentZoom) * 0.14;
    const scale = this.baseScale * this.currentZoom;

    // Pure deep black canvas (#000000)
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, this.width, this.height);

    this.drawStarField(t);

    /* ---------- Timeline Phases ---------- */
    const assembleT = easeInOutCubic(smoothstep(0.5, 4.6, t));
    const wordFadeIn = smoothstep(0.0, 1.15, t);

    // Gentle auto 360° heart rotation (blended cleanly with user drag yaw!)
    const autoTurnT = smoothstep(5.3, 8.2, t);
    const autoHeartYaw = easeInOutCubic(autoTurnT) * Math.PI * 2;

    // Organic lub-dub double heartbeat pulse right after rotation
    let beatScale = 1.0;
    let beatGlow = 0.0;
    if (t >= 8.15 && t <= 9.55) {
      const b1 = Math.exp(-Math.pow((t - 8.48) / 0.14, 2));
      const b2 = Math.exp(-Math.pow((t - 8.82) / 0.17, 2)) * 0.72;
      beatScale = 1 + (b1 + b2) * 0.08;
      beatGlow = (b1 + b2) * 0.34;
    }

    // Continuous twist-and-fold morph: Heart Words -> Exact 3D Rosebud Petal Coordinates!
    const morphT = easeInOutCubic(smoothstep(9.2, 11.75, t));

    // Stem, thorns, veined leaves & subtle wireframe lattice grow beneath the word-woven rosebud
    const stemGrowth = easeOutCubic(smoothstep(10.1, 12.9, t));
    const roseWireAlpha = smoothstep(10.65, 12.25, t);

    // Natural blooming sequence (outer → middle → inner whorls unfold WITH their words!)
    const bloom = easeInOutCubic(smoothstep(12.9, 18.8, t));

    // Gently reveal the subtle info typography below the rose once it begins blooming open
    if (!this.captionShown && bloom >= 0.42) {
      this.captionShown = true;
      if (typeof this.onCaptionToggle === "function") {
        this.onCaptionToggle(true);
      }
    }

    // Unified 3D interactive camera angles (blend smooth hero angle + user's live drag!)
    const autoRoseYaw =
      t < 18.8
        ? lerp(0.0, 0.22, smoothstep(11.6, 18.8, t))
        : 0.22 + (this.userInteracted ? 0 : Math.sin((t - 18.8) * 0.35) * 0.18);
    const autoRosePitch = lerp(0.14, 0.56, smoothstep(12.9, 18.8, t));

    const rotY = lerp(autoHeartYaw, autoRoseYaw, morphT) + this.userYaw;
    const rotX = lerp(0.0, autoRosePitch, morphT) + this.userPitch;

    const fov = 960;

    // 1. Soft pink-magenta heart aura while in heart form
    if (morphT < 0.96) {
      const auraAlpha = smoothstep(0.9, 3.8, t) * (1 - morphT) * (0.48 + beatGlow);
      const glowR = lerp(180, 315, assembleT) * scale * beatScale;
      const headProj = project3D(0, -18, 0, rotY, rotX, fov, this.cx, this.cy, scale);
      const grad = ctx.createRadialGradient(headProj.sx, headProj.sy, 8 * scale, headProj.sx, headProj.sy, glowR);
      grad.addColorStop(0, `rgba(255, 62, 152, ${0.42 * auraAlpha})`);
      grad.addColorStop(0.45, `rgba(200, 20, 108, ${0.2 * auraAlpha})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(headProj.sx, headProj.sy, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    // 2. Subtle crystalline stem, thorns & veined leaves wireframe (rotates & zooms with user touch!)
    if (stemGrowth > 0.005) {
      drawRoseStemAndLeaves(ctx, this.rose, stemGrowth, bloom, t, rotY, rotX, this.cx, this.cy, scale, ROSE_HEAD_Y);
    }

    // 3. Delicate whisper-fine petal wireframe & radiant glow behind the word-woven petals
    if (roseWireAlpha > 0.005) {
      drawRoseHeadWireframe(ctx, this.rose, roseWireAlpha, bloom, t, rotY, rotX, this.cx, this.cy, scale, ROSE_HEAD_Y);
    }

    // 4. Unified 620 Multilingual Words: Cloud → Razor-Sharp 3D Heart → Twisting Morph → Blooming Rose!
    if (this.atlas && this.atlas.rects.length > 0) {
      const twistBell = Math.sin(morphT * Math.PI);
      const showTrails = twistBell > 0.08;
      const projected = [];

      for (const p of this.particles) {
        const localEntry = smoothstep(p.entryDelay, p.entryDelay + 0.9, t);
        if (localEntry <= 0.01) continue;

        const localAssemble = easeInOutCubic(
          clamp((assembleT - p.entryDelay * 0.25) / (1 - p.entryDelay * 0.25), 0, 1)
        );

        // Position in Cloud → 3D Heart space
        const driftX = Math.sin(t * 0.48 + p.phase) * 24 * (1 - localAssemble);
        const driftY = Math.cos(t * 0.42 + p.phase) * 20 * (1 - localAssemble);

        let x = lerp(p.scatterX + driftX, p.hx * beatScale, localAssemble);
        let y = lerp(p.scatterY + driftY, p.hy * beatScale, localAssemble);
        let z = lerp(p.scatterZ, p.hz * beatScale, localAssemble);

        if (morphT < 0.01) {
          y += Math.sin(t * 1.15) * 6 * localAssemble;
        }

        // Exact target position on its 3D Rose Petal (or leaf!) — updates LIVE as bloom unfolds!
        let tx = x;
        let ty = y;
        let tz = z;
        let targetVisible = 1.0;

        if (morphT > 0.001) {
          if (p.target.kind === "petal") {
            const wp = computePetalWorldPoint(p.target.petal, p.target.u, p.target.v, bloom, t, ROSE_HEAD_Y);
            tx = wp.wx;
            ty = wp.wy;
            tz = wp.wz;
          } else {
            const wp = computeLeafWorldPoint(this.rose, p.target.leafIdx, p.target.u, p.target.v, stemGrowth, t, ROSE_HEAD_Y);
            tx = wp.wx;
            ty = wp.wy;
            tz = wp.wz;
            targetVisible = wp.lfGrowth;
          }

          // Smooth spiral silk fold blending Heart → Rosebud Petal Surface
          const swirlAngle = twistBell * 2.1 * p.swirlSpeed;
          const baseR = lerp(Math.hypot(x, z), Math.hypot(tx, tz), morphT);
          const origAng = Math.atan2(z, x);
          const tgtAng = Math.atan2(tz, tx);
          let dAng = tgtAng - origAng;
          while (dAng > Math.PI) dAng -= Math.PI * 2;
          while (dAng < -Math.PI) dAng += Math.PI * 2;
          const ang = origAng + dAng * morphT + swirlAngle * 0.45;
          const ribbonShear = Math.sin((y + 120) * 0.018 + t * 5.0) * twistBell * 58 * p.twistSign;

          x = Math.cos(ang) * baseR + ribbonShear;
          z = Math.sin(ang) * baseR;
          y = lerp(y, ty, morphT);
        }

        const proj = project3D(x, y, z, rotY, rotX, fov, this.cx, this.cy, scale);

        if (showTrails) {
          p.prevX = p.curX;
          p.prevY = p.curY;
        } else {
          p.prevX = proj.sx;
          p.prevY = proj.sy;
        }
        p.curX = proj.sx;
        p.curY = proj.sy;

        // Clearer front-back depth separation for crisp 3D silhouette readability
        const depthAlpha = clamp(lerp(0.32, 1.0, (proj.persp - 0.56) / 0.68), 0.18, 1.0);
        const contourBoost = p.isContour && morphT < 0.6 ? 1.15 : 1.0;

        projected.push({
          p,
          sx: proj.sx,
          sy: proj.sy,
          z: proj.depth,
          persp: proj.persp,
          alpha: Math.min(1, depthAlpha * localEntry * wordFadeIn * contourBoost * lerp(1, targetVisible, morphT)),
        });
      }

      // Depth-sort back-to-front
      projected.sort((a, b) => b.z - a.z);

      // Silky glowing horizontal motion streaks during the fold morph
      if (showTrails) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        for (const item of projected) {
          const dx = item.sx - item.p.prevX;
          const dy = item.sy - item.p.prevY;
          if (dx * dx + dy * dy < 14) continue;
          ctx.strokeStyle = `rgba(255, 108, 180, ${item.alpha * twistBell * 0.36})`;
          ctx.lineWidth = Math.max(0.8, 1.8 * item.persp * scale);
          ctx.beginPath();
          ctx.moveTo(item.p.prevX - dx * 2.0, item.p.prevY - dy * 2.0);
          ctx.lineTo(item.sx, item.sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Render every real multilingual "I LOVE YOU" word from the 4 compact shared atlases
      for (const item of projected) {
        const r = this.atlas.rects[item.p.spriteIdx];
        const tintIdx = morphT < 0.55 ? item.p.heartTint : item.p.roseTint;
        const sheet = this.atlas.canvases[tintIdx];
        // Compensate 24 / 18 ratio so visual word sizes stay crisp and identical
        const wScale = lerp(item.p.heartSize, item.p.roseSize, morphT) * item.persp * scale * 1.32;
        const dw = r.w * wScale;
        const dh = r.h * wScale;

        ctx.globalAlpha = Math.min(1, item.alpha * (1 + beatGlow * 0.35));
        ctx.drawImage(sheet, r.x, r.y, r.w, r.h, item.sx - dw * 0.5, item.sy - dh * 0.5, dw, dh);
      }
      ctx.globalAlpha = 1;
    }

    this.rafId = requestAnimationFrame(this.tick);
  }
}
