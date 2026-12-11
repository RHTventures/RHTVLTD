import test from 'node:test';
import assert from 'node:assert/strict';
import type { AchievementItem, BrandEntity, BrandMetric, ProjectItem } from '../../types/cms';
import {
  buildGovernancePillars,
  computeHoldingLedger,
  extractVentureSectors,
  filterVentureBrands,
  getLatestBrandMetric,
  MIDNIGHT_FERN_PALETTE,
  selectCorporateMilestones,
  selectPublishedBrands,
  selectVentureProjects,
} from './venturesModel';

const makeBrand = (overrides: Partial<BrandEntity>): BrandEntity => ({
  id: 'b-1',
  slug: 'brand-one',
  name: 'Brand One',
  category: 'Technology',
  tagline: 'Precision systems',
  description: 'Operating technology venture',
  coverImageUrl: '/cover.jpg',
  status: 'published',
  sortOrder: 1,
  theme: {
    background: '#0A1412',
    surface: '#17322E',
    accent: '#8FB8AE',
    text: '#DCEBE6',
    mutedText: '#8FB8AE',
    displayFont: 'Outfit',
    bodyFont: 'Outfit',
    borderRadius: 16,
  },
  ...overrides,
});

const makeProject = (overrides: Partial<ProjectItem>): ProjectItem => ({
  id: 'p-1',
  slug: 'proj-one',
  title: 'Project One',
  summary: 'Summary text',
  scope: 'corporate',
  category: 'Architecture',
  status: 'published',
  sortOrder: 1,
  ...overrides,
});

test('selectPublishedBrands excludes drafts and sorts by sortOrder then name', () => {
  const brands = [
    makeBrand({ id: '3', slug: 'zeta', name: 'Zeta', sortOrder: 2, status: 'published' }),
    makeBrand({ id: '1', slug: 'draft', name: 'Draft Co', sortOrder: 0, status: 'draft' }),
    makeBrand({ id: '2', slug: 'alpha', name: 'Alpha', sortOrder: 1, status: 'published' }),
    makeBrand({ id: '4', slug: 'beta', name: 'Beta', sortOrder: 2, status: 'published' }),
  ];

  const result = selectPublishedBrands(brands);
  assert.deepEqual(
    result.map((b) => b.name),
    ['Alpha', 'Beta', 'Zeta']
  );
});

test('extractVentureSectors returns unique sectors prefixed with All', () => {
  const brands = [
    makeBrand({ id: '1', category: 'SaaS & AI' }),
    makeBrand({ id: '2', category: 'Commerce' }),
    makeBrand({ id: '3', category: 'SaaS & AI' }),
  ];

  assert.deepEqual(extractVentureSectors(brands), ['All', 'SaaS & AI', 'Commerce']);
});

test('filterVentureBrands filters accurately by sector and search text', () => {
  const brands = [
    makeBrand({ id: '1', name: 'CartStacks', category: 'SaaS & AI', description: 'AI growth studio' }),
    makeBrand({ id: '2', name: 'Gift Pacific', category: 'Consumer Retail', description: 'Fine jewellery gifting' }),
    makeBrand({ id: '3', name: 'Veridian Labs', category: 'SaaS & AI', description: 'Environmental research' }),
  ];

  assert.equal(filterVentureBrands(brands, 'All', '').length, 3);
  assert.deepEqual(
    filterVentureBrands(brands, 'SaaS & AI', '').map((b) => b.name),
    ['CartStacks', 'Veridian Labs']
  );
  assert.deepEqual(
    filterVentureBrands(brands, 'All', 'jewellery').map((b) => b.name),
    ['Gift Pacific']
  );
  assert.deepEqual(filterVentureBrands(brands, 'Consumer Retail', 'robotics'), []);
});

test('getLatestBrandMetric selects the highest sortOrder metric matching brand id or slug', () => {
  const metrics: BrandMetric[] = [
    { id: 'm1', brandId: 'b-1', brandSlug: 'cartstacks', brandPublished: true, periodLabel: 'Q1', metricName: 'ARR', value: 120, unit: 'k', sortOrder: 1 },
    { id: 'm2', brandId: 'b-1', brandSlug: 'cartstacks', brandPublished: true, periodLabel: 'Q2', metricName: 'ARR', value: 240, unit: 'k', sortOrder: 2 },
    { id: 'm3', brandId: 'b-2', brandSlug: 'other', brandPublished: true, periodLabel: 'Q2', metricName: 'Orders', value: 90, unit: '+', sortOrder: 5 },
  ];

  const latest = getLatestBrandMetric({ id: 'b-1', slug: 'cartstacks' }, metrics);
  assert.equal(latest?.id, 'm2');
  assert.equal(getLatestBrandMetric({ id: 'b-9', slug: 'none' }, metrics), null);
});

test('selectVentureProjects prioritizes featured items, filters by scope, and respects limit', () => {
  const projects = [
    makeProject({ id: '1', title: 'Regular Corp', scope: 'corporate', featured: false, sortOrder: 1 }),
    makeProject({ id: '2', title: 'Featured Personal', scope: 'personal', featured: true, sortOrder: 3 }),
    makeProject({ id: '3', title: 'Featured Corp', scope: 'corporate', featured: true, sortOrder: 2 }),
    makeProject({ id: '4', title: 'Draft Corp', scope: 'corporate', featured: true, status: 'draft', sortOrder: 0 }),
  ];

  assert.deepEqual(
    selectVentureProjects(projects, 'all', 2).map((p) => p.title),
    ['Featured Corp', 'Featured Personal']
  );
  assert.deepEqual(
    selectVentureProjects(projects, 'corporate', 4).map((p) => p.title),
    ['Featured Corp', 'Regular Corp']
  );
  assert.deepEqual(
    selectVentureProjects(projects, 'personal', 4).map((p) => p.title),
    ['Featured Personal']
  );
});

test('buildGovernancePillars omits empty pillars and maps Midnight Fern tonal steps', () => {
  const pillars = buildGovernancePillars({
    vision: 'Long-term clarity.',
    mission: '   ',
    philosophy: 'Disciplined autonomy.',
  });

  assert.equal(pillars.length, 2);
  assert.equal(pillars[0].roman, 'I');
  assert.equal(pillars[0].stepHex, MIDNIGHT_FERN_PALETTE.pine);
  assert.equal(pillars[1].roman, 'III');
  assert.equal(pillars[1].stepHex, MIDNIGHT_FERN_PALETTE.sage);
});

test('computeHoldingLedger formats padded metrics and falls back to governance pillars when no milestones exist', () => {
  const withMilestones = computeHoldingLedger({
    publishedBrandCount: 4,
    publishedProjectCount: 11,
    corporateMilestoneCount: 5,
    governancePillarCount: 3,
  });
  assert.deepEqual(
    withMilestones.map((m) => [m.value, m.label]),
    [
      ['04', 'Operating Subsidiaries'],
      ['11', 'Published Initiatives'],
      ['05', 'Verified Milestones'],
    ]
  );

  const withoutMilestones = computeHoldingLedger({
    publishedBrandCount: 3,
    publishedProjectCount: 2,
    corporateMilestoneCount: 0,
    governancePillarCount: 3,
  });
  assert.equal(withoutMilestones[2].value, '03');
  assert.equal(withoutMilestones[2].label, 'Governance Pillars');
});

test('selectCorporateMilestones returns only visible corporate items ordered by sortOrder', () => {
  const items: AchievementItem[] = [
    { id: '1', title: 'B', scope: 'corporate', kind: 'milestone', dateLabel: '2026', isVisible: true, sortOrder: 2 },
    { id: '2', title: 'Hidden', scope: 'corporate', kind: 'milestone', dateLabel: '2026', isVisible: false, sortOrder: 1 },
    { id: '3', title: 'Personal', scope: 'personal', kind: 'award', dateLabel: '2025', isVisible: true, sortOrder: 1 },
    { id: '4', title: 'A', scope: 'corporate', kind: 'milestone', dateLabel: '2025', isVisible: true, sortOrder: 1 },
  ];

  assert.deepEqual(
    selectCorporateMilestones(items).map((i) => i.title),
    ['A', 'B']
  );
});
