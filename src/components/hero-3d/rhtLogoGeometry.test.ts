import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HEX_SHIELD_STATIONS,
  ORBIT_IDLE_RESET_SEC,
  RHT_MONOGRAM_CONTOURS,
  applyOrbitDragDelta,
  beginOrbitDrag,
  buildFacetedHexShieldMeshData,
  buildOuterVChevronMeshData,
  computeContourBounds,
  computeLumeaOrbitRingSpecs,
  computeRhtLogoPose,
  createInitialOrbitDragState,
  endOrbitDrag,
  hexToLinearRgb,
  projectOrbitRingVerticalBounds,
  resetOrbitStateToDefault,
  shouldAutoResetOrbit,
  signedPolygonArea,
} from './rhtLogoGeometry';

test('double-sided faceted hexagonal shield builds symmetric sleek front/back manifold triangles', () => {
  const shield = buildFacetedHexShieldMeshData(HEX_SHIELD_STATIONS);
  assert.ok(shield.triangleCount >= 140, `expected >= 140 double-sided triangles, got ${shield.triangleCount}`);
  assert.equal(shield.positions.length, shield.triangleCount * 9);
  assert.equal(shield.normals.length, shield.triangleCount * 9);
  assert.equal(shield.colors.length, shield.triangleCount * 9);

  // Exact horizontal (X) and front-to-back (Z) symmetry for 360° inspection
  assert.ok(Math.abs(shield.bounds.minX + shield.bounds.maxX) < 0.02);
  assert.ok(Math.abs(shield.bounds.minZ + shield.bounds.maxZ) < 0.005, 'expected symmetric double-sided Z profile');
  // Sleek profile depth (around 0.33 total thickness)
  assert.ok(shield.bounds.maxZ >= 0.15 && shield.bounds.maxZ <= 0.20);
  // Strictly excludes bottom "VENTURES" wordmark
  assert.ok(shield.bounds.minY >= -1.05);
});

test('double-sided outer dual-tone V chevron wings meet cleanly at bottom dagger apex with symmetric Z crests', () => {
  const { leftWing, rightWing } = buildOuterVChevronMeshData();
  assert.ok(leftWing.triangleCount >= 28);
  assert.ok(rightWing.triangleCount >= 28);

  assert.ok(leftWing.bounds.maxX <= 1e-6);
  assert.ok(rightWing.bounds.minX >= -1e-6);
  assert.ok(Math.abs(leftWing.bounds.minZ + leftWing.bounds.maxZ) < 0.005);
  assert.ok(Math.abs(rightWing.bounds.minZ + rightWing.bounds.maxZ) < 0.005);

  assert.ok(Math.abs(leftWing.bounds.minY - rightWing.bounds.minY) < 1e-4);
  assert.ok(leftWing.bounds.minY < -1.10 && leftWing.bounds.minY > -1.20);
});

test('RHT monogram and inner titanium bezel contours have proper winding and clean cavity clearance', () => {
  assert.ok(signedPolygonArea(RHT_MONOGRAM_CONTOURS.rWithInnerVOuter) > 0.25);
  assert.ok(signedPolygonArea(RHT_MONOGRAM_CONTOURS.rCounterHole) < -0.02);
  assert.ok(signedPolygonArea(RHT_MONOGRAM_CONTOURS.hLetter) > 0.15);
  assert.ok(signedPolygonArea(RHT_MONOGRAM_CONTOURS.tLetter) > 0.12);
  assert.ok(signedPolygonArea(RHT_MONOGRAM_CONTOURS.innerCoreBackplate) > 2.0);
  assert.ok(signedPolygonArea(RHT_MONOGRAM_CONTOURS.innerBezelOuter) > 2.0);
  assert.ok(signedPolygonArea(RHT_MONOGRAM_CONTOURS.innerBezelHole) < -1.8);

  const rBounds = computeContourBounds(RHT_MONOGRAM_CONTOURS.rWithInnerVOuter);
  const hBounds = computeContourBounds(RHT_MONOGRAM_CONTOURS.hLetter);
  const tBounds = computeContourBounds(RHT_MONOGRAM_CONTOURS.tLetter);

  assert.ok(tBounds.minX - hBounds.maxX >= 0.04);
  assert.ok(hBounds.minX > -0.19);
  assert.ok(rBounds.minY > -0.75 && rBounds.minY < -0.66);
  assert.ok(rBounds.minX > -0.86 && tBounds.maxX < 0.86);
});

test('cursor-hold drag supports unbounded 360+ degree horizontal rotation and decays smoothly on release', () => {
  let orbit = createInitialOrbitDragState();

  // Simulate dragging across 640px horizontally (> 2*PI = full 360° spin!)
  for (let i = 0; i < 32; i++) {
    orbit = applyOrbitDragDelta(orbit, 20, 4, 0.016);
  }
  assert.equal(orbit.isDragging, true);
  assert.ok(orbit.targetSpinYaw > Math.PI * 2, `expected full 360°+ yaw rotation, got ${orbit.targetSpinYaw}`);
  assert.ok(orbit.targetSpinPitch <= 1.18 && orbit.targetSpinPitch >= -1.18);
  assert.ok(orbit.velYaw > 2, 'dragging should build angular momentum for silky release coast');

  // Release pointer and advance several frames: momentum coasts smoothly and decays
  orbit = { ...orbit, isDragging: false };
  const releaseYaw = orbit.targetSpinYaw;
  let pose = computeRhtLogoPose({
    elapsedSec: 1.0,
    dtSec: 0.016,
    pointerX: 0,
    pointerY: 0,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: 0,
    currentPitch: 0,
    currentRoll: 0,
    currentFloatY: 0,
    orbit,
  });

  for (let f = 0; f < 40; f++) {
    pose = computeRhtLogoPose({
      elapsedSec: 1.0 + f * 0.016,
      dtSec: 0.016,
      pointerX: 0,
      pointerY: 0,
      viewportWidth: 1440,
      viewportHeight: 900,
      centerOffsetX: 0,
      prefersReducedMotion: false,
      currentYaw: pose.yaw,
      currentPitch: pose.pitch,
      currentRoll: pose.roll,
      currentFloatY: pose.floatY,
      orbit: pose.nextOrbit,
    });
  }

  assert.ok(pose.nextOrbit.targetSpinYaw > releaseYaw, 'momentum should coast emblem slightly past release');
  assert.ok(pose.nextOrbit.velYaw < orbit.velYaw * 0.25, 'velocity should decay smoothly via viscous damping');
});

test('computeRhtLogoPose preserves commanding desktop/mobile framing and reduced motion behavior', () => {
  const desktop = computeRhtLogoPose({
    elapsedSec: 2.0,
    dtSec: 0.016,
    pointerX: 0.4,
    pointerY: -0.2,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: 0,
    currentPitch: 0,
    currentRoll: 0,
    currentFloatY: 0,
    orbit: createInitialOrbitDragState(),
  });
  assert.equal(desktop.anchorX, 0);
  assert.ok(desktop.scale >= 1.04 && desktop.scale <= 1.18);

  const mobile = computeRhtLogoPose({
    elapsedSec: 2.0,
    dtSec: 0.016,
    pointerX: 0,
    pointerY: 0,
    viewportWidth: 390,
    viewportHeight: 844,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: 0,
    currentPitch: 0,
    currentRoll: 0,
    currentFloatY: 0,
    orbit: createInitialOrbitDragState(),
  });
  assert.equal(mobile.anchorX, 0);
  assert.ok(mobile.scale >= 0.54 && mobile.scale <= 0.65, `mobile emblem should leave generous side margins, got ${mobile.scale}`);
  assert.ok(mobile.scale < desktop.scale);
});

test('hexToLinearRgb converts sRGB hex values accurately into [0, 1] linear space', () => {
  assert.deepEqual(hexToLinearRgb('#ffffff'), [1, 1, 1]);
  assert.deepEqual(hexToLinearRgb('#000000'), [0, 0, 0]);
  const midGray = hexToLinearRgb('#808080');
  assert.ok(midGray[0] > 0.20 && midGray[0] < 0.23);
});

test('3D logo auto-resets cleanly to default orientation after 3 seconds of inactivity', () => {
  assert.equal(ORBIT_IDLE_RESET_SEC, 3.0);

  let orbit = createInitialOrbitDragState();
  for (let i = 0; i < 12; i++) {
    orbit = applyOrbitDragDelta(orbit, 24, 6, 0.016);
  }
  assert.equal(shouldAutoResetOrbit(orbit, 5.0), false);

  const released = { ...orbit, isDragging: false };
  assert.equal(shouldAutoResetOrbit(released, 2.95), false);
  assert.equal(shouldAutoResetOrbit(released, 3.0), true);

  const reset = resetOrbitStateToDefault(released);
  assert.equal(reset.isDragging, false);
  assert.equal(reset.targetSpinPitch, 0);
  assert.equal(reset.velYaw, 0);
  assert.equal(reset.velPitch, 0);
  const yawRem = Math.abs(reset.targetSpinYaw - Math.round(reset.targetSpinYaw / (Math.PI * 2)) * Math.PI * 2);
  assert.ok(yawRem < 1e-9, 'reset yaw should align cleanly to 0° modulo 360°');
  assert.equal(shouldAutoResetOrbit(reset, 4.0), false);
});

test('computeRhtLogoPose straightens yaw, pitch, roll, and floatY dead front-facing once idle >= 3s', () => {
  let orbit = createInitialOrbitDragState();
  for (let i = 0; i < 16; i++) {
    orbit = applyOrbitDragDelta(orbit, 22, 9, 0.016);
  }
  orbit = { ...orbit, isDragging: false };

  let pose = computeRhtLogoPose({
    elapsedSec: 4.0,
    dtSec: 0.016,
    pointerX: 0.65,
    pointerY: -0.4,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: 1.8,
    currentPitch: 0.45,
    currentRoll: 0.05,
    currentFloatY: 0.04,
    orbit,
    idleSec: 1.2,
  });
  assert.ok(Math.abs(pose.pitch) > 0.2);

  for (let f = 0; f < 140; f++) {
    pose = computeRhtLogoPose({
      elapsedSec: 5.0 + f * 0.016,
      dtSec: 0.016,
      pointerX: 0.65,
      pointerY: -0.4,
      viewportWidth: 1440,
      viewportHeight: 900,
      centerOffsetX: 0,
      prefersReducedMotion: false,
      currentYaw: pose.yaw,
      currentPitch: pose.pitch,
      currentRoll: pose.roll,
      currentFloatY: pose.floatY,
      orbit: pose.nextOrbit,
      idleSec: 3.1 + f * 0.016,
    });
  }

  const twoPi = Math.PI * 2;
  const yawMod = Math.abs(pose.yaw - Math.round(pose.yaw / twoPi) * twoPi);
  assert.ok(yawMod < 0.01, `expected straight front-facing yaw mod 360°, got ${yawMod} rad`);
  assert.ok(Math.abs(pose.pitch) < 0.01, `expected level pitch 0, got ${pose.pitch} rad`);
  assert.ok(Math.abs(pose.roll) < 0.005, `expected straight roll 0, got ${pose.roll} rad`);
  assert.ok(Math.abs(pose.floatY) < 0.005, `expected centered floatY 0, got ${pose.floatY}`);
  assert.equal(pose.anchorX, 0);
});

test('twin counter-tilted architectural orbit rings frame the 3D RHT logo cleanly without viewport clipping', () => {
  const desktop = computeLumeaOrbitRingSpecs(1440 / 900);
  const upperProj = projectOrbitRingVerticalBounds(desktop.upper, 7.45, 1.12);
  const lowerProj = projectOrbitRingVerticalBounds(desktop.lower, 7.45, 1.12);

  // Camera fov=33°, z=7.45 -> vertical frustum half-height is ~2.207; keep both rings well inside with headroom
  assert.ok(upperProj.maxAbsYProj < 2.0, `upper ring clipped too high: ${upperProj.maxAbsYProj}`);
  assert.ok(lowerProj.maxAbsYProj < 2.0, `lower ring clipped too low: ${lowerProj.maxAbsYProj}`);

  // Wide open 3D elliptical aperture
  assert.ok(upperProj.aperture > 1.4, `upper ring aperture too narrow: ${upperProj.aperture}`);
  assert.ok(lowerProj.aperture > 1.4, `lower ring aperture too narrow: ${lowerProj.aperture}`);

  // Front arcs frame cleanly above and below the RHT monogram corridor
  assert.ok(upperProj.frontYProj > 1.45, `upper front arc should crown above shield: ${upperProj.frontYProj}`);
  assert.ok(lowerProj.frontYProj < -1.45, `lower front arc should cradle below shield: ${lowerProj.frontYProj}`);

  // Counter-tilted opposing architectural dihedral angles
  assert.ok(desktop.upper.rotY > 0 && desktop.lower.rotY < 0);
  assert.ok(desktop.upper.rotZ < 0 && desktop.lower.rotZ > 0);

  // Sleek core filament sits well inside soft volumetric bloom sheath
  assert.ok(desktop.upper.coreTubeRadius < desktop.upper.auraTubeRadius * 0.3);
  assert.ok(desktop.lower.coreTubeRadius < desktop.lower.auraTubeRadius * 0.3);

  const mobile = computeLumeaOrbitRingSpecs(390 / 844);
  assert.ok(mobile.upper.responsiveScale < desktop.upper.responsiveScale);
});

test('grabbing anywhere while looking at the cursor produces zero jump on grab and zero jump on release', () => {
  let orbit = createInitialOrbitDragState();
  const hoverSync = {
    logoYawOffset: 0.48,
    logoPitchOffset: -0.31,
    logoRollOffset: -0.05,
    logoShiftX: 0.14,
    logoShiftY: 0.08,
  };

  // Settle into active cursor look-at at top-right corner
  let pose = computeRhtLogoPose({
    elapsedSec: 1.0,
    dtSec: 0.016,
    pointerX: 0.85,
    pointerY: 0.75,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: 0,
    currentPitch: 0,
    currentRoll: 0,
    currentFloatY: 0,
    orbit,
    hoverSync,
  });

  for (let i = 0; i < 50; i++) {
    pose = computeRhtLogoPose({
      elapsedSec: 1.0 + i * 0.016,
      dtSec: 0.016,
      pointerX: 0.85,
      pointerY: 0.75,
      viewportWidth: 1440,
      viewportHeight: 900,
      centerOffsetX: 0,
      prefersReducedMotion: false,
      currentYaw: pose.yaw,
      currentPitch: pose.pitch,
      currentRoll: pose.roll,
      currentFloatY: pose.floatY,
      orbit: pose.nextOrbit,
      hoverSync,
    });
  }
  assert.ok(pose.yaw > 0.44, `expected active right look-at before grab, got ${pose.yaw}`);
  assert.ok(pose.pitch < -0.28, `expected active upward look-at before grab, got ${pose.pitch}`);

  // 1. Grab at current pose with zero pointer delta -> ZERO jump!
  const beforeGrabYaw = pose.yaw;
  const beforeGrabPitch = pose.pitch;
  orbit = beginOrbitDrag(pose.nextOrbit, beforeGrabYaw, beforeGrabPitch);

  const grabFrame = computeRhtLogoPose({
    elapsedSec: 2.0,
    dtSec: 0.016,
    pointerX: 0.85,
    pointerY: 0.75,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: beforeGrabYaw,
    currentPitch: beforeGrabPitch,
    currentRoll: pose.roll,
    currentFloatY: pose.floatY,
    orbit,
    hoverSync,
  });

  assert.ok(
    Math.abs(grabFrame.yaw - beforeGrabYaw) < 1e-6,
    `yaw jumped on grab: ${beforeGrabYaw} -> ${grabFrame.yaw}`
  );
  assert.ok(
    Math.abs(grabFrame.pitch - beforeGrabPitch) < 1e-6,
    `pitch jumped on grab: ${beforeGrabPitch} -> ${grabFrame.pitch}`
  );

  // 2. Release immediately without dragging -> ZERO jump and ZERO double-counting!
  const releasedOrbit = endOrbitDrag(grabFrame.nextOrbit, hoverSync.logoYawOffset, hoverSync.logoPitchOffset);
  assert.ok(Math.abs(releasedOrbit.spinYaw) < 0.02, `expected spinYaw near 0 after click-release, got ${releasedOrbit.spinYaw}`);

  const releaseFrame = computeRhtLogoPose({
    elapsedSec: 2.016,
    dtSec: 0.016,
    pointerX: 0.85,
    pointerY: 0.75,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: grabFrame.yaw,
    currentPitch: grabFrame.pitch,
    currentRoll: grabFrame.roll,
    currentFloatY: grabFrame.floatY,
    orbit: releasedOrbit,
    hoverSync,
  });

  assert.ok(
    Math.abs(releaseFrame.yaw - grabFrame.yaw) < 0.002,
    `yaw jumped on release: ${grabFrame.yaw} -> ${releaseFrame.yaw}`
  );
  assert.ok(
    Math.abs(releaseFrame.pitch - grabFrame.pitch) < 0.002,
    `pitch jumped on release: ${grabFrame.pitch} -> ${releaseFrame.pitch}`
  );
});

test('after swiping and releasing, logo immediately looks at cursor, resets when idle, and tracks cursor again on movement', () => {
  const hoverRight = {
    logoYawOffset: 0.44,
    logoPitchOffset: -0.24,
    logoRollOffset: -0.04,
    logoShiftX: 0.12,
    logoShiftY: 0.06,
  };

  // 1. Grab and swipe logo sideways (~+100° yaw, +22° pitch)
  let orbit = beginOrbitDrag(createInitialOrbitDragState(), 0, 0);
  let pose = computeRhtLogoPose({
    elapsedSec: 1.0,
    dtSec: 0.016,
    pointerX: 0.75,
    pointerY: 0.55,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: 0,
    currentPitch: 0,
    currentRoll: 0,
    currentFloatY: 0,
    orbit,
    hoverSync: hoverRight,
  });

  for (let i = 0; i < 12; i++) {
    orbit = applyOrbitDragDelta(pose.nextOrbit, 15, 5, 0.016);
    pose = computeRhtLogoPose({
      elapsedSec: 1.0 + i * 0.016,
      dtSec: 0.016,
      pointerX: 0.75,
      pointerY: 0.55,
      viewportWidth: 1440,
      viewportHeight: 900,
      centerOffsetX: 0,
      prefersReducedMotion: false,
      currentYaw: pose.yaw,
      currentPitch: pose.pitch,
      currentRoll: pose.roll,
      currentFloatY: pose.floatY,
      orbit,
      hoverSync: hoverRight,
    });
  }
  assert.ok(pose.yaw > 1.0, `expected swiped yaw > 1.0 rad before release, got ${pose.yaw}`);

  // 2. Release after swipe -> zero single-frame jump, and within ~0.55s immediately looks at cursor!
  const beforeReleaseYaw = pose.yaw;
  const releasedOrbit = endOrbitDrag(pose.nextOrbit, hoverRight.logoYawOffset, hoverRight.logoPitchOffset);
  assert.equal(releasedOrbit.targetSpinYaw, 0);
  assert.equal(releasedOrbit.targetSpinPitch, 0);
  assert.equal(releasedOrbit.velYaw, 0);

  let releasePose = computeRhtLogoPose({
    elapsedSec: 1.3,
    dtSec: 0.016,
    pointerX: 0.75,
    pointerY: 0.55,
    viewportWidth: 1440,
    viewportHeight: 900,
    centerOffsetX: 0,
    prefersReducedMotion: false,
    currentYaw: beforeReleaseYaw,
    currentPitch: pose.pitch,
    currentRoll: pose.roll,
    currentFloatY: pose.floatY,
    orbit: releasedOrbit,
    idleSec: 0.016,
    hoverSync: hoverRight,
  });

  for (let f = 0; f < 45; f++) {
    releasePose = computeRhtLogoPose({
      elapsedSec: 1.3 + f * 0.016,
      dtSec: 0.016,
      pointerX: 0.75,
      pointerY: 0.55,
      viewportWidth: 1440,
      viewportHeight: 900,
      centerOffsetX: 0,
      prefersReducedMotion: false,
      currentYaw: releasePose.yaw,
      currentPitch: releasePose.pitch,
      currentRoll: releasePose.roll,
      currentFloatY: releasePose.floatY,
      orbit: releasePose.nextOrbit,
      idleSec: 0.016 * (f + 2),
      hoverSync: hoverRight,
    });
  }

  assert.ok(
    Math.abs(releasePose.yaw - hoverRight.logoYawOffset) < 0.03,
    `expected logo to immediately look at cursor yaw (${hoverRight.logoYawOffset}), got ${releasePose.yaw}`
  );
  assert.ok(
    Math.abs(releasePose.pitch - hoverRight.logoPitchOffset) < 0.03,
    `expected logo to immediately look at cursor pitch (${hoverRight.logoPitchOffset}), got ${releasePose.pitch}`
  );

  // 3. No mouse movement -> reaches idle reset (>= 3.0s) and straightens cleanly to (0, 0)
  let idlePose = releasePose;
  for (let f = 0; f < 100; f++) {
    idlePose = computeRhtLogoPose({
      elapsedSec: 4.5 + f * 0.016,
      dtSec: 0.016,
      pointerX: 0,
      pointerY: 0,
      viewportWidth: 1440,
      viewportHeight: 900,
      centerOffsetX: 0,
      prefersReducedMotion: false,
      currentYaw: idlePose.yaw,
      currentPitch: idlePose.pitch,
      currentRoll: idlePose.roll,
      currentFloatY: idlePose.floatY,
      orbit: idlePose.nextOrbit,
      idleSec: 3.1 + f * 0.016,
      hoverSync: hoverRight,
    });
  }
  assert.ok(Math.abs(idlePose.yaw) < 0.01, `expected idle reset yaw near 0, got ${idlePose.yaw}`);
  assert.ok(Math.abs(idlePose.pitch) < 0.01, `expected idle reset pitch near 0, got ${idlePose.pitch}`);

  // 4. Cursor moves again to top-left -> wakes up and looks right at the new cursor position
  const hoverLeft = {
    logoYawOffset: -0.46,
    logoPitchOffset: -0.28,
    logoRollOffset: 0.05,
    logoShiftX: -0.13,
    logoShiftY: 0.07,
  };
  let resumePose = idlePose;
  for (let f = 0; f < 45; f++) {
    resumePose = computeRhtLogoPose({
      elapsedSec: 6.2 + f * 0.016,
      dtSec: 0.016,
      pointerX: -0.8,
      pointerY: 0.65,
      viewportWidth: 1440,
      viewportHeight: 900,
      centerOffsetX: 0,
      prefersReducedMotion: false,
      currentYaw: resumePose.yaw,
      currentPitch: resumePose.pitch,
      currentRoll: resumePose.roll,
      currentFloatY: resumePose.floatY,
      orbit: resumePose.nextOrbit,
      idleSec: 0.016,
      hoverSync: hoverLeft,
    });
  }
  assert.ok(
    Math.abs(resumePose.yaw - hoverLeft.logoYawOffset) < 0.02,
    `expected logo to resume looking at moved cursor yaw (${hoverLeft.logoYawOffset}), got ${resumePose.yaw}`
  );
  assert.ok(
    Math.abs(resumePose.pitch - hoverLeft.logoPitchOffset) < 0.02,
    `expected logo to resume looking at moved cursor pitch (${hoverLeft.logoPitchOffset}), got ${resumePose.pitch}`
  );
});

