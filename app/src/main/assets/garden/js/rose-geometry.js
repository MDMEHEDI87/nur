/**
 * Procedural 3D Botanical Rose Geometry & Shared Surface Sampler
 *
 * Exposes computePetalWorldPoint() so BOTH the crystalline wireframe rose petals
 * AND the 600+ multilingual "I LOVE YOU" text words share the EXACT same 3D curved
 * surface coordinates as the flower morphs from closed rosebud → full bloom.
 */

const GOLDEN_ANGLE = 2.399963229728653;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Shared 3D perspective projection matching heart & rose camera controls.
 */
export function project3D(x, y, z, rotY, rotX, fov, cx, cy, scale) {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const rx = x * cosY + z * sinY;
  const rz1 = -x * sinY + z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const ry = y * cosX - rz1 * sinX;
  const rz = y * sinX + rz1 * cosX;

  const persp = fov / Math.max(160, fov + rz + 320);
  return {
    sx: cx + rx * persp * scale,
    sy: cy + ry * persp * scale,
    depth: rz,
    persp,
  };
}

/**
 * Build 34 layered golden-angle rose petals + 5 sepals + S-curved stem + thorns + 3 veined leaves.
 */
export function createRoseStructure() {
  const rng = seededRandom(20261231);
  const petals = [];

  const layerConfigs = [
    { count: 5, radius: 14, height: 88, width: 50, closedTilt: 0.14, openTilt: 0.28, curl: 0.36, delay: 0.42, glow: 1.0, hueShift: 0.0 },
    { count: 5, radius: 24, height: 102, width: 68, closedTilt: 0.19, openTilt: 0.48, curl: 0.48, delay: 0.32, glow: 0.96, hueShift: 0.1 },
    { count: 6, radius: 36, height: 118, width: 88, closedTilt: 0.23, openTilt: 0.72, curl: 0.56, delay: 0.22, glow: 0.88, hueShift: 0.2 },
    { count: 6, radius: 48, height: 134, width: 108, closedTilt: 0.26, openTilt: 0.98, curl: 0.64, delay: 0.12, glow: 0.8, hueShift: 0.3 },
    { count: 6, radius: 60, height: 150, width: 128, closedTilt: 0.28, openTilt: 1.22, curl: 0.72, delay: 0.04, glow: 0.72, hueShift: 0.4 },
    { count: 6, radius: 72, height: 164, width: 146, closedTilt: 0.3, openTilt: 1.42, curl: 0.78, delay: 0.0, glow: 0.64, hueShift: 0.5 },
  ];

  let pIdx = 0;
  layerConfigs.forEach((cfg, layerIdx) => {
    const baseAngleOffset = layerIdx * 0.68;
    for (let i = 0; i < cfg.count; i++) {
      const angle =
        baseAngleOffset +
        (i / cfg.count) * Math.PI * 2 +
        (rng() - 0.5) * 0.14 +
        ((pIdx * GOLDEN_ANGLE) % 0.12);
      petals.push({
        layerIdx,
        angle,
        radius: cfg.radius * (0.94 + rng() * 0.12),
        height: cfg.height * (0.94 + rng() * 0.12),
        width: cfg.width * (0.94 + rng() * 0.12),
        closedTilt: cfg.closedTilt + (rng() - 0.5) * 0.04,
        openTilt: cfg.openTilt + (rng() - 0.5) * 0.08,
        curl: cfg.curl * (0.9 + rng() * 0.2),
        delay: cfg.delay + rng() * 0.05,
        glow: cfg.glow,
        hueShift: cfg.hueShift,
        rufflePhase: rng() * Math.PI * 2,
        ruffleAmp: 3.4 + layerIdx * 1.4,
        notchDepth: 0.02 + rng() * 0.04,
        yBase: -layerIdx * 4.5 + (rng() - 0.5) * 2.4,
        phase: rng() * Math.PI * 2,
        uSegs: 6,
        vSegs: 6,
      });
      pIdx++;
    }
  });

  const sepals = Array.from({ length: 5 }, (_, i) => ({
    angle: (i / 5) * Math.PI * 2 + 0.35,
    length: 80 + (rng() - 0.5) * 14,
    width: 26 + (rng() - 0.5) * 4,
    closedTilt: 0.35 + rng() * 0.08,
    openTilt: 1.56 + rng() * 0.18,
  }));

  const stemPoints = [];
  const stemSteps = 28;
  for (let i = 0; i <= stemSteps; i++) {
    const t = i / stemSteps;
    const y = 32 + t * 380;
    const x = Math.sin(t * Math.PI * 1.15) * -20 + t * t * 6;
    const z = Math.cos(t * Math.PI) * 10 - 6;
    const r = lerp(11.5, 6.2, t) + (t < 0.09 ? (0.09 - t) * 75 : 0);
    stemPoints.push({ t, x, y, z, r });
  }

  const thorns = [
    { t: 0.24, side: -1, size: 15 },
    { t: 0.44, side: 1, size: 18 },
    { t: 0.64, side: -1, size: 16 },
    { t: 0.81, side: 1, size: 13 },
  ];

  const leaves = [
    { attachT: 0.36, yaw: Math.PI + 0.24, pitch: 0.52, length: 175, width: 78, twist: 0.22, arch: 46, delay: 0.24 },
    { attachT: 0.36, yaw: Math.PI - 0.34, pitch: -0.18, length: 92, width: 42, twist: -0.14, arch: 18, delay: 0.36 },
    { attachT: 0.56, yaw: -0.22, pitch: 0.42, length: 156, width: 68, twist: -0.2, arch: 40, delay: 0.32 },
  ];

  return { petals, sepals, stemPoints, thorns, leaves };
}

/**
 * Exact 3D point on a curved petal surface at (u in [-1, 1], v in [0, 1]).
 * Used identically for BOTH the wireframe mesh AND the multilingual text words!
 */
export function computePetalWorldPoint(petal, u, v, bloom, time, headOffsetY = -124) {
  const localBloom = smoothstep(petal.delay, clamp(petal.delay + 0.56, 0.25, 1.0), bloom);
  const breathe = Math.sin(time * 0.9 + petal.phase) * 0.02 * localBloom;

  const tilt = lerp(petal.closedTilt, petal.openTilt, localBloom) + breathe;
  const widthScale = lerp(0.6, 1.08, localBloom);
  const heightScale = lerp(0.84, 1.05, localBloom);
  const radius = petal.radius * lerp(0.56, 1.14, localBloom);
  const cupTightness = lerp(0.95, 0.36, localBloom);

  const cosA = Math.cos(petal.angle);
  const sinA = Math.sin(petal.angle);
  const absU = Math.abs(u);

  const widthProfile = Math.pow(Math.sin(Math.pow(v, 0.72) * Math.PI * 0.94), 0.76);
  const topFlare = v > 0.72 ? (v - 0.72) * 0.38 * localBloom : 0;
  const halfW = petal.width * 0.5 * widthScale * (widthProfile + topFlare);

  const radialReach = radius + Math.pow(v, 1.12) * petal.height * heightScale * Math.sin(tilt);
  const verticalLift = petal.yBase - Math.pow(v, 0.94) * petal.height * heightScale * Math.cos(tilt);

  const rollStart = smoothstep(0.52, 1.0, v);
  const rimCurlOut = rollStart * rollStart * petal.height * 0.24 * petal.curl * lerp(0.18, 1.2, localBloom);
  const rimCurlDown = rollStart * rollStart * petal.height * 0.14 * petal.curl * localBloom;

  const edgeRuffle =
    Math.sin(u * Math.PI * 2.5 + petal.rufflePhase + time * 0.45) *
    petal.ruffleAmp *
    v *
    v *
    lerp(0.28, 1.0, localBloom);
  const centerNotch =
    v > 0.85 ? (1 - absU * 2.2 > 0 ? 1 - absU * 2.2 : 0) * petal.height * petal.notchDepth : 0;

  const cupPull = u * u * (halfW * cupTightness * (0.45 + 0.55 * Math.sin(v * Math.PI)));

  const rLocal = radialReach + rimCurlOut - cupPull * 0.65 + edgeRuffle * 0.42;
  const tLocal = u * halfW;
  const yLocal = verticalLift + rimCurlDown + centerNotch * 0.65 + edgeRuffle * 0.35;

  return {
    wx: rLocal * cosA - tLocal * sinA,
    wy: headOffsetY + yLocal,
    wz: rLocal * sinA + tLocal * cosA,
    localBloom,
  };
}

/**
 * Compute world 3D point along a rose leaf blade at (u in [0,1], v in [-1,1]).
 */
export function computeLeafWorldPoint(rose, leafIdx, u, v, growth, time, headOffsetY = -124) {
  const lf = rose.leaves[leafIdx];
  const lfGrowth = smoothstep(lf.delay, clamp(lf.delay + 0.52, 0.3, 1.0), growth);
  const pts = rose.stemPoints;
  const idx = Math.min(pts.length - 1, Math.floor(lf.attachT * (pts.length - 1)));
  const anchor = pts[idx];
  const sway = Math.sin(time * 0.72) * 0.02 * anchor.t * 140;

  const len = lf.length * lfGrowth;
  const wid = lf.width * lfGrowth;
  const cosYaw = Math.cos(lf.yaw);
  const sinYaw = Math.sin(lf.yaw);
  const cosPitch = Math.cos(lf.pitch);
  const sinPitch = Math.sin(lf.pitch);

  const profile = Math.sin(Math.pow(u, 0.72) * Math.PI);
  const serration = 1 + (u > 0.14 && u < 0.94 ? Math.sin(u * Math.PI * 10) * 0.06 : 0);
  const halfW = wid * 0.5 * profile * serration;
  const archY = Math.pow(u, 1.35) * lf.arch * lfGrowth;
  const fold = Math.abs(v) * wid * 0.09 * Math.sin(u * Math.PI);
  const twistAngle = u * lf.twist;

  const lx = u * len * cosPitch;
  const ly0 = u * len * sinPitch + archY - fold;
  const lz0 = v * halfW;

  const ly = ly0 * Math.cos(twistAngle) - lz0 * Math.sin(twistAngle);
  const lz = ly0 * Math.sin(twistAngle) + lz0 * Math.cos(twistAngle);

  return {
    wx: anchor.x + sway + lx * cosYaw - lz * sinYaw,
    wy: headOffsetY + anchor.y + ly,
    wz: anchor.z + lx * sinYaw + lz * cosYaw,
    lfGrowth,
  };
}

/**
 * Draw glowing crystalline stem, thorns, and veined leaves using unified 3D camera.
 */
export function drawRoseStemAndLeaves(ctx, rose, growth, bloom, time, rotY, rotX, cx, cy, scale, headOffsetY = -124) {
  if (growth <= 0.005) return;

  const fov = 960;
  const sway = Math.sin(time * 0.72) * 0.02 * bloom;
  const pts = rose.stemPoints;
  const visibleCount = Math.max(2, Math.floor(growth * (pts.length - 1)) + 1);

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const leftEdge = [];
  const rightEdge = [];
  const centerLine = [];

  for (let i = 0; i < visibleCount; i++) {
    const p = pts[i];
    const stemSway = sway * p.t * 140;
    leftEdge.push(project3D(p.x - p.r + stemSway, headOffsetY + p.y, p.z, rotY, rotX, fov, cx, cy, scale));
    rightEdge.push(project3D(p.x + p.r + stemSway, headOffsetY + p.y, p.z, rotY, rotX, fov, cx, cy, scale));
    centerLine.push(project3D(p.x + stemSway, headOffsetY + p.y, p.z + p.r * 0.4, rotY, rotX, fov, cx, cy, scale));
  }

  ctx.beginPath();
  leftEdge.forEach((p, i) => (i === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
  for (let i = rightEdge.length - 1; i >= 0; i--) ctx.lineTo(rightEdge[i].sx, rightEdge[i].sy);
  ctx.closePath();
  ctx.fillStyle = "rgba(18, 30, 26, 0.36)";
  ctx.fill();

  for (let i = 0; i < visibleCount - 1; i++) {
    const t = i / (pts.length - 1);
    const fade = smoothstep(0.98, 0.65, t) * Math.min(1, growth * 1.4);
    const pinkMix = smoothstep(0.24, 0.0, t) * 0.58;
    const r = Math.round(lerp(185, 255, pinkMix));
    const g = Math.round(lerp(218, 120, pinkMix));
    const b = Math.round(lerp(204, 185, pinkMix));

    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.38 * fade})`;
    ctx.lineWidth = Math.max(0.55, 0.78 * scale);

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

  // Thorns
  for (const th of rose.thorns) {
    if (growth < th.t + 0.05) continue;
    const idx = Math.min(pts.length - 2, Math.floor(th.t * (pts.length - 1)));
    const p = pts[idx];
    const stemSway = sway * p.t * 140;
    const appear = smoothstep(th.t + 0.03, th.t + 0.16, growth);
    const b1 = project3D(p.x + th.side * p.r + stemSway, headOffsetY + p.y - 7, p.z, rotY, rotX, fov, cx, cy, scale);
    const b2 = project3D(p.x + th.side * p.r + stemSway, headOffsetY + p.y + 8, p.z, rotY, rotX, fov, cx, cy, scale);
    const tip = project3D(p.x + th.side * (p.r + th.size * appear) + stemSway, headOffsetY + p.y + 5 * appear, p.z + 2, rotY, rotX, fov, cx, cy, scale);

    ctx.strokeStyle = `rgba(210, 232, 222, ${0.55 * appear})`;
    ctx.lineWidth = Math.max(0.55, 0.8 * scale);
    ctx.beginPath();
    ctx.moveTo(b1.sx, b1.sy);
    ctx.lineTo(tip.sx, tip.sy);
    ctx.lineTo(b2.sx, b2.sy);
    ctx.stroke();
  }

  // Veined leaves
  const uSegs = 8;
  const vSegs = 4;
  rose.leaves.forEach((lf, leafIdx) => {
    const lfGrowth = smoothstep(lf.delay, clamp(lf.delay + 0.52, 0.3, 1.0), growth);
    if (lfGrowth <= 0.01) return;

    const leafGrid = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const row = [];
      for (let iv = 0; iv <= vSegs; iv++) {
        const v = (iv / vSegs) * 2 - 1;
        const wp = computeLeafWorldPoint(rose, leafIdx, u, v, growth, time, headOffsetY);
        row.push(project3D(wp.wx, wp.wy, wp.wz, rotY, rotX, fov, cx, cy, scale));
      }
      leafGrid.push(row);
    }

    ctx.beginPath();
    for (let iu = 0; iu <= uSegs; iu++) {
      const p = leafGrid[iu][0];
      if (iu === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    for (let iu = uSegs; iu >= 0; iu--) ctx.lineTo(leafGrid[iu][vSegs].sx, leafGrid[iu][vSegs].sy);
    ctx.closePath();
    ctx.fillStyle = `rgba(22, 38, 34, ${0.28 * lfGrowth})`;
    ctx.fill();

    ctx.strokeStyle = `rgba(182, 214, 200, ${0.28 * lfGrowth})`;
    ctx.lineWidth = Math.max(0.45, 0.62 * scale);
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

    ctx.strokeStyle = `rgba(222, 240, 232, ${0.56 * lfGrowth})`;
    ctx.lineWidth = Math.max(0.65, 0.9 * scale);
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
  });

  ctx.restore();
}

/**
 * Draw delicate luminous wireframe lattice & gossamer velvet backing for the 34 petals
 * so the rose looks breathtakingly sculpted while the multilingual words shine on top.
 */
export function drawRoseHeadWireframe(ctx, rose, alpha, bloom, time, rotY, rotX, cx, cy, scale, headOffsetY = -124) {
  if (alpha <= 0.005) return;
  const fov = 960;

  ctx.save();
  ctx.globalAlpha = alpha;

  const headScreen = project3D(0, headOffsetY - 12, 0, rotY, rotX, fov, cx, cy, scale);

  // Soft radiant pink-magenta aura behind the flower core
  const glowR = lerp(130, 275, bloom) * scale;
  const pulse = 0.93 + 0.07 * Math.sin(time * 1.4);
  const halo = ctx.createRadialGradient(headScreen.sx, headScreen.sy, 6 * scale, headScreen.sx, headScreen.sy, glowR * pulse);
  halo.addColorStop(0, `rgba(255, 58, 152, ${lerp(0.54, 0.44, bloom)})`);
  halo.addColorStop(0.36, `rgba(218, 22, 114, ${lerp(0.24, 0.22, bloom)})`);
  halo.addColorStop(0.72, "rgba(120, 8, 62, 0.08)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(headScreen.sx, headScreen.sy, glowR * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  // Calyx sepals
  ctx.strokeStyle = `rgba(195, 224, 210, ${0.42 * alpha})`;
  ctx.lineWidth = Math.max(0.55, 0.78 * scale);
  for (const sp of rose.sepals) {
    const tilt = lerp(sp.closedTilt, sp.openTilt, smoothstep(0.0, 0.8, bloom));
    const cosA = Math.cos(sp.angle);
    const sinA = Math.sin(sp.angle);
    const base = project3D(16 * cosA, headOffsetY + 22, 16 * sinA, rotY, rotX, fov, cx, cy, scale);
    const midL = project3D(
      (16 + sp.length * 0.45 * Math.sin(tilt)) * cosA - sp.width * 0.5 * sinA,
      headOffsetY + 22 - sp.length * 0.45 * Math.cos(tilt),
      (16 + sp.length * 0.45 * Math.sin(tilt)) * sinA + sp.width * 0.5 * cosA,
      rotY, rotX, fov, cx, cy, scale
    );
    const midR = project3D(
      (16 + sp.length * 0.45 * Math.sin(tilt)) * cosA + sp.width * 0.5 * sinA,
      headOffsetY + 22 - sp.length * 0.45 * Math.cos(tilt),
      (16 + sp.length * 0.45 * Math.sin(tilt)) * sinA - sp.width * 0.5 * cosA,
      rotY, rotX, fov, cx, cy, scale
    );
    const tip = project3D(
      (16 + sp.length * Math.sin(tilt)) * cosA,
      headOffsetY + 22 - sp.length * Math.cos(tilt),
      (16 + sp.length * Math.sin(tilt)) * sinA,
      rotY, rotX, fov, cx, cy, scale
    );

    ctx.beginPath();
    ctx.moveTo(base.sx, base.sy);
    ctx.lineTo(midL.sx, midL.sy);
    ctx.lineTo(tip.sx, tip.sy);
    ctx.lineTo(midR.sx, midR.sy);
    ctx.closePath();
    ctx.stroke();
  }

  // Project petals & sort back-to-front
  const projected = rose.petals.map((petal) => {
    const grid = [];
    for (let iv = 0; iv <= petal.vSegs; iv++) {
      const v = iv / petal.vSegs;
      const row = [];
      for (let iu = 0; iu <= petal.uSegs; iu++) {
        const u = (iu / petal.uSegs) * 2 - 1;
        const wp = computePetalWorldPoint(petal, u, v, bloom, time, headOffsetY);
        row.push(project3D(wp.wx, wp.wy, wp.wz, rotY, rotX, fov, cx, cy, scale));
      }
      grid.push(row);
    }
    const mid = grid[Math.floor(petal.vSegs / 2)][Math.floor(petal.uSegs / 2)];
    return { petal, grid, avgDepth: mid.depth };
  });
  projected.sort((a, b) => b.avgDepth - a.avgDepth);

  for (const item of projected) {
    const { petal, grid } = item;
    const vN = petal.vSegs;
    const uN = petal.uSegs;
    const coreWeight = 1 - petal.hueShift;

    // Subtle dark-magenta translucent fill to separate layers cleanly
    const basePt = grid[0][Math.floor(uN / 2)];
    const tipPt = grid[vN][Math.floor(uN / 2)];
    const fillGrad = ctx.createLinearGradient(basePt.sx, basePt.sy, tipPt.sx, tipPt.sy);
    fillGrad.addColorStop(0, `rgba(255, 28, 132, ${lerp(0.08, 0.22, coreWeight)})`);
    fillGrad.addColorStop(1, `rgba(255, 165, 212, ${lerp(0.02, 0.08, coreWeight)})`);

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

    // Whisper-fine wireframe lattice behind the glowing words
    ctx.strokeStyle = `rgba(255, ${Math.round(lerp(136, 76, coreWeight))}, ${Math.round(lerp(198, 165, coreWeight))}, ${lerp(0.16, 0.28, coreWeight)})`;
    ctx.lineWidth = Math.max(0.45, 0.58 * scale);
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
        if ((iv + iu) % 2 === 0) {
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(c.sx, c.sy);
        }
      }
    }
    ctx.stroke();

    // Delicate glowing outer petal rim tracing each layer clearly
    ctx.strokeStyle = `rgba(255, 224, 240, ${lerp(0.32, 0.56, petal.glow)})`;
    ctx.lineWidth = Math.max(0.6, 0.85 * scale);
    ctx.beginPath();
    for (let iv = 0; iv <= vN; iv++) {
      const p = grid[iv][0];
      if (iv === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    for (let iu = 1; iu <= uN; iu++) ctx.lineTo(grid[vN][iu].sx, grid[vN][iu].sy);
    for (let iv = vN - 1; iv >= 0; iv--) ctx.lineTo(grid[iv][uN].sx, grid[iv][uN].sy);
    ctx.stroke();
  }

  ctx.restore();
}
