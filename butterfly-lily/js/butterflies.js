// The butterflies: one point-cloud butterfly template and the behaviour that flies, lands and takes off.
import { TAU, mix3, rand, rnd, smooth } from '../../shared/engine/math.js';
import { landingSpots, packWeights } from '../../shared/kits/butterfly/buffers.js';
import CFG from './butterflies.config.js';
const PAL = CFG.palette;

function buildButterflyTemplate() {
  const forePts = [], hindPts = [], bodyPts = [];
  // Forewing + Hindwing points in butterfly local coords:
  // X > 0 = right wing, Y = forward/back along body, Z = up
  for (let i = 0; i < CFG.points.fore; i++) {
    const u = Math.pow(rand(), 0.75); // radial span 0 -> 1
    const v = rnd(-1, 1);             // chordwise -1 (back) -> +1 (leading edge)
    // Swallowtail upper forewing silhouette
    const chord = (1.0 - 0.55 * Math.pow(u, 1.4)) * Math.sin(Math.PI * Math.pow(u, 0.55));
    const x = 0.03 + u * 0.34;
    const y = v * chord * 0.16 + Math.pow(u, 1.2) * 0.11;
    const z = Math.sin(u * Math.PI) * 0.015;

    // Electric pink core -> violet mid-wing -> glowing cobalt blue border + white spots
    const dist = Math.hypot(u * 0.9, v * 0.65);
    let col = mix3( PAL.butterflyTemplatePink, PAL.butterflyTemplateViolet, smooth(0.25, 0.68, dist));
    col = mix3(col, PAL.butterflyTemplateBlue, smooth(0.58, 0.92, dist));
    // Dark velvet wing veins
    const vein = Math.abs(Math.sin(v * 14.0 + u * 4.0));
    if (vein > 0.94 && u > 0.2) col = mix3(col, PAL.butterflyTemplateDeepBlue, 0.75);
    // Bioluminescent white/cyan marginal dots
    if (dist > 0.84 && Math.sin(v * 26.0) > 0.78) col = PAL.butterflyTemplateWhite;

    forePts.push({ x, y, z, col, size: rnd(1.5, 2.7) });
  }

  for (let i = 0; i < CFG.points.hind; i++) {
    const u = Math.pow(rand(), 0.78);
    const v = rnd(-1, 1);
    const chord = Math.sin(Math.PI * Math.pow(u, 0.62)) * 0.85;
    const x = 0.025 + u * 0.25;
    const y = -0.06 + v * chord * 0.14 - u * 0.08;
    // Swallowtail tip extension
    const tail = (u > 0.65 && v < -0.55) ? (u - 0.65) * 0.32 : 0;
    const yFinal = y - tail;
    const z = -0.005;

    const dist = Math.hypot(u * 0.95, v * 0.75);
    let col = mix3( PAL.butterflyTemplateGreen, PAL.butterflyTemplatePink2, smooth(0.12, 0.45, dist));
    col = mix3(col, PAL.butterflyTemplateBlue2, smooth(0.52, 0.88, dist));
    if (tail > 0.02) col = PAL.butterflyTemplateBlue3;

    hindPts.push({ x, y: yFinal, z, col, size: rnd(1.4, 2.5) });
  }

  // Thorax, abdomen & glowing antennae
  for (let i = 0; i < CFG.points.body; i++) {
    const t = rnd(-1, 1);
    const rad = 0.022 * Math.sqrt(Math.max(0, 1 - t * t * 0.85));
    const th = rnd(0, TAU);
    bodyPts.push({
      x: Math.cos(th) * rad,
      y: t * 0.15,
      z: Math.sin(th) * rad,
      col: Math.abs(t) < 0.35 ? PAL.butterflyTemplateOrange : PAL.butterflyTemplateBlue4,
      size: 2.0
    });
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 28; k++) {
      const t = k / 27;
      bodyPts.push({
        x: side * (0.01 + t * t * 0.065),
        y: 0.14 + t * 0.13,
        z: 0.015 + t * 0.055,
        col: t > 0.82 ? PAL.butterflyTemplateCyan : PAL.butterflyTemplatePink3,
        size: t > 0.82 ? 2.4 : 1.5
      });
    }
  }
  return { forePts, hindPts, bodyPts };
}

export function createButterflies() {
  const BFLY_TPL = buildButterflyTemplate();
  for (const arr of [BFLY_TPL.forePts, BFLY_TPL.hindPts, BFLY_TPL.bodyPts]) for (const p of arr) p.wp = packWeights(p.col.w);   // palette weights, packed once
  const POINTS_PER_BFLY = (BFLY_TPL.forePts.length * 2) + (BFLY_TPL.hindPts.length * 2) + BFLY_TPL.bodyPts.length;

  // Create 5 Autonomous Interactive Butterflies
  const N_BFLIES = CFG.count;
  const butterflies = [];
  for (let i = 0; i < N_BFLIES; i++) {
    const startSpot = i < 2 && landingSpots[i * 2] ? landingSpots[i * 2] : null;
    if (startSpot) startSpot.occupied = true;
    butterflies.push({
      id: i,
      pos: startSpot ? [...startSpot.pos] : [rnd(-1.6, 1.6), rnd(-1.1, 1.5), rnd(0.4, 1.4)],
      vel: [0, 0, 0],
      target: [rnd(-1.4, 1.4), rnd(-1.0, 1.4), rnd(0.4, 1.3)],
      yaw: rnd(0, TAU),
      pitch: 0.35,
      state: startSpot ? 'perched' : 'flying', // 'flying' | 'approaching' | 'perched'
      spot: startSpot,
      stateTimer: rnd(2.5, 6.5),
      flapPhase: rnd(0, TAU),
      scale: rnd(0.86, 1.18),
      orbitBias: (i % 2 === 0 ? 1 : -1) * rnd(0.5, 1.2)
    });
  }

  const BFLY_ARR = new Float32Array(N_BFLIES * POINTS_PER_BFLY * 19);

  function updateButterflies(dt, elapsed) {
    let ptr = 0;

    for (const b of butterflies) {
      b.stateTimer -= dt;

      if (b.state === 'perched') {
        // Gently breathe / slowly open & close wings while resting on a lily petal
        b.flapPhase += dt * 2.1;
        if (b.spot) {
          b.pos[0] = b.spot.pos[0] + b.spot.normal[0] * 0.03;
          b.pos[1] = b.spot.pos[1] + b.spot.normal[1] * 0.03;
          b.pos[2] = b.spot.pos[2] + b.spot.normal[2] * 0.03;
        }
        if (b.stateTimer <= 0) {
          if (b.spot) { b.spot.occupied = false; b.spot = null; }
          b.state = 'flying';
          b.stateTimer = rnd(4.0, 8.0);
          b.target = [rnd(-1.7, 1.7), rnd(-1.2, 1.6), rnd(0.45, 1.55)];
        }
      } else {
        // Rapid graceful flutter while airborne
        b.flapPhase += dt * (b.state === 'approaching' ? 16.5 : 13.5);

        if (b.state === 'flying' && b.stateTimer <= 0) {
          // Pick an unoccupied petal perch to land on
          const freeSpots = landingSpots.filter(s => !s.occupied);
          if (freeSpots.length > 0 && rand() < 0.72) {
            const chosen = freeSpots[rand() * freeSpots.length | 0];
            chosen.occupied = true;
            b.spot = chosen;
            b.state = 'approaching';
            b.stateTimer = 7.0;
          } else {
            b.target = [rnd(-1.75, 1.75), rnd(-1.25, 1.65), rnd(0.45, 1.55)];
            b.stateTimer = rnd(2.2, 4.5);
          }
        }

        const goal = b.state === 'approaching' && b.spot ? b.spot.pos : b.target;
        const dx = goal[0] - b.pos[0];
        const dy = goal[1] - b.pos[1];
        const dz = goal[2] - b.pos[2];
        const dist = Math.hypot(dx, dy, dz) || 0.001;

        if (b.state === 'approaching' && dist < 0.09) {
          b.state = 'perched';
          b.stateTimer = rnd(4.5, 9.0);
        } else if (b.state === 'flying' && dist < 0.25) {
          b.target = [
            Math.cos(elapsed * 0.6 + b.id * 2.1) * rnd(0.9, 1.85),
            Math.sin(elapsed * 0.5 + b.id * 1.7) * rnd(0.8, 1.55),
            rnd(0.45, 1.50)
          ];
        }

        const speed = b.state === 'approaching' ? Math.min(1.15, 0.35 + dist * 0.9) : 1.05;
        const flutterY = Math.sin(b.flapPhase) * 0.14;
        const desiredVx = (dx / dist) * speed + Math.cos(elapsed * 1.9 + b.id) * 0.22 * b.orbitBias;
        const desiredVy = (dy / dist) * speed + flutterY;
        const desiredVz = (dz / dist) * speed + Math.sin(elapsed * 1.6 + b.id) * 0.18;

        b.vel[0] += (desiredVx - b.vel[0]) * Math.min(1, dt * 3.4);
        b.vel[1] += (desiredVy - b.vel[1]) * Math.min(1, dt * 3.4);
        b.vel[2] += (desiredVz - b.vel[2]) * Math.min(1, dt * 3.4);

        b.pos[0] += b.vel[0] * dt;
        b.pos[1] += b.vel[1] * dt;
        b.pos[2] += b.vel[2] * dt;

        const targetYaw = Math.atan2(-b.vel[0], b.vel[1]);
        let diffYaw = targetYaw - b.yaw;
        while (diffYaw > Math.PI) diffYaw -= TAU;
        while (diffYaw < -Math.PI) diffYaw += TAU;
        b.yaw += diffYaw * Math.min(1, dt * 5.0);
      }

      // Wing flap angle: wide strokes in flight, slow gentle fanning when perched
      const flapAngle = b.state === 'perched'
        ? 0.28 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(b.flapPhase), 1.6)
        : Math.sin(b.flapPhase) * 0.92;
      const hindFlap = flapAngle * 0.88 - 0.08;

      const cy = Math.cos(b.yaw), sy = Math.sin(b.yaw);
      const cp = Math.cos(b.pitch), sp = Math.sin(b.pitch);
      const sc = b.scale;

      const writePt = (lx, ly, lz, col, sz, wp) => {
        // Scale -> Pitch around X -> Yaw around Z -> Translate to world
        const sx = lx * sc, sy0 = ly * sc, sz0 = lz * sc;
        const py = sy0 * cp - sz0 * sp;
        const pz = sy0 * sp + sz0 * cp;
        const wx = b.pos[0] + (sx * cy - py * sy);
        const wy = b.pos[1] + (sx * sy + py * cy);
        const wz = b.pos[2] + pz;

        BFLY_ARR[ptr++] = wx;
        BFLY_ARR[ptr++] = wy;
        BFLY_ARR[ptr++] = wz;
        BFLY_ARR[ptr++] = col[0];
        BFLY_ARR[ptr++] = col[1];
        BFLY_ARR[ptr++] = col[2];
        BFLY_ARR[ptr++] = 0;
        BFLY_ARR[ptr++] = 0;
        BFLY_ARR[ptr++] = 0;
        BFLY_ARR[ptr++] = sz;
        BFLY_ARR[ptr++] = 1.0;
        for (let k = 0; k < 8; k++) BFLY_ARR[ptr++] = wp[k];
      };

      const cf = Math.cos(flapAngle), sf = Math.sin(flapAngle);
      for (let i = 0; i < BFLY_TPL.forePts.length; i++) {
        const p = BFLY_TPL.forePts[i];
        const rx = p.x * cf - p.z * sf;
        const rz = p.x * sf + p.z * cf;
        writePt(rx, p.y, rz, p.col, p.size, p.wp);
        writePt(-rx, p.y, rz, p.col, p.size, p.wp);
      }

      const ch = Math.cos(hindFlap), sh = Math.sin(hindFlap);
      for (let i = 0; i < BFLY_TPL.hindPts.length; i++) {
        const p = BFLY_TPL.hindPts[i];
        const rx = p.x * ch - p.z * sh;
        const rz = p.x * sh + p.z * ch;
        writePt(rx, p.y, rz, p.col, p.size, p.wp);
        writePt(-rx, p.y, rz, p.col, p.size, p.wp);
      }

      for (let i = 0; i < BFLY_TPL.bodyPts.length; i++) {
        const p = BFLY_TPL.bodyPts[i];
        writePt(p.x, p.y, p.z, p.col, p.size, p.wp);
      }
    }
  }

  return { butterflies, N_BFLIES, BFLY_ARR, BFLY_TPL, update: updateButterflies };
}
