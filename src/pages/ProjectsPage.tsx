import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import type { ProjectItem } from '../types/cms';
import { sanitizeUrl } from '../utils/ecosystem';
import {
  computePortfolioProjectStats,
  groupProjectsByBrand,
  PROJECT_STAGE_MAP,
  PROJECT_STAGES,
  resolveProjectProgress,
  resolveProjectStage,
} from '../utils/projectTracking';
import { SafeImage } from '../components/shared/SafeImage';
import { SeoHead } from '../components/shared/SeoHead';
import midnightFernBackdropImg from '../assets/images/midnight_fern_backdrop_1796946766353.jpg';
import '../styles/midnightFern.css';

export const ProjectsPage: React.FC = () => {
  const { projects, brands, siteSettings, isStaff } = useEcosystem();
  const [searchParams, setSearchParams] = useSearchParams();
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder),
    [projects]
  );

  // Auto-open project modal if ?project=slug is provided in URL
  useEffect(() => {
    const slugParam = searchParams.get('project');
    if (slugParam) {
      const matched = publishedProjects.find((p) => p.slug === slugParam);
      if (matched) setActiveProject(matched);
    }
  }, [searchParams, publishedProjects]);

  // Close project dossier modal on Escape key
  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
        if (searchParams.has('project')) {
          const next = new URLSearchParams(searchParams);
          next.delete('project');
          setSearchParams(next, { replace: true });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject, searchParams, setSearchParams]);

  const publishedBrands = useMemo(
    () => brands.filter((b) => b.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder),
    [brands]
  );

  const allBrandGroups = useMemo(
    () => groupProjectsByBrand(publishedProjects, publishedBrands, { includeEmptyBrands: true }),
    [publishedProjects, publishedBrands]
  );

  const overallStats = useMemo(
    () => computePortfolioProjectStats(publishedProjects),
    [publishedProjects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedProjects.filter((p) => {
      if (brandFilter === '__holding__' && p.brandSlug) return false;
      if (brandFilter !== 'all' && brandFilter !== '__holding__' && p.brandSlug !== brandFilter) {
        return false;
      }
      if (stageFilter !== 'all' && resolveProjectStage(p) !== stageFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.lead || '').toLowerCase().includes(q) ||
        (p.currentUpdate || '').toLowerCase().includes(q)
      );
    });
  }, [publishedProjects, brandFilter, stageFilter, searchQuery]);

  const visibleBrandGroups = useMemo(() => {
    const isUnfilteredSearch = stageFilter === 'all' && !searchQuery.trim();
    const targetBrands =
      brandFilter === 'all'
        ? publishedBrands
        : brandFilter === '__holding__'
          ? []
          : publishedBrands.filter((b) => b.slug === brandFilter);
    return groupProjectsByBrand(filteredProjects, targetBrands, {
      includeEmptyBrands: isUnfilteredSearch && brandFilter !== '__holding__',
    });
  }, [filteredProjects, publishedBrands, brandFilter, stageFilter, searchQuery]);

  const activeGroups = useMemo(
    () => visibleBrandGroups.filter((g) => g.projects.length > 0),
    [visibleBrandGroups]
  );

  const stagedGroups = useMemo(
    () => visibleBrandGroups.filter((g) => g.projects.length === 0),
    [visibleBrandGroups]
  );

  const openProject = (project: ProjectItem) => {
    setActiveProject(project);
    setSearchParams({ project: project.slug });
  };

  const closeProject = () => {
    setActiveProject(null);
    if (searchParams.has('project')) {
      const next = new URLSearchParams(searchParams);
      next.delete('project');
      setSearchParams(next, { replace: true });
    }
  };

  const activeModalBrand = activeProject?.brandSlug
    ? brands.find((b) => b.slug === activeProject.brandSlug)
    : undefined;

  return (
    <div className="mf-ventures-root">
      <SeoHead
        fallbackTitle={`Running Projects by Brand — ${siteSettings.siteName}`}
        fallbackDescription="Explore live running projects, delivery milestones, and strategic initiatives organized under each operating brand of RHT Ventures Ltd."
      />

      {/* Fixed Atmospheric Midnight Fern Botanical Canopy Layer */}
      <div
        className="mf-backdrop-layer"
        style={{ backgroundImage: `url(${midnightFernBackdropImg})` }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-10 sm:pt-14 lg:pt-16 pb-20 sm:pb-24 lg:pb-28 space-y-12 lg:space-y-14">
        {/* 1. Midnight Fern Hero Monolith — Delivery Mandate & Operational Ledger */}
        <section className="mf-glass-monolith overflow-hidden px-7 py-10 sm:px-11 sm:py-12 lg:px-14 lg:py-14">
          <div className="mf-specular-edge" aria-hidden="true" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-[0.14em] text-[#8FB8AE]">
                <span className="mf-kicker uppercase">01 · Live Venture Delivery</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#8FB8AE]/85">RHT Ventures Ltd.</span>
              </div>

              <h1 className="mf-display text-[38px] sm:text-[50px] lg:text-[58px] leading-[1.04]">
                Running Projects Across Brands
              </h1>

              <span className="mf-rule" aria-hidden="true" />

              <p className="text-[15px] sm:text-base text-[#DCEBE6]/76 leading-[1.76] max-w-2xl">
                Active product builds, operational rollouts, and strategic initiatives structured
                directly under each operating brand within RHT Ventures Ltd.
              </p>

              {isStaff && (
                <div className="pt-1">
                  <Link
                    to="/admin?tab=projects"
                    className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#8FB8AE] hover:text-[#DCEBE6] transition-colors"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Manage &amp; Track Projects →</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Calm Operational Ledger */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-4 sm:gap-6 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#DCEBE6]/14 lg:pl-8">
              <div className="space-y-1">
                <p className="mf-display text-3xl sm:text-[40px] leading-none tabular-nums text-[#DCEBE6]">
                  {String(overallStats.total).padStart(2, '0')}
                </p>
                <p className="text-xs tracking-[0.04em] text-[#8FB8AE]">Running Programs</p>
              </div>
              <div className="space-y-1">
                <p className="mf-display text-3xl sm:text-[40px] leading-none tabular-nums text-[#DCEBE6]">
                  {String(publishedBrands.length).padStart(2, '0')}
                </p>
                <p className="text-xs tracking-[0.04em] text-[#8FB8AE]">Operating Brands</p>
              </div>
              <div className="space-y-1">
                <p className="mf-display text-3xl sm:text-[40px] leading-none tabular-nums text-[#8FB8AE]">
                  {overallStats.averageProgress}%
                </p>
                <p className="text-xs tracking-[0.04em] text-[#8FB8AE]">Avg. Progress</p>
              </div>
            </div>
          </div>

          {/* Continuous 6-Stop Midnight Fern Signature Hairline */}
          <div
            className="mt-10 h-[2px] w-full rounded-full"
            style={{
              background:
                'linear-gradient(90deg, rgba(23,50,46,0.45) 0%, #17322E 16%, #27524B 36%, #4D7B73 58%, #8FB8AE 80%, #DCEBE6 100%)',
            }}
            aria-hidden="true"
          />
        </section>

        {/* 2. Recessed Brand Tabs, Delivery Stage Filter & Search Controls */}
        <section
          aria-label="Filter running projects"
          className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between"
        >
          <div
            className="mf-recessed-rail inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl"
            role="tablist"
            aria-label="Filter by operating brand"
          >
            <button
              type="button"
              role="tab"
              aria-selected={brandFilter === 'all'}
              onClick={() => setBrandFilter('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] ${
                brandFilter === 'all'
                  ? 'bg-[#DCEBE6] text-[#0A1412] shadow-sm'
                  : 'text-[#8FB8AE] hover:text-[#DCEBE6] hover:bg-[#27524B]/45'
              }`}
            >
              All Brands
            </button>

            {allBrandGroups.map((group) => {
              const selected = brandFilter === group.key;
              return (
                <button
                  key={group.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setBrandFilter(group.key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] ${
                    selected
                      ? 'bg-[#DCEBE6] text-[#0A1412] shadow-sm'
                      : 'text-[#8FB8AE] hover:text-[#DCEBE6] hover:bg-[#27524B]/45'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-[2px] shrink-0"
                    style={{ backgroundColor: selected ? '#17322E' : group.accent }}
                    aria-hidden="true"
                  />
                  <span>{group.name}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      selected ? 'text-[#27524B]' : 'text-[#8FB8AE]/75'
                    }`}
                  >
                    {group.projects.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <select
              aria-label="Filter by delivery stage"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="mf-recessed-rail pl-3.5 pr-8 py-2.5 text-xs rounded-2xl text-[#DCEBE6] focus:outline-none focus:border-[#DCEBE6]/55 transition-colors"
            >
              <option value="all" className="bg-[#0A1412] text-[#DCEBE6]">
                All Stages
              </option>
              {PROJECT_STAGES.map((st) => (
                <option key={st.id} value={st.id} className="bg-[#0A1412] text-[#DCEBE6]">
                  {st.shortLabel}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-[#8FB8AE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search running projects..."
                aria-label="Search running projects"
                className="mf-recessed-rail w-full pl-10 pr-9 py-2.5 text-xs rounded-2xl text-[#DCEBE6] placeholder:text-[#8FB8AE]/75 focus:outline-none focus:border-[#DCEBE6]/55 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear project search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FB8AE] hover:text-[#DCEBE6]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 3. Brand-Grouped Running Projects Ledger (Active tracks first, staged divisions below) */}
        <section aria-label="Running projects by brand" className="space-y-10 lg:space-y-12">
          {visibleBrandGroups.length === 0 ? (
            <div className="mf-glass-panel p-14 text-center space-y-4">
              <p className="text-sm text-[#DCEBE6]/82">
                No running projects match your current brand or stage filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBrandFilter('all');
                  setStageFilter('all');
                  setSearchQuery('');
                }}
                className="mf-btn-glass text-xs"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              {activeGroups.map((group, groupIndex) => (
                <motion.section
                  key={group.key}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: groupIndex * 0.04 }}
                  className="mf-glass-panel overflow-hidden p-6 sm:p-8 lg:p-10 space-y-6"
                >
                  <div className="mf-specular-edge" aria-hidden="true" />

                  {/* Brand Division Header */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCEBE6]/14">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-7 h-[2px] rounded-full shrink-0"
                          style={{ backgroundColor: group.accent || '#8FB8AE' }}
                          aria-hidden="true"
                        />
                        <span className="mf-kicker uppercase text-[11px]">{group.category}</span>
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <h2 className="mf-display text-3xl sm:text-4xl text-[#DCEBE6]">
                          {group.name}
                        </h2>
                        {group.brand?.tagline && (
                          <p className="text-xs text-[#8FB8AE]/85 max-w-md truncate">
                            {group.brand.tagline}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                      <div className="flex items-center gap-4 text-xs text-[#8FB8AE]">
                        <span className="tabular-nums">
                          <strong className="text-[#DCEBE6] font-medium">
                            {group.projects.length}
                          </strong>{' '}
                          {group.projects.length === 1 ? 'Program' : 'Programs'}
                        </span>
                        <span aria-hidden="true" className="text-[#DCEBE6]/25">
                          ·
                        </span>
                        <div className="flex items-center gap-2.5">
                          <span className="tabular-nums text-[#DCEBE6]">
                            {group.averageProgress}% avg
                          </span>
                          <div className="w-16 h-1.5 rounded-full bg-[#0A1412]/70 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${group.averageProgress}%`,
                                background:
                                  'linear-gradient(90deg, #4D7B73 0%, #8FB8AE 62%, #DCEBE6 100%)',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {group.slug && (
                        <Link
                          to={`/ventures/brands/${group.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DCEBE6] hover:text-[#8FB8AE] transition-colors whitespace-nowrap"
                        >
                          <span>Brand Page</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#8FB8AE]" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Running Project Rows */}
                  <div className="divide-y divide-[#DCEBE6]/10">
                    {group.projects.map((project, idx) => {
                      const stage = resolveProjectStage(project);
                      const stageMeta = PROJECT_STAGE_MAP[stage];
                      const progress = resolveProjectProgress(project);
                      const milestones = project.milestones || [];
                      const completedMilestones = milestones.filter((m) => m.done).length;
                      const rowNumber = String(idx + 1).padStart(2, '0');

                      return (
                        <article
                          key={project.id}
                          className="group py-6 first:pt-1 last:pb-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:bg-[#27524B]/18 transition-colors px-3 -mx-3 rounded-2xl"
                        >
                          {/* Thumbnail */}
                          <div className="lg:col-span-2">
                            <button
                              type="button"
                              onClick={() => openProject(project)}
                              className="block w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#DCEBE6]/16 bg-[#0A1412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6]"
                            >
                              <SafeImage
                                src={project.coverImageUrl}
                                alt={project.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </button>
                          </div>

                          {/* Running Program Identity & Current Update */}
                          <div className="lg:col-span-5 space-y-2 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#8FB8AE]">
                              <span className="tabular-nums text-[#8FB8AE]/80">{rowNumber}</span>
                              <span aria-hidden="true" className="text-[#DCEBE6]/25">
                                ·
                              </span>
                              <span className="tracking-[0.08em] uppercase text-[11px]">
                                {project.category}
                              </span>
                              <span aria-hidden="true" className="text-[#DCEBE6]/25">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[#DCEBE6]">
                                <span
                                  className="w-2 h-2 rounded-[2px] shrink-0"
                                  style={{ backgroundColor: stageMeta.color }}
                                  aria-hidden="true"
                                />
                                <span>{stageMeta.shortLabel}</span>
                              </span>
                              {(project.targetDate || project.year) && (
                                <>
                                  <span aria-hidden="true" className="text-[#DCEBE6]/25">
                                    ·
                                  </span>
                                  <span className="tabular-nums">
                                    {project.targetDate
                                      ? `Target ${project.targetDate}`
                                      : project.year}
                                  </span>
                                </>
                              )}
                            </div>

                            <h3 className="mf-display text-2xl text-[#DCEBE6] group-hover:text-white transition-colors">
                              <button
                                type="button"
                                onClick={() => openProject(project)}
                                className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] rounded"
                              >
                                {project.title}
                              </button>
                            </h3>

                            <p className="text-sm text-[#DCEBE6]/72 leading-[1.66] line-clamp-2">
                              {project.summary}
                            </p>

                            {project.currentUpdate && (
                              <p className="text-xs text-[#DCEBE6]/86 pt-1 leading-relaxed">
                                <span className="uppercase tracking-[0.14em] text-[#8FB8AE] font-medium mr-2">
                                  Update
                                </span>
                                {project.currentUpdate}
                              </p>
                            )}
                          </div>

                          {/* Delivery Progress & Milestones */}
                          <div className="lg:col-span-3 space-y-2.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[11px] uppercase tracking-[0.14em] text-[#8FB8AE]">
                                {stageMeta.label}
                              </span>
                              <span className="mf-display text-2xl tabular-nums text-[#DCEBE6]">
                                {progress}%
                              </span>
                            </div>

                            <div
                              className="h-1.5 w-full rounded-full bg-[#0A1412]/72 overflow-hidden"
                              role="progressbar"
                              aria-valuenow={progress}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${project.title} completion progress`}
                            >
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${progress}%`,
                                  background:
                                    'linear-gradient(90deg, #4D7B73 0%, #8FB8AE 60%, #DCEBE6 100%)',
                                }}
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8FB8AE]/85">
                              <span className="tabular-nums">
                                {milestones.length > 0
                                  ? `${completedMilestones}/${milestones.length} milestones done`
                                  : project.scope === 'corporate'
                                    ? 'Brand operating track'
                                    : 'Executive initiative'}
                              </span>
                              {(project.lead || project.role) && (
                                <span className="truncate max-w-[160px]">
                                  {project.lead || project.role}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Dossier Action */}
                          <div className="lg:col-span-2 flex lg:justify-end">
                            <button
                              type="button"
                              onClick={() => openProject(project)}
                              className="mf-btn-glass !min-h-[42px] !px-4 !py-2 !text-xs"
                            >
                              <span>Inspect Dossier</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#8FB8AE]" aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </motion.section>
              ))}

              {/* Staged Operating Divisions in a compact, balanced 2-column Midnight Fern grid */}
              {stagedGroups.length > 0 && (
                <div className="space-y-6 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1.5">
                      <p className="mf-kicker uppercase text-[11px]">
                        02 · Operating Divisions · Pipeline Staged
                      </p>
                      <h2 className="mf-display text-2xl sm:text-3xl text-[#DCEBE6]">
                        Active Subsidiary Pipelines
                      </h2>
                    </div>
                    <p className="text-xs text-[#8FB8AE]/85">
                      Dedicated brand tracks publish here as delivery milestones advance.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {stagedGroups.map((group) => (
                      <div
                        key={group.key}
                        className="mf-glass-panel p-6 sm:p-7 flex flex-col justify-between gap-5"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-5 h-[2px] rounded-full shrink-0"
                              style={{ backgroundColor: group.accent || '#8FB8AE' }}
                              aria-hidden="true"
                            />
                            <span className="text-[11px] uppercase tracking-[0.14em] text-[#8FB8AE] truncate">
                              {group.category}
                            </span>
                          </div>
                          <h3 className="mf-display text-2xl text-[#DCEBE6]">{group.name}</h3>
                          {group.brand?.tagline && (
                            <p className="text-xs text-[#DCEBE6]/74 leading-relaxed line-clamp-2">
                              {group.brand.tagline}
                            </p>
                          )}
                        </div>

                        <div className="pt-4 border-t border-[#DCEBE6]/12 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs text-[#8FB8AE]/80">Pipeline staged</span>
                          <div className="flex items-center gap-2.5">
                            {isStaff && group.slug && (
                              <Link
                                to={`/admin?tab=projects&brand=${group.slug}`}
                                className="mf-btn-primary !min-h-[38px] !px-3.5 !py-1.5 !text-xs"
                              >
                                Launch Track →
                              </Link>
                            )}
                            {group.slug && (
                              <Link
                                to={`/ventures/brands/${group.slug}`}
                                className="mf-btn-glass !min-h-[38px] !px-3.5 !py-1.5 !text-xs"
                              >
                                <span>Explore {group.name}</span>
                                <ArrowUpRight
                                  className="w-3.5 h-3.5 text-[#8FB8AE]"
                                  aria-hidden="true"
                                />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Running Project Dossier & Progress Modal — Portaled cleanly above sticky header */}
      {activeProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeProject.title}
            className="mf-modal-portal fixed inset-0 z-[90] bg-[#0A1412]/84 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={closeProject}
          >
            <div
              className="mf-glass-monolith max-w-3xl w-full max-h-[88vh] overflow-y-auto text-[#DCEBE6]"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#102420]/95 backdrop-blur-md border-b border-[#DCEBE6]/14 gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                  style={{ backgroundColor: activeModalBrand?.theme?.accent || '#8FB8AE' }}
                />
                <span className="mf-kicker uppercase text-[11px] truncate">
                  {activeModalBrand ? activeModalBrand.name : 'RHT Ventures Holding'} ·{' '}
                  {activeProject.category}
                </span>
              </div>
              <button
                type="button"
                onClick={closeProject}
                className="p-2 rounded-xl border border-[#DCEBE6]/16 text-[#8FB8AE] hover:text-[#DCEBE6] hover:bg-[#27524B]/50 transition-colors shrink-0"
                aria-label="Close project dossier"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeProject.coverImageUrl && (
              <div className="aspect-[16/9] border-b border-[#DCEBE6]/12 bg-[#0A1412]">
                <SafeImage
                  src={activeProject.coverImageUrl}
                  alt={activeProject.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <h2 className="mf-display text-3xl sm:text-4xl text-[#DCEBE6]">
                  {activeProject.title}
                </h2>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#8FB8AE]">
                  <span className="inline-flex items-center gap-1.5 text-[#DCEBE6]">
                    <span
                      className="w-2 h-2 rounded-[2px]"
                      style={{
                        backgroundColor: PROJECT_STAGE_MAP[resolveProjectStage(activeProject)].color,
                      }}
                    />
                    {PROJECT_STAGE_MAP[resolveProjectStage(activeProject)].label}
                  </span>
                  {activeProject.targetDate && <span>Target: {activeProject.targetDate}</span>}
                  {activeProject.year && <span>Period: {activeProject.year}</span>}
                  {activeProject.lead && <span>Lead: {activeProject.lead}</span>}
                  {activeProject.role && <span>Role: {activeProject.role}</span>}
                </div>
              </div>

              {/* Delivery Progress Strip */}
              <div className="p-4 sm:p-5 rounded-2xl border border-[#DCEBE6]/14 bg-[#0A1412]/58 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#8FB8AE]">
                    Delivery Completion
                  </span>
                  <span className="text-sm tabular-nums text-[#DCEBE6] font-medium">
                    {resolveProjectProgress(activeProject)}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#17322E] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${resolveProjectProgress(activeProject)}%`,
                      background:
                        'linear-gradient(90deg, #4D7B73 0%, #8FB8AE 60%, #DCEBE6 100%)',
                    }}
                  />
                </div>
                {activeProject.currentUpdate && (
                  <p className="text-xs text-[#DCEBE6]/86 leading-relaxed pt-1">
                    <span className="uppercase tracking-[0.14em] text-[#8FB8AE] font-medium mr-2">
                      Latest Update
                    </span>
                    {activeProject.currentUpdate}
                  </p>
                )}
              </div>

              <p className="text-base text-[#DCEBE6]/84 leading-[1.74]">{activeProject.summary}</p>

              {/* Delivery Milestones */}
              {activeProject.milestones && activeProject.milestones.length > 0 && (
                <div className="pt-4 border-t border-[#DCEBE6]/12 space-y-3">
                  <h3 className="mf-kicker uppercase text-[11px]">Delivery Milestones</h3>
                  <ul className="divide-y divide-[#DCEBE6]/10 border-t border-b border-[#DCEBE6]/10">
                    {activeProject.milestones.map((ms) => (
                      <li
                        key={ms.id}
                        className="py-3 flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          {ms.done ? (
                            <CheckCircle2 className="w-4 h-4 text-[#8FB8AE] shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#4D7B73] shrink-0" />
                          )}
                          <span
                            className={
                              ms.done ? 'text-[#8FB8AE]/80 line-through' : 'text-[#DCEBE6]'
                            }
                          >
                            {ms.title}
                          </span>
                        </span>
                        {ms.dueLabel && (
                          <span className="text-xs tabular-nums text-[#8FB8AE]/80 shrink-0">
                            {ms.dueLabel}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeProject.details && (
                <div className="pt-4 border-t border-[#DCEBE6]/12 space-y-2">
                  <h3 className="mf-kicker uppercase text-[11px]">Architectural Brief</h3>
                  <p className="text-sm text-[#DCEBE6]/74 leading-[1.72] whitespace-pre-line">
                    {activeProject.details}
                  </p>
                </div>
              )}

              <div className="pt-6 border-t border-[#DCEBE6]/12 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  {activeProject.brandSlug && (
                    <Link
                      to={`/ventures/brands/${activeProject.brandSlug}`}
                      className="mf-btn-glass !min-h-[42px] !px-4 !py-2 !text-xs"
                    >
                      <span>Visit {activeModalBrand?.name || 'Brand'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#8FB8AE]" aria-hidden="true" />
                    </Link>
                  )}
                  {sanitizeUrl(activeProject.externalUrl) && (
                    <a
                      href={sanitizeUrl(activeProject.externalUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mf-btn-glass !min-h-[42px] !px-4 !py-2 !text-xs"
                    >
                      <span>External Reference</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#8FB8AE]" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <Link
                  to="/contact"
                  className="mf-btn-primary !min-h-[44px] !px-5 !py-2.5 !text-xs"
                >
                  Discuss This Initiative
                </Link>
              </div>
            </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
