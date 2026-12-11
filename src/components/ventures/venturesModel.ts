import type { AchievementItem, BrandEntity, BrandMetric, ProfileDoc, ProjectItem } from '../../types/cms';

export type ProjectScopeFilter = 'all' | 'corporate' | 'personal';

export interface GovernancePillar {
  roman: string;
  label: string;
  body: string;
  stepHex: string;
}

export interface HoldingLedgerMetric {
  id: string;
  value: string;
  label: string;
}

export const MIDNIGHT_FERN_PALETTE = {
  obsidian: '#0A1412',
  pine: '#17322E',
  fern: '#27524B',
  sage: '#4D7B73',
  eucalyptus: '#8FB8AE',
  dew: '#DCEBE6',
} as const;

/**
 * Returns published operating brands sorted deterministically by sortOrder then name.
 */
export function selectPublishedBrands(brands: BrandEntity[]): BrandEntity[] {
  return brands
    .filter((brand) => brand.status === 'published')
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

/**
 * Extracts unique sector labels from published brands, prefixed with "All".
 */
export function extractVentureSectors(brands: BrandEntity[]): string[] {
  const seen = new Set<string>();
  const sectors: string[] = [];
  for (const brand of brands) {
    const category = brand.category?.trim();
    if (category && !seen.has(category)) {
      seen.add(category);
      sectors.push(category);
    }
  }
  return ['All', ...sectors];
}

/**
 * Filters published brands by active sector and optional search query.
 */
export function filterVentureBrands(
  brands: BrandEntity[],
  sector: string,
  query = ''
): BrandEntity[] {
  const normalizedSector = sector.trim();
  const normalizedQuery = query.trim().toLowerCase();

  return brands.filter((brand) => {
    const sectorMatches =
      !normalizedSector || normalizedSector === 'All' || brand.category === normalizedSector;
    if (!sectorMatches) return false;

    if (!normalizedQuery) return true;
    const haystack = [brand.name, brand.category, brand.tagline, brand.description]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

/**
 * Returns the latest published metric entry for a given brand, if available.
 */
export function getLatestBrandMetric(
  brand: Pick<BrandEntity, 'id' | 'slug'>,
  metrics: BrandMetric[]
): BrandMetric | null {
  const matching = metrics
    .filter((metric) => metric.brandId === brand.id || metric.brandSlug === brand.slug)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return matching.length > 0 ? matching[matching.length - 1] : null;
}

/**
 * Filters and sorts published initiatives for the Explore Ventures ledger.
 */
export function selectVentureProjects(
  projects: ProjectItem[],
  scope: ProjectScopeFilter = 'all',
  limit = 6
): ProjectItem[] {
  return projects
    .filter((project) => {
      if (project.status !== 'published') return false;
      if (scope === 'all') return true;
      return project.scope === scope;
    })
    .slice()
    .sort(
      (a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        a.sortOrder - b.sortOrder ||
        a.title.localeCompare(b.title)
    )
    .slice(0, Math.max(0, limit));
}

/**
 * Builds the ordered corporate governance mandate pillars from the active corporate profile.
 */
export function buildGovernancePillars(
  profile: Pick<ProfileDoc, 'vision' | 'mission' | 'philosophy'>
): GovernancePillar[] {
  const candidates: GovernancePillar[] = [
    {
      roman: 'I',
      label: 'Long-Horizon Vision',
      body: profile.vision?.trim() || '',
      stepHex: MIDNIGHT_FERN_PALETTE.pine,
    },
    {
      roman: 'II',
      label: 'Venture Stewardship',
      body: profile.mission?.trim() || '',
      stepHex: MIDNIGHT_FERN_PALETTE.fern,
    },
    {
      roman: 'III',
      label: 'Autonomy with Discipline',
      body: profile.philosophy?.trim() || '',
      stepHex: MIDNIGHT_FERN_PALETTE.sage,
    },
  ];

  return candidates.filter((pillar) => pillar.body.length > 0);
}

/**
 * Computes formatted tabular holding metrics for the hero monolith ledger.
 */
export function computeHoldingLedger(params: {
  publishedBrandCount: number;
  publishedProjectCount: number;
  corporateMilestoneCount: number;
  governancePillarCount: number;
}): HoldingLedgerMetric[] {
  const thirdCount =
    params.corporateMilestoneCount > 0
      ? params.corporateMilestoneCount
      : params.governancePillarCount;

  return [
    {
      id: 'subsidiaries',
      value: String(Math.max(0, params.publishedBrandCount)).padStart(2, '0'),
      label: 'Operating Subsidiaries',
    },
    {
      id: 'initiatives',
      value: String(Math.max(0, params.publishedProjectCount)).padStart(2, '0'),
      label: 'Published Initiatives',
    },
    {
      id: 'milestones',
      value: String(Math.max(0, thirdCount)).padStart(2, '0'),
      label: params.corporateMilestoneCount > 0 ? 'Verified Milestones' : 'Governance Pillars',
    },
  ];
}

/**
 * Returns visible corporate achievements sorted by sortOrder.
 */
export function selectCorporateMilestones(achievements: AchievementItem[]): AchievementItem[] {
  return achievements
    .filter((item) => item.isVisible && item.scope === 'corporate')
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
