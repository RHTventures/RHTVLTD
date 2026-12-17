import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Download, Menu, X } from 'lucide-react';
import type { BrandEntity, ProfileDoc } from '../../types/cms';
import { downloadPermanentMediaFile, useResolvedMedia } from '../../lib/permanentMedia';
import { normalizeCvFilename } from '../../utils/cvDownload';
import { STARTER_ASSETS } from '../../data/starterData';
import { BioEndpointModal } from './BioEndpointModal';
import {
  buildBioNavGroups,
  computeNotchOpticalState,
  computeNotchVanishProgress,
  formatFounderDisplayName,
  getFounderMonogram,
  type BioModalEndpointId,
  type BioNavDropdownItem,
} from './bioNavModel';

interface BioNavProps {
  founderName: string;
  founderProfile?: ProfileDoc;
  corporateProfile?: ProfileDoc;
  location?: string;
  portraitUrl?: string | null;
  cvUrl?: string;
  cvFilename?: string;
  brands?: BrandEntity[];
  onScrollTo: (targetId: string) => void;
  onModalOpenChange?: (isOpen: boolean) => void;
}

const ConcaveFilletLeft: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    width={24}
    height={24}
    aria-hidden="true"
    className={className}
    style={{ display: 'block', pointerEvents: 'none' }}
  >
    <path d="M0,0 L24,0 A24,24 0 0,0 0,24 Z" fill="var(--background)" />
  </svg>
);

const ConcaveFilletRight: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    width={24}
    height={24}
    aria-hidden="true"
    className={className}
    style={{ display: 'block', pointerEvents: 'none' }}
  >
    <path d="M24,0 L0,0 A24,24 0 0,1 24,24 Z" fill="var(--background)" />
  </svg>
);

export const BioNav: React.FC<BioNavProps> = ({
  founderName,
  founderProfile,
  corporateProfile,
  portraitUrl,
  cvUrl,
  cvFilename,
  brands = [],
  onScrollTo,
  onModalOpenChange,
}) => {
  const navigate = useNavigate();
  const headerRef = useRef<HTMLElement | null>(null);
  const closeHoverTimerRef = useRef<number | null>(null);
  const hoverOpenedRef = useRef<{ id: string; timestamp: number } | null>(null);

  const [scrolled, setScrolled] = useState(false);
  const [notchesVanished, setNotchesVanished] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [activeModalId, setActiveModalId] = useState<BioModalEndpointId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const { resolvedUrl: resolvedPortrait } = useResolvedMedia(portraitUrl);

  const navGroups = useMemo(() => buildBioNavGroups(brands), [brands]);
  const displayName = useMemo(() => formatFounderDisplayName(founderName), [founderName]);
  const monogram = useMemo(() => getFounderMonogram(displayName), [displayName]);

  const clearHoverCloseTimer = () => {
    if (closeHoverTimerRef.current !== null) {
      window.clearTimeout(closeHoverTimerRef.current);
      closeHoverTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearHoverCloseTimer();
    };
  }, []);

  useEffect(() => {
    onModalOpenChange?.(activeModalId !== null);
  }, [activeModalId, onModalOpenChange]);

  useEffect(() => {
    setAvatarFailed(false);
    setFallbackFailed(false);
  }, [resolvedPortrait, portraitUrl]);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)));

      const storyEl = document.getElementById('story');
      const profileTopDocumentY = storyEl
        ? y + storyEl.getBoundingClientRect().top
        : null;

      const vanish = mobileMenuOpen
        ? 0
        : computeNotchVanishProgress({
            scrollY: y,
            viewportHeight: window.innerHeight,
            profileTopDocumentY,
          });
      const optical = computeNotchOpticalState(vanish);
      const targetRoot =
        (headerRef.current?.closest('.bio-root') as HTMLElement | null) ?? headerRef.current;

      if (targetRoot) {
        targetRoot.style.setProperty('--bio-notch-vanish', optical.vanish.toFixed(4));
        targetRoot.style.setProperty('--bio-hero-expand', optical.heroExpand.toFixed(4));
        targetRoot.style.setProperty('--bio-bezel-opacity', optical.bezelOpacity.toFixed(4));
        targetRoot.style.setProperty('--bio-content-opacity', optical.contentOpacity.toFixed(4));
        targetRoot.style.setProperty('--bio-bezel-melt', optical.melt.toFixed(4));
      }

      setNotchesVanished(optical.contentOpacity <= 0.005);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!openMenuId && !mobileMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        clearHoverCloseTimer();
        setOpenMenuId(null);
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clearHoverCloseTimer();
        setOpenMenuId(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId, mobileMenuOpen]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const handleDownloadCv = async () => {
    if (downloading) return;
    const trimmedUrl = (cvUrl || '').trim();
    if (!trimmedUrl) {
      setStatusMessage('CV PDF has not been uploaded in Admin Dashboard yet.');
      return;
    }

    setDownloading(true);
    setStatusMessage(null);
    try {
      const targetFilename = normalizeCvFilename(cvFilename, founderName);
      const started = await downloadPermanentMediaFile(trimmedUrl, targetFilename);
      if (!started) {
        setStatusMessage('Unable to download CV PDF.');
      }
    } catch {
      setStatusMessage('Unable to download CV PDF right now.');
    } finally {
      setDownloading(false);
    }
  };

  const handleGroupMouseEnter = (groupId: string) => {
    clearHoverCloseTimer();
    if (openMenuId !== groupId) {
      hoverOpenedRef.current = { id: groupId, timestamp: Date.now() };
      setOpenMenuId(groupId);
    }
  };

  const handleGroupMouseLeave = () => {
    clearHoverCloseTimer();
    closeHoverTimerRef.current = window.setTimeout(() => {
      setOpenMenuId(null);
      hoverOpenedRef.current = null;
    }, 170);
  };

  const handleTriggerClick = (groupId: string) => {
    clearHoverCloseTimer();
    const isCurrentlyOpen = openMenuId === groupId;
    const justOpenedByHover =
      hoverOpenedRef.current &&
      hoverOpenedRef.current.id === groupId &&
      Date.now() - hoverOpenedRef.current.timestamp < 360;

    if (isCurrentlyOpen && justOpenedByHover) {
      // Keep menu open when user hovers then immediately clicks
      hoverOpenedRef.current = null;
      return;
    }

    hoverOpenedRef.current = null;
    setOpenMenuId(isCurrentlyOpen ? null : groupId);
  };

  const handleDropdownItemSelect = (item: BioNavDropdownItem) => {
    clearHoverCloseTimer();
    setOpenMenuId(null);
    setMobileMenuOpen(false);
    if (item.kind === 'scroll') {
      setActiveModalId(null);
      onScrollTo(item.target);
    } else if (item.kind === 'modal' && item.modalId) {
      setActiveModalId(item.modalId);
    } else if (item.kind === 'route') {
      setActiveModalId(null);
      navigate(item.target);
    } else if (item.kind === 'download') {
      void handleDownloadCv();
    }
  };

  const useFallback = Boolean(
    STARTER_ASSETS.founderPortrait &&
      !fallbackFailed &&
      (!resolvedPortrait || avatarFailed)
  );
  const avatarSrc = useFallback ? STARTER_ASSETS.founderPortrait : resolvedPortrait;

  const vanishedClass = notchesVanished ? ' is-vanished' : '';

  return (
    <>
      <header
        ref={headerRef}
        className={`bio-colab-header${scrolled ? ' is-scrolled' : ''}${vanishedClass}`}
        data-testid="bio-top-nav"
      >
        {/* Unified composited upper bezel: upper border rail + left/right carved corner notches + 4 concave fillets */}
        <div
          className={`bio-colab-bezel-shell${vanishedClass}`}
          aria-hidden="true"
          data-testid="bio-upper-bezel"
        >
          <div className="bio-colab-bezel-rail" />
          <div className="bio-colab-bezel-left">
            <ConcaveFilletLeft className="bio-colab-fillet-right" />
            <ConcaveFilletLeft className="bio-colab-fillet-bottom" />
          </div>
          <div className="bio-colab-bezel-right">
            <ConcaveFilletRight className="bio-colab-fillet-left" />
            <ConcaveFilletRight className="bio-colab-fillet-bottom-right" />
          </div>
        </div>

        <div className="bio-colab-row">
          {/* Left: Symmetric Top-Left Brand Header aligned over the carved left bezel */}
          <div
            className={`bio-colab-notch${vanishedClass}`}
            aria-hidden={notchesVanished || undefined}
            data-testid="bio-left-corner-notch"
          >
            <button
              type="button"
              onClick={() => {
                clearHoverCloseTimer();
                setOpenMenuId(null);
                setMobileMenuOpen(false);
                setActiveModalId(null);
                onScrollTo('hero');
              }}
              className="bio-colab-brand-btn"
              aria-label={`${displayName} — scroll to top`}
            >
              <span className="bio-colab-avatar" aria-hidden="true">
                <span className="bio-colab-avatar-inner">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt=""
                      loading="eager"
                      referrerPolicy="no-referrer"
                      onError={() => {
                        if (useFallback) {
                          setFallbackFailed(true);
                        } else {
                          setAvatarFailed(true);
                        }
                      }}
                    />
                  ) : (
                    <span className="bio-colab-monogram">{monogram}</span>
                  )}
                </span>
              </span>
              <span className="bio-colab-wordmark">{displayName}</span>
            </button>
          </div>

          {/* Center (Desktop): Floating Frosted Pill Navigation Bar — Strictly 5 Menus */}
          <nav
            className="bio-colab-pill bio-nav-desktop"
            aria-label="Founder biography navigation"
          >
            {/* Subtle scroll-progress line embedded inside the bottom rim when scrolled */}
            <div
              aria-hidden="true"
              className="bio-colab-progress-track"
              style={{ opacity: scrolled ? 0.9 : 0 }}
            >
              <div
                className="bio-colab-progress-fill"
                style={{ transform: `scaleX(${scrollProgress})` }}
              />
            </div>

            <div className="bio-colab-links">
              {navGroups.map((group, groupIdx) => {
                const isOpen = openMenuId === group.id;
                const alignRight = groupIdx >= navGroups.length - 2;
                return (
                  <div
                    key={group.id}
                    className="bio-colab-dropdown-wrap"
                    onMouseEnter={() => handleGroupMouseEnter(group.id)}
                    onMouseLeave={handleGroupMouseLeave}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() => handleTriggerClick(group.id)}
                      className={`bio-colab-trigger${isOpen ? ' is-open' : ''}`}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`bio-colab-chevron${isOpen ? ' is-rotated' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div
                        role="menu"
                        aria-label={`${group.label} navigation`}
                        className={`bio-colab-menu${alignRight ? ' bio-colab-menu--right' : ''}`}
                        onMouseEnter={() => handleGroupMouseEnter(group.id)}
                        onMouseLeave={handleGroupMouseLeave}
                      >
                        {group.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleDropdownItemSelect(item)}
                            className="bio-colab-menu-item"
                          >
                            <span className="bio-colab-menu-item-top">
                              <span className="bio-colab-menu-item-label">{item.label}</span>
                              {item.kind === 'route' && (
                                <ArrowUpRight
                                  className="w-3.5 h-3.5 shrink-0 opacity-65"
                                  aria-hidden="true"
                                />
                              )}
                              {item.kind === 'download' && (
                                <Download
                                  className="w-3.5 h-3.5 shrink-0 opacity-75"
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                            {item.description && (
                              <span className="bio-colab-menu-item-desc">{item.description}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </nav>

          {/* Right: Symmetric Top-Right Corner Header aligned over the carved right bezel */}
          <div
            className={`bio-colab-notch-right${vanishedClass}`}
            data-testid="bio-right-corner-menu"
          >
            {/* Desktop Right Corner Menu: Contact Button (replacing social icons) + Highlighted Download CV */}
            <div
              className="bio-colab-right-desktop"
              aria-hidden={notchesVanished || undefined}
            >
              <button
                type="button"
                data-testid="header-contact-btn"
                onClick={() => {
                  clearHoverCloseTimer();
                  setOpenMenuId(null);
                  setActiveModalId('contact');
                }}
                className="bio-colab-contact-btn"
              >
                <span>Contact</span>
              </button>

              <span className="bio-colab-right-divider" aria-hidden="true" />

              <button
                type="button"
                data-testid="download-cv-btn"
                disabled={downloading}
                onClick={() => void handleDownloadCv()}
                aria-label={downloading ? 'Downloading CV' : 'Download CV (PDF)'}
                className="bio-colab-cv-cta"
              >
                <Download className="w-[14px] h-[14px] shrink-0" aria-hidden="true" />
                <span>{downloading ? 'Saving…' : 'Download CV'}</span>
              </button>
            </div>

            {/* Mobile / Tablet Compact Controls inside the mirrored right carved notch */}
            <div className="bio-colab-right-mobile bio-nav-burger">
              <button
                type="button"
                disabled={downloading}
                onClick={() => void handleDownloadCv()}
                aria-label={downloading ? 'Downloading CV' : 'Download CV (PDF)'}
                className="bio-colab-cv-cta bio-colab-cv-cta--compact"
              >
                <Download className="w-[14px] h-[14px] shrink-0" aria-hidden="true" />
                <span>CV</span>
              </button>

              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="bio-colab-mobile-toggle"
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Menu className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
              </button>
            </div>

            {statusMessage && (
              <div role="status" className="bio-colab-toast">
                {statusMessage}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="bio-colab-mobile-drawer" role="dialog" aria-label="Mobile navigation">
            <div className="bio-colab-mobile-drawer-inner">
              {navGroups.map((group) => (
                <div key={group.id} className="bio-colab-mobile-group">
                  <p className="bio-colab-mobile-group-label">{group.label}</p>
                  <div className="bio-colab-mobile-group-links">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleDropdownItemSelect(item)}
                        className="bio-colab-mobile-link"
                      >
                        <span>{item.label}</span>
                        {item.kind === 'route' && (
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-65" aria-hidden="true" />
                        )}
                        {item.kind === 'download' && (
                          <Download className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="bio-colab-mobile-footer">
                <div className="bio-colab-mobile-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setActiveModalId('contact');
                    }}
                    className="bio-colab-mobile-contact-ghost"
                  >
                    Contact
                  </button>
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void handleDownloadCv();
                    }}
                    className="bio-colab-cv-cta"
                  >
                    <Download className="w-[14px] h-[14px] shrink-0" aria-hidden="true" />
                    <span>{downloading ? 'Saving…' : 'Download CV'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <BioEndpointModal
        endpointId={activeModalId}
        founderProfile={founderProfile}
        corporateProfile={corporateProfile}
        brands={brands}
        onClose={() => setActiveModalId(null)}
        onSelectEndpoint={(id) => setActiveModalId(id)}
        onNavigateRoute={(path) => navigate(path)}
      />
    </>
  );
};
