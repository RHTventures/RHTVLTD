import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Download } from 'lucide-react';
import type { BrandEntity } from '../../types/cms';
import { Eyebrow } from './Eyebrow';
import { RevealText } from './RevealText';
import { useInView } from './useInView';
import { LiquidImage } from './LiquidImage';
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
  filterPublishedVentures,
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

export const BioCvContent: React.FC<BioCvContentProps> = ({
  brands = [],
  cvUrl,
  cvFilename,
  corporateName = 'RHT Ventures Ltd.',
}) => {
  const [activeStrengthId, setActiveStrengthId] = useState<string>(
    CV_PROVEN_STRENGTHS[0].id
  );
  const [activeRoleId, setActiveRoleId] = useState<string>(CV_EXPERIENCE[0].id);
  const [showAllRoles, setShowAllRoles] = useState(false);

  const { ref: projectsRef, inView: projectsInView } = useInView<HTMLDivElement>();

  const publishedVentures = useMemo(() => filterPublishedVentures(brands), [brands]);
  const activeStrength =
    CV_PROVEN_STRENGTHS.find((item) => item.id === activeStrengthId) ||
    CV_PROVEN_STRENGTHS[0];
  const activeRole =
    CV_EXPERIENCE.find((role) => role.id === activeRoleId) || CV_EXPERIENCE[0];

  const resolvedCvUrl = resolveCvDownloadUrl(cvUrl);
  const downloadFilename = (cvFilename || '').trim() || CV_PDF_DEFAULT_FILENAME;

  return (
    <>
      {/* ===================================================================
          01 / PROFILE — Minimal Scannable Overview & Verified Strengths
         =================================================================== */}
      <section
        id="story"
        className="bio-section bio-corp-section bio-profile-section"
        data-testid="bio-section-profile"
      >
        <div className="bio-container bio-profile-container">
          <Eyebrow
            index="01"
            label="Profile"
            rightLabel="Overview & Core Strengths"
          />

          <div className="bio-profile-canvas">
            {/* Top Band: Concise Executive Positioning + 4 Unique Key Facts */}
            <div className="bio-profile-top">
              <div className="bio-profile-intro">
                <p className="bio-profile-kicker">{CV_PROFILE.headline}</p>

                <RevealText
                  text="FINANCIAL RIGOR. MEASURABLE GROWTH."
                  mode="words"
                  as="h2"
                  stagger={24}
                  className="bio-display bio-profile-title"
                />

                <p className="bio-profile-statement">{CV_PROFILE.positioning}</p>
              </div>

              <dl className="bio-profile-metrics" aria-label="Verified career highlights">
                {CV_KEY_METRICS.map((item) => (
                  <div key={item.label} className="bio-profile-metric-cell">
                    <dd className="bio-display bio-profile-metric-val">{item.value}</dd>
                    <dt className="bio-profile-metric-label">{item.label}</dt>
                    <span className="bio-profile-metric-sub">{item.context}</span>
                  </div>
                ))}
              </dl>
            </div>

            {/* Minimal 4-Pillar Focus Switcher */}
            <div
              className="bio-profile-tabs"
              role="tablist"
              aria-label="Proven strength pillars"
            >
              {CV_PROVEN_STRENGTHS.map((pillar) => {
                const isSelected = pillar.id === activeStrength.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveStrengthId(pillar.id)}
                    className={`bio-profile-tab${isSelected ? ' is-active' : ''}`}
                  >
                    <span className="bio-profile-tab-top">
                      <span className="bio-profile-tab-idx">{pillar.index}</span>
                      <span className="bio-profile-tab-metric">{pillar.metric}</span>
                    </span>
                    <span className="bio-profile-tab-label">{pillar.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Clean Scannable Detail Band */}
            <div
              className="bio-profile-detail"
              role="tabpanel"
              aria-label={activeStrength.title}
            >
              <div className="bio-profile-detail-main">
                <div className="bio-profile-detail-head">
                  <h3 className="bio-display bio-profile-detail-title">
                    {activeStrength.title}
                  </h3>
                  <p className="bio-profile-detail-tagline">{activeStrength.tagline}</p>
                </div>

                <ul className="bio-profile-points">
                  {activeStrength.proofPoints.map((point) => (
                    <li key={point.label} className="bio-profile-point">
                      <span className="bio-profile-point-title">{point.label}</span>
                      <span className="bio-profile-point-desc">{point.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bio-profile-detail-side">
                <span className="bio-profile-side-label">Key Capabilities</span>
                <ul className="bio-profile-caps">
                  {activeStrength.capabilities.map((cap) => (
                    <li key={cap} className="bio-profile-cap">
                      <span className="bio-profile-cap-dot" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
                <div className="bio-profile-verified">
                  <span className="bio-profile-verified-label">Verified Across</span>
                  <span className="bio-profile-verified-orgs">
                    {activeStrength.organizations.join(' · ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
                {CV_EXPERIENCE.map((item) => {
                  const isSelected = item.id === activeRole.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveRoleId(item.id)}
                      className={`bio-corp-exp-tab${isSelected ? ' is-active' : ''}`}
                    >
                      <span className="bio-corp-exp-tab-period">{item.period}</span>
                      <span className="bio-corp-exp-tab-role">{item.role}</span>
                      <span className="bio-corp-exp-tab-org">
                        {item.company}
                        {item.division ? ` · ${item.division}` : ''}
                      </span>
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
          03 / VENTURES — RHT Ventures Ltd. Operating Brands
         =================================================================== */}
      <section
        id="ventures"
        className="bio-section bio-corp-section"
        data-testid="bio-section-ventures"
      >
        <div className="bio-container">
          <Eyebrow
            index="03"
            label="Ventures"
            rightLabel={corporateName}
          />

          <div className="bio-corp-section-header">
            <RevealText
              text="OPERATING PORTFOLIO."
              mode="words"
              as="h2"
              stagger={28}
              className="bio-display bio-corp-heading"
            />
            <Link to="/brands" className="bio-corp-inline-link">
              <span>All Operating Brands</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          {publishedVentures.length > 0 ? (
            <div
              className={`bio-corp-ventures-grid${
                publishedVentures.length === 2 || publishedVentures.length === 4
                  ? ' is-two-col'
                  : ''
              }`}
            >
              {publishedVentures.map((brand, idx) => (
                <Link
                  key={brand.id}
                  to={`/ventures/brands/${brand.slug}`}
                  className="bio-corp-venture-card bio-glass-tile"
                >
                  <div className="bio-corp-venture-media">
                    <LiquidImage
                      src={brand.coverImageUrl}
                      alt={`${brand.name} operating venture`}
                      aspectRatio="3 / 2"
                    />
                  </div>

                  <div className="bio-corp-venture-body">
                    <div className="bio-corp-venture-meta">
                      <span className="bio-corp-accent-text">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{brand.category || 'Operating Brand'}</span>
                    </div>

                    <div className="bio-corp-venture-title-row">
                      <h3 className="bio-display bio-corp-venture-name">
                        {brand.name}
                      </h3>
                      <ArrowUpRight
                        className="bio-corp-venture-arrow w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                    </div>

                    {(brand.tagline || brand.description) && (
                      <p className="bio-corp-venture-tagline">
                        {brand.tagline || brand.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bio-corp-venture-empty bio-glass-tile">
              <span className="bio-corp-panel-meta">{corporateName}</span>
              <p className="bio-corp-statement">
                Parent holding stewardship across consumer commerce, digital intelligence, and
                brand operations.
              </p>
              <Link to="/brands" className="bio-corp-inline-link">
                <span>Explore Brand Directory</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          )}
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
