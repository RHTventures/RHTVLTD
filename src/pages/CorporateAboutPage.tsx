import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { SafeImage } from '../components/shared/SafeImage';
import { SeoHead } from '../components/shared/SeoHead';
import { STARTER_ASSETS } from '../data/starterData';
import type { GalleryItem } from '../types/cms';
import { VenturesEcosystemSection } from '../components/ventures/VenturesEcosystemSection';
import {
  buildGovernancePillars,
  computeHoldingLedger,
  MIDNIGHT_FERN_PALETTE,
  selectCorporateMilestones,
  selectPublishedBrands,
  selectVentureProjects,
  type ProjectScopeFilter,
} from '../components/ventures/venturesModel';
import midnightFernBackdropImg from '../assets/images/midnight_fern_backdrop_1796946766353.jpg';
import '../styles/midnightFern.css';

const PROJECT_SCOPE_OPTIONS: Array<{ id: ProjectScopeFilter; label: string }> = [
  { id: 'all', label: 'All Initiatives' },
  { id: 'corporate', label: 'RHT Ventures' },
  { id: 'personal', label: 'Founder Works' },
];

/**
 * Explore Ventures & Corporate Holding Ecosystem view served at /home (and /ventures, /about).
 * Styled exclusively in the Midnight Fern 6-color frosted glass aesthetic.
 */
export const CorporateAboutPage: React.FC = () => {
  const {
    founderProfile,
    corporateProfile,
    brands,
    brandMetrics,
    projects,
    achievements,
    pages,
    siteSettings,
  } = useEcosystem();

  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [projectScope, setProjectScope] = useState<ProjectScopeFilter>('all');

  const publishedBrands = useMemo(() => selectPublishedBrands(brands), [brands]);
  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === 'published'),
    [projects]
  );
  const visibleProjects = useMemo(
    () => selectVentureProjects(projects, projectScope, 5),
    [projects, projectScope]
  );
  const corporateAchievements = useMemo(
    () => selectCorporateMilestones(achievements),
    [achievements]
  );
  const governancePillars = useMemo(
    () => buildGovernancePillars(corporateProfile),
    [corporateProfile]
  );
  const holdingLedger = useMemo(
    () =>
      computeHoldingLedger({
        publishedBrandCount: publishedBrands.length,
        publishedProjectCount: publishedProjects.length,
        corporateMilestoneCount: corporateAchievements.length,
        governancePillarCount: governancePillars.length,
      }),
    [
      publishedBrands.length,
      publishedProjects.length,
      corporateAchievements.length,
      governancePillars.length,
    ]
  );

  const coreValues = corporateProfile.coreValues || [];
  const leadershipTeam = corporateProfile.leadership || [];
  const mediaGallery = corporateProfile.mediaGallery || [];
  const executiveEmail = siteSettings.contactEmail || corporateProfile.contactEmail;
  const holdingLocation = corporateProfile.location || founderProfile.location;
  const aboutPageDoc = pages.find(
    (p) => p.routePath === '/home' || p.routePath === '/about' || p.slug === 'about'
  );

  useEffect(() => {
    if (!lightboxItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem]);

  return (
    <div className="mf-ventures-root">
      <SeoHead
        seo={aboutPageDoc?.seo || siteSettings.seoDefaults}
        fallbackTitle="Explore Ventures — RHT Ventures Ltd. Parent Holding & Ecosystem"
        fallbackDescription="Explore the parent holding mandate, operating brands, governance leadership, and flagship initiatives of RHT Ventures Ltd."
        jsonLd={{
          '@type': 'Organization',
          name: corporateProfile.name,
          founder: { '@type': 'Person', name: founderProfile.name },
          description: corporateProfile.summary,
        }}
      />

      {/* Fixed Atmospheric Midnight Fern Botanical Canopy Layer */}
      <div
        className="mf-backdrop-layer"
        style={{ backgroundImage: `url(${midnightFernBackdropImg})` }}
        aria-hidden="true"
      />

      {/* Page Foreground Layer */}
      <div className="relative z-10">
        {/* 1. Midnight Fern Hero Monolith — Parent Holding Identity */}
        <section id="corporate-identity" className="pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-20 lg:pb-24">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
            <div className="mf-glass-monolith overflow-hidden px-7 py-10 sm:px-11 sm:py-14 lg:px-14 lg:py-16">
              <div className="mf-specular-edge" aria-hidden="true" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                {/* Left Column: Reference-Matched Editorial Monolith */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-10">
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-[0.14em] text-[#8FB8AE]">
                      <span className="mf-kicker uppercase">01 · Explore Ventures</span>
                      {holdingLocation && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#8FB8AE]/85">{holdingLocation}</span>
                        </>
                      )}
                    </div>

                    <h1 className="mf-display text-[42px] sm:text-[54px] lg:text-[62px] leading-[1.03]">
                      {corporateProfile.name}
                    </h1>

                    {/* Signature Thin Horizontal Rule from Midnight Fern Reference */}
                    <span className="mf-rule" aria-hidden="true" />

                    {corporateProfile.headline && (
                      <p className="text-lg sm:text-[21px] font-light text-[#DCEBE6]/95 leading-[1.45] max-w-2xl">
                        {corporateProfile.headline}
                      </p>
                    )}

                    <p className="text-[15px] sm:text-base text-[#DCEBE6]/74 leading-[1.78] max-w-2xl">
                      {corporateProfile.summary}
                    </p>
                  </div>

                  {/* Single Primary CTA + Calm Secondary Link */}
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a href="#ventures-ecosystem" className="mf-btn-primary">
                      <span>Explore Operating Brands</span>
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <Link to="/Md.Rahat.Iqbal" className="mf-btn-glass group">
                      <span>Founder Biography</span>
                      <ArrowUpRight
                        className="w-4 h-4 text-[#8FB8AE] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>

                {/* Right Column: Architectural HQ Glass Frame + Holding Ledger */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div className="relative flex-1 min-h-[240px] sm:min-h-[300px] rounded-[20px] overflow-hidden border border-[#DCEBE6]/20 bg-[#0A1412]">
                    <SafeImage
                      src={corporateProfile.heroImageUrl}
                      fallbackSrc={STARTER_ASSETS.corporateHq}
                      alt={`${corporateProfile.name} corporate architecture`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
                      loading="eager"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1412]/72 via-[#17322E]/18 to-transparent"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-[#DCEBE6]/15"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Calm Holding Figures Bar */}
                  <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#DCEBE6]/14">
                    {holdingLedger.map((metric) => (
                      <div key={metric.id} className="space-y-1">
                        <p className="mf-display text-3xl sm:text-[38px] leading-none tabular-nums text-[#DCEBE6]">
                          {metric.value}
                        </p>
                        <p className="text-[11px] sm:text-xs text-[#8FB8AE] leading-snug">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Subtle 6-Step Midnight Fern Palette Signature Hairline */}
              <div
                className="mt-10 sm:mt-12 grid grid-cols-6 h-[3px] rounded-full overflow-hidden opacity-85"
                aria-hidden="true"
              >
                <span style={{ backgroundColor: MIDNIGHT_FERN_PALETTE.obsidian }} />
                <span style={{ backgroundColor: MIDNIGHT_FERN_PALETTE.pine }} />
                <span style={{ backgroundColor: MIDNIGHT_FERN_PALETTE.fern }} />
                <span style={{ backgroundColor: MIDNIGHT_FERN_PALETTE.sage }} />
                <span style={{ backgroundColor: MIDNIGHT_FERN_PALETTE.eucalyptus }} />
                <span style={{ backgroundColor: MIDNIGHT_FERN_PALETTE.dew }} />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Governance Mandate & Core Corporate Values */}
        {(governancePillars.length > 0 || coreValues.length > 0) && (
          <section className="relative py-16 sm:py-20 lg:py-24">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 space-y-16 lg:space-y-20">
              {governancePillars.length > 0 && (
                <div className="space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-3">
                      <p className="mf-kicker uppercase">Governance Mandate</p>
                      <h2 className="mf-display text-3xl sm:text-4xl lg:text-[44px] leading-[1.08]">
                        Calm Depth &amp; Institutional Architecture
                      </h2>
                    </div>
                    <p className="text-xs text-[#8FB8AE] max-w-xs leading-relaxed">
                      Foundational principles directing capital stewardship and independent brand
                      scale across the portfolio.
                    </p>
                  </div>

                  {/* Unified Glass Triptych with Hairline Dividers (Single Elevation) */}
                  <div className="mf-glass-panel overflow-hidden">
                    <div className="mf-specular-edge" aria-hidden="true" />
                    <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#DCEBE6]/12">
                      {governancePillars.map((pillar) => (
                        <div key={pillar.roman} className="p-8 sm:p-9 space-y-4">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs tabular-nums tracking-[0.16em] text-[#8FB8AE]">
                              {pillar.roman}.
                            </span>
                            <span
                              className="w-8 h-[2px] rounded-full"
                              style={{ backgroundColor: pillar.stepHex }}
                              aria-hidden="true"
                            />
                          </div>
                          <h3 className="mf-display text-2xl text-[#DCEBE6]">{pillar.label}</h3>
                          <p className="text-sm text-[#DCEBE6]/74 leading-[1.74]">{pillar.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {coreValues.length > 0 && (
                <div className="space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-2.5">
                      <p className="mf-kicker uppercase">Operating Principles</p>
                      <h2 className="mf-display text-3xl sm:text-4xl leading-[1.08]">
                        Core Corporate Values
                      </h2>
                    </div>
                    <p className="text-xs text-[#8FB8AE] max-w-sm leading-relaxed">
                      Shared architectural standards governing every subsidiary inside the RHT
                      Ventures portfolio.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                    {coreValues.map((val, idx) => (
                      <div
                        key={val.id}
                        className="pt-6 border-t border-[#8FB8AE]/30 space-y-3"
                      >
                        <p className="text-xs tabular-nums tracking-[0.12em] text-[#8FB8AE]">
                          {String(idx + 1).padStart(2, '0')}
                        </p>
                        <h3 className="mf-display text-xl text-[#DCEBE6]">{val.title}</h3>
                        <p className="text-sm text-[#DCEBE6]/72 leading-[1.7]">
                          {val.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
          <div className="mf-divider" aria-hidden="true" />
        </div>

        {/* 3. Interactive Multi-Brand Ecosystem (Flowing Showcase + Glass Directory) */}
        <VenturesEcosystemSection
          publishedBrands={publishedBrands}
          brandMetrics={brandMetrics}
        />

        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
          <div className="mf-divider" aria-hidden="true" />
        </div>

        {/* 4. Corporate Leadership & Strategic Milestones */}
        {(leadershipTeam.length > 0 || corporateAchievements.length > 0) && (
          <section id="governance-milestones" className="relative py-20 sm:py-24 lg:py-28">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Leadership Column */}
              <div className="lg:col-span-5 space-y-7">
                <div className="space-y-3">
                  <p className="mf-kicker uppercase">03 · Governance &amp; Leadership</p>
                  <h2 className="mf-display text-4xl sm:text-[44px] leading-[1.06]">
                    Corporate Leadership
                  </h2>
                  <span className="mf-rule" aria-hidden="true" />
                </div>

                <div className="space-y-5">
                  {leadershipTeam.map((member) => (
                    <div key={member.id} className="mf-glass-panel p-7 space-y-5">
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-[#DCEBE6]/20 bg-[#0A1412]">
                          <SafeImage
                            src={member.avatarUrl}
                            fallbackSrc={STARTER_ASSETS.founderPortrait}
                            alt={member.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h3 className="mf-display text-2xl text-[#DCEBE6] leading-tight">
                            {member.name}
                          </h3>
                          <p className="text-xs tracking-[0.06em] text-[#8FB8AE]">{member.role}</p>
                        </div>
                      </div>

                      <p className="text-sm text-[#DCEBE6]/76 leading-[1.74]">{member.bio}</p>

                      <div className="pt-4 border-t border-[#DCEBE6]/12">
                        <Link
                          to="/Md.Rahat.Iqbal"
                          className="group inline-flex items-center gap-2 text-xs font-medium text-[#DCEBE6] hover:text-[#8FB8AE] transition-colors"
                        >
                          <span>Read Full Executive Profile</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#8FB8AE] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Milestones Column */}
              <div className="lg:col-span-7 space-y-7">
                <div className="space-y-3">
                  <p className="mf-kicker uppercase">Verified Corporate Record</p>
                  <h2 className="mf-display text-4xl sm:text-[44px] leading-[1.06]">
                    Strategic Initiatives &amp; Milestones
                  </h2>
                  <span className="mf-rule" aria-hidden="true" />
                </div>

                <div className="mf-glass-panel overflow-hidden">
                  {corporateAchievements.length === 0 ? (
                    <div className="p-8 text-sm text-[#8FB8AE]">
                      Verified corporate milestones and governance records appear here.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#DCEBE6]/12">
                      {corporateAchievements.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-6 sm:px-8 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start"
                        >
                          <div className="sm:col-span-3 space-y-1">
                            <p className="text-xs tabular-nums tracking-[0.08em] text-[#8FB8AE]">
                              {String(idx + 1).padStart(2, '0')} · {item.dateLabel}
                            </p>
                            <p className="text-[11px] tracking-[0.05em] text-[#DCEBE6]/55 capitalize">
                              {item.kind}
                            </p>
                          </div>
                          <div className="sm:col-span-9 space-y-1.5">
                            <h3 className="text-base sm:text-lg font-medium text-[#DCEBE6]">
                              {item.title}
                            </h3>
                            {item.summary && (
                              <p className="text-sm text-[#DCEBE6]/72 leading-[1.68]">
                                {item.summary}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
          <div className="mf-divider" aria-hidden="true" />
        </div>

        {/* 5. Flagship Projects & Architectural Works */}
        <section className="relative py-20 sm:py-24 lg:py-28">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="mf-kicker uppercase">04 · Selected Initiatives</p>
                <h2 className="mf-display text-4xl sm:text-5xl leading-[1.06]">
                  Flagship Projects &amp; Architectural Works
                </h2>
                <span className="mf-rule" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div
                  role="group"
                  aria-label="Filter flagship initiatives by scope"
                  className="mf-recessed-rail inline-flex items-center gap-1 p-1.5 rounded-2xl"
                >
                  {PROJECT_SCOPE_OPTIONS.map((option) => {
                    const active = projectScope === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setProjectScope(option.id)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] ${
                          active
                            ? 'bg-[#DCEBE6] text-[#0A1412]'
                            : 'text-[#8FB8AE] hover:text-[#DCEBE6] hover:bg-[#27524B]/45'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                <Link
                  to="/projects"
                  className="group inline-flex items-center gap-2 pb-1 border-b border-[#8FB8AE]/35 hover:border-[#DCEBE6] text-sm font-medium text-[#DCEBE6] hover:text-[#8FB8AE] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>All Projects</span>
                  <ArrowRight className="w-4 h-4 text-[#8FB8AE] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            <div className="mf-glass-panel overflow-hidden">
              {visibleProjects.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <p className="text-sm text-[#8FB8AE]">
                    No published initiatives match this scope filter yet.
                  </p>
                  {projectScope !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setProjectScope('all')}
                      className="mf-btn-glass text-xs"
                    >
                      Show All Initiatives
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  <div
                    className="hidden md:grid md:grid-cols-12 gap-6 px-8 py-4 text-[11px] tracking-[0.14em] uppercase text-[#8FB8AE]/80 border-b border-[#DCEBE6]/12 bg-[#0A1412]/35"
                    aria-hidden="true"
                  >
                    <span className="md:col-span-1">No.</span>
                    <span className="md:col-span-5">Initiative</span>
                    <span className="md:col-span-5">Overview</span>
                    <span className="md:col-span-1 text-right">Open</span>
                  </div>

                  <div className="divide-y divide-[#DCEBE6]/12">
                    {visibleProjects.map((project, idx) => (
                      <Link
                        key={project.id}
                        to={`/projects?project=${project.slug}`}
                        className="px-6 sm:px-8 py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center group hover:bg-[#27524B]/32 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#DCEBE6]"
                      >
                        <span className="md:col-span-1 text-xs tabular-nums text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-colors">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="md:col-span-5 space-y-1.5 transition-transform duration-200 group-hover:translate-x-1">
                          <h3 className="text-lg sm:text-[19px] font-medium tracking-[-0.01em] text-[#DCEBE6] group-hover:text-white transition-colors">
                            {project.title}
                          </h3>
                          <p className="text-xs text-[#8FB8AE] tabular-nums">
                            {project.category} ·{' '}
                            {project.scope === 'corporate' ? 'RHT Ventures' : 'Personal'} ·{' '}
                            {project.year || 'Active'}
                          </p>
                        </div>
                        <p className="md:col-span-5 text-sm text-[#DCEBE6]/72 leading-[1.68] line-clamp-2">
                          {project.summary}
                        </p>
                        <div className="md:col-span-1 md:text-right">
                          <ArrowUpRight className="w-4 h-4 inline-block text-[#8FB8AE] transition-all duration-200 group-hover:text-[#DCEBE6] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Corporate Visual Archive */}
        {mediaGallery.length > 0 && (
          <>
            <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
              <div className="mf-divider" aria-hidden="true" />
            </div>

            <section className="relative py-20 sm:py-24 lg:py-28">
              <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 space-y-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-3">
                    <p className="mf-kicker uppercase">05 · Architectural Studies</p>
                    <h2 className="mf-display text-4xl sm:text-5xl leading-[1.06]">
                      Corporate Visual Archive
                    </h2>
                    <span className="mf-rule" aria-hidden="true" />
                  </div>
                  <p className="text-xs tracking-[0.06em] text-[#8FB8AE]">
                    Select any frame to inspect full-scale
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
                  {mediaGallery.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Inspect ${item.caption}`}
                      onClick={() => setLightboxItem(item)}
                      className="mf-glass-panel mf-glass-panel-interactive group text-left overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6]"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#0A1412]">
                        <SafeImage
                          src={item.url}
                          alt={item.alt}
                          className="w-full h-full object-cover group-hover:scale-[1.035] transition-transform duration-500"
                        />
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1412]/55 via-transparent to-transparent"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="px-5 py-4 flex items-center justify-between gap-3">
                        <p className="text-xs text-[#DCEBE6]/82 group-hover:text-[#DCEBE6] transition-colors">
                          {item.caption}
                        </p>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#8FB8AE] group-hover:text-[#DCEBE6] shrink-0 transition-colors" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* 7. Direct Executive Collaboration Monolith */}
        <section className="relative pt-6 pb-24 sm:pb-28 lg:pb-32">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
            <div className="mf-glass-monolith overflow-hidden px-8 py-12 sm:px-14 sm:py-16 lg:px-16 lg:py-20">
              <div className="mf-specular-edge" aria-hidden="true" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <p className="mf-kicker uppercase">
                    {mediaGallery.length > 0 ? '06' : '05'} · Direct Executive Channel
                  </p>
                  <h2 className="mf-display text-3xl sm:text-4xl lg:text-[48px] leading-[1.06]">
                    Partnerships, Brand Enquiries &amp; Strategic Dialogue
                  </h2>
                  <span className="mf-rule" aria-hidden="true" />
                  <p className="text-[15px] sm:text-base text-[#DCEBE6]/76 leading-[1.74] max-w-xl pt-1">
                    Submit verified enquiries directly to the RHT Ventures Ltd. office or connect
                    regarding any operating brand in the portfolio.
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-4">
                  <Link to="/contact" className="mf-btn-primary group">
                    <span>Contact RHT Ventures</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                  {executiveEmail && (
                    <a
                      href={`mailto:${executiveEmail}`}
                      className="text-xs text-[#8FB8AE] hover:text-[#DCEBE6] transition-colors"
                    >
                      {executiveEmail}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Accessible Midnight Fern Frosted Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.caption}
          className="fixed inset-0 z-50 bg-[#0A1412]/88 backdrop-blur-md flex items-center justify-center p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="mf-glass-monolith max-w-4xl w-full p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 text-sm text-[#DCEBE6]">
              <span className="font-light tracking-[0.01em]">{lightboxItem.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close media viewer"
                className="p-2.5 rounded-xl bg-[#17322E]/80 border border-[#DCEBE6]/20 hover:bg-[#27524B] text-[#DCEBE6] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#DCEBE6]/18 bg-[#0A1412]">
              <SafeImage
                src={lightboxItem.url}
                alt={lightboxItem.alt}
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
