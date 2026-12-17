import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTACT_CLOSE_DURATION_MS,
  CONTACT_OPEN_DURATION_MS,
  CONTACT_REDUCED_DURATION_MS,
  computeContactPrismLight,
  isBackgroundStageReceded,
  isContactPathname,
  isContactStageMounted,
  resolvePhaseForRouteSync,
  resolveTransitionDurationMs,
  shouldLockContactButton,
} from './contactStageTransition';

test('isContactPathname matches /contact and nested contact routes only', () => {
  assert.equal(isContactPathname('/contact'), true);
  assert.equal(isContactPathname('/contact/desk'), true);
  assert.equal(isContactPathname('/'), false);
  assert.equal(isContactPathname('/brands'), false);
  assert.equal(isContactPathname('/contacts'), false);
});

test('button lock and background recession stay synced across open/close lifecycle', () => {
  assert.equal(shouldLockContactButton('closed'), false);
  assert.equal(shouldLockContactButton('opening'), true);
  assert.equal(shouldLockContactButton('open'), true);
  assert.equal(shouldLockContactButton('closing'), false);

  assert.equal(isBackgroundStageReceded('closed'), false);
  assert.equal(isBackgroundStageReceded('opening'), true);
  assert.equal(isBackgroundStageReceded('open'), true);
  assert.equal(isBackgroundStageReceded('closing'), false);

  assert.equal(isContactStageMounted('closed'), false);
  assert.equal(isContactStageMounted('opening'), true);
  assert.equal(isContactStageMounted('open'), true);
  assert.equal(isContactStageMounted('closing'), true);
});

test('resolvePhaseForRouteSync handles entering, leaving, and rapid re-opening', () => {
  assert.equal(resolvePhaseForRouteSync('closed', true), 'opening');
  assert.equal(resolvePhaseForRouteSync('opening', true), 'opening');
  assert.equal(resolvePhaseForRouteSync('open', true), 'open');
  // Re-opening while closing reverses cleanly into opening
  assert.equal(resolvePhaseForRouteSync('closing', true), 'opening');

  // Navigating away via browser back or nav link triggers closing exit
  assert.equal(resolvePhaseForRouteSync('open', false), 'closing');
  assert.equal(resolvePhaseForRouteSync('opening', false), 'closing');
  assert.equal(resolvePhaseForRouteSync('closing', false), 'closing');
  assert.equal(resolvePhaseForRouteSync('closed', false), 'closed');
});

test('resolveTransitionDurationMs honors reduced motion preference', () => {
  assert.equal(resolveTransitionDurationMs('open', false), CONTACT_OPEN_DURATION_MS);
  assert.equal(resolveTransitionDurationMs('close', false), CONTACT_CLOSE_DURATION_MS);
  assert.equal(resolveTransitionDurationMs('open', true), CONTACT_REDUCED_DURATION_MS);
  assert.equal(resolveTransitionDurationMs('close', true), CONTACT_REDUCED_DURATION_MS);
});

test('computeContactPrismLight clamps extreme inputs and centers cleanly', () => {
  const center = computeContactPrismLight(0, 0);
  assert.equal(center.sheenX, 50);
  assert.equal(center.sheenY, 26);
  assert.equal(center.tiltX, 0);
  assert.equal(center.tiltY, 0);

  const extreme = computeContactPrismLight(99, -99);
  assert.equal(extreme.sheenX, 84);
  assert.equal(extreme.sheenY, 2);
  assert.equal(extreme.tiltX, 1.15);
  assert.equal(extreme.tiltY, 1.35);
});
