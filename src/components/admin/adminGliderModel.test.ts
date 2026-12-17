import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFallbackGliderPosition } from './adminGliderModel';

test('computeFallbackGliderPosition computes exact offset for items beyond 10', () => {
  const ids = Array.from({ length: 15 }, (_, i) => `tab-${i + 1}`);
  assert.deepEqual(computeFallbackGliderPosition(ids, 'tab-1', 42), {
    top: 0,
    height: 42,
    visible: true,
  });
  assert.deepEqual(computeFallbackGliderPosition(ids, 'tab-12', 42), {
    top: 11 * 42,
    height: 42,
    visible: true,
  });
});

test('computeFallbackGliderPosition hides glider when active tab is filtered out', () => {
  assert.deepEqual(computeFallbackGliderPosition(['pages', 'media'], 'overview', 42), {
    top: 0,
    height: 42,
    visible: false,
  });
  assert.deepEqual(computeFallbackGliderPosition([], 'overview', 42), {
    top: 0,
    height: 42,
    visible: false,
  });
});
