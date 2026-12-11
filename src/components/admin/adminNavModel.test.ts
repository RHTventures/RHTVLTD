import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_NAV_META,
  filterAdminNav,
  formatBadgeCount,
  groupAdminNav,
} from './adminNavModel';

test('preserves all 15 existing admin menu items in exact order', () => {
  assert.equal(ADMIN_NAV_META.length, 15);
  assert.deepEqual(
    ADMIN_NAV_META.map((item) => item.id),
    [
      'overview',
      'pages',
      'portfolio',
      'corporate',
      'brands',
      'projects',
      'media',
      'theme',
      'navigation',
      'seo',
      'enquiries',
      'calendar',
      'users',
      'settings',
      'revisions',
    ]
  );
});

test('filterAdminNav matches label, group, id, and keywords case-insensitively', () => {
  assert.equal(filterAdminNav(ADMIN_NAV_META, '').length, 15);
  assert.equal(filterAdminNav(ADMIN_NAV_META, '   ').length, 15);

  const byLabel = filterAdminNav(ADMIN_NAV_META, 'Enquir');
  assert.deepEqual(byLabel.map((i) => i.id), ['enquiries']);

  const byGroup = filterAdminNav(ADMIN_NAV_META, 'governance');
  assert.deepEqual(byGroup.map((i) => i.id), ['users', 'settings', 'revisions']);

  const byKeyword = filterAdminNav(ADMIN_NAV_META, 'resume');
  assert.deepEqual(byKeyword.map((i) => i.id), ['portfolio']);

  const none = filterAdminNav(ADMIN_NAV_META, 'nonexistent-module-xyz');
  assert.deepEqual(none, []);
});

test('groupAdminNav preserves insertion group order', () => {
  const grouped = groupAdminNav(ADMIN_NAV_META);
  assert.deepEqual(
    grouped.map((g) => g.group),
    ['Command', 'Content', 'Assets', 'Design', 'Operations', 'Governance']
  );
  assert.equal(grouped[1].items.length, 5);
});

test('formatBadgeCount handles zero, negative, standard, and overflow counts', () => {
  assert.equal(formatBadgeCount(0), null);
  assert.equal(formatBadgeCount(-2), null);
  assert.equal(formatBadgeCount(3), '3');
  assert.equal(formatBadgeCount(99), '99');
  assert.equal(formatBadgeCount(124), '99+');
});
