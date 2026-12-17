import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Layers,
  MessageSquareText,
  TrendingUp,
  Workflow,
} from 'lucide-react';
import type { BrandEntity } from '../../types/cms';
import { Eyebrow } from './Eyebrow';
import { RevealText } from './RevealText';
import { useInView } from './useInView';
import { ExecutiveSummarySection } from './ExecutiveSummarySection';
import {
  CV_CAMPAIGNS,
  CV_CERTIFICATIONS,
  CV_CORE_SKILLS,
  CV_EDUCATION,
  CV_EXPERIENCE,
  CV_KEY_METRICS,
  CV_LANGUAGES,
  CV_LEADERSHIP,
  CV_PDF_DEFAULT_FILENAME,
  CV_PROFILE,
  CV_PROVEN_STRENGTHS,
  CV_REFERENCES,
  CV_SIGNATURE_PROOF,
  CV_TEAM_VALUE_PILLARS,
  CV_VALUE_HIGHLIGHTS,
  resolveCvDownloadUrl,
} from './cvPortfolioData';

export {
  CV_CAMPAIGNS,
  CV_CERTIFICATIONS,
  CV_CORE_SKILLS,
  CV_EDUCATION,
  CV_EXPERIENCE,
  CV_KEY_METRICS,
  CV_LANGUAGES,
  CV_LEADERSHIP,
  CV_PROFILE,
  CV_PROVEN_STRENGTHS,
  CV_REFERENCES,
  CV_SIGNATURE_PROOF,
};
export type {
  CvCampaignItem,
  CvExperienceEntry,
  CvProvenStrength,
  CvSkillGroup,
} from './cvPortfolioData';

interface BioCvContentProps {
  brands?: BrandEntity[];
  cvUrl?: string;
  cvFilename?: string;
  corporateName?: string;
}

const PILLAR_ICONS: Record<string, React.FC<{ className?: string; strokeWidth?: number }>> = {
  'commercial-discipline': TrendingUp,
  'team-agility': Layers,
  'operational-rigor': Workflow,
  'executive-clarity': MessageSquareText,
};

export const BioCvContent: React.FC<BioCvContentProps> = ({
  cvUrl,
  cvFilename,
}) => {
  const [activeRoleId, setActiveRoleId] = useState<string>(CV_EXPERIENCE[0].id);
  const [showAllRoles, setShowAllRoles] = useState(false);

  const { ref: projectsRef, inView: projectsInView } = useInView<HTMLDivElement>();

  const activeRole =
    CV_EXPERIENCE.find((role) => role.id === activeRoleId) || CV_EXPERIENCE[0];

  const resolvedCvUrl = resolveCvDownloadUrl(cvUrl);
  const downloadFilename = (cvFilename || '').trim() || CV_PDF_DEFAULT_FILENAME;

  return (
    <>
      {/* ===================================================================
          01 / EXECUTIVE SUMMARY — Visual Capability Architecture & Core Skills
         =================================================================== */}
      <ExecutiveSummarySection />

      {/* ===================================================================
          02 / EXPERIENCE — Interactive Executive Career Ledger
         =================================================================== */}
      <section
        id="experience"
        className="bio-section bio-corp-section"
        data-testid="bio-section-experience"
      >
        <div className="bio-container">
          <Eyebrow
            index="02"
            label="Experience"
            rightLabel="2021 — Present"
          />

          <div className="bio-corp-section-header">
            <RevealText
              text="CAREER TRAJECTORY."
              mode="words"
              as="h2"
              stagger={28}
              className="bio-display bio-corp-heading"
            />

            <div className="bio-corp-segmented" role="group" aria-label="Experience view mode">
              <button
                type="button"
                aria-pressed={!showAllRoles}
                onClick={() => setShowAllRoles(false)}
                className={`bio-corp-seg-btn${!showAllRoles ? ' is-active' : ''}`}
              >
                Focused View
              </button>
              <button
                type="button"
                aria-pressed={showAllRoles}
                onClick={() => setShowAllRoles(true)}
                className={`bio-corp-seg-btn${showAllRoles ? ' is-active' : ''}`}
              >
                All Roles ({CV_EXPERIENCE.length})
              </button>
            </div>
          </div>

          {!showAllRoles ? (
            <div className="bio-corp-exp-split">
              <div
                className="bio-corp-exp-rail"
                role="tablist"
                aria-label="Career roles"
              >
                {CV_EXPERIENCE.map((item, idx) => {
                  const isSelected = item.id === activeRole.id;
                  const recordNumber = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveRoleId(item.id)}
                      className={`bio-corp-exp-tab${isSelected ? ' is-active' : ''}`}
                    >
                      <div className="bio-corp-exp-tab-body">
                        <div className="bio-corp-exp-tab-meta">
                          <span className="bio-corp-exp-tab-index">{recordNumber}</span>
                          <span className="bio-corp-exp-tab-rule" aria-hidden="true" />
                          <span className="bio-corp-exp-tab-period">{item.period}</span>
                        </div>
                        <span className="bio-corp-exp-tab-role">{item.role}</span>
                        <span className="bio-corp-exp-tab-org">
                          {item.company}
                          {item.division ? ` · ${item.division}` : ''}
                        </span>
                      </div>
                      <ArrowRight
                        className="bio-corp-exp-tab-arrow"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <article
                className="bio-corp-exp-dossier bio-glass-tile"
                role="tabpanel"
                aria-label={`${activeRole.role} at ${activeRole.company}`}
              >
                <div className="bio-corp-dossier-meta">
                  <span className="bio-corp-accent-text">{activeRole.period}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeRole.location}</span>
                </div>

                <h3 className="bio-display bio-corp-dossier-role">
                  {activeRole.role}
                </h3>

                <p className="bio-corp-dossier-org">
                  {activeRole.company}
                  {activeRole.division ? ` — ${activeRole.division}` : ''}
                  <span className="bio-corp-dossier-sep" aria-hidden="true">
                    {' '}
                    /{' '}
                  </span>
                  <span className="bio-corp-dossier-focus">{activeRole.focusArea}</span>
                </p>

                <ul className="bio-corp-dossier-list">
                  {activeRole.highlights.map((highlight, idx) => (
                    <li key={idx} className="bio-corp-dossier-item">
                      <span className="bio-corp-index-num">0{idx + 1}</span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          ) : (
            <div className="bio-corp-exp-all">
              {CV_EXPERIENCE.map((item) => (
                <article key={item.id} className="bio-corp-exp-row bio-glass-tile">
                  <div className="bio-corp-exp-row-head">
                    <span className="bio-corp-accent-text">{item.period}</span>
                    <h3 className="bio-display bio-corp-exp-row-title">{item.role}</h3>
                    <span className="bio-corp-exp-row-org">
                      {item.company}
                      {item.division ? ` · ${item.division}` : ''} · {item.location}
                    </span>
                  </div>
                  <ul className="bio-corp-dossier-list">
                    {item.highlights.map((highlight, idx) => (
                      <li key={idx} className="bio-corp-dossier-item">
                        <span className="bio-corp-index-num">0{idx + 1}</span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          03 / VALUE & IMPACT — Employer-Focused Contribution & Track Record
         =================================================================== */}
      <section
        id="ventures"
        className="bio-section bio-corp-section"
        data-testid="bio-section-ventures"
      >
        <div className="bio-container">
          <Eyebrow
            index="03"
            label="Value & Impact"
            rightLabel="Built for High-Impact Teams"
          />

          <div className="bio-corp-section-header">
            <RevealText
              text="PROVEN IMPACT."
              mode="words"
              as="h2"
              stagger={28}
              active
              className="bio-display bio-corp-heading"
            />
            <button
              type="button"
              onClick={() => {
                const contactEl = document.getElementById('contact');
                if (contactEl) {
                  contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="bio-corp-inline-link bio-corp-impact-cta"
            >
              <span>Discuss a Role</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Verified Track Record Ribbon */}
          <div className="bio-corp-impact-strip" aria-label="Verified career impact highlights">
            {CV_VALUE_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="bio-corp-impact-stat">
                <span className="bio-corp-impact-metric">{item.metric}</span>
                <span className="bio-corp-impact-label">{item.label}</span>
                <span className="bio-corp-impact-ctx">{item.context}</span>
              </div>
            ))}
          </div>

          {/* 4 Hirer-Confidence Team Contribution Pillars */}
          <div className="bio-corp-impact-grid">
            {CV_TEAM_VALUE_PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.id] || TrendingUp;
              return (
                <article key={pillar.id} className="bio-corp-impact-card">
                  <div className="bio-corp-impact-card-top">
                    <span className="bio-corp-impact-category">{pillar.category}</span>
                    <span className="bio-corp-impact-icon" aria-hidden="true">
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </span>
                  </div>

                  <h3 className="bio-corp-impact-title">{pillar.title}</h3>
                  <p className="bio-corp-impact-summary">{pillar.summary}</p>

                  <div className="bio-corp-impact-proof">
                    <span className="bio-corp-impact-tick" aria-hidden="true" />
                    <span>{pillar.proof}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================
          04 / PROJECTS — Selected Campaigns & Strategic Briefs
         =================================================================== */}
      <section
        id="campaigns"
        className="bio-section bio-corp-section"
        data-testid="bio-section-projects"
      >
        <div className="bio-container">
          <Eyebrow
            index="04"
            label="Projects"
            rightLabel="Selected Campaigns"
          />

          <div className="bio-corp-section-header">
            <RevealText
              text="SELECTED CAMPAIGNS."
              mode="words"
              as="h2"
              stagger={28}
              className="bio-display bio-corp-heading"
            />
            <Link to="/projects" className="bio-corp-inline-link">
              <span>All RHT Projects</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <div
            ref={projectsRef}
            className={`bio-corp-projects-grid${projectsInView ? ' is-visible' : ''}`}
          >
            {CV_CAMPAIGNS.map((campaign) => (
              <article key={campaign.index} className="bio-corp-project-card bio-glass-tile">
                <div className="bio-corp-project-top">
                  <div className="bio-corp-project-kicker">
                    <span className="bio-corp-accent-text">{campaign.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{campaign.client}</span>
                  </div>
                  <span className="bio-corp-project-domain">{campaign.domain}</span>
                  <h3 className="bio-corp-project-title">{campaign.title}</h3>
                </div>

                <dl className="bio-corp-spec-list">
                  <div className="bio-corp-spec-row">
                    <dt>Objective</dt>
                    <dd>{campaign.objective}</dd>
                  </div>
                  <div className="bio-corp-spec-row">
                    <dt>Execution</dt>
                    <dd>{campaign.execution}</dd>
                  </div>
                  <div className="bio-corp-spec-row">
                    <dt>Deliverable</dt>
                    <dd>{campaign.deliverable}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          05 / RESUME — Credentials Dossier & Direct CV Download
         =================================================================== */}
      <section
        id="credentials"
        className="bio-section bio-corp-section"
        data-testid="bio-section-resume"
      >
        <div className="bio-container">
          <Eyebrow
            index="05"
            label="Resume"
            rightLabel="Education & Credentials"
          />

          <div className="bio-corp-section-header">
            <div>
              <RevealText
                text="CREDENTIALS & DOSSIER."
                mode="words"
                as="h2"
                stagger={28}
                className="bio-display bio-corp-heading"
              />
              <p className="bio-corp-resume-sub">
                Academic record · Certifications · Leadership · Languages
              </p>
            </div>

            <a
              href={resolvedCvUrl}
              download={downloadFilename}
              className="bio-corp-cv-cta"
              data-testid="resume-download-cv-link"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download Full CV (PDF)</span>
            </a>
          </div>

          <div className="bio-corp-credentials-grid">
            {/* Education */}
            <article className="bio-corp-cred-card bio-glass-tile">
              <div className="bio-corp-cred-header">
                <span className="bio-corp-accent-text">01</span>
                <span className="bio-corp-cred-kicker">Education</span>
              </div>

              <div className="bio-corp-cred-rows">
                {CV_EDUCATION.map((edu) => (
                  <div key={edu.degree} className="bio-corp-cred-row">
                    <div className="bio-corp-cred-row-top">
                      <h3 className="bio-corp-cred-title">{edu.degree}</h3>
                      <span className="bio-corp-cred-year">{edu.year}</span>
                    </div>
                    <p className="bio-corp-cred-detail">
                      {edu.major} · {edu.institution}
                    </p>
                    <p className="bio-corp-cred-metric">
                      {edu.metric}
                      {edu.status ? ` · ${edu.status}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            {/* Training & Certifications */}
            <article className="bio-corp-cred-card bio-glass-tile">
              <div className="bio-corp-cred-header">
                <span className="bio-corp-accent-text">02</span>
                <span className="bio-corp-cred-kicker">Training &amp; Certifications</span>
              </div>

              <div className="bio-corp-cred-rows">
                {CV_CERTIFICATIONS.map((cert) => (
                  <div key={cert.title} className="bio-corp-cred-row">
                    <div className="bio-corp-cred-row-top">
                      <h3 className="bio-corp-cred-title">{cert.title}</h3>
                      <span className="bio-corp-cred-year">{cert.status}</span>
                    </div>
                    <p className="bio-corp-cred-detail">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            </article>

            {/* Additional Experience & Leadership */}
            <article className="bio-corp-cred-card bio-glass-tile">
              <div className="bio-corp-cred-header">
                <span className="bio-corp-accent-text">03</span>
                <span className="bio-corp-cred-kicker">Leadership &amp; Instruction</span>
              </div>

              <div className="bio-corp-cred-rows">
                {CV_LEADERSHIP.map((entry) => (
                  <div key={entry.role} className="bio-corp-cred-row">
                    <div className="bio-corp-cred-row-top">
                      <h3 className="bio-corp-cred-title">{entry.role}</h3>
                      <span className="bio-corp-cred-year">{entry.period}</span>
                    </div>
                    <p className="bio-corp-cred-detail">{entry.organization}</p>
                    <p className="bio-corp-cred-metric">{entry.scope}</p>
                  </div>
                ))}
              </div>
            </article>

            {/* Languages */}
            <article className="bio-corp-cred-card bio-glass-tile">
              <div className="bio-corp-cred-header">
                <span className="bio-corp-accent-text">04</span>
                <span className="bio-corp-cred-kicker">Languages</span>
              </div>

              <div className="bio-corp-cred-rows">
                {CV_LANGUAGES.map((lang) => (
                  <div key={lang.label} className="bio-corp-cred-row bio-corp-lang-row">
                    <h3 className="bio-corp-cred-title">{lang.label}</h3>
                    <span className="bio-corp-cred-detail">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
};
