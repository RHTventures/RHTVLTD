import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { SafeImage } from '../components/shared/SafeImage';
import { SeoHead } from '../components/shared/SeoHead';
import { BrandLogoMark } from '../components/brand-template/BrandLogoMark';
import {
  extractVentureSectors,
  getLatestBrandMetric,
  selectPublishedBrands,
} from '../components/ventures/venturesModel';
import midnightFernBackdropImg from '../assets/images/midnight_fern_backdrop_1796946766353.jpg';
import '../styles/midnightFern.css';

export const BrandsDirectoryPage: React.FC = () => {
  const { brands, brandMetrics, siteSettings } = useEcosystem();

  const publishedBrands = useMemo(() => selectPublishedBrands(brands), [brands]);
  const sectors = useMemo(() => extractVentureSectors(publishedBrands), [publishedBrands]);

  const [selectedSector, setSelectedSector] = useState('All');
  const [queryText, setQueryText] = useState('');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return publishedBrands.filter((b) => {
      const catOk = selectedSector === 'All' || b.category === selectedSector;
      const qOk =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        (b.tagline || '').toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [publishedBrands, selectedSector, queryText]);

  const sectorCount = Math.max(0, sectors.length - 1);

  return (
    <div className="mf-ventures-root">
      <SeoHead
        fallbackTitle={`Operating Brands — ${siteSettings.siteName}`}
        fallbackDescription="Explore independent business brands operating under RHT Ventures Ltd., each preserving its dedicated visual identity."
      />

      {/* Fixed Atmospheric Midnight Fern Botanical Canopy Layer */}
      <div
        className="mf-backdrop-layer"
        style={{ backgroundImage: `url(${midnightFernBackdropImg})` }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-10 sm:pt-14 lg:pt-16 pb-20 sm:pb-24 lg:pb-28 space-y-12 lg:space-y-14">
        {/* 1. Midnight Fern Hero Monolith */}
        <section className="mf-glass-monolith overflow-hidden px-7 py-10 sm:px-11 sm:py-12 lg:px-14 lg:py-14">
          <div className="mf-specular-edge" aria-hidden="true" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-[0.14em] text-[#8FB8AE]">
                <span className="mf-kicker uppercase">01 · Operating Brands</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#8FB8AE]/85">RHT Ventures Ltd.</span>
              </div>

              <h1 className="mf-display text-[38px] sm:text-[50px] lg:text-[58px] leading-[1.04]">
                Independent Operating Brands
              </h1>

              <span className="mf-rule" aria-hidden="true" />

              <p className="text-[15px] sm:text-base text-[#DCEBE6]/76 leading-[1.76] max-w-2xl">
                Each venture operates with its own approved color system, typography, capabilities,
                and interactive milestone tracker while anchored under the unified governance of RHT
                Ventures Ltd.
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-6 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#DCEBE6]/14 lg:pl-8">
              <div className="space-y-1">
                <p className="mf-display text-3xl sm:text-[42px] leading-none tabular-nums text-[#DCEBE6]">
                  {String(publishedBrands.length).padStart(2, '0')}
                </p>
                <p className="text-xs tracking-[0.06em] text-[#8FB8AE]">Active Brands</p>
              </div>
              <div className="space-y-1">
                <p className="mf-display text-3xl sm:text-[42px] leading-none tabular-nums text-[#DCEBE6]">
                  {String(sectorCount).padStart(2, '0')}
                </p>
                <p className="text-xs tracking-[0.06em] text-[#8FB8AE]">Market Sectors</p>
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

        {/* 2. Recessed Filter & Search Rail */}
        <section
          aria-label="Filter operating brands"
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div
            role="group"
            aria-label="Filter operating brands by sector"
            className="mf-recessed-rail inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl"
          >
            {sectors.map((sec) => {
              const active = selectedSector === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSector(sec)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6] ${
                    active
                      ? 'bg-[#DCEBE6] text-[#0A1412] shadow-sm'
                      : 'text-[#8FB8AE] hover:text-[#DCEBE6] hover:bg-[#27524B]/45'
                  }`}
                >
                  {sec}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#8FB8AE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Filter brands..."
              aria-label="Filter business brands"
              className="mf-recessed-rail w-full pl-10 pr-9 py-2.5 text-sm rounded-2xl text-[#DCEBE6] placeholder:text-[#8FB8AE]/75 focus:outline-none focus:border-[#DCEBE6]/55 transition-colors"
            />
            {queryText && (
              <button
                type="button"
                onClick={() => setQueryText('')}
                aria-label="Clear brand search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FB8AE] hover:text-[#DCEBE6] transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        {/* 3. Midnight Fern Frosted Glass Brand Directory */}
        {filtered.length === 0 ? (
          <div className="mf-glass-panel p-12 text-center space-y-4">
            <p className="text-sm text-[#DCEBE6]/80">
              No published brands match your current sector or search filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSector('All');
                setQueryText('');
              }}
              className="mf-btn-glass text-xs"
            >
              Reset Brand Filters
            </button>
          </div>
        ) : (
          <div
            data-testid="brands-directory-grid"
            className={`grid grid-cols-1 md:grid-cols-2 ${
              filtered.length === 2 || filtered.length === 4 ? '' : 'lg:grid-cols-3'
            } gap-6 lg:gap-7`}
          >
            {filtered.map((brand) => {
              const latest = getLatestBrandMetric(brand, brandMetrics);
              const offeringsCount = (brand.offerings || []).length;

              return (
                <Link
                  key={brand.id}
                  to={`/ventures/brands/${brand.slug}`}
                  className="mf-glass-panel mf-glass-panel-interactive group relative overflow-hidden flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DCEBE6]"
                >
                  {/* Subtle brand signature optical accent hairline at card crown */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] z-10 opacity-70 group-hover:opacity-100 transition-opacity"
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${
                        brand.theme?.accent || '#8FB8AE'
                      } 50%, transparent 100%)`,
                    }}
                  />

                  {/* Frosted Glass Window Artwork Preview */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0A1412]">
                    <SafeImage
                      src={brand.coverImageUrl}
                      alt={`${brand.name} brand showcase`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1412]/88 via-[#17322E]/26 to-transparent"
                    />
                    <div className="absolute bottom-3.5 left-4 flex items-center">
                      <BrandLogoMark brand={brand} size="sm" />
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <p className="text-xs tracking-[0.08em] text-[#8FB8AE] truncate">
                        {brand.category}
                      </p>
                      <h2 className="mf-display text-2xl sm:text-[26px] leading-snug text-[#DCEBE6] group-hover:text-white transition-colors">
                        {brand.name}
                      </h2>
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
                          : offeringsCount > 0
                            ? `${offeringsCount} capabilities`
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
    </div>
  );
};
