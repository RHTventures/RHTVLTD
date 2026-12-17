import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, type Location } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { normalizePublicNavHref, sanitizeUrl, selectHeaderNavigation } from '../../utils/ecosystem';
import { resolveContactCloseAction } from '../../utils/contactCloseNavigation';
import {
  isBackgroundStageReceded,
  isContactPathname,
  isContactStageMounted,
  resolvePhaseForRouteSync,
  resolveTransitionDurationMs,
  shouldLockContactButton,
  type ContactStagePhase,
} from '../../utils/contactStageTransition';
import { RhtLogo2D } from '../shared/RhtLogo2D';
import { ContactSlideButton } from '../ui/ContactSlideButton';
import { ContactStageOverlay } from './ContactStageOverlay';
import '../../styles/midnightFern.css';
import '../../styles/contact3dStage.css';

interface PublicLayoutProps {
  children?: React.ReactNode;
  /** Optional renderer receiving the preserved background Location while /contact is layered on top. */
  renderBackgroundRoutes?: (backgroundLocation: Location) => React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  children,
  renderBackgroundRoutes,
}) => {
  const { navigationItems, siteSettings, brands, founderProfile, isStaff } = useEcosystem();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOnContactRoute = isContactPathname(location.pathname);

  // Preserve the live non-contact location underneath while Contact animates in front
  const [backgroundLocation, setBackgroundLocation] = useState<Location | null>(() =>
    isOnContactRoute ? null : location
  );
  const [contactPhase, setContactPhase] = useState<ContactStagePhase>(() =>
    isOnContactRoute ? 'opening' : 'closed'
  );

  const phaseTimerRef = useRef<number | null>(null);
  const pendingCloseNavRef = useRef(false);
  const prevIsOnContactRef = useRef(isOnContactRoute);

  const clearPhaseTimer = useCallback(() => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
  }, []);

  const getPrefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Keep backgroundLocation synced whenever viewing a non-contact route
  useEffect(() => {
    if (!isOnContactRoute) {
      setBackgroundLocation(location);
    }
  }, [isOnContactRoute, location]);

  // Complete initial direct-load opening animation on /contact
  useEffect(() => {
    if (contactPhase !== 'opening') return;
    clearPhaseTimer();
    const openMs = resolveTransitionDurationMs('open', getPrefersReducedMotion());
    phaseTimerRef.current = window.setTimeout(() => {
      phaseTimerRef.current = null;
      setContactPhase('open');
    }, openMs);
    return clearPhaseTimer;
  }, [contactPhase, clearPhaseTimer]);

  // React to route transitions into or out of /contact (including browser Back/Forward & nav links)
  useEffect(() => {
    const wasOnContact = prevIsOnContactRef.current;
    prevIsOnContactRef.current = isOnContactRoute;

    if (wasOnContact === isOnContactRoute) return;

    if (isOnContactRoute) {
      pendingCloseNavRef.current = false;
      clearPhaseTimer();
      setContactPhase((prev) => resolvePhaseForRouteSync(prev, true));
      return;
    }

    // Left /contact via nav link or browser Back button while not already closing via Close button
    if (!pendingCloseNavRef.current) {
      setContactPhase((prev) => {
        const next = resolvePhaseForRouteSync(prev, false);
        if (next === 'closing') {
          clearPhaseTimer();
          const closeMs = resolveTransitionDurationMs('close', getPrefersReducedMotion());
          phaseTimerRef.current = window.setTimeout(() => {
            phaseTimerRef.current = null;
            setContactPhase('closed');
          }, closeMs);
        }
        return next;
      });
    }
  }, [isOnContactRoute, clearPhaseTimer]);

  // Cleanup timers on unmount
  useEffect(() => clearPhaseTimer, [clearPhaseTimer]);

  // Initiate the reverse 3D closing transition and navigate cleanly back once finished
  const requestCloseContact = useCallback(() => {
    if (contactPhase === 'closed' || contactPhase === 'closing') return;
    clearPhaseTimer();
    pendingCloseNavRef.current = true;
    setContactPhase('closing');

    const closeMs = resolveTransitionDurationMs('close', getPrefersReducedMotion());
    phaseTimerRef.current = window.setTimeout(() => {
      phaseTimerRef.current = null;
      const shouldNavigate = isContactPathname(window.location.pathname);
      setContactPhase('closed');
      pendingCloseNavRef.current = false;

      if (shouldNavigate) {
        const state = window.history.state as { idx?: unknown } | null;
        const historyIdx = typeof state?.idx === 'number' ? state.idx : null;
        const action = resolveContactCloseAction({
          historyIdx,
          historyLength: window.history.length,
          referrerUrl: document.referrer,
          currentOrigin: window.location.origin,
          currentPathname: window.location.pathname,
        });

        if (action.kind === 'history-back') {
          navigate(-1);
        } else {
          navigate(action.path, { replace: true });
        }
      }
    }, closeMs);
  }, [contactPhase, clearPhaseTimer, navigate]);

  const handleContactButtonClick: React.MouseEventHandler<HTMLElement> = (e) => {
    setMobileOpen(false);
    if (contactPhase === 'opening' || contactPhase === 'open') {
      e.preventDefault();
      requestCloseContact();
      return;
    }
    if (contactPhase === 'closing') {
      e.preventDefault();
      clearPhaseTimer();
      pendingCloseNavRef.current = false;
      setContactPhase('opening');
      if (!isOnContactRoute) {
        navigate('/contact');
      }
    }
  };

  const effectiveBgPathname =
    backgroundLocation?.pathname ?? (isOnContactRoute ? '/' : location.pathname);
  const isRootHero = effectiveBgPathname === '/';
  const isContactButtonLocked = shouldLockContactButton(contactPhase);
  const isStageActive = isContactStageMounted(contactPhase);
  const isStageReceded = isBackgroundStageReceded(contactPhase);

  const isMidnightFernRoute =
    effectiveBgPathname === '/' ||
    effectiveBgPathname === '/home' ||
    effectiveBgPathname === '/ventures' ||
    effectiveBgPathname === '/about' ||
    effectiveBgPathname === '/brands' ||
    effectiveBgPathname === '/projects' ||
    effectiveBgPathname === '/network' ||
    effectiveBgPathname === '/portfolio' ||
    effectiveBgPathname.startsWith('/contact') ||
    isOnContactRoute;

  const headerLinks = selectHeaderNavigation(navigationItems);

  const footerLinks = navigationItems
    .filter((n) => n.location === 'footer' && n.isVisible)
    .map((n) => ({
      ...n,
      href: n.isExternal ? n.href : normalizePublicNavHref(n.href),
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const publishedBrands = brands.filter((b) => b.status === 'published');

  if (siteSettings.maintenanceMode && !isStaff) {
    return (
      <div className="min-h-screen bg-[#0A1412] text-[#DCEBE6] flex items-center justify-center p-6">
        <div className="max-w-lg w-full border border-[#8FB8AE]/22 bg-[#112420] rounded-xl p-10 text-center space-y-5">
          <p className="text-xs tracking-widest uppercase text-[#8FB8AE]">Scheduled Maintenance</p>
          <h1 className="text-3xl font-display font-medium text-[#DCEBE6]">
            {siteSettings.siteName}
          </h1>
          <p className="text-sm text-[#8FB8AE] leading-relaxed">
            {siteSettings.maintenanceMessage ||
              'RHT Ventures Ltd. is currently performing scheduled platform maintenance.'}
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-[#DCEBE6] hover:text-[#8FB8AE] transition-colors"
          >
            Administrator Access <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col bg-[var(--rht-bg)] text-[var(--rht-text)] ${
        isMidnightFernRoute ? 'mf-layout-scope' : ''
      } ${isRootHero && !isStageActive ? 'mf-root-hero' : ''}`}
    >
      {/* Strict 3-Zone Top Bar Contract: [Wordmark] — [Single-line nav links] — [1 primary CTA] */}
      <header
        className={`${
          siteSettings.theme.headerSticky ? 'sticky top-0' : 'relative'
        } z-40 border-b border-[var(--rht-border)] bg-[var(--rht-bg)]/92 backdrop-blur-md`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Minimal Geometric RHT Crest + Jost Architectural Wordmark */}
          <Link
            to="/"
            aria-label={siteSettings.siteName}
            className="mf-brand-lockup group inline-flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--rht-accent)] rounded-md"
          >
            <span className="mf-brand-crest" aria-hidden="true">
              <RhtLogo2D className="w-[35px] h-[34px]" />
            </span>

            {/^RHT\s+/i.test(siteSettings.siteName.trim()) ? (
              <span className="mf-brand-wordmark">
                <span className="mf-brand-monogram">RHT</span>
                <span className="mf-brand-sep" aria-hidden="true" />
                <span className="mf-brand-descriptor">
                  {siteSettings.siteName.trim().replace(/^RHT\s+/i, '')}
                </span>
              </span>
            ) : (
              <span className="mf-brand-monogram">{siteSettings.siteName}</span>
            )}
          </Link>

          {/* Zone 2: Clean single-line text nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm">
            {headerLinks.map((item) => {
              const active =
                !isContactButtonLocked &&
                (item.href === '/'
                  ? location.pathname === '/'
                  : item.href === '/home'
                    ? location.pathname === '/home' ||
                      location.pathname.startsWith('/about') ||
                      location.pathname === '/ventures'
                    : item.href === '/brands'
                      ? location.pathname === '/brands' ||
                        location.pathname.startsWith('/brands/') ||
                        location.pathname.startsWith('/ventures/brands')
                      : location.pathname.startsWith(item.href));
              const safeHref = sanitizeUrl(item.href) || '/';
              return item.isExternal ? (
                <a
                  key={item.id}
                  href={safeHref}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--rht-text-muted)] hover:text-[var(--rht-text)] transition-colors whitespace-nowrap shrink-0"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.id}
                  to={safeHref}
                  className={`transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
                    active
                      ? 'text-[var(--rht-text)] border-b border-[#8FB8AE]'
                      : 'text-[var(--rht-text-muted)] hover:text-[var(--rht-text)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA (Midnight Fern sliding pill) + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <ContactSlideButton
              to="/contact"
              active={isContactButtonLocked}
              onClick={handleContactButtonClick}
              ariaLabel={
                isContactButtonLocked ? 'Close contact page' : 'Open contact inquiry page'
              }
              className="hidden sm:flex shrink-0"
            >
              Inquire
            </ContactSlideButton>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2.5 rounded-lg border border-[#4D7B73]/50 bg-[#17322E]/80 text-[#DCEBE6] hover:bg-[#27524B] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[var(--rht-border)] bg-[#0E1E1B]/96 backdrop-blur-xl px-6 py-5 space-y-3">
            {headerLinks.map((item) => (
              <Link
                key={item.id}
                to={sanitizeUrl(item.href) || '/'}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-base font-medium text-[#DCEBE6] hover:text-[#8FB8AE]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-[var(--rht-border)] flex items-center justify-between gap-4">
              <ContactSlideButton
                to="/contact"
                active={isContactButtonLocked}
                onClick={handleContactButtonClick}
                className="flex shrink-0"
              >
                Inquire
              </ContactSlideButton>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-xs text-[#8FB8AE] hover:text-[#DCEBE6]"
              >
                Admin CMS
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Background Stage: smoothly recedes in 3D Z-space when Contact opens and rises back on close */}
      <div
        className="contact-3d-bg-viewport"
        data-testid="contact-bg-viewport"
        data-stage-active={isStageActive ? 'true' : 'false'}
        data-receded={isStageReceded ? 'true' : 'false'}
        aria-hidden={isStageReceded || undefined}
      >
        <div className="contact-3d-bg-scene">
          <main className="flex-1">
            {renderBackgroundRoutes ? (
              backgroundLocation ? (
                renderBackgroundRoutes(backgroundLocation)
              ) : (
                <div className="min-h-[calc(100svh-64px)] bg-[#0A1412]" aria-hidden="true" />
              )
            ) : (
              children ?? <Outlet />
            )}
          </main>

          {/* Quiet Editorial Corporate Footer (omitted on / so root shows solely the hero front section) */}
          {!isRootHero && (
            <footer className="mf-public-footer relative z-20 border-t border-[var(--rht-border)] bg-[#0A1412]">
              <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
                <div className="md:col-span-5 space-y-4">
                  <Link
                    to="/"
                    className="text-xl font-display font-semibold tracking-tight text-[var(--rht-text)]"
                  >
                    {siteSettings.siteName}
                  </Link>
                  <p className="text-sm text-[var(--rht-text-muted)] max-w-md leading-relaxed">
                    {founderProfile.tagline ||
                      'Parent holding company and multi-brand entrepreneurial ecosystem.'}
                  </p>
                  {siteSettings.contactEmail && (
                    <a
                      href={`mailto:${siteSettings.contactEmail}`}
                      className="inline-block text-sm text-[#8FB8AE] hover:text-[#DCEBE6] hover:underline transition-colors"
                    >
                      {siteSettings.contactEmail}
                    </a>
                  )}
                </div>

                <div className="md:col-span-3 space-y-3">
                  <h2 className="text-xs font-medium tracking-wider text-[var(--rht-text-muted)]">
                    Ecosystem
                  </h2>
                  <ul className="space-y-2.5 text-sm">
                    {footerLinks.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={sanitizeUrl(item.href) || '/'}
                          className="text-[var(--rht-text-muted)] hover:text-[var(--rht-text)] transition-colors"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {siteSettings.theme.footerShowBrands && (
                  <div className="md:col-span-4 space-y-3">
                    <h2 className="text-xs font-medium tracking-wider text-[var(--rht-text-muted)]">
                      Operating Brands
                    </h2>
                    <ul className="space-y-2.5 text-sm">
                      {publishedBrands.map((brand) => (
                        <li key={brand.id} className="flex items-center justify-between gap-3">
                          <Link
                            to={`/ventures/brands/${brand.slug}`}
                            className="text-[var(--rht-text-muted)] hover:text-[var(--rht-text)] transition-colors inline-flex items-center gap-2"
                          >
                            <span
                              className="w-2 h-2 rounded-xs shrink-0"
                              style={{ backgroundColor: brand.theme.accent }}
                              aria-hidden="true"
                            />
                            {brand.name}
                          </Link>
                          <span className="text-xs text-[var(--rht-text-muted)]/70 truncate max-w-[140px]">
                            {brand.category}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--rht-border)]">
                <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--rht-text-muted)]">
                  <p>
                    © {new Date().getFullYear()} {siteSettings.siteName} — All rights reserved.
                  </p>
                  <div className="flex items-center gap-6">
                    <a href="/sitemap.xml" className="hover:text-[var(--rht-text)] transition-colors">
                      Sitemap
                    </a>
                    <Link to="/admin" className="hover:text-[#DCEBE6] transition-colors">
                      Admin Control Centre
                    </Link>
                  </div>
                </div>
              </div>
            </footer>
          )}
        </div>
      </div>

      {/* Full-Page Front-View 3D Contact Portal Overlay */}
      <ContactStageOverlay phase={contactPhase} onRequestClose={requestCloseContact} />
    </div>
  );
};
