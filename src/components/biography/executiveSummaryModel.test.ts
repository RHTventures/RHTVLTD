import test from 'node:test';
import assert from 'node:assert/strict';
import { CV_CORE_SKILLS } from './cvPortfolioData';
import {
  areAllDisciplinesExpanded,
  countTotalCapabilities,
  createInitialLedgerState,
  EXECUTIVE_DOSSIER_META,
  EXECUTIVE_PILLARS,
  formatSkillSubIndex,
  toggleExpandAllDisciplines,
  toggleLedgerDiscipline,
} from './executiveSummaryModel';

test('executive summary model starts with discipline 01 expanded and contains all 21 core skills', () => {
  const initial = createInitialLedgerState();
  assert.equal(initial.activeIndex, 0);
  assert.deepEqual(initial.expandedIndices, [0]);
  assert.equal(areAllDisciplinesExpanded(initial), false);
  assert.equal(CV_CORE_SKILLS.length, 5);
  assert.equal(countTotalCapabilities(CV_CORE_SKILLS), 21);
  assert.equal(EXECUTIVE_DOSSIER_META.length, 3);
  assert.equal(EXECUTIVE_PILLARS.length, 3);
});

test('toggleLedgerDiscipline switches active discipline cleanly and collapses on second click', () => {
  const s0 = createInitialLedgerState();
  const s1 = toggleLedgerDiscipline(s0, 1);
  assert.equal(s1.activeIndex, 1);
  assert.deepEqual(s1.expandedIndices, [1]);

  const s2 = toggleLedgerDiscipline(s1, 1);
  assert.deepEqual(s2.expandedIndices, []);

  // Out-of-bounds indices are ignored safely
  const s3 = toggleLedgerDiscipline(s1, 99);
  assert.deepEqual(s3, s1);
});

test('toggleExpandAllDisciplines expands all 5 disciplines and collapses back to active', () => {
  const s0 = toggleLedgerDiscipline(createInitialLedgerState(), 2);
  const expandedAll = toggleExpandAllDisciplines(s0);
  assert.equal(areAllDisciplinesExpanded(expandedAll), true);
  assert.deepEqual(expandedAll.expandedIndices, [0, 1, 2, 3, 4]);

  const collapsed = toggleExpandAllDisciplines(expandedAll);
  assert.equal(areAllDisciplinesExpanded(collapsed), false);
  assert.equal(collapsed.activeIndex, 2);
  assert.deepEqual(collapsed.expandedIndices, [2]);
});

test('formatSkillSubIndex generates editorial dot-indexed numbering', () => {
  assert.equal(formatSkillSubIndex('01', 0), '01.1');
  assert.equal(formatSkillSubIndex('02', 4), '02.5');
});
