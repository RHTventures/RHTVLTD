import { CV_CORE_SKILLS, type CvSkillGroup } from './cvPortfolioData';

export interface ExecutiveMetaRow {
  readonly label: string;
  readonly value: string;
}

export interface ExecutivePillar {
  readonly index: string;
  readonly title: string;
  readonly detail: string;
}

export const EXECUTIVE_DOSSIER_META: readonly ExecutiveMetaRow[] = [
  {
    label: 'Positioning',
    value: 'High adaptability professional',
  },
  {
    label: 'Foundation',
    value: 'Marketing · Digital Growth · Business Intelligence',
  },
  {
    label: 'Target Scope',
    value: 'Long-Term Business Relationship',
  },
] as const;

export const EXECUTIVE_PILLARS: readonly ExecutivePillar[] = [
  {
    index: '01',
    title: 'Commercial Curiosity',
    detail: 'Bridging an accounting foundation with digital growth and business intelligence.',
  },
  {
    index: '02',
    title: 'Analytical Rigor',
    detail: 'Quantitative analysis, financial discipline, and data-backed process optimization.',
  },
  {
    index: '03',
    title: 'Rapid Execution',
    detail: 'Steep learning curve, AI-assisted workflows, and cross-functional agility.',
  },
] as const;

export interface LedgerExpansionState {
  activeIndex: number;
  expandedIndices: number[];
}

export function createInitialLedgerState(): LedgerExpansionState {
  return {
    activeIndex: 0,
    expandedIndices: [0],
  };
}

export function toggleLedgerDiscipline(
  state: LedgerExpansionState,
  index: number,
  total: number = CV_CORE_SKILLS.length
): LedgerExpansionState {
  if (index < 0 || index >= total) return state;

  const isExpanded = state.expandedIndices.includes(index);
  if (isExpanded) {
    // When multiple rows are open, collapse just this row; when it's the only open row, keep it active or close cleanly.
    const nextExpanded = state.expandedIndices.filter((item) => item !== index);
    return {
      activeIndex: nextExpanded[0] ?? index,
      expandedIndices: nextExpanded,
    };
  }

  // If currently in multi-expand mode (>1 open), add to set; otherwise switch cleanly like an editorial accordion
  if (state.expandedIndices.length > 1) {
    return {
      activeIndex: index,
      expandedIndices: [...state.expandedIndices, index].sort((a, b) => a - b),
    };
  }

  return {
    activeIndex: index,
    expandedIndices: [index],
  };
}

export function areAllDisciplinesExpanded(
  state: LedgerExpansionState,
  total: number = CV_CORE_SKILLS.length
): boolean {
  return total > 0 && state.expandedIndices.length === total;
}

export function toggleExpandAllDisciplines(
  state: LedgerExpansionState,
  total: number = CV_CORE_SKILLS.length
): LedgerExpansionState {
  if (areAllDisciplinesExpanded(state, total)) {
    const safeActive = state.activeIndex >= 0 && state.activeIndex < total ? state.activeIndex : 0;
    return {
      activeIndex: safeActive,
      expandedIndices: [safeActive],
    };
  }

  return {
    activeIndex: state.activeIndex,
    expandedIndices: Array.from({ length: total }, (_, idx) => idx),
  };
}

export function formatSkillSubIndex(disciplineIndex: string, itemPosition: number): string {
  return `${disciplineIndex}.${itemPosition + 1}`;
}

export function countTotalCapabilities(skills: readonly CvSkillGroup[] = CV_CORE_SKILLS): number {
  return skills.reduce((sum, group) => sum + group.items.length, 0);
}
