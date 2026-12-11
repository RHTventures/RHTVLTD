import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, LayoutGrid, Rows3 } from 'lucide-react';
import type { BrandEntity, BrandMetric } from '../../types/cms';
import { FlowingMenu } from '../ui/FlowingMenu';
import { computeFlowingMenuHeight, mapBrandsToFlowingMenuItems } from '../ui/flowingMenuMath';
import { SafeImage } from '../shared/SafeImage';
import { BrandLogoMark } from '../brand-template/BrandLogoMark';
import {
  extractVentureSectors,
  filterVentureBrands,
  getLatestBrandMetric,
} from './venturesModel';

interface VenturesEcosystemSectionProps {
  publishedBrands: BrandEntity[];
  brandMetrics: BrandMetric[];
}

export const VenturesEcosystemSection: React.FC<VenturesEcosystemSectionProps> = ({
  publishedBrands,
  brandMetrics,
}) => {
  const navigate = useNavigate();
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'flowing' | 'grid'>('flowing');

  const sectors = useMemo(() => extractVentureSectors(publishedBrands), [publishedBrands]);

  const filteredBrands = useMemo(
    () => filterVentureBrands(publishedBrands, selectedSector),
    [publishedBrands, selectedSector]
  );

  const flowingItems = useMemo(
    () => mapBrandsToFlowingMenuItems(filteredBrands),
    [filteredBrands]
  );

  const flowingHeight = computeFlowingMenuHeight(Math.max(1, flowingItems.length));

  return (
    <section id="ventures-ecosystem" className="relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-20 sm:py-24 lg:py-28 space-y-10 lg:space-y-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <p className="mf-kicker uppercase">02 · Multi-Brand Ecosystem</p>
            <h2 className="mf-display text-4xl sm:text-5xl lg:text-[52px] leading-[1.06]">
              Operating Brands Under RHT Ventures
            </h2>
            <span className="mf-rule" aria-hidden="true" />
            <p className="text-[15px] sm:text-base text-[#DCEBE6]/78 leading-[1.74] pt-1">
              Each operating company preserves an independent market identity backed by unified
              governance, disciplined capital allocation, and executive stewardship.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            <Link
              to="/brands"
              className="group inline-flex items-center justify-between gap-6 pb-2.5 min-w-[210px] border-b border-[#8FB8AE]/35 hover:border-[#DCEBE6] text-sm font-medium text-[#DCEBE6] hover:text-[#8FB8AE] transition-colors whitespace-nowrap"
            >
              <span>Full Brands Directory</span>
              <ArrowRight className="w-4 h-4 text-[#8FB8AE] transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <p className="text-xs tabular-nums tracking-[0.06em] text-[#8FB8AE]">
              {filteredBrands.length} of {publishedBrands.length}{' '}
              {publishedBrands.length === 1 ? 'Active Brand' : 'Active Brands'}
            </p>
          </div>
        </div>

        {/* Interactive Sector Filters & View Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter operating brands by sector"
            className="mf-recessed-rail inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl"
          >
            {sectors.map((sector) => {
              const active = selectedSector === sector;
              return (
                <button
                  key={sector}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSector(sector)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] ${
                    active
                      ? 'bg-[#DCEBE6] text-[#0A1412] shadow-sm'
                      : 'text-[#8FB8AE] hover:text-[#DCEBE6] hover:bg-[#27524B]/45'
                  }`}
                >
                  {sector}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Choose brand display layout"
            className="mf-recessed-rail inline-flex items-center gap-1 p-1.5 rounded-2xl self-start md:self-auto"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'flowing'}
              onClick={() => setViewMode('flowing')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] ${
                viewMode === 'flowing'
                  ? 'bg-[#27524B] text-[#DCEBE6] border border-[#8FB8AE]/35'
                  : 'text-[#8FB8AE] hover:text-[#DCEBE6]'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Flowing Showcase</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] ${
                viewMode === 'grid'
                  ? 'bg-[#27524B] text-[#DCEBE6] border border-[#8FB8AE]/35'
                  : 'text-[#8FB8AE] hover:text-[#DCEBE6]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Glass Directory</span>
            </button>
          </div>
        </div>

        {/* Active View Surface */}
        {filteredBrands.length === 0 ? (
          <div className="mf-glass-panel p-12 text-center space-y-4">
            <p className="text-sm text-[#DCEBE6]/80">
              No published brands currently match this sector filter.
            </p>
            <button
              type="button"
              onClick={() => setSelectedSector('All')}
              className="mf-btn-glass text-xs"
            >
              Show All Brands
            </button>
          </div>
        ) : viewMode === 'flowing' ? (
          <div
            className="mf-glass-monolith overflow-hidden max-h-[460px] sm:max-h-none"
            style={{ height: `${flowingHeight}px` }}
          >
            <div className="mf-specular-edge" aria-hidden="true" />
            <FlowingMenu
              items={flowingItems}
              speed={200}
              stretch={0.6}
              magnet={0.98}
              followCursor={1}
              textColor="#DCEBE6"
              bgColor="transparent"
              marqueeBgColor="#DCEBE6"
              marqueeTextColor="#0A1412"
              borderColor="rgba(143, 184, 174, 0.22)"
              bandRadius={16}
              carryContent
              dimInactive
              imageShape="rounded"
              ariaLabel="Operating brands under RHT Ventures"
              onItemClick={(item, _index, event) => {
                if (
                  !item.link ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey ||
                  event.button !== 0
                ) {
                  return;
                }
                event.preventDefault();
                navigate(item.link);
              }}
            />
          </div>
        ) : (
          <div
            data-testid="ventures-glass-directory"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7"
          >
            {filteredBrands.map((brand) => {
              const latest = getLatestBrandMetric(brand, brandMetrics);
              return (
                <Link
                  key={brand.id}
                  to={`/ventures/brands/${brand.slug}`}
                  className="mf-glass-panel mf-glass-panel-interactive group overflow-hidden flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0A1412]">
                    <SafeImage
                      src={brand.coverImageUrl}
                      alt={`${brand.name} operating brand showcase`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1412]/88 via-[#17322E]/28 to-transparent"
                    />
                    <div className="absolute bottom-3.5 left-4">
                      <BrandLogoMark brand={brand} size="sm" />
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <p className="text-xs tracking-[0.08em] text-[#8FB8AE] truncate">
                        {brand.category}
                      </p>
                      <h3 className="mf-display text-2xl leading-snug text-[#DCEBE6] group-hover:text-white transition-colors">
                        {brand.name}
                      </h3>
                      {brand.tagline && (
                        <p className="text-xs font-medium text-[#DCEBE6]/82 line-clamp-1">
                          {brand.tagline}
                        </p>
                      )}
                      <p className="text-sm text-[#DCEBE6]/68 leading-[1.68] line-clamp-3">
                        {brand.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#DCEBE6]/12 flex items-center justify-between gap-3 text-xs">
                      <span className="tabular-nums text-[#8FB8AE] truncate">
                        {latest
                          ? `${latest.metricName}: ${latest.value}${latest.unit}`
                          : (brand.offerings || []).length > 0
                            ? `${(brand.offerings || []).length} capabilities`
                            : 'Active Subsidiary'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#DCEBE6] group-hover:text-[#8FB8AE] transition-colors shrink-0">
                        <span>Enter Brand</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
