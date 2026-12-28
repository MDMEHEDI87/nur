/**
 * Dual-Canvas Atmosphere & Interactive Touch Effects Engine
 *
 * Ambient Layer:
 *  - Twinkling navy-sky starfield (intensified in Chapter 06 & Need More Time)
 *  - Realistic drifting crimson rose petals & ivory white Gardenia petals
 *  - Warm champagne-gold fireflies with soft radial glow
 *  - Subtle background parallax drift
 *
 * Touch Layer (exact touch/mouse coordinates, non-blocking, auto-cleaned):
 *  A. Rose Petal Burst
 *  B. Gardenia Bloom (delicate white spiral petals unfolding)
 *  C. Golden Sparkles
 *  D. Floating Glowing Hearts
 *  E. Soft Light Ripple
 */

const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MAX_TOUCH_PARTICLES = 150;

export class GardenEffectsEngine {
  constructor(stageEl, ambientCanvas, touchCanvas) {
    this.stageEl = stageEl;
    this.ambientCanvas = ambientCanvas;
    this.touchCanvas = touchCanvas;
    this.aCtx = ambientCanvas.getContext("2d");
    this.tCtx = touchCanvas.getContext("2d");

    this.width = 390;
    this.height = 844;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.sceneMode = "opening";
    this.parallaxX = 0;
    this.parallaxY = 0;
    this.targetParallaxX = 0;
    this.targetParallaxY = 0;

    this.stars = [];
    this.fireflies = [];
    this.ambientPetals = [];
    this.touchItems = [];

    this.rafId = null;
    this.lastTime = 0;
    this.isRunning = false;

    this.handleResize = this.handleResize.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.loop = this.loop.bind(this);

    this.handleResize();
    this.seedAmbient();

    window.addEventListener("resize", this.handleResize);
    this.stageEl.addEventListener("pointerdown", this.handlePointerDown, { passive: true });
    this.stageEl.addEventListener("pointermove", this.handlePointerMove, { passive: true });

    this.start();
  }

  handleResize() {
    const rect = this.stageEl.getBoundingClientRect();
    this.width = Math.max(1, Math.round(rect.width));
    this.height = Math.max(1, Math.round(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    [this.ambientCanvas, this.touchCanvas].forEach((canvas) => {
      canvas.width = Math.round(this.width * this.dpr);
      canvas.height = Math.round(this.height * this.dpr);
      canvas.style.width = `${this.width}px`;
      canvas.style.height = `${this.height}px`;
    });

    this.aCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.tCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  seedAmbient() {
    this.stars = Array.from({ length: 68 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height * 0.78,
      r: 0.6 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.6,
      warm: Math.random() > 0.78,
    }));

    this.fireflies = Array.from({ length: 22 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 10,
      r: 1.6 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.5,
    }));

    this.ambientPetals = Array.from({ length: 22 }, (_, i) => this.createAmbientPetal(i < 13 ? "rose" : "gardenia", true));
  }

  createAmbientPetal(kind, scatterY = false) {
    return {
      kind,
      x: Math.random() * (this.width + 60) - 30,
      y: scatterY ? Math.random() * this.height : -24 - Math.random() * 60,
      size: kind === "rose" ? 6 + Math.random() * 6.5 : 5.5 + Math.random() * 5.5,
      vx: -8 + Math.random() * 18,
      vy: 16 + Math.random() * 22,
      swayAmp: 10 + Math.random() * 18,
      swayFreq: 0.6 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.1,
      alpha: kind === "rose" ? 0.5 + Math.random() * 0.36 : 0.48 + Math.random() * 0.34,
    };
  }

  setSceneMode(mode) {
    this.sceneMode = mode;
    if (mode === "yes" && !REDUCED_MOTION) {
      this.triggerCelebrationBurst();
    } else if (mode === "ch4" && !REDUCED_MOTION) {
      this.spawnRosePetalBurst(this.width * 0.5, this.height * 0.28, 12);
    } else if (mode === "ch5" && !REDUCED_MOTION) {
      this.spawnGardeniaBloom(this.width * 0.5, this.height * 0.3, 1.35);
    }
  }

  handlePointerMove(e) {
    if (REDUCED_MOTION) return;
    const rect = this.stageEl.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / this.width - 0.5;
    const ny = (e.clientY - rect.top) / this.height - 0.5;
    this.targetParallaxX = nx * 10;
    this.targetParallaxY = ny * 8;
  }

  handlePointerDown(e) {
    const rect = this.stageEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Always show subtle luminous ripple at exact touch point
    this.spawnRipple(x, y);

    if (REDUCED_MOTION) return;

    // Detect context zone without ever blocking interactive buttons
    const zoneEl = e.target && e.target.closest ? e.target.closest("[data-touch-zone]") : null;
    const explicitZone = zoneEl ? zoneEl.getAttribute("data-touch-zone") : null;

    let zone = explicitZone;
    if (!zone) {
      if (this.sceneMode === "ch4" && y < this.height * 0.56) {
        zone = "rose";
      } else if (this.sceneMode === "ch5" && y < this.height * 0.56) {
        zone = "gardenia";
      } else if ((this.sceneMode === "ch7" || this.sceneMode === "yes") && y < this.height * 0.52) {
        zone = Math.random() > 0.45 ? "heart" : "rose";
      } else if (this.sceneMode === "opening") {
        if (y > this.height * 0.52) {
          zone = x < this.width * 0.5 ? "rose" : "gardenia";
        } else {
          zone = "navy";
        }
      } else if (this.sceneMode === "time") {
        zone = Math.random() > 0.5 ? "gardenia" : "navy";
      } else {
        zone = "navy";
      }
    }

    if (zone === "rose") {
      this.spawnRosePetalBurst(x, y, 10);
      this.spawnGoldenSparkles(x, y, 5);
    } else if (zone === "gardenia") {
      this.spawnGardeniaBloom(x, y, 1.0);
      this.spawnGoldenSparkles(x, y, 6);
    } else if (zone === "heart") {
      this.spawnFloatingHearts(x, y, 5);
      this.spawnGoldenSparkles(x, y, 7);
    } else {
      this.spawnGoldenSparkles(x, y, 10);
      // Occasional delicate petal echo
      if (Math.random() > 0.62) {
        this.spawnRosePetalBurst(x, y, 3);
      }
    }
  }

  /* ---------- Interactive Effect Emitters ---------- */

  trimParticles() {
    if (this.touchItems.length > MAX_TOUCH_PARTICLES) {
      this.touchItems.splice(0, this.touchItems.length - MAX_TOUCH_PARTICLES);
    }
  }

  spawnRipple(x, y, color = "rgba(217, 190, 135, 0.55)") {
    this.touchItems.push({
      type: "ripple",
      x,
      y,
      age: 0,
      life: 0.72,
      maxR: 48,
      color,
    });
    this.trimParticles();
  }

  spawnRosePetalBurst(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 38 + Math.random() * 88;
      this.touchItems.push({
        type: "rosePetal",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4.5,
        age: 0,
        life: 1.5 + Math.random() * 0.85,
        shade: Math.random() > 0.4 ? "#A6193C" : "#7E122D",
      });
    }
    this.trimParticles();
  }

  spawnGardeniaBloom(x, y, scale = 1) {
    this.touchItems.push({
      type: "gardeniaBloom",
      x,
      y,
      age: 0,
      life: 1.75,
      scale,
      rot: Math.random() * Math.PI * 2,
    });
    // Accompany with delicate drifting white petals
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.4;
      const speed = 26 + Math.random() * 52;
      this.touchItems.push({
        type: "gardeniaPetal",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: 5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.4,
        age: 0,
        life: 1.45 + Math.random() * 0.7,
      });
    }
    this.trimParticles();
  }

  spawnGoldenSparkles(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 18 + Math.random() * 68;
      this.touchItems.push({
        type: "sparkle",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 14,
        size: 1.8 + Math.random() * 2.8,
        age: 0,
        life: 0.78 + Math.random() * 0.55,
        color: Math.random() > 0.25 ? "#D9BE87" : "#FFFDF5",
      });
    }
    this.trimParticles();
  }

  spawnFloatingHearts(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      this.touchItems.push({
        type: "heart",
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 28,
        vy: -38 - Math.random() * 40,
        size: 7 + Math.random() * 6,
        age: 0,
        life: 1.65 + Math.random() * 0.75,
        color: i % 2 === 0 ? "#E9A6B5" : "#D9BE87",
      });
    }
    this.trimParticles();
  }

  triggerEntryBloom() {
    if (REDUCED_MOTION) return;
    const cx = this.width * 0.5;
    const cy = this.height * 0.52;
    this.spawnRipple(cx, cy, "rgba(255, 253, 245, 0.72)");
    this.spawnGardeniaBloom(cx - 56, cy - 28, 1.1);
    this.spawnGardeniaBloom(cx + 56, cy + 20, 1.0);
    this.spawnRosePetalBurst(cx, cy, 18);
    this.spawnGoldenSparkles(cx, cy, 16);
  }

  triggerCelebrationBurst() {
    if (REDUCED_MOTION) return;
    const cx = this.width * 0.5;
    const cy = this.height * 0.34;
    this.spawnRipple(cx, cy, "rgba(217, 190, 135, 0.78)");
    this.spawnRosePetalBurst(cx, cy, 24);
    this.spawnGardeniaBloom(cx - 72, cy + 16, 1.25);
    this.spawnGardeniaBloom(cx + 72, cy - 12, 1.25);
    this.spawnFloatingHearts(cx, cy, 10);
    this.spawnGoldenSparkles(cx, cy, 22);

    // Second wave for a lush, joyful crescendo
    setTimeout(() => {
      if (this.sceneMode !== "yes") return;
      this.spawnRosePetalBurst(this.width * 0.25, this.height * 0.22, 12);
      this.spawnRosePetalBurst(this.width * 0.75, this.height * 0.22, 12);
      this.spawnGardeniaBloom(this.width * 0.5, this.height * 0.24, 1.2);
      this.spawnFloatingHearts(this.width * 0.5, this.height * 0.44, 6);
    }, 520);
  }

  /* ---------- Render Helpers ---------- */

  drawPetalShape(ctx, size, fill, stroke = null) {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.85, -size * 0.6, size * 0.9, size * 0.55, 0, size);
    ctx.bezierCurveTo(-size * 0.9, size * 0.55, -size * 0.85, -size * 0.6, 0, -size);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
  }

  drawHeartShape(ctx, size, color) {
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(0, s * 1.1);
    ctx.bezierCurveTo(-s * 1.5, s * 0.2, -s * 1.45, -s * 1.15, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 1.45, -s * 1.15, s * 1.5, s * 0.2, 0, s * 1.1);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  drawGardeniaBlossom(ctx, x, y, progress, scale, rot) {
    // Soft bloom curve: unfolds quickly, holds gently, fades smoothly
    const open = Math.min(1, progress / 0.42);
    const eased = 1 - Math.pow(1 - open, 3);
    const alpha = progress < 0.68 ? 1 : Math.max(0, 1 - (progress - 0.68) / 0.32);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot + progress * 0.28);
    ctx.globalAlpha = alpha * 0.92;

    // Soft ivory glow halo behind blossom
    const rGlow = 34 * scale * eased;
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(4, rGlow));
    grad.addColorStop(0, "rgba(255, 253, 245, 0.52)");
    grad.addColorStop(0.55, "rgba(154, 188, 224, 0.16)");
    grad.addColorStop(1, "rgba(154, 188, 224, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, rGlow), 0, Math.PI * 2);
    ctx.fill();

    // Outer petals (6)
    const petalSize = 15 * scale * eased;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 6);
      ctx.translate(0, -petalSize * 0.72);
      this.drawPetalShape(ctx, petalSize * 0.68, "#FFFDF5", "rgba(154, 188, 224, 0.35)");
      ctx.restore();
    }

    // Inner spiral petals (5)
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 5 + 0.38);
      ctx.translate(0, -petalSize * 0.36);
      this.drawPetalShape(ctx, petalSize * 0.44, "#F7F1E1", "rgba(217, 190, 135, 0.3)");
      ctx.restore();
    }

    // Warm cream center
    ctx.beginPath();
    ctx.arc(0, 0, 3.2 * scale * eased, 0, Math.PI * 2);
    ctx.fillStyle = "#E6CE97";
    ctx.fill();

    ctx.restore();
  }

  /* ---------- Main Animation Loop ---------- */

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop() {
    this.isRunning = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  loop(now) {
    if (!this.isRunning) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const t = now / 1000;

    // Smooth parallax interpolation
    this.parallaxX += (this.targetParallaxX - this.parallaxX) * 0.05;
    this.parallaxY += (this.targetParallaxY - this.parallaxY) * 0.05;

    this.renderAmbient(dt, t);
    this.renderTouch(dt);

    this.rafId = requestAnimationFrame(this.loop);
  }

  renderAmbient(dt, t) {
    const ctx = this.aCtx;
    ctx.clearRect(0, 0, this.width, this.height);

    const isSky = this.sceneMode === "ch6";
    const isPeace = this.sceneMode === "time";
    const isYes = this.sceneMode === "yes";
    const isRose = this.sceneMode === "ch4";
    const isGardenia = this.sceneMode === "ch5";

    // 1. Twinkling Stars
    const starStrength = isSky ? 1.0 : isPeace ? 0.85 : this.sceneMode === "opening" || this.sceneMode === "ch7" || isYes ? 0.65 : 0.3;
    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
      ctx.globalAlpha = starStrength * tw * 0.85;
      ctx.fillStyle = s.warm ? "#D9BE87" : "#DCE9FA";
      ctx.beginPath();
      ctx.arc(s.x + this.parallaxX * 0.35, s.y + this.parallaxY * 0.35, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle delicate constellation lines in Chapter 06 (Navy Blue Sky)
    if (isSky) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = "#9ABCE0";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      const pts = [
        [this.width * 0.18, this.height * 0.24],
        [this.width * 0.34, this.height * 0.19],
        [this.width * 0.52, this.height * 0.28],
        [this.width * 0.68, this.height * 0.21],
      ];
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    if (REDUCED_MOTION) return;

    // 2. Warm Champagne-Gold Fireflies
    const fireflyAlphaBoost = isYes ? 1.15 : isPeace ? 0.7 : 0.9;
    for (const f of this.fireflies) {
      f.x += f.vx * dt + Math.sin(t * 0.8 + f.phase) * 8 * dt;
      f.y += f.vy * dt;
      if (f.y < -18) {
        f.y = this.height + 16;
        f.x = Math.random() * this.width;
      }
      if (f.x < -18) f.x = this.width + 16;
      if (f.x > this.width + 18) f.x = -16;

      const glow = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * f.speed + f.phase));
      const radius = f.r * (2.6 + glow * 1.4);
      const grad = ctx.createRadialGradient(f.x, f.y, 0.2, f.x, f.y, radius);
      grad.addColorStop(0, `rgba(255, 245, 210, ${0.82 * glow * fireflyAlphaBoost})`);
      grad.addColorStop(0.45, `rgba(217, 190, 135, ${0.38 * glow * fireflyAlphaBoost})`);
      grad.addColorStop(1, "rgba(217, 190, 135, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Drifting Rose & Gardenia Petals
    const activeCount = isYes ? 22 : isRose || isGardenia ? 17 : isSky ? 6 : 12;
    for (let i = 0; i < Math.min(activeCount, this.ambientPetals.length); i++) {
      const p = this.ambientPetals[i];
      p.y += p.vy * dt * (isYes ? 1.25 : 0.88);
      p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * dt;
      p.rot += p.rotSpeed * dt;

      if (p.y > this.height + 28 || p.x < -48 || p.x > this.width + 48) {
        const nextKind = isRose
          ? Math.random() > 0.18 ? "rose" : "gardenia"
          : isGardenia || isPeace
          ? Math.random() > 0.15 ? "gardenia" : "rose"
          : Math.random() > 0.48 ? "rose" : "gardenia";
        this.ambientPetals[i] = this.createAmbientPetal(nextKind, false);
        continue;
      }

      ctx.save();
      ctx.translate(p.x + this.parallaxX * 0.6, p.y + this.parallaxY * 0.4);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha * (isSky ? 0.45 : 0.88);
      if (p.kind === "rose") {
        this.drawPetalShape(ctx, p.size, "rgba(166, 25, 60, 0.88)", "rgba(233, 166, 181, 0.25)");
      } else {
        this.drawPetalShape(ctx, p.size, "rgba(255, 253, 245, 0.9)", "rgba(154, 188, 224, 0.25)");
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  renderTouch(dt) {
    const ctx = this.tCtx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.touchItems.length - 1; i >= 0; i--) {
      const it = this.touchItems[i];
      it.age += dt;
      const p = it.age / it.life;
      if (p >= 1) {
        this.touchItems.splice(i, 1);
        continue;
      }

      if (it.type === "ripple") {
        const eased = 1 - Math.pow(1 - p, 2.4);
        const r = 8 + it.maxR * eased;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.62;
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 1.6 * (1 - p) + 0.5;
        ctx.beginPath();
        ctx.arc(it.x, it.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (it.type === "rosePetal" || it.type === "gardeniaPetal") {
        it.vx *= 0.965;
        it.vy = it.vy * 0.965 + 48 * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.rot += it.rotSpeed * dt;
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(p, 1.8));
        if (it.type === "rosePetal") {
          this.drawPetalShape(ctx, it.size, it.shade, "rgba(233, 166, 181, 0.35)");
        } else {
          this.drawPetalShape(ctx, it.size, "#FFFDF5", "rgba(154, 188, 224, 0.32)");
        }
        ctx.restore();
      } else if (it.type === "gardeniaBloom") {
        this.drawGardeniaBlossom(ctx, it.x, it.y, p, it.scale, it.rot);
      } else if (it.type === "sparkle") {
        it.vx *= 0.95;
        it.vy *= 0.95;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        const alpha = Math.sin(Math.min(1, p) * Math.PI);
        const s = it.size * (0.6 + 0.7 * (1 - p));
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = it.color;
        ctx.beginPath();
        ctx.moveTo(0, -s * 2);
        ctx.lineTo(s * 0.45, -s * 0.45);
        ctx.lineTo(s * 2, 0);
        ctx.lineTo(s * 0.45, s * 0.45);
        ctx.lineTo(0, s * 2);
        ctx.lineTo(-s * 0.45, s * 0.45);
        ctx.lineTo(-s * 2, 0);
        ctx.lineTo(-s * 0.45, -s * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (it.type === "heart") {
        it.x += (it.vx + Math.sin(it.age * 4) * 12) * dt;
        it.y += it.vy * dt;
        const alpha = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.8);
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.globalAlpha = alpha * 0.88;
        ctx.shadowColor = it.color;
        ctx.shadowBlur = 10;
        this.drawHeartShape(ctx, it.size * (0.75 + 0.35 * p), it.color);
        ctx.restore();
      }
    }
  }
}
