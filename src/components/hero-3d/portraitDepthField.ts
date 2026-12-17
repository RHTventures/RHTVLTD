/**
 * Pure mathematical 2.5D depth-map synthesizer & critically-damped synchronized
 * hover-parallax spring kinematics for the RHT Ventures hero canvas.
 *
 * Powers the Piven-Ilya-inspired 3D cursor-depth hero portrait paired in exact
 * physical lockstep with the 3D RHT emblem, twin optical rings, and camera rig.
 *
 * Zero DOM/WebGL side effects — 100% deterministic and unit-tested under node:test.
 */

export interface HoverSpringState {
  /** Smoothly spring-damped normalized pointer X in [-1, 1] */
  x: number;
  /** Smoothly spring-damped normalized pointer Y in [-1, 1] */
  y: number;
  /** Instantaneous normalized spring velocity X (units/sec) */
  vx: number;
  /** Instantaneous normalized spring velocity Y (units/sec) */
  vy: number;
  /** Smoothly damped [0..1] drag blend (0 = free cursor look-at, 1 = grabbed) */
  dragBlend?: number;
}

export interface SyncedHoverInput {
  /** Raw target normalized pointer X in [-1, 1] */
  targetX: number;
  /** Raw target normalized pointer Y in [-1, 1] */
  targetY: number;
  /** Frame delta time in seconds */
  dtSec: number;
  /** True while the user is actively dragging the 3D emblem */
  isDragging: boolean;
  /** True once the hero has been idle >= ORBIT_IDLE_RESET_SEC */
  isFrontRest: boolean;
  /** True when prefers-reduced-motion is enabled */
  prefersReducedMotion: boolean;
  /** Viewport aspect ratio (width / height) for accurate 3D perspective cursor look-at */
  aspectRatio?: number;
}

export interface SyncedHoverFrame {
  nextState: HoverSpringState;
  /** Normalized cursor-parallax coordinates driving atmospheric layers */
  portraitParallaxX: number;
  portraitParallaxY: number;
  /** Synchronized 3D plane perspective tilt & roll (radians) */
  portraitTiltYaw: number;
  portraitTiltPitch: number;
  portraitTiltRoll: number;
  /** Subtle normalized velocity boost for micro-focus & specular sheen */
  velocityEnergy: number;
  /** True 3D cursor look-at rotational offsets for the emblem (radians) */
  logoYawOffset: number;
  logoPitchOffset: number;
  logoRollOffset: number;
  /** Synchronized 3D foreground logo magnetic translational drift (world units) */
  logoShiftX: number;
  logoShiftY: number;
  /** Synchronized 3D camera parallax shift (world units) */
  cameraShiftX: number;
  cameraShiftY: number;
  /** Synchronized mid-depth tilt for the twin orbital optical rings (radians) */
  ringTiltYaw: number;
  ringTiltPitch: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Polynomial smooth-max for tear-free continuous 3D depth transitions. */
function smax(a: number, b: number, k = 0.085): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
}

/** Smooth rotated/axis-aligned Gaussian ellipsoid depth bump. */
function depthEllipsoid(
  u: number,
  v: number,
  cu: number,
  cv: number,
  ru: number,
  rv: number,
  peak: number,
  angleRad = 0
): number {
  const du = u - cu;
  const dv = v - cv;
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  const lu = (du * c + dv * s) / Math.max(1e-4, ru);
  const lv = (-du * s + dv * c) / Math.max(1e-4, rv);
  const d2 = lu * lu + lv * lv;
  return peak * Math.exp(-d2 * 1.42);
}

/**
 * Samples the continuous normalized 3D depth relief [0 = far wall, 1 = closest foreground]
 * calibrated to Executive_Lounge_Portrait_984db68d.png (16:9 wide portrait, UV origin bottom-left).
 */
export function samplePortraitDepthAt(u: number, v: number): number {
  const nu = clamp(u, 0, 1);
  const nv = clamp(v, 0, 1);

  // Far room backdrop (sunlit curtain left, matte studio wall behind subject) + floor recession
  let depth = 0.09 + 0.11 * (1 - smoothstep(0.05, 0.72, nv));

  // Midground lounge sofa (left flank)
  const sofa = depthEllipsoid(nu, nv, 0.20, 0.30, 0.27, 0.26, 0.46, 0.04);
  depth = smax(depth, sofa, 0.11);

  // Midground tropical palm foliage & glowing mushroom lamp (right flank)
  const palm = depthEllipsoid(nu, nv, 0.87, 0.68, 0.18, 0.30, 0.44, -0.18);
  const lamp = depthEllipsoid(nu, nv, 0.92, 0.48, 0.11, 0.16, 0.54, 0);
  depth = smax(depth, palm, 0.10);
  depth = smax(depth, lamp, 0.09);

  // Foreground side table & laptop (lower right)
  const laptopTable = depthEllipsoid(nu, nv, 0.84, 0.22, 0.16, 0.18, 0.76, -0.06);
  depth = smax(depth, laptopTable, 0.08);

  // Hero subject: seated founder (highest foreground relief for dramatic 3D separation)
  const head = depthEllipsoid(nu, nv, 0.562, 0.79, 0.082, 0.135, 0.96, -0.08);
  const neckCollar = depthEllipsoid(nu, nv, 0.575, 0.66, 0.078, 0.085, 0.91, 0);
  const torsoBlazer = depthEllipsoid(nu, nv, 0.585, 0.46, 0.165, 0.235, 0.92, -0.10);
  const raisedArm = depthEllipsoid(nu, nv, 0.482, 0.54, 0.075, 0.135, 0.94, 0.42);
  const crossedKnee = depthEllipsoid(nu, nv, 0.455, 0.34, 0.145, 0.14, 0.99, 0.28);
  const lowerLeg = depthEllipsoid(nu, nv, 0.355, 0.22, 0.135, 0.085, 0.92, 0.56);
  const shoe = depthEllipsoid(nu, nv, 0.245, 0.115, 0.085, 0.065, 0.88, 0.32);
  const chairSeat = depthEllipsoid(nu, nv, 0.545, 0.14, 0.16, 0.17, 0.84, 0.04);

  let subject = smax(head, neckCollar, 0.07);
  subject = smax(subject, torsoBlazer, 0.08);
  subject = smax(subject, raisedArm, 0.07);
  subject = smax(subject, crossedKnee, 0.075);
  subject = smax(subject, lowerLeg, 0.07);
  subject = smax(subject, shoe, 0.06);
  subject = smax(subject, chairSeat, 0.08);

  depth = smax(depth, subject, 0.065);
  return clamp(depth, 0, 1);
}

/**
 * Generates a linear RGBA Uint8Array depth texture buffer (ready for THREE.DataTexture)
 * where R = G = B = quantized 3D depth [0..255] and A = 255.
 */
export function buildPortraitDepthBuffer(width = 160, height = 90): Uint8Array {
  const safeW = Math.max(8, Math.round(width));
  const safeH = Math.max(8, Math.round(height));
  const data = new Uint8Array(safeW * safeH * 4);

  for (let row = 0; row < safeH; row++) {
    const v = (row + 0.5) / safeH;
    for (let col = 0; col < safeW; col++) {
      const u = (col + 0.5) / safeW;
      const depth = samplePortraitDepthAt(u, v);
      const byteVal = Math.round(clamp(depth, 0, 1) * 255);
      const idx = (row * safeW + col) * 4;
      data[idx] = byteVal;
      data[idx + 1] = byteVal;
      data[idx + 2] = byteVal;
      data[idx + 3] = 255;
    }
  }

  return data;
}

/**
 * Computes true 3D perspective look-at Euler angles (yaw around +Y, pitch around +X)
 * so the +Z front face of the 3D RHT emblem aims directly toward the cursor's
 * virtual 3D focal point in front of the shield.
 */
export function computeCursorLookAtAngles(
  nx: number,
  ny: number,
  aspectRatio = 16 / 9
): { yaw: number; pitch: number } {
  const clampedX = clamp(nx, -1, 1);
  const clampedY = clamp(ny, -1, 1);
  const safeAspect = clamp(aspectRatio, 0.55, 2.15);

  // Perspective half-height at z = 0 for camera fov = 33°, z = 7.45
  const frustumHalfH = 2.207;
  const cursorPlaneZ = 3.15;
  const worldX = clampedX * Math.min(3.6, frustumHalfH * safeAspect) * 0.84;
  const worldY = clampedY * frustumHalfH * 0.88;

  const yaw = clamp(Math.atan2(worldX, cursorPlaneZ), -0.60, 0.60);
  const pitch = clamp(-Math.atan2(worldY, cursorPlaneZ), -0.44, 0.44);
  return { yaw: yaw || 0, pitch: pitch || 0 };
}

export function createInitialHoverSpringState(): HoverSpringState {
  return { x: 0, y: 0, vx: 0, vy: 0, dragBlend: 0 };
}

/**
 * Steps a critically-damped second-order spring shared across the hero's
 * 3D RHT emblem look-at gaze, twin optical rings, and camera rig.
 *
 * Uses a continuous dragBlend damper so grabbing or releasing the 3D emblem
 * never introduces any single-frame jump in rotation, position, rings, or camera.
 */
export function stepSyncedHoverRig(
  state: HoverSpringState,
  input: SyncedHoverInput
): SyncedHoverFrame {
  const dt = clamp(input.dtSec, 0, 0.05);

  if (input.prefersReducedMotion) {
    return {
      nextState: { x: 0, y: 0, vx: 0, vy: 0, dragBlend: 0 },
      portraitParallaxX: 0,
      portraitParallaxY: 0,
      portraitTiltYaw: 0,
      portraitTiltPitch: 0,
      portraitTiltRoll: 0,
      velocityEnergy: 0,
      logoYawOffset: 0,
      logoPitchOffset: 0,
      logoRollOffset: 0,
      logoShiftX: 0,
      logoShiftY: 0,
      cameraShiftX: 0,
      cameraShiftY: 0,
      ringTiltYaw: 0,
      ringTiltPitch: 0,
    };
  }

  // Smoothly recenter the hover spring during 3s idle front-rest
  const tx = input.isFrontRest ? 0 : clamp(input.targetX, -1, 1);
  const ty = input.isFrontRest ? 0 : clamp(input.targetY, -1, 1);

  // Second-order critically-damped spring (zeta = 1.0 -> silky cursor look-at with zero overshoot)
  const omega = input.isFrontRest ? 4.4 : 7.4;
  const damping = 2.0 * omega;

  const ax = (tx - state.x) * (omega * omega) - state.vx * damping;
  const ay = (ty - state.y) * (omega * omega) - state.vy * damping;

  const vx = clamp(state.vx + ax * dt, -7, 7);
  const vy = clamp(state.vy + ay * dt, -7, 7);
  const x = clamp(state.x + vx * dt, -1.15, 1.15);
  const y = clamp(state.y + vy * dt, -1.15, 1.15);

  // Continuous drag attenuation blend (eliminates any abrupt teleport on grab/release)
  const prevDragBlend = clamp(state.dragBlend ?? 0, 0, 1);
  const targetDragBlend = input.isDragging ? 1 : 0;
  const dragBlendFactor = 1 - Math.exp(-5.8 * dt);
  const dragBlend = prevDragBlend + (targetDragBlend - prevDragBlend) * dragBlendFactor;

  const nextState: HoverSpringState = { x, y, vx, vy, dragBlend };
  const dragAtten = 1 - dragBlend * 0.82;
  const speedMag = Math.hypot(vx, vy);
  const velocityEnergy = clamp(speedMag / 2.2, 0, 1) * dragAtten;

  const look = computeCursorLookAtAngles(x, y, input.aspectRatio ?? 16 / 9);
  const logoYawOffset = look.yaw;
  const logoPitchOffset = look.pitch;
  const logoRollOffset = (-x * 0.072 - vx * 0.020) * dragAtten;

  return {
    nextState,
    portraitParallaxX: x * dragAtten,
    portraitParallaxY: y * dragAtten,
    portraitTiltYaw: logoYawOffset * dragAtten,
    portraitTiltPitch: logoPitchOffset * dragAtten,
    portraitTiltRoll: logoRollOffset,
    velocityEnergy,
    logoYawOffset,
    logoPitchOffset,
    logoRollOffset,
    logoShiftX: x * 0.165 * dragAtten,
    logoShiftY: y * 0.098 * dragAtten,
    cameraShiftX: x * 0.36 * dragAtten,
    cameraShiftY: y * 0.20 * dragAtten,
    ringTiltYaw: x * 0.145 * dragAtten,
    ringTiltPitch: -y * 0.098 * dragAtten,
  };
}
