import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { SeoHead } from '../components/shared/SeoHead';
import { sanitizeUrl } from '../utils/ecosystem';
import { resolveContactChannels } from '../utils/contactChannelDetails';
import midnightFernBackdropImg from '../assets/images/midnight_fern_backdrop_1796946766353.jpg';
import '../styles/midnightFern.css';

type NetworkCategoryFilter = 'all' | 'subsidiaries' | 'leadership' | 'channels';

interface NetworkNode {
  id: string;
  group: Exclude<NetworkCategoryFilter, 'all'>;
  groupLabel: string;
  name: string;
  subtitle: string;
  description: string;
  href: string;
  isExternal?: boolean;
  actionLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  accentColor?: string;
}

const FILTER_TABS: Array<{ id: NetworkCategoryFilter; label: string }> = [
  { id: 'all', label: 'All Network' },
  { id: 'subsidiaries', label: 'Operating Brands' },
  { id: 'leadership', label: 'Governance & Founder' },
  { id: 'channels', label: 'Executive Channels' },
];

export const NetworkPage: React.FC = () => {
  const { brands, corporateProfile, founderProfile, projects, siteSettings } = useEcosystem();
  const [activeFilter, setActiveFilter] = useState<NetworkCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedBrands = useMemo(
    () => brands.filter((b) => b.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder),
    [brands]
  );

  const publishedProjectsCount = useMemo(
    () => projects.filter((p) => p.status === 'published').length,
    [projects]
  );

  const channels = useMemo(
    () =>
      resolveContactChannels({
        siteEmail: siteSettings.contactEmail,
        corporateEmail: corporateProfile.contactEmail,
        founderEmail: founderProfile.contactEmail,
        corporateLocation: corporateProfile.location,
        founderLocation: founderProfile.location,
      }),
    [
      siteSettings.contactEmail,
      corporateProfile.contactEmail,
      founderProfile.contactEmail,
      corporateProfile.location,
      founderProfile.location,
    ]
  );

  const networkNodes = useMemo<NetworkNode[]>(() => {
    const brandNodes: NetworkNode[] = publishedBrands.map((brand) => {
      const safeExternal = sanitizeUrl(brand.websiteUrl);
      return {
        id: `brand-${brand.id}`,
        group: 'subsidiaries',
        groupLabel: brand.category || 'Operating Brand',
        name: brand.name,
        subtitle: brand.tagline || 'Operating subsidiary under RHT Ventures Ltd.',
        description: brand.description,
        href: `/ventures/brands/${brand.slug}`,
        actionLabel: 'Open Brand Experience',
        secondaryHref: safeExternal || `/contact?brand=${encodeURIComponent(brand.slug)}`,
        secondaryLabel: safeExternal ? 'Official Website' : 'Brand Enquiry',
        accentColor: brand.theme?.accent,
      };
    });

    const leadershipNodes: NetworkNode[] = [
      {
        id: 'node-holding',
        group: 'leadership',
        groupLabel: 'Parent Holding',
        name: corporateProfile.name || 'RHT Ventures Ltd.',
        subtitle: corporateProfile.headline || 'Parent Holding Company & Multi-Brand Ecosystem',
        description:
          corporateProfile.summary ||
          'Central corporate holding entity directing capital allocation, governance, and operating brand stewardship.',
        href: '/home',
        actionLabel: 'Explore Holding Mandate',
      },
      {
        id: 'node-founder',
        group: 'leadership',
        groupLabel: 'Founder Office',
        name: founderProfile.name || 'Rahat Iqbal (RHT)',
        subtitle: founderProfile.headline || 'Founder & Managing Director',
        description:
          founderProfile.summary ||
          'Executive leadership, venture incubation, and long-horizon brand architecture across RHT Ventures Ltd.',
        href: '/Md.Rahat.Iqbal',
        actionLabel: 'View Founder Biography',
      },
    ];

    const channelNodes: NetworkNode[] = [
      {
        id: 'channel-desk',
        group: 'channels',
        groupLabel: 'Direct Correspondence',
        name: 'Executive Inquiry Desk',
        subtitle: channels.email,
        description:
          'Direct correspondence channel for strategic partnerships, institutional dialogue, and portfolio collaboration.',
        href: '/contact',
        actionLabel: 'Open Contact Desk',
      },
      {
        id: 'channel-telephone',
        group: 'channels',
        groupLabel: 'Direct Line',
        name: 'Office Telephone & Location',
        subtitle: `${channels.phone} · ${channels.location}`,
        description:
          'Connect directly with the RHT Ventures Ltd. office for scheduled briefings and regional coordination.',
        href: channels.telHref,
        isExternal: true,
        actionLabel: 'Call Executive Office',
      },
    ];

    return [...brandNodes, ...leadershipNodes, ...channelNodes];
  }, [publishedBrands, corporateProfile, founderProfile, channels]);

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return networkNodes.filter((node) => {
      if (activeFilter !== 'all' && node.group !== activeFilter) return false;
      if (!q) return true;
      return (
        node.name.toLowerCase().includes(q) ||
        node.groupLabel.toLowerCase().includes(q) ||
        node.subtitle.toLowerCase().includes(q) ||
        node.description.toLowerCase().includes(q)
      );
    });
  }, [networkNodes, activeFilter, searchQuery]);

  return (
    <div className="mf-ventures-root">
      <SeoHead
        fallbackTitle={`Network — ${siteSettings.siteName}`}
        fallbackDescription="Explore the connected operating brands, governance offices, and direct partnership channels of the RHT Ventures Ltd. network."
      />

      {/* Fixed Atmospheric Midnight Fern Botanical Canopy Layer */}
      <div
        className="mf-backdrop-layer"
        style={{ backgroundImage: `url(${midnightFernBackdropImg})` }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-10 sm:pt-14 lg:pt-16 pb-24 space-y-14">
        {/* 01 · Network Overview Hero Monolith */}
        <section className="mf-glass-monolith overflow-hidden px-7 py-10 sm:px-11 sm:py-14 lg:px-14 lg:py-16">
          <div className="mf-specular-edge" aria-hidden="true" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <p className="mf-kicker uppercase">01 · Connected Ecosystem</p>
              <h1 className="mf-display text-[40px] sm:text-[54px] lg:text-[62px] leading-[1.03]">
                RHT Ventures Network
              </h1>
              <span className="mf-rule" aria-hidden="true" />
              <p className="text-[15px] sm:text-base text-[#DCEBE6]/78 leading-[1.75] max-w-2xl">
                A unified map of operating companies, governance leadership, and direct partnership
                channels connected under {siteSettings.siteName.replace(/\.+$/, '')}.
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-3 gap-5 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#DCEBE6]/14 lg:pl-8">
              <div>
                <p className="font-display text-3xl sm:text-4xl font-light text-[#DCEBE6] tabular-nums">
                  {String(publishedBrands.length).padStart(2, '0')}
                </p>
                <p className="text-xs text-[#8FB8AE] mt-1">Operating Brands</p>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-4xl font-light text-[#DCEBE6] tabular-nums">
                  {String(publishedProjectsCount).padStart(2, '0')}
                </p>
                <p className="text-xs text-[#8FB8AE] mt-1">Active Projects</p>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-4xl font-light text-[#DCEBE6] tabular-nums">
                  {String(networkNodes.length).padStart(2, '0')}
                </p>
                <p className="text-xs text-[#8FB8AE] mt-1">Network Nodes</p>
              </div>
            </div>
          </div>
        </section>

        {/* 02 · Interactive Filter Bar & Connected Directory */}
        <section className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Filter network directory by category"
              className="mf-recessed-rail inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#1F443E] to-[#27524B] text-[#DCEBE6] border border-[#8FB8AE]/50 shadow-sm'
                        : 'text-[#8FB8AE] hover:text-[#DCEBE6] hover:bg-[#27524B]/40 border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-[#8FB8AE]/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="network-search" className="sr-only">
                Search network nodes
              </label>
              <input
                id="network-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brands, offices, channels..."
                className="mf-recessed-rail w-full pl-10 pr-9 py-2.5 text-sm rounded-2xl text-[#DCEBE6] placeholder:text-[#8FB8AE]/70 focus:outline-none focus:border-[#8FB8AE]/70 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear network search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8FB8AE] hover:text-[#DCEBE6] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {filteredNodes.length === 0 ? (
            <div className="mf-glass-panel p-12 text-center space-y-4">
              <p className="text-base text-[#DCEBE6]">No network entries match your filter.</p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className="mf-btn-glass text-xs cursor-pointer"
              >
                Reset Network Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredNodes.map((node, idx) => (
                <article
                  key={node.id}
                  className="mf-glass-panel mf-glass-panel-interactive p-7 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-3 text-xs text-[#8FB8AE]">
                      <span className="tabular-nums tracking-[0.14em] uppercase">
                        {String(idx + 1).padStart(2, '0')} · {node.groupLabel}
                      </span>
                      {node.accentColor && (
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: node.accentColor }}
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h2 className="mf-display text-2xl sm:text-[26px] leading-tight">
                        {node.name}
                      </h2>
                      <p className="text-xs sm:text-[13px] text-[#8FB8AE]">{node.subtitle}</p>
                    </div>

                    <p className="text-sm text-[#DCEBE6]/78 leading-relaxed line-clamp-4">
                      {node.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#DCEBE6]/12 flex flex-wrap items-center justify-between gap-3">
                    {node.isExternal ? (
                      <a
                        href={node.href}
                        className="inline-flex items-center gap-2 text-sm font-medium text-[#DCEBE6] hover:text-[#8FB8AE] transition-colors"
                      >
                        <span>{node.actionLabel}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#8FB8AE]" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        to={node.href}
                        className="inline-flex items-center gap-2 text-sm font-medium text-[#DCEBE6] hover:text-[#8FB8AE] transition-colors"
                      >
                        <span>{node.actionLabel}</span>
                        <ArrowRight className="w-4 h-4 text-[#8FB8AE]" aria-hidden="true" />
                      </Link>
                    )}

                    {node.secondaryHref && node.secondaryLabel && (
                      node.secondaryHref.startsWith('http') ? (
                        <a
                          href={node.secondaryHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[#8FB8AE] hover:text-[#DCEBE6] transition-colors"
                        >
                          <span>{node.secondaryLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          to={node.secondaryHref}
                          className="inline-flex items-center gap-1.5 text-xs text-[#8FB8AE] hover:text-[#DCEBE6] transition-colors"
                        >
                          <span>{node.secondaryLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      )
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="mf-divider" aria-hidden="true" />

        {/* 03 · Partnership & Network Onboarding Band */}
        <section className="mf-glass-monolith overflow-hidden px-8 py-12 sm:px-14 sm:py-14">
          <div className="mf-specular-edge" aria-hidden="true" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="mf-kicker uppercase">02 · Strategic Alignment</p>
              <h2 className="mf-display text-3xl sm:text-4xl leading-tight">
                Partner With the RHT Ventures Network
              </h2>
              <p className="text-sm sm:text-[15px] text-[#DCEBE6]/76 leading-relaxed">
                Reach out to initiate institutional partnerships, joint ventures, or direct
                introductions to any operating subsidiary.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link to="/contact" className="mf-btn-primary group">
                <span>Connect With Us</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link to="/brands" className="mf-btn-glass">
                <span>Brands Directory</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
