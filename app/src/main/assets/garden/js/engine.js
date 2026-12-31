/**
 * Multilingual Love — Heart to Blooming Rose Engine
 *
 * Exact continuous sequence on pure black (#000000):
 *  1. 0.0 – 3.4s   Multilingual "I LOVE YOU" words drift in from deep space
 *  2. 3.4 – 5.6s   Words assemble into a dense, glowing 3D volumetric heart
 *  3. 5.6 – 8.9s   Heart smoothly rotates 360° in 3D & beats gently ("lub-dub")
 *  4. 8.9 – 11.4s  Heart twists & morphs continuously into a closed glowing rosebud
 *                  while the crystalline wireframe stem & veined leaves grow downward
 *  5. 11.4 – 12.8s Closed glowing rosebud holds in center
 *  6. 12.8 – 18.4s Multi-layered procedural rose blooms naturally outer → inner
 *  7. 18.4s+       Fully bloomed glowing rose remains gracefully alive forever
 */

import { UNIQUE_LOVE_PHRASES } from "./languages.js";
import {
  createRoseStructure,
  drawRoseStemAndLeaves,
  drawRoseHead,
} from "./rose-geometry.js";

const DESIGN_SIZE = 1080; // Square hero coordinate composition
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

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic PRNG for balanced, reproducible artistry.
 */
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Taubin 3D implicit heart function (+y up, +x right, +z depth).
 * Returns <= 0 inside the sculpted 3D heart volume.
 */
function heartImplicit(x, y, z) {
  const a = x * x + 2.25 * z * z + y * y - 1;
  return a * a * a - x * x * y * y * y - 0.1125 * z * z * y * y * y;
}

/**
 * Pre-render each multilingual phrase into 2 crisp cached offscreen glow sprites
 * (bright blush-white core tint + rich hot-magenta tint) so 520+ animated 3D words
 * run silky smooth at 60fps on mobile devices with zero per-frame shadowBlur cost.
 */
function buildWordSpriteCache(phrases) {
  const cache = [];
  const palette = [
    { fill: "#ffe6f1", glow: "rgba(255, 92, 168, 0.92)" }, // Crisp blush white-pink
    { fill: "#ff9cc8", glow: "rgba(255, 48, 146, 0.88)" }, // Luminous rose pink
    { fill: "#ff66ae", glow: "rgba(218, 22, 118, 0.85)" }, // Vibrant magenta
  ];

  const probe = document.createElement("canvas").getContext("2d");
  const baseFontSize = 26;
  probe.font = `600 ${baseFontSize}px ${FONT_STACK}`;

  for (let i = 0; i < phrases.length; i++) {
    const text = phrases[i];
    const metrics = probe.measureText(text);
    const padX = 16;
    const padY = 14;
    const w = Math.ceil(Math.max(40, metrics.width) + padX * 2);
    const h = Math.ceil(baseFontSize * 1.5 + padY * 2);

    const variants = palette.map((col) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.font = `600 ${baseFontSize}px ${FONT_STACK}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.shadowColor = col.glow;
      g.shadowBlur = 11;
      g.fillStyle = col.fill;
      g.fillText(text, w * 0.5, h * 0.5);
      // Crisp bright inner core pass
      g.shadowBlur = 0;
      g.fillStyle = col.fill;
      g.fillText(text, w * 0.5, h * 0.5);
      return c;
    });

    cache.push({ text, w, h, variants });
  }
  return cache;
}

export class MultilingualRoseEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.scale = 1;
    this.cx = 0;
    this.cy = 0;

    this.rose = createRoseStructure();
    this.sprites = [];
    this.particles = [];
    this.stars = [];

    this.startTime = null;
    this.rafId = null;
    this.running = false;

    this.onResize = this.onResize.bind(this);
    this.tick = this.tick.bind(this);

    this.onResize();
    this.initStars();
    window.addEventListener("resize", this.onResize);
  }

  async start() {
    // Wait briefly so bundled Noto Serif Bengali is ready before caching text sprites
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
    }

    this.sprites = buildWordSpriteCache(UNIQUE_LOVE_PHRASES);
    this.initWordParticles();

    this.running = true;
    this.startTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  destroy() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener("resize", this.onResize);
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

    // Maintain 1080×1080 proportional composition centered in any viewport
    const minDim = Math.min(this.width, this.height);
    const maxBoost = this.height > this.width ? 1.06 : 0.96;
    this.scale = (minDim / DESIGN_SIZE) * maxBoost;
    this.cx = this.width * 0.5;
    this.cy = this.height * 0.49;
  }

  initStars() {
    const rng = seededRandom(9973);
    this.stars = Array.from({ length: 46 }, () => ({
      x: (rng() - 0.5) * 1160,
      y: (rng() - 0.5) * 1240,
      size: 1.5 + rng() * 5.2,
      phase: rng() * Math.PI * 2,
      speed: 0.7 + rng() * 1.4,
      cross: rng() > 0.36,
    }));
  }

  /**
   * Generate 500 volumetric 3D heart words — ALL genuine multilingual "I LOVE YOU" phrases.
   * Each word also owns a deterministic conical rosebud target so the heart folds
   * seamlessly into the glowing closed rosebud with zero cuts.
   */
  initWordParticles() {
    const rng = seededRandom(42077);
    const targetCount = this.width < 460 ? 440 : 520;
    const heartRadius = 248;
    const roseHeadY = -128; // matches rose head position in 1080 design coords

    const pts = [];
    let guard = 0;
    while (pts.length < targetCount && guard < 40000) {
      guard++;
      const x = (rng() * 2 - 1) * 1.25;
      const y = (rng() * 2 - 1) * 1.25;
      const z = (rng() * 2 - 1) * 0.78;
      const f = heartImplicit(x, y, z);
      if (f <= 0) {
        // Favor outer shell & soft full interior for unmistakable silhouette + pillowy center
        const isShell = f > -0.22;
        if (isShell || rng() > 0.38) {
          pts.push({ x, y, z, f });
        }
      }
    }

    this.particles = pts.map((pt, i) => {
      const spriteIdx = i % this.sprites.length;
      const distNorm = Math.min(1, Math.hypot(pt.x, pt.y));

      // Scattered deep-space origin for Scene 1 (multilingual cloud floating across pure black)
      const spreadAngle = rng() * Math.PI * 2;
      const spreadRadius = 240 + rng() * 520;
      const scatterX = Math.cos(spreadAngle) * spreadRadius * (0.95 + rng() * 0.35);
      const scatterY = (rng() - 0.5) * 920;
      const scatterZ = (rng() - 0.5) * 480;

      // Exact 3D heart coordinates (+y inverted for canvas space)
      const hx = pt.x * heartRadius;
      const hy = -pt.y * heartRadius - 22; // gently lifted slightly above center
      const hz = pt.z * heartRadius * 0.92;

      // Conical glowing rosebud morph target (golden spiral wrapping the upright bud!)
      const budT = rng(); // 0 = bright narrow base, 1 = wider ruffled top rim
      const budAngle = i * 2.399963229728653 + (rng() - 0.5) * 0.25;
      const budConeR = lerp(12, 92, Math.pow(budT, 0.72)) * (0.68 + rng() * 0.36);
      const bx = Math.cos(budAngle) * budConeR;
      const by = roseHeadY + lerp(18, -118, budT) + (rng() - 0.5) * 10;
      const bz = Math.sin(budAngle) * budConeR;

      // Brighter blush-white toward heart core & upper highlights, rich magenta at rim
      const tintIdx = distNorm < 0.42 ? 0 : distNorm < 0.78 ? 1 : 2;

      return {
        spriteIdx,
        tintIdx,
        scatterX,
        scatterY,
        scatterZ,
        hx,
        hy,
        hz,
        bx,
        by,
        bz,
        budT,
        baseSize: 0.42 + rng() * 0.38,
        entryDelay: rng() * 0.45,
        twistSign: rng() > 0.5 ? 1 : -1,
        swirlSpeed: 0.9 + rng() * 0.9,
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
      const sx = this.cx + st.x * this.scale;
      const sy = this.cy + st.y * this.scale;
      if (sx < -20 || sx > this.width + 20 || sy < -20 || sy > this.height + 20) continue;

      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
      const r = st.size * this.scale * (0.75 + 0.35 * tw);
      ctx.globalAlpha = tw * 0.62;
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

    // Pure deep black canvas (#000000) — zero overlays, zero clutter
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle twinkling 4-point white stars matching the reference video
    this.drawStarField(t);

    /* ---------- Timeline Phases ---------- */
    // 0.0 -> 3.4s  : Multilingual cloud drifts in across pure black
    // 2.0 -> 5.6s  : Dense 3D heart forms smoothly from real text
    // 5.6 -> 8.2s  : Full 360° 3D rotation around Y-axis (heart.turn(360))
    // 8.2 -> 9.3s  : Gentle double heartbeat pulse (heart.beat())
    // 9.3 -> 11.7s : Heart twists, ribbons & morphs seamlessly into closed rosebud
    // 10.2 -> 12.6s: Crystalline wireframe stem & veined leaves grow downward
    // 11.0 -> 12.8s: Glowing pink-magenta closed rosebud solidifies
    // 12.8 -> 18.6s: Multi-layered rose blooms slowly outer -> inner
    // 18.6s+       : Fully bloomed glowing rose lives peacefully on black forever

    const assembleT = easeInOutCubic(smoothstep(0.6, 5.2, t));
    const wordFadeIn = smoothstep(0.0, 1.35, t);

    // Full 360° Y-axis rotation showing true 3D volume
    const turnT = smoothstep(5.5, 8.15, t);
    const rotYHeart = easeInOutCubic(turnT) * Math.PI * 2;

    // Organic lub-dub double heartbeat pulse right after rotation
    let beatScale = 1.0;
    let beatGlow = 0.0;
    if (t >= 8.05 && t <= 9.5) {
      const b1 = Math.exp(-Math.pow((t - 8.42) / 0.14, 2));
      const b2 = Math.exp(-Math.pow((t - 8.76) / 0.17, 2)) * 0.72;
      beatScale = 1 + (b1 + b2) * 0.085;
      beatGlow = (b1 + b2) * 0.35;
    }

    // Continuous twist-and-fold morph from heart into closed rosebud
    const morphT = easeInOutCubic(smoothstep(9.2, 11.55, t));
    const wordsToBudFade = 1 - smoothstep(10.85, 12.1, t);

    // Procedural rosebud, stem, leaves & blooming progress
    const stemGrowth = easeOutCubic(smoothstep(10.0, 12.75, t));
    const roseHeadAlpha = smoothstep(10.55, 12.05, t);
    const bloom = easeInOutCubic(smoothstep(12.8, 18.6, t));

    // Gentle living rose sway & slow subtle turntable drift once bloomed
    const roseHeadY = this.cy - 128 * this.scale;
    const roseRotY =
      t < 18.6
        ? lerp(0.0, 0.24, smoothstep(11.4, 18.6, t))
        : 0.24 + Math.sin((t - 18.6) * 0.35) * 0.18;

    // 1. Soft atmospheric radial glow behind the 3D Heart while words dominate
    if (wordsToBudFade > 0.01) {
      const heartGlowAlpha = smoothstep(0.9, 4.2, t) * wordsToBudFade * (0.58 + beatGlow);
      const glowR = lerp(190, 320, assembleT) * this.scale * beatScale;
      const glowY = lerp(this.cy - 18 * this.scale, roseHeadY - 12 * this.scale, morphT);
      const grad = ctx.createRadialGradient(this.cx, glowY, 8 * this.scale, this.cx, glowY, glowR);
      grad.addColorStop(0, `rgba(255, 76, 162, ${0.52 * heartGlowAlpha})`);
      grad.addColorStop(0.42, `rgba(204, 24, 108, ${0.26 * heartGlowAlpha})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.cx, glowY, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    // 2. Render Multilingual Text Cloud → 3D Heart → Twisting Silk Morph → Closed Rosebud
    if (wordsToBudFade > 0.008 && this.sprites.length > 0) {
      const fov = 940;
      const twistBell = Math.sin(morphT * Math.PI); // peaks midway through fold for dramatic ribbon swirl!
      const showTrails = twistBell > 0.08;

      const cosY = Math.cos(rotYHeart);
      const sinY = Math.sin(rotYHeart);

      const projected = [];
      for (const p of this.particles) {
        // Entry stagger so words appear gracefully instead of all popping on frame 1
        const localEntry = smoothstep(p.entryDelay, p.entryDelay + 1.0, t);
        if (localEntry <= 0.01) continue;

        const localAssemble = easeInOutCubic(
          clamp((assembleT - p.entryDelay * 0.28) / (1 - p.entryDelay * 0.28), 0, 1)
        );

        // Gently drifting scattered cloud → sculpted 3D heart
        const driftX = Math.sin(t * 0.48 + p.phase) * 26 * (1 - localAssemble);
        const driftY = Math.cos(t * 0.42 + p.phase) * 22 * (1 - localAssemble);

        let x = lerp(p.scatterX + driftX, p.hx * beatScale, localAssemble);
        let y = lerp(p.scatterY + driftY, p.hy * beatScale, localAssemble);
        let z = lerp(p.scatterZ, p.hz * beatScale, localAssemble);

        // Apply 3D Y-axis heart rotation during Scene 2B
        const rx = x * cosY + z * sinY;
        const rz = -x * sinY + z * cosY;
        x = rx;
        z = rz;

        // Smooth continuous helical fold from heart into closed rosebud!
        if (morphT > 0.001) {
          const swirlAngle = twistBell * (1.8 + (1 - p.budT) * 1.4) * p.swirlSpeed;
          const swirlR = lerp(Math.hypot(x, z), Math.hypot(p.bx, p.bz), morphT);
          const origAngle = Math.atan2(z, x);
          const budAngle = Math.atan2(p.bz, p.bx);
          const ang = origAngle + (budAngle - origAngle) * morphT + swirlAngle * 0.55;

          const mx = Math.cos(ang) * swirlR;
          const mz = Math.sin(ang) * swirlR;
          // Horizontal silk shear streak effect mirroring frame 00:05
          const ribbonShear = Math.sin((y + 120) * 0.018 + t * 5.0) * twistBell * 72 * p.twistSign;

          x = mx + ribbonShear;
          z = mz;
          y = lerp(y, p.by, morphT);
        } else {
          // Gentle floating bob when heart rests in center
          y += Math.sin(t * 1.15) * 8 * localAssemble;
        }

        const persp = fov / (fov + z + 300);
        const sx = this.cx + x * persp * this.scale;
        const sy = this.cy + y * persp * this.scale;

        // Track previous screen position for silky glowing fold trails
        if (showTrails) {
          p.prevX = p.curX;
          p.prevY = p.curY;
        } else {
          p.prevX = sx;
          p.prevY = sy;
        }
        p.curX = sx;
        p.curY = sy;

        const depthAlpha = clamp(lerp(0.28, 1.0, (persp - 0.52) / 0.72), 0.16, 1.0);
        projected.push({
          p,
          sx,
          sy,
          z,
          persp,
          alpha: depthAlpha * localEntry * wordFadeIn * wordsToBudFade,
        });
      }

      // Depth-sort back-to-front so front words glow crisply over back layers
      projected.sort((a, b) => b.z - a.z);

      // Draw soft glowing horizontal silk streaks during the twist-fold morph (00:05!)
      if (showTrails) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        for (const item of projected) {
          const dx = item.sx - item.p.prevX;
          const dy = item.sy - item.p.prevY;
          if (dx * dx + dy * dy < 16) continue;
          ctx.strokeStyle = `rgba(255, 108, 180, ${item.alpha * twistBell * 0.42})`;
          ctx.lineWidth = 2.2 * item.persp * this.scale;
          ctx.beginPath();
          ctx.moveTo(item.p.prevX - dx * 2.1, item.p.prevY - dy * 2.1);
          ctx.lineTo(item.sx, item.sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw every real multilingual "I LOVE YOU" text sprite
      for (const item of projected) {
        const sp = this.sprites[item.p.spriteIdx];
        const img = sp.variants[item.p.tintIdx];
        const wordScale =
          item.p.baseSize *
          item.persp *
          this.scale *
          lerp(1.0, 0.76, morphT);
        const dw = sp.w * wordScale;
        const dh = sp.h * wordScale;

        ctx.globalAlpha = Math.min(1, item.alpha * (1 + beatGlow * 0.4));
        ctx.drawImage(img, item.sx - dw * 0.5, item.sy - dh * 0.5, dw, dh);
      }
      ctx.globalAlpha = 1;
    }

    // 3. Procedural Crystalline Wireframe Stem, Thorns & Veined Leaves (grows out below rosebud!)
    if (stemGrowth > 0.005) {
      drawRoseStemAndLeaves(
        ctx,
        this.rose,
        stemGrowth,
        bloom,
        t,
        roseRotY,
        this.cx,
        roseHeadY,
        this.scale
      );
    }

    // 4. Procedural Multi-Layered Glowing Pink-Magenta Rose (bud → natural slow full bloom → alive forever!)
    if (roseHeadAlpha > 0.005) {
      drawRoseHead(
        ctx,
        this.rose,
        roseHeadAlpha,
        bloom,
        t,
        roseRotY,
        this.cx,
        roseHeadY,
        this.scale
      );
    }

    this.rafId = requestAnimationFrame(this.tick);
  }
}
