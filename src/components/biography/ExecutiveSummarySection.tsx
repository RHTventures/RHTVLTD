import React, { useState } from 'react';
import { ArrowDownRight, Minus, Plus } from 'lucide-react';
import { Eyebrow } from './Eyebrow';
import { CV_CORE_SKILLS } from './cvPortfolioData';
import {
  areAllDisciplinesExpanded,
  createInitialLedgerState,
  EXECUTIVE_DOSSIER_META,
  EXECUTIVE_PILLARS,
  toggleExpandAllDisciplines,
  toggleLedgerDiscipline,
} from './executiveSummaryModel';

export const ExecutiveSummarySection: React.FC = () => {
  const [ledgerState, setLedgerState] = useState(createInitialLedgerState);

  const allExpanded = areAllDisciplinesExpanded(ledgerState, CV_CORE_SKILLS.length);

  return (
    <section
      id="story"
      className="bio-section bio-corp-section bio-profile-section bio-exec-section"
      data-testid="bio-section-executive-summary"
    >
      <div className="bio-container bio-profile-container">
        <Eyebrow
          index="01"
          label="Executive Summary"
          rightLabel="Profile & Capabilities"
        />

        <div className="bio-profile-canvas bio-exec-monograph">
          {/* ACT I — High-Craft Editorial Manifesto Statement */}
          <header className="bio-exec-manifesto-band">
            <h2 className="bio-exec-manifesto">
              Combining an <em className="bio-exec-italic">accounting foundation</em> with digital
              growth, <em className="bio-exec-italic">business intelligence</em>, and rapid
              execution.
            </h2>

            {/* Signature Architectural Rule with Sculptural Capability Emblem */}
            <div className="bio-exec-rule-row" aria-hidden="true">
              <span className="bio-exec-rule-line" />
              <div className="bio-exec-emblem">
                <svg viewBox="0 0 64 64" className="bio-exec-emblem-svg">
                  <circle
                    cx="32"
                    cy="32"
                    r="24"
                    fill="none"
                    stroke="rgba(232,239,243,0.42)"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="32"
                    cy="32"
                    rx="11"
                    ry="24"
                    fill="none"
                    stroke="rgba(169,189,201,0.52)"
                    strokeWidth="0.9"
                  />
                  <line
                    x1="8"
                    y1="32"
                    x2="56"
                    y2="32"
                    stroke="rgba(169,189,201,0.42)"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M 12 21 Q 32 27 52 21"
                    fill="none"
                    stroke="rgba(169,189,201,0.34)"
                    strokeWidth="0.85"
                  />
                  <path
                    d="M 12 43 Q 32 37 52 43"
                    fill="none"
                    stroke="rgba(169,189,201,0.34)"
                    strokeWidth="0.85"
                  />
                </svg>
              </div>
            </div>
          </header>

          {/* ACT II — Asymmetric Two-Column Executive Brief & 3 Numbered Pillars */}
          <div className="bio-exec-brief-grid">
            <aside className="bio-exec-dossier" aria-label="Executive dossier summary">
              <div className="bio-exec-arrow-mark" aria-hidden="true">
                <ArrowDownRight className="w-5 h-5" strokeWidth={1.35} />
              </div>

              <dl className="bio-exec-meta-list">
                {EXECUTIVE_DOSSIER_META.map((row) => (
                  <div key={row.label} className="bio-exec-meta-row">
                    <dt className="bio-exec-meta-key">{row.label}</dt>
                    <dd className="bio-exec-meta-val">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>

            <div className="bio-exec-narrative">
              <p className="bio-exec-statement">
                High adaptability professional demonstrating a steep learning curve and
                cross-functional agility across quantitative analysis, process optimization, and
                digital marketing execution — leveraging data analytics, financial discipline, and
                AI-assisted workflows to solve ambiguous business challenges for high-impact
                rotational business units.
              </p>

              <div className="bio-exec-pillars" aria-label="Core executive attributes">
                {EXECUTIVE_PILLARS.map((pillar) => (
                  <article key={pillar.index} className="bio-exec-pillar">
                    <span className="bio-exec-pillar-index">{pillar.index}</span>
                    <h3 className="bio-exec-pillar-title">{pillar.title}</h3>
                    <p className="bio-exec-pillar-detail">{pillar.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* ACT III — Minimal Architectural Core Skills Ledger */}
          <div className="bio-exec-ledger-wrap">
            <div className="bio-exec-ledger-bar">
              <div className="bio-exec-ledger-heading">
                <svg
                  viewBox="0 0 12 12"
                  className="bio-exec-ledger-glint"
                  aria-hidden="true"
                >
                  <path
                    d="M6 0L7.15 4.85L12 6L7.15 7.15L6 12L4.85 7.15L0 6L4.85 4.85Z"
                    fill="currentColor"
                  />
                </svg>
                <h3 className="bio-exec-ledger-title">Core Skills</h3>
                <span className="bio-exec-ledger-dash" aria-hidden="true" />
                <span className="bio-exec-ledger-meta">Strategic &amp; Operational Capabilities</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setLedgerState((prev) => toggleExpandAllDisciplines(prev, CV_CORE_SKILLS.length))
                }
                aria-pressed={allExpanded}
                className="bio-exec-ledger-toggle"
              >
                <span>{allExpanded ? 'Collapse All' : 'Expand All'}</span>
                {allExpanded ? (
                  <Minus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="bio-exec-ledger" data-testid="exec-skills-ledger">
              {CV_CORE_SKILLS.map((skill, idx) => {
                const isExpanded = ledgerState.expandedIndices.includes(idx);
                const panelId = `exec-skill-panel-${skill.index}`;
                const triggerId = `exec-skill-trigger-${skill.index}`;

                return (
                  <div
                    key={skill.index}
                    className={`bio-exec-ledger-row${isExpanded ? ' is-open' : ''}`}
                  >
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      onClick={() =>
                        setLedgerState((prev) =>
                          toggleLedgerDiscipline(prev, idx, CV_CORE_SKILLS.length)
                        )
                      }
                      className="bio-exec-ledger-trigger"
                    >
                      <span className="bio-exec-row-marker" aria-hidden="true">
                        <svg viewBox="0 0 12 12" className="bio-exec-row-glint">
                          <path
                            d="M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8Z"
                            fill="currentColor"
                          />
                        </svg>
                      </span>

                      <span className="bio-exec-row-main">
                        <span className="bio-exec-row-title">{skill.title}</span>
                        <span className="bio-exec-row-focus">{skill.focus}</span>
                      </span>

                      <span className="bio-exec-row-icon" aria-hidden="true">
                        <span className="bio-exec-row-icon-glyph">
                          <span className="bio-exec-row-icon-bar bio-exec-row-icon-bar-h" />
                          <span className="bio-exec-row-icon-bar bio-exec-row-icon-bar-v" />
                        </span>
                      </span>
                    </button>

                    {isExpanded && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="bio-exec-ledger-drawer"
                      >
                        <ul className="bio-exec-cap-list">
                          {skill.items.map((item) => (
                            <li key={item} className="bio-exec-cap-item">
                              <span className="bio-exec-cap-tick" aria-hidden="true" />
                              <span className="bio-exec-cap-name">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
