import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPortraitDepthBuffer,
  computeCursorLookAtAngles,
  createInitialHoverSpringState,
  samplePortraitDepthAt,
  stepSyncedHoverRig,
} from './portraitDepthField';

test('portrait depth field separates foreground founder cleanly above midground sofa and far background wall', () => {
  const founderHead = samplePortraitDepthAt(0.562, 0.79);
  const founderTorso = samplePortraitDepthAt(0.585, 0.46);
  const founderKnee = samplePortraitDepthAt(0.455, 0.34);
  const sofaMidground = samplePortraitDepthAt(0.20, 0.30);
  const farCurtainWall = samplePortraitDepthAt(0.14, 0.84);
  const farBackWall = samplePortraitDepthAt(0.36, 0.85);

  assert.ok(founderHead > 0.88, `expected high foreground depth on head, got ${founderHead}`);
  assert.ok(founderTorso > 0.85, `expected high foreground depth on torso, got ${founderTorso}`);
  assert.ok(founderKnee > 0.90, `expected closest foreground depth on crossed knee, got ${founderKnee}`);
  assert.ok(sofaMidground > 0.35 && sofaMidground < 0.65, `expected midground depth on sofa, got ${sofaMidground}`);
  assert.ok(farCurtainWall < 0.22, `expected low background depth on far curtain, got ${farCurtainWall}`);
  assert.ok(farBackWall < 0.26, `expected low background depth on far wall, got ${farBackWall}`);

  // Strict 3D layer separation: foreground > midground > far background
  assert.ok(founderHead - sofaMidground > 0.35);
  assert.ok(sofaMidground - farCurtainWall > 0.20);
});

test('buildPortraitDepthBuffer generates valid normalized RGBA byte buffer with smooth transitions', () => {
  const width = 64;
  const height = 36;
  const buf = buildPortraitDepthBuffer(width, height);
  assert.equal(buf.length, width * height * 4);

  let minVal = 255;
  let maxVal = 0;
  let maxStep = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = buf[idx];
      assert.equal(buf[idx + 1], r);
      assert.equal(buf[idx + 2], r);
      assert.equal(buf[idx + 3], 255);
      if (r < minVal) minVal = r;
      if (r > maxVal) maxVal = r;
      if (x > 0) {
        const prev = buf[(y * width + (x - 1)) * 4];
        maxStep = Math.max(maxStep, Math.abs(r - prev));
      }
    }
  }

  assert.ok(maxVal > 225, `expected strong foreground peak byte, got ${maxVal}`);
  assert.ok(minVal < 45, `expected deep background trough byte, got ${minVal}`);
  assert.ok(maxStep < 55, `expected tear-free continuous depth gradient, got maxStep=${maxStep}`);
});

test('stepSyncedHoverRig drives smooth critically-damped synchronized parallax across portrait, logo, camera, and rings', () => {
  let state = createInitialHoverSpringState();
  let frame = stepSyncedHoverRig(state, {
    targetX: 0.85,
    targetY: -0.5,
    dtSec: 0.016,
    isDragging: false,
    isFrontRest: false,
    prefersReducedMotion: false,
  });

  // Simulate ~0.8 seconds of smooth hover tracking
  for (let i = 0; i < 50; i++) {
    frame = stepSyncedHoverRig(frame.nextState, {
      targetX: 0.85,
      targetY: -0.5,
      dtSec: 0.016,
      isDragging: false,
      isFrontRest: false,
      prefersReducedMotion: false,
    });
  }

  // Converges smoothly without wild overshoot
  assert.ok(frame.portraitParallaxX > 0.78 && frame.portraitParallaxX <= 0.88);
  assert.ok(frame.portraitParallaxY < -0.44 && frame.portraitParallaxY >= -0.52);

  // 3D logo yaw/pitch/shift, camera shift, rings, and zoomed portrait tilt all track in unified directional lockstep
  assert.ok(frame.logoYawOffset > 0.28);
  assert.ok(frame.logoPitchOffset > 0.10);
  assert.ok(frame.logoShiftX > 0.10);
  assert.ok(frame.cameraShiftX > 0.22);
  assert.ok(frame.ringTiltYaw > 0.08);
  assert.ok(frame.portraitTiltYaw > 0.28);
  assert.ok(frame.portraitTiltPitch > 0.10);
  assert.ok(Math.abs(frame.portraitTiltRoll) > 0.03);

  // Recenter smoothly during idle front-rest
  state = frame.nextState;
  for (let i = 0; i < 120; i++) {
    frame = stepSyncedHoverRig(state, {
      targetX: 0.85,
      targetY: -0.5,
      dtSec: 0.016,
      isDragging: false,
      isFrontRest: true,
      prefersReducedMotion: false,
    });
    state = frame.nextState;
  }

  assert.ok(Math.abs(frame.portraitParallaxX) < 0.01);
  assert.ok(Math.abs(frame.portraitTiltYaw) < 0.01);
  assert.ok(Math.abs(frame.portraitTiltPitch) < 0.01);
  assert.ok(Math.abs(frame.logoYawOffset) < 0.01);
  assert.ok(Math.abs(frame.logoShiftX) < 0.01);
  assert.ok(Math.abs(frame.cameraShiftX) < 0.01);
});

test('stepSyncedHoverRig respects prefers-reduced-motion by returning zero parallax offsets', () => {
  const frame = stepSyncedHoverRig(
    { x: 0.5, y: -0.4, vx: 1.2, vy: -0.8 },
    {
      targetX: 1,
      targetY: 1,
      dtSec: 0.016,
      isDragging: false,
      isFrontRest: false,
      prefersReducedMotion: true,
    }
  );

  assert.equal(frame.portraitParallaxX, 0);
  assert.equal(frame.portraitParallaxY, 0);
  assert.equal(frame.portraitTiltYaw, 0);
  assert.equal(frame.portraitTiltPitch, 0);
  assert.equal(frame.portraitTiltRoll, 0);
  assert.equal(frame.logoYawOffset, 0);
  assert.equal(frame.logoShiftX, 0);
  assert.equal(frame.cameraShiftX, 0);
});

test('computeCursorLookAtAngles aims front face directly at cursor across all screen quadrants', () => {
  const center = computeCursorLookAtAngles(0, 0, 16 / 9);
  assert.equal(center.yaw, 0);
  assert.equal(center.pitch, 0);

  // Top-right cursor -> positive yaw (turns right) and negative pitch (tilts up)
  const topRight = computeCursorLookAtAngles(0.85, 0.85, 16 / 9);
  assert.ok(topRight.yaw > 0.38 && topRight.yaw <= 0.60, `expected right gaze yaw, got ${topRight.yaw}`);
  assert.ok(topRight.pitch < -0.25 && topRight.pitch >= -0.44, `expected upward gaze pitch, got ${topRight.pitch}`);

  // Bottom-left cursor -> negative yaw (turns left) and positive pitch (tilts down)
  const bottomLeft = computeCursorLookAtAngles(-0.85, -0.85, 16 / 9);
  assert.ok(bottomLeft.yaw < -0.38 && bottomLeft.yaw >= -0.60, `expected left gaze yaw, got ${bottomLeft.yaw}`);
  assert.ok(bottomLeft.pitch > 0.25 && bottomLeft.pitch <= 0.44, `expected downward gaze pitch, got ${bottomLeft.pitch}`);
});

test('stepSyncedHoverRig blends drag attenuation continuously without any single-frame jump on grab or release', () => {
  let state = createInitialHoverSpringState();
  let beforeGrab = stepSyncedHoverRig(state, {
    targetX: 0.9,
    targetY: 0.6,
    dtSec: 0.016,
    isDragging: false,
    isFrontRest: false,
    prefersReducedMotion: false,
    aspectRatio: 16 / 9,
  });
  for (let i = 0; i < 60; i++) {
    beforeGrab = stepSyncedHoverRig(beforeGrab.nextState, {
      targetX: 0.9,
      targetY: 0.6,
      dtSec: 0.016,
      isDragging: false,
      isFrontRest: false,
      prefersReducedMotion: false,
      aspectRatio: 16 / 9,
    });
  }

  // First frame after pointerdown (grab) must NOT jump abruptly
  const grabFrame = stepSyncedHoverRig(beforeGrab.nextState, {
    targetX: 0.9,
    targetY: 0.6,
    dtSec: 0.016,
    isDragging: true,
    isFrontRest: false,
    prefersReducedMotion: false,
    aspectRatio: 16 / 9,
  });

  assert.ok(
    Math.abs(grabFrame.logoShiftX - beforeGrab.logoShiftX) < 0.02,
    `logoShiftX jumped too much on grab: ${beforeGrab.logoShiftX} -> ${grabFrame.logoShiftX}`
  );
  assert.ok(
    Math.abs(grabFrame.cameraShiftX - beforeGrab.cameraShiftX) < 0.04,
    `cameraShiftX jumped too much on grab: ${beforeGrab.cameraShiftX} -> ${grabFrame.cameraShiftX}`
  );
  assert.ok(
    Math.abs(grabFrame.ringTiltYaw - beforeGrab.ringTiltYaw) < 0.02,
    `ringTiltYaw jumped too much on grab: ${beforeGrab.ringTiltYaw} -> ${grabFrame.ringTiltYaw}`
  );
});
