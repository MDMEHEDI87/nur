/**
 * Procedural 3D Botanical Wireframe Rose Sculpture
 *
 * Recreates the exact gossamer, crystalline, pink-magenta triangulated rose
 * with pale silver-mint wireframe stem, delicate thorns, calyx sepals, and
 * veined compound leaves — zero static images or GIFs.
 */

const GOLDEN_ANGLE = 2.399963229728653; // ~137.508 deg phyllotaxis

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Simple deterministic PRNG so the organic petal ruffles & leaf veins stay
 * stable frame-to-frame without jitter.
 */
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Build 3D Rose definition:
 *  - 34 layered petals across 6 concentric golden-angle whorls (inner core → outer fanned petals)
 *  - 5 cradling calyx sepals
 *  - Graceful S-curved stem with 4 sharp thorns
 *  - 2 detailed compound leaf branches (lower-left & mid-right) with serrated triangulated mesh & veins
 */
export function createRoseStructure() {
  const rng = seededRandom(20261231);
  const petals = [];

  // Layer specs matching the rich multi-layered rosebud -> full bloom opening
  // Inner whorls stay cupped & intensely bright hot-magenta; outer whorls fan wide with crisp white-pink lace rims.
  const layerConfigs = [
    { count: 5, radius: 13, height: 84, width: 46, closedTilt: 0.14, openTilt: 0.24, curl: 0.36, delay: 0.42, glow: 1.0, hueShift: 0.0 },
    { count: 5, radius: 22, height: 96, width: 64, closedTilt: 0.19, openTilt: 0.42, curl: 0.48, delay: 0.33, glow: 0.96, hueShift: 0.08 },
    { count: 6, radius: 33, height: 112, width: 82, closedTilt: 0.23, openTilt: 0.66, curl: 0.56, delay: 0.22, glow: 0.88, hueShift: 0.16 },
    { count: 6, radius: 44, height: 126, width: 100, closedTilt: 0.26, openTilt: 0.92, curl: 0.64, delay: 0.12, glow: 0.8, hueShift: 0.24 },
    { count: 6, radius: 56, height: 140, width: 118, closedTilt: 0.28, openTilt: 1.16, curl: 0.72, delay: 0.04, glow: 0.7, hueShift: 0.34 },
    { count: 6, radius: 66, height: 152, width: 132, closedTilt: 0.3, openTilt: 1.38, curl: 0.78, delay: 0.0, glow: 0.62, hueShift: 0.44 },
  ];

  let pIdx = 0;
  layerConfigs.forEach((cfg, layerIdx) => {
    const baseAngleOffset = layerIdx * 0.68;
    for (let i = 0; i < cfg.count; i++) {
      const angle =
        baseAngleOffset +
        (i / cfg.count) * Math.PI * 2 +
        (rng() - 0.5) * 0.16 +
        (pIdx * GOLDEN_ANGLE) % 0.14;
      petals.push({
        layerIdx,
        angle,
        radius: cfg.radius * (0.94 + rng() * 0.12),
        height: cfg.height * (0.94 + rng() * 0.12),
        width: cfg.width * (0.94 + rng() * 0.12),
        closedTilt: cfg.closedTilt + (rng() - 0.5) * 0.04,
        openTilt: cfg.openTilt + (rng() - 0.5) * 0.08,
        curl: cfg.curl * (0.9 + rng() * 0.22),
        delay: cfg.delay + rng() * 0.06,
        glow: cfg.glow,
        hueShift: cfg.hueShift,
        rufflePhase: rng() * Math.PI * 2,
        ruffleAmp: 3.5 + layerIdx * 1.4,
        notchDepth: 0.02 + rng() * 0.045,
        yBase: -layerIdx * 4.5 + (rng() - 0.5) * 2.5,
        phase: rng() * Math.PI * 2,
        uSegs: 6,
        vSegs: 6,
      });
      pIdx++;
    }
  });

  // 5 delicate calyx sepals cradling the underside of the bud
  const sepals = Array.from({ length: 5 }, (_, i) => ({
    angle: (i / 5) * Math.PI * 2 + 0.35,
    length: 76 + (rng() - 0.5) * 14,
    width: 24 + (rng() - 0.5) * 4,
    closedTilt: 0.36 + rng() * 0.08,
    openTilt: 1.56 + rng() * 0.18,
  }));

  // Graceful S-curved stem spline points (world coords relative to flower head center at y=0)
  // Flower head sits at y ≈ -150 in canvas space; stem drops down to y ≈ +360
  const stemPoints = [];
  const stemSteps = 28;
  for (let i = 0; i <= stemSteps; i++) {
    const t = i / stemSteps;
    const y = 32 + t * 380;
    const x = Math.sin(t * Math.PI * 1.15) * -20 + t * t * 6;
    const z = Math.cos(t * Math.PI) * 10 - 6;
    const r = lerp(11.5, 6.2, t) + (t < 0.09 ? (0.09 - t) * 75 : 0); // subtle receptacle swell near base of bud
    stemPoints.push({ t, x, y, z, r });
  }

  // Sharp organic rose thorns along the stem
  const thorns = [
    { t: 0.24, side: -1, size: 15 },
    { t: 0.44, side: 1, size: 18 },
    { t: 0.64, side: -1, size: 16 },
    { t: 0.81, side: 1, size: 13 },
  ];

  // Compound leaves closely matching the reference video (00:07 – 00:15):
  // Left prominent curved leaf branch + right upper-mid graceful leaf branch
  const leaves = [
    // Left primary broad leaf arching outward-left & downward
    { attachT: 0.36, yaw: Math.PI + 0.24, pitch: 0.52, roll: 0.18, length: 175, width: 78, twist: 0.22, arch: 46, delay: 0.24 },
    // Left small secondary leaflet peeking upward-left
    { attachT: 0.36, yaw: Math.PI - 0.34, pitch: -0.18, roll: -0.12, length: 92, width: 42, twist: -0.14, arch: 18, delay: 0.36 },
    // Right primary graceful leaf extending outward-right & slightly down
    { attachT: 0.56, yaw: -0.22, pitch: 0.42, roll: -0.22, length: 156, width: 68, twist: -0.2, arch: 40, delay: 0.32 },
  ];

  return { petals, sepals, stemPoints, thorns, leaves };
}

/**
 * Rotate a 3D point around Y then X for romantic elevated 3/4 view.
 */
function projectPoint(x, y, z, rotY, rotX, fov, cx, cy, scale) {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const rx = x * cosY + z * sinY;
  const rz1 = -x * sinY + z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const ry = y * cosX - rz1 * sinX;
  const rz = y * sinX + rz1 * cosX;

  const persp = fov / (fov + rz + 280);
  return {
    sx: cx + rx * persp * scale,
    sy: cy + ry * persp * scale,
    depth: rz,
    persp,
  };
}

/**
 * Build a petal's projected 3D vertex grid at a given global bloom progress [0..1].
 */
function computePetalGrid(petal, bloom, time, rotY, rotX, fov, headX, headY, scale) {
  const localBloom = smoothstep(petal.delay, clamp(petal.delay + 0.56, 0.25, 1.0), bloom);
  const breathe = Math.sin(time * 0.9 + petal.phase) * 0.022 * localBloom;

  const tilt = lerp(petal.closedTilt, petal.openTilt, localBloom) + breathe;
  const widthScale = lerp(0.58, 1.06, localBloom);
  const heightScale = lerp(0.82, 1.04, localBloom);
  const radius = petal.radius * lerp(0.56, 1.12, localBloom);

  // When closed in bud form (localBloom ~ 0), petals hug tightly around a conical cup!
  const cupTightness = lerp(0.95, 0.38, localBloom);
  const cosA = Math.cos(petal.angle);
  const sinA = Math.sin(petal.angle);

  const uN = petal.uSegs;
  const vN = petal.vSegs;
  const grid = [];

  for (let iv = 0; iv <= vN; iv++) {
    const v = iv / vN; // 0 = base, 1 = top rim
    const row = [];

    // Obovate rose petal silhouette (narrow claw base, wide rounded belly, delicate notch/ruffle top)
    const widthProfile = Math.pow(Math.sin(Math.pow(v, 0.72) * Math.PI * 0.94), 0.76);
    const topFlare = v > 0.72 ? (v - 0.72) * 0.36 * localBloom : 0;
    const halfW = petal.width * 0.5 * widthScale * (widthProfile + topFlare);

    // Local vertical rise and outward radial lean
    const radialReach = radius + Math.pow(v, 1.12) * petal.height * heightScale * Math.sin(tilt);
    const verticalLift = petal.yBase - Math.pow(v, 0.94) * petal.height * heightScale * Math.cos(tilt);

    // Natural rose petal outward roll near the rim tip (v > 0.55)
    const rollStart = smoothstep(0.52, 1.0, v);
    const rimCurlOut = rollStart * rollStart * petal.height * 0.24 * petal.curl * lerp(0.18, 1.18, localBloom);
    const rimCurlDown = rollStart * rollStart * petal.height * 0.14 * petal.curl * localBloom;

    for (let iu = 0; iu <= uN; iu++) {
      const u = (iu / uN) * 2 - 1; // -1..+1 across width
      const absU = Math.abs(u);

      // Gentle heart-petal top ruffle + faint central notch
      const edgeRuffle =
        Math.sin(u * Math.PI * 2.5 + petal.rufflePhase + time * 0.45) *
        petal.ruffleAmp *
        v *
        v *
        lerp(0.3, 1.0, localBloom);
      const centerNotch = v > 0.85 ? (1 - absU * 2.2 > 0 ? (1 - absU * 2.2) : 0) * petal.height * petal.notchDepth : 0;

      // Cupped concavity pulls edges back toward center (creating authentic curved cup!)
      const cupPull = u * u * (halfW * cupTightness * (0.45 + 0.55 * Math.sin(v * Math.PI)));

      // Point in local petal space (radial r, lateral t, vertical y)
      const rLocal = radialReach + rimCurlOut - cupPull * 0.65 + edgeRuffle * 0.42;
      const tLocal = u * halfW;
      const yLocal = verticalLift + rimCurlDown + centerNotch * 0.65 + edgeRuffle * 0.35;

      // Rotate into flower world frame
      const wx = rLocal * cosA - tLocal * sinA;
      const wz = rLocal * sinA + tLocal * cosA;
      const wy = yLocal;

      const proj = projectPoint(wx, wy, wz, rotY, rotX, fov, headX, headY, scale);
      row.push({ ...proj, u, v, localBloom });
    }
    grid.push(row);
  }

  return { grid, localBloom, avgDepth: grid[Math.floor(vN / 2)][Math.floor(uN / 2)].depth };
}

/**
 * Draw the glowing stem, thorns, and detailed veined triangulated leaves.
 * Mirrors frames 00:06–00:15 of the reference video.
 */
export function drawRoseStemAndLeaves(ctx, rose, growth, bloom, time, rotY, headX, headY, scale) {
  if (growth <= 0.005) return;

  const fov = 920;
  const rotX = lerp(0.08, 0.22, bloom);
  const sway = Math.sin(time * 0.72) * 0.025 * bloom;
  const pts = rose.stemPoints;
  const visibleCount = Math.max(2, Math.floor(growth * (pts.length - 1)) + 1);

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // 1. Project visible stem cylinder cross-sections
  const leftEdge = [];
  const rightEdge = [];
  const centerLine = [];

  for (let i = 0; i < visibleCount; i++) {
    const p = pts[i];
    const stemSway = sway * p.t * 140;
    const pl = projectPoint(p.x - p.r + stemSway, p.y, p.z, rotY * 0.25, rotX * 0.35, fov, headX, headY, scale);
    const pr = projectPoint(p.x + p.r + stemSway, p.y, p.z, rotY * 0.25, rotX * 0.35, fov, headX, headY, scale);
    const pc = projectPoint(p.x + stemSway, p.y, p.z + p.r * 0.4, rotY * 0.25, rotX * 0.35, fov, headX, headY, scale);
    leftEdge.push(pl);
    rightEdge.push(pr);
    centerLine.push(pc);
  }

  // Soft dark stem body fill for depth
  ctx.beginPath();
  leftEdge.forEach((p, i) => (i === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
  for (let i = rightEdge.length - 1; i >= 0; i--) ctx.lineTo(rightEdge[i].sx, rightEdge[i].sy);
  ctx.closePath();
  ctx.fillStyle = "rgba(18, 30, 26, 0.42)";
  ctx.fill();

  // Crystalline triangulated wireframe along stem
  for (let i = 0; i < visibleCount - 1; i++) {
    const t = i / (pts.length - 1);
    const fade = smoothstep(0.98, 0.65, t) * Math.min(1, growth * 1.4);
    const pinkMix = smoothstep(0.22, 0.0, t) * 0.55; // Subtle pink glow bleeding from flower base onto upper stem!
    const r = Math.round(lerp(185, 255, pinkMix));
    const g = Math.round(lerp(218, 120, pinkMix));
    const b = Math.round(lerp(204, 185, pinkMix));

    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.38 * fade})`;
    ctx.lineWidth = 0.8 * scale;

    ctx.beginPath();
    ctx.moveTo(leftEdge[i].sx, leftEdge[i].sy);
    ctx.lineTo(leftEdge[i + 1].sx, leftEdge[i + 1].sy);
    ctx.moveTo(rightEdge[i].sx, rightEdge[i].sy);
    ctx.lineTo(rightEdge[i + 1].sx, rightEdge[i + 1].sy);
    ctx.moveTo(leftEdge[i].sx, leftEdge[i].sy);
    ctx.lineTo(rightEdge[i + 1].sx, rightEdge[i + 1].sy);
    ctx.moveTo(rightEdge[i].sx, rightEdge[i].sy);
    ctx.lineTo(leftEdge[i + 1].sx, leftEdge[i + 1].sy);
    ctx.moveTo(centerLine[i].sx, centerLine[i].sy);
    ctx.lineTo(centerLine[i + 1].sx, centerLine[i + 1].sy);
    ctx.stroke();
  }

  // 2. Delicate thorns
  for (const th of rose.thorns) {
    if (growth < th.t + 0.05) continue;
    const idx = Math.min(pts.length - 2, Math.floor(th.t * (pts.length - 1)));
    const p = pts[idx];
    const stemSway = sway * p.t * 140;
    const appear = smoothstep(th.t + 0.03, th.t + 0.16, growth);
    const base1 = projectPoint(p.x + th.side * p.r + stemSway, p.y - 7, p.z, rotY * 0.25, rotX * 0.35, fov, headX, headY, scale);
    const base2 = projectPoint(p.x + th.side * p.r + stemSway, p.y + 8, p.z, rotY * 0.25, rotX * 0.35, fov, headX, headY, scale);
    const tip = projectPoint(
      p.x + th.side * (p.r + th.size * appear) + stemSway,
      p.y + 5 * appear,
      p.z + 2,
      rotY * 0.25,
      rotX * 0.35,
      fov,
      headX,
      headY,
      scale
    );

    ctx.strokeStyle = `rgba(210, 232, 222, ${0.58 * appear})`;
    ctx.lineWidth = 0.85 * scale;
    ctx.beginPath();
    ctx.moveTo(base1.sx, base1.sy);
    ctx.lineTo(tip.sx, tip.sy);
    ctx.lineTo(base2.sx, base2.sy);
    ctx.moveTo((base1.sx + base2.sx) * 0.5, (base1.sy + base2.sy) * 0.5);
    ctx.lineTo(tip.sx, tip.sy);
    ctx.stroke();
  }

  // 3. Detailed geometric veined compound rose leaves
  for (const lf of rose.leaves) {
    const lfGrowth = smoothstep(lf.delay, clamp(lf.delay + 0.52, 0.3, 1.0), growth);
    if (lfGrowth <= 0.01) continue;

    const idx = Math.min(pts.length - 1, Math.floor(lf.attachT * (pts.length - 1)));
    const anchor = pts[idx];
    const stemSway = sway * anchor.t * 140;
    const len = lf.length * lfGrowth;
    const wid = lf.width * lfGrowth;
    const uSegs = 8;
    const vSegs = 4;

    const leafGrid = [];
    const cosYaw = Math.cos(lf.yaw);
    const sinYaw = Math.sin(lf.yaw);
    const cosPitch = Math.cos(lf.pitch);
    const sinPitch = Math.sin(lf.pitch);

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs; // 0 = petiole base, 1 = pointed tip
      const row = [];
      // Organic ovate rose leaf taper with slight serration wave on outer edges
      const profile = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const serration = 1 + (u > 0.14 && u < 0.94 ? Math.sin(u * Math.PI * 10) * 0.06 : 0);
      const halfW = wid * 0.5 * profile * serration;
      const archY = Math.pow(u, 1.35) * lf.arch * lfGrowth;

      for (let iv = 0; iv <= vSegs; iv++) {
        const v = (iv / vSegs) * 2 - 1; // -1..+1 across blade
        const fold = Math.abs(v) * wid * 0.09 * Math.sin(u * Math.PI); // subtle V-trough midrib fold
        const twistAngle = u * lf.twist;

        const lx = u * len * cosPitch;
        const ly0 = u * len * sinPitch + archY - fold;
        const lz0 = v * halfW;

        const ly = ly0 * Math.cos(twistAngle) - lz0 * Math.sin(twistAngle);
        const lz = ly0 * Math.sin(twistAngle) + lz0 * Math.cos(twistAngle);

        const wx = anchor.x + stemSway + lx * cosYaw - lz * sinYaw;
        const wz = anchor.z + lx * sinYaw + lz * cosYaw;
        const wy = anchor.y + ly;

        row.push(projectPoint(wx, wy, wz, rotY * 0.28, rotX * 0.35, fov, headX, headY, scale));
      }
      leafGrid.push(row);
    }

    // Subtle dark emerald-slate translucent blade fill
    ctx.beginPath();
    for (let iu = 0; iu <= uSegs; iu++) {
      const p = leafGrid[iu][0];
      if (iu === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    for (let iu = uSegs; iu >= 0; iu--) {
      const p = leafGrid[iu][vSegs];
      ctx.lineTo(p.sx, p.sy);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(22, 36, 32, ${0.32 * lfGrowth})`;
    ctx.fill();

    // Triangulated crystalline blade mesh + delicate pinnate veins
    ctx.strokeStyle = `rgba(182, 214, 200, ${0.3 * lfGrowth})`;
    ctx.lineWidth = 0.65 * scale;
    ctx.beginPath();
    for (let iu = 0; iu < uSegs; iu++) {
      for (let iv = 0; iv < vSegs; iv++) {
        const a = leafGrid[iu][iv];
        const b = leafGrid[iu + 1][iv];
        const c = leafGrid[iu + 1][iv + 1];
        const d = leafGrid[iu][iv + 1];
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.lineTo(c.sx, c.sy);
        ctx.lineTo(d.sx, d.sy);
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(c.sx, c.sy);
      }
    }
    ctx.stroke();

    // Brighter luminous midrib vein & serrated outer rim
    ctx.strokeStyle = `rgba(222, 240, 232, ${0.62 * lfGrowth})`;
    ctx.lineWidth = 0.95 * scale;
    ctx.beginPath();
    const mid = Math.floor(vSegs / 2);
    for (let iu = 0; iu <= uSegs; iu++) {
      const p = leafGrid[iu][mid];
      if (iu === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    for (let iu = 0; iu <= uSegs; iu++) {
      const p = leafGrid[iu][0];
      if (iu === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    for (let iu = 0; iu <= uSegs; iu++) {
      const p = leafGrid[iu][vSegs];
      if (iu === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw the glowing crystalline pink-magenta multi-layered rose head & sepals.
 */
export function drawRoseHead(ctx, rose, alpha, bloom, time, rotY, headX, headY, scale) {
  if (alpha <= 0.005) return;

  const fov = 920;
  // Transition smoothly from upright side-view rosebud (rotX ~ 0.14) to slightly elevated hero 3/4 view (rotX ~ 0.62)
  const rotX = lerp(0.14, 0.58, smoothstep(0.05, 0.95, bloom));

  ctx.save();
  ctx.globalAlpha = alpha;

  // 1. Soft atmospheric magenta-pink core bloom halo behind the flower
  const glowR = lerp(115, 250, bloom) * scale;
  const pulse = 0.92 + 0.08 * Math.sin(time * 1.4);
  const halo = ctx.createRadialGradient(headX, headY - 22 * scale, 6 * scale, headX, headY - 12 * scale, glowR * pulse);
  halo.addColorStop(0, `rgba(255, 58, 152, ${lerp(0.62, 0.48, bloom)})`);
  halo.addColorStop(0.35, `rgba(218, 22, 114, ${lerp(0.28, 0.24, bloom)})`);
  halo.addColorStop(0.7, "rgba(120, 8, 62, 0.09)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(headX, headY - 12 * scale, glowR * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  // 2. Calyx sepals hugging the base of the bud & flaring softly during bloom
  ctx.strokeStyle = `rgba(195, 224, 210, ${0.42 * alpha})`;
  ctx.lineWidth = 0.8 * scale;
  for (const sp of rose.sepals) {
    const tilt = lerp(sp.closedTilt, sp.openTilt, smoothstep(0.0, 0.8, bloom));
    const cosA = Math.cos(sp.angle);
    const sinA = Math.sin(sp.angle);
    const base = projectPoint(16 * cosA, 22, 16 * sinA, rotY, rotX, fov, headX, headY, scale);
    const midL = projectPoint(
      (16 + sp.length * 0.45 * Math.sin(tilt)) * cosA - sp.width * 0.5 * sinA,
      22 - sp.length * 0.45 * Math.cos(tilt),
      (16 + sp.length * 0.45 * Math.sin(tilt)) * sinA + sp.width * 0.5 * cosA,
      rotY, rotX, fov, headX, headY, scale
    );
    const midR = projectPoint(
      (16 + sp.length * 0.45 * Math.sin(tilt)) * cosA + sp.width * 0.5 * sinA,
      22 - sp.length * 0.45 * Math.cos(tilt),
      (16 + sp.length * 0.45 * Math.sin(tilt)) * sinA - sp.width * 0.5 * cosA,
      rotY, rotX, fov, headX, headY, scale
    );
    const tip = projectPoint(
      (16 + sp.length * Math.sin(tilt)) * cosA,
      22 - sp.length * Math.cos(tilt),
      (16 + sp.length * Math.sin(tilt)) * sinA,
      rotY, rotX, fov, headX, headY, scale
    );

    ctx.beginPath();
    ctx.moveTo(base.sx, base.sy);
    ctx.lineTo(midL.sx, midL.sy);
    ctx.lineTo(tip.sx, tip.sy);
    ctx.lineTo(midR.sx, midR.sy);
    ctx.closePath();
    ctx.moveTo(base.sx, base.sy);
    ctx.lineTo(tip.sx, tip.sy);
    ctx.moveTo(midL.sx, midL.sy);
    ctx.lineTo(midR.sx, midR.sy);
    ctx.stroke();
  }

  // 3. Project all 34 curved 3D petals and sort back-to-front by average depth
  const projected = rose.petals.map((petal) => ({
    petal,
    ...computePetalGrid(petal, bloom, time, rotY, rotX, fov, headX, headY, scale),
  }));
  projected.sort((a, b) => b.avgDepth - a.avgDepth);

  // 4. Render each petal with gossamer fill + crystalline triangulated mesh + crisp glowing rim!
  for (const item of projected) {
    const { petal, grid, localBloom } = item;
    const vN = petal.vSegs;
    const uN = petal.uSegs;

    // Subtle shimmering along petal highlights
    const shimmer = 0.88 + 0.12 * Math.sin(time * 2.1 + petal.angle * 2.0 + petal.layerIdx);
    const coreWeight = 1 - petal.hueShift; // 1 = innermost hot pink core, 0 = outermost delicate blush lace

    // Translucent petal body gradient (gives gorgeous 3D layered depth like spun silk glass)
    const basePt = grid[0][Math.floor(uN / 2)];
    const tipPt = grid[vN][Math.floor(uN / 2)];
    const fillGrad = ctx.createLinearGradient(basePt.sx, basePt.sy, tipPt.sx, tipPt.sy);
    const baseFillAlpha = lerp(0.14, 0.34, coreWeight) * lerp(0.85, 1.0, localBloom);
    const tipFillAlpha = lerp(0.03, 0.16, coreWeight);
    fillGrad.addColorStop(0, `rgba(255, 28, 132, ${baseFillAlpha})`);
    fillGrad.addColorStop(0.6, `rgba(214, 24, 112, ${baseFillAlpha * 0.48})`);
    fillGrad.addColorStop(1, `rgba(255, 182, 218, ${tipFillAlpha})`);

    ctx.beginPath();
    for (let iu = 0; iu <= uN; iu++) {
      const p = grid[0][iu];
      if (iu === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    for (let iv = 1; iv <= vN; iv++) ctx.lineTo(grid[iv][uN].sx, grid[iv][uN].sy);
    for (let iu = uN - 1; iu >= 0; iu--) ctx.lineTo(grid[vN][iu].sx, grid[vN][iu].sy);
    for (let iv = vN - 1; iv >= 0; iv--) ctx.lineTo(grid[iv][0].sx, grid[iv][0].sy);
    ctx.closePath();
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // Triangulated internal mesh lines (fine glowing pink-magenta lattice)
    const meshR = Math.round(lerp(255, 255, coreWeight));
    const meshG = Math.round(lerp(138, 66, coreWeight));
    const meshB = Math.round(lerp(198, 162, coreWeight));
    const meshAlpha = (lerp(0.28, 0.56, coreWeight) * shimmer) * lerp(0.8, 1.0, petal.glow);

    ctx.strokeStyle = `rgba(${meshR}, ${meshG}, ${meshB}, ${meshAlpha})`;
    ctx.lineWidth = lerp(0.62, 0.85, coreWeight) * scale;
    ctx.beginPath();
    for (let iv = 0; iv < vN; iv++) {
      for (let iu = 0; iu < uN; iu++) {
        const a = grid[iv][iu];
        const b = grid[iv + 1][iu];
        const c = grid[iv + 1][iu + 1];
        const d = grid[iv][iu + 1];
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(d.sx, d.sy);
        // Alternating diagonal triangulation for authentic sculpted geodesic lace!
        if ((iv + iu) % 2 === 0) {
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(c.sx, c.sy);
        } else {
          ctx.moveTo(b.sx, b.sy);
          ctx.lineTo(d.sx, d.sy);
        }
      }
    }
    ctx.stroke();

    // Crisp luminous white-pink rim edges (iconic neon-glass silhouette from 00:08–00:16!)
    const rimAlpha = lerp(0.68, 0.96, petal.glow) * shimmer;
    ctx.strokeStyle = `rgba(255, ${Math.round(lerp(232, 198, coreWeight))}, ${Math.round(lerp(245, 232, coreWeight))}, ${rimAlpha})`;
    ctx.lineWidth = lerp(0.95, 1.25, petal.glow) * scale;
    ctx.beginPath();
    // Left side → top rim → right side
    for (let iv = 0; iv <= vN; iv++) {
      const p = grid[iv][0];
      if (iv === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    for (let iu = 1; iu <= uN; iu++) {
      const p = grid[vN][iu];
      ctx.lineTo(p.sx, p.sy);
    }
    for (let iv = vN - 1; iv >= 0; iv--) {
      const p = grid[iv][uN];
      ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();

    // Tiny crystalline vertex sparkle dots along the outer petal ridge
    ctx.fillStyle = `rgba(255, 240, 248, ${0.72 * shimmer})`;
    for (let iu = 0; iu <= uN; iu += 2) {
      const p = grid[vN][iu];
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, 0.95 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. Tight radiant white-magenta core gleam right inside the inner spiral
  const coreR = lerp(34, 62, bloom) * scale * pulse;
  const coreGrad = ctx.createRadialGradient(headX, headY - lerp(32, 8, bloom) * scale, 1, headX, headY - lerp(28, 6, bloom) * scale, coreR);
  coreGrad.addColorStop(0, `rgba(255, 240, 249, ${lerp(0.75, 0.62, bloom)})`);
  coreGrad.addColorStop(0.32, `rgba(255, 62, 158, ${lerp(0.55, 0.42, bloom)})`);
  coreGrad.addColorStop(1, "rgba(255, 20, 118, 0)");
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(headX, headY - lerp(28, 6, bloom) * scale, coreR, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  ctx.restore();
}
