import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Database,
  FileText,
  FolderKanban,
  Globe,
  History,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Minus,
  Navigation,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Square,
  UserCheck,
  X,
} from 'lucide-react';
import adminSilkWallpaper from '../assets/images/admin_silk_wallpaper_1796945318963.jpg';
import '../styles/adminGlass.css';
import { useEcosystem } from '../context/EcosystemContext';
import type { EnquiryItem } from '../types/cms';
import { hasRolePermission } from '../utils/ecosystem';
import { SeoHead } from '../components/shared/SeoHead';
import {
  ADMIN_NAV_META,
  type AdminNavMeta,
  filterAdminNav,
  formatBadgeCount,
  groupAdminNav,
} from '../components/admin/adminNavModel';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminPagesBuilder } from '../components/admin/AdminPagesBuilder';
import { AdminPortfolioCorporate } from '../components/admin/AdminPortfolioCorporate';
import { AdminBrandsManager } from '../components/admin/AdminBrandsManager';
import { AdminProjectsManager } from '../components/admin/AdminProjectsManager';
import { AdminMediaLibrary } from '../components/admin/AdminMediaLibrary';
import { AdminThemeNavSeo } from '../components/admin/AdminThemeNavSeo';
import { AdminOperations } from '../components/admin/AdminOperations';
import { AdminExecutiveCalendar } from '../components/admin/AdminExecutiveCalendar';

interface NavEntry extends AdminNavMeta {
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  pages: FileText,
  portfolio: UserCheck,
  corporate: Building2,
  brands: Layers,
  projects: FolderKanban,
  media: ImageIcon,
  theme: Palette,
  navigation: Navigation,
  seo: Globe,
  enquiries: Inbox,
  calendar: Calendar,
  users: Shield,
  settings: Settings,
  revisions: History,
};

const ADMIN_NAV: NavEntry[] = ADMIN_NAV_META.map((item) => ({
  ...item,
  icon: NAV_ICON_MAP[item.id] || LayoutDashboard,
}));

/** Clean monochrome geometric RHT emblem matching the reference's crisp white circular mark */
const RhtBrandMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="18" cy="18" r="17" fill="#FFFFFF" />
    <path
      d="M24.2 14.3C23.1 11.4 20.5 9.6 17.3 9.6C13 9.6 9.6 13.1 9.6 17.5C9.6 21.9 13 25.4 17.4 25.4C20.2 25.4 22.7 24 24.1 21.8"
      stroke="#14151B"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M21.8 15.6C20.9 13.8 19.2 12.7 17.2 12.7C14.5 12.7 12.4 14.9 12.4 17.6C12.4 20.3 14.5 22.5 17.2 22.5C19.4 22.5 21.3 21.1 22 19.1"
      stroke="#14151B"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="17.3" cy="17.6" r="2.3" fill="#14151B" />
  </svg>
);

export const AdminPage: React.FC = () => {
  const {
    authUser,
    authReady,
    staffRole,
    isStaff,
    isSeededInFirestore,
    signInAdmin,
    signOut,
    seedStarterData,
    enquiries,
  } = useEcosystem();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>(() => searchParams.get('tab') || 'overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [calendarPrefill, setCalendarPrefill] = useState<EnquiryItem | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Strictly local-dev-only visual verification bypass; tree-shaken to false in production builds
  const isLocalDevPreview =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    searchParams.get('preview') === '1';

  const effectiveRole = isLocalDevPreview && !staffRole ? 'super_admin' : staffRole;
  const hasDashboardAccess = (Boolean(authUser) && isStaff) || isLocalDevPreview;

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams, activeTab]);

  const navigateAdminTab = (tabId: string) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  const allowedNav = useMemo(
    () => ADMIN_NAV.filter((entry) => hasRolePermission(effectiveRole, entry.permission)),
    [effectiveRole]
  );

  const filteredNav = useMemo(
    () => filterAdminNav(allowedNav, navSearch),
    [allowedNav, navSearch]
  );

  const groupedNav = useMemo(() => groupAdminNav(filteredNav), [filteredNav]);

  const unreadEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const unreadBadgeLabel = formatBadgeCount(unreadEnquiries);
  const activeEntry = allowedNav.find((n) => n.id === activeTab) || allowedNav[0];

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInAdmin();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setSeedNotice(null);
    try {
      await seedStarterData();
      setSeedNotice({
        type: 'success',
        message: 'Editable starter templates initialized in Firestore.',
      });
    } catch (err) {
      let readable = err instanceof Error ? err.message : 'Database initialization failed.';
      try {
        const parsed = JSON.parse(readable) as { error?: string; path?: string };
        if (parsed?.error) {
          readable = parsed.path ? `${parsed.error} (${parsed.path})` : parsed.error;
        }
      } catch {
        // Message is already plain text
      }
      setSeedNotice({ type: 'error', message: readable });
    } finally {
      setSeeding(false);
    }
  };

  const expandAndFocusSearch = () => {
    setSidebarCollapsed(false);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 120);
  };

  const wallpaperLayer = (
    <div
      className="admin-glass-wallpaper"
      style={{ backgroundImage: `url(${adminSilkWallpaper})` }}
      aria-hidden="true"
    />
  );

  if (!authReady && !isLocalDevPreview) {
    return (
      <div className="admin-glass-root flex items-center justify-center p-6">
        {wallpaperLayer}
        <div className="admin-glass-shell relative z-10 rounded-[18px] px-7 py-5">
          <p className="text-xs tracking-[0.16em] text-[#B4B7C4]">
            Verifying Executive Session...
          </p>
        </div>
      </div>
    );
  }

  // Executive Sign-In Gate (unauthenticated or non-staff user)
  if (!hasDashboardAccess) {
    return (
      <div className="admin-glass-root flex flex-col items-center justify-center p-5 sm:p-8">
        <SeoHead
          seo={{ noindex: true }}
          fallbackTitle="Executive Admin CMS — RHT Ventures Ltd."
          fallbackDescription="Restricted RHT Ventures Ltd. centralized administration console."
        />
        {wallpaperLayer}

        <div className="admin-glass-shell relative z-10 max-w-[420px] w-full rounded-[20px] overflow-hidden">
          {/* Top-right window chrome matching reference */}
          <div className="px-5 pt-4 flex items-center justify-end">
            <div className="admin-window-chrome">
              <span className="admin-window-chrome-btn pointer-events-none" aria-hidden="true">
                <Minus className="w-3 h-3" />
              </span>
              <span className="admin-window-chrome-btn pointer-events-none" aria-hidden="true">
                <Square className="w-2.5 h-2.5" />
              </span>
              <Link
                to="/"
                className="admin-window-chrome-btn"
                aria-label="Return to public website"
                title="Return to public website"
              >
                <X className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="px-7 sm:px-9 pt-4 pb-8 space-y-6 text-center">
            <div className="flex flex-col items-center gap-3.5">
              <div className="flex items-center gap-3">
                <RhtBrandMark className="w-9 h-9 shrink-0" />
                <span className="text-[24px] font-semibold tracking-[-0.025em] text-white">
                  RHT Ventures
                </span>
              </div>
              <div className="space-y-1.5">
                <h1 className="text-[17px] font-medium text-[#F5F6F9]">
                  Centralized Admin Console
                </h1>
                <p className="text-xs text-[#9699A6] leading-relaxed max-w-xs mx-auto">
                  Authorized executive staff only. Role-based access control is enforced across all CMS modules and Firestore rules.
                </p>
              </div>
            </div>

            {authUser && !isStaff ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-amber-400/25 bg-amber-500/10 text-xs text-amber-200 text-left space-y-1">
                  <p className="font-medium text-amber-100">Access Restricted</p>
                  <p className="leading-relaxed">
                    Signed in as <span className="font-mono text-white">{authUser.email}</span>, which does not currently hold an active staff role in RHT Ventures CMS.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="w-full py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-medium text-[#F5F6F9] hover:bg-white/[0.1] hover:border-purple-400/50 transition-colors"
                >
                  Sign Out & Switch Account
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                <button
                  type="button"
                  onClick={() => void handleSignIn()}
                  className="gsi-material-button mx-auto w-full !rounded-xl !h-11 !border-white/20 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)]"
                >
                  <span className="gsi-material-button-content-wrapper">
                    <span className="gsi-material-button-icon">
                      <svg viewBox="0 0 48 48" className="w-5 h-5">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      </svg>
                    </span>
                    <span className="gsi-material-button-contents">Sign in with Google</span>
                  </span>
                </button>

                {authError && (
                  <p role="alert" className="text-xs text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}
              </div>
            )}

            <div className="pt-5 border-t border-white/[0.08]">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs text-[#9699A6] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Ecosystem
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const displayName = authUser?.displayName || authUser?.email || 'Executive Staff';
  const displayRole = (effectiveRole || 'admin').replace('_', ' ');

  return (
    <div className="admin-glass-root min-h-screen flex">
      <SeoHead
        seo={{ noindex: true }}
        fallbackTitle={`${activeEntry?.label || 'Admin CMS'} — RHT Ventures Ltd.`}
        fallbackDescription="RHT Ventures Ltd. centralized administration console."
      />
      {wallpaperLayer}

      {/* Floating Desktop + Mobile Frame Container */}
      <div className="relative z-10 flex w-full min-h-screen lg:h-screen p-2.5 sm:p-4 lg:p-5 gap-3 sm:gap-4 lg:gap-5 items-stretch">
        {/* Mobile Drawer Backdrop (same stacking context as aside, below z-40) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* ================================================================
            FLOATING SMOKED-GLASS SIDEBAR (EXPANDED 264px / ICON RAIL 74px)
           ================================================================ */}
        <aside
          data-collapsed={sidebarCollapsed ? 'true' : 'false'}
          className={`admin-glass-shell rounded-[18px] flex flex-col justify-between overflow-hidden shrink-0 transition-[transform,width] duration-200 ease-out max-lg:fixed max-lg:inset-y-3 max-lg:left-3 max-lg:z-40 lg:relative lg:h-full ${
            sidebarOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-[115%]'
          } ${sidebarCollapsed ? 'w-[264px] lg:w-[74px]' : 'w-[264px]'}`}
        >
          {/* Top Section: Window Chrome + Brand + Search + Menu */}
          <div className="flex flex-col min-h-0 flex-1">
            {/* Minimal Top-Right Window Chrome (— □ ×) */}
            <div
              className={`pt-3.5 pb-1 flex items-center ${
                sidebarCollapsed ? 'lg:justify-center justify-end px-3 lg:px-2' : 'justify-end px-4'
              }`}
            >
              <div className="admin-window-chrome">
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(true)}
                  aria-label="Collapse sidebar to icon rail"
                  title="Collapse to icon rail"
                  className="admin-window-chrome-btn hidden lg:inline-flex"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((prev) => !prev)}
                  aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Toggle sidebar width'}
                  title={sidebarCollapsed ? 'Expand sidebar' : 'Compact icon rail'}
                  className="admin-window-chrome-btn hidden lg:inline-flex"
                >
                  <Square className="w-2.5 h-2.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (sidebarOpen) {
                      setSidebarOpen(false);
                    } else {
                      navigate('/');
                    }
                  }}
                  aria-label={sidebarOpen ? 'Close sidebar' : 'Return to public site'}
                  title={sidebarOpen ? 'Close sidebar' : 'Return to public site'}
                  className="admin-window-chrome-btn"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Crisp White Brand Lockup */}
            <div
              className={`pt-3 pb-4 flex items-center ${
                sidebarCollapsed ? 'lg:justify-center px-5 lg:px-0' : 'px-5 gap-3'
              }`}
            >
              <button
                type="button"
                onClick={() => navigateAdminTab('overview')}
                className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-lg"
                title="RHT Ventures Admin Console"
              >
                <RhtBrandMark className="w-8 h-8 shrink-0 transition-transform duration-200 group-hover:scale-[1.04]" />
                <span
                  className={`text-[21px] font-semibold tracking-[-0.025em] text-white whitespace-nowrap leading-none ${
                    sidebarCollapsed ? 'lg:hidden' : ''
                  }`}
                >
                  RHT Ventures
                </span>
              </button>
            </div>

            {/* Recessed Dark Search Field / Collapsed Rail Search Square */}
            <div className={`pb-4 ${sidebarCollapsed ? 'px-5 lg:px-3.5' : 'px-5'}`}>
              {sidebarCollapsed ? (
                <>
                  {/* Desktop Collapsed Rail Search Icon Button */}
                  <button
                    type="button"
                    onClick={expandAndFocusSearch}
                    aria-label="Expand sidebar and search menu"
                    title="Search menu"
                    className="hidden lg:flex admin-sidebar-search w-full h-10 rounded-[10px] items-center justify-center text-[#9699A6] hover:text-white hover:border-white/20 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                  {/* Mobile Drawer Full Search */}
                  <div className="lg:hidden admin-sidebar-search h-10 rounded-[10px] px-3 flex items-center gap-2.5">
                    <Search className="w-4 h-4 text-[#8B8E9C] shrink-0" />
                    <input
                      type="search"
                      value={navSearch}
                      onChange={(e) => setNavSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && filteredNav.length > 0) {
                          navigateAdminTab(filteredNav[0].id);
                        }
                      }}
                      placeholder="Search"
                      aria-label="Search admin menu"
                      className="w-full bg-transparent border-0 text-[13px] text-[#F5F6F9] placeholder:text-[#7D808F] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <div className="admin-sidebar-search h-10 rounded-[10px] px-3 flex items-center gap-2.5">
                  <Search className="w-4 h-4 text-[#8B8E9C] shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={navSearch}
                    onChange={(e) => setNavSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && filteredNav.length > 0) {
                        navigateAdminTab(filteredNav[0].id);
                      }
                    }}
                    placeholder="Search"
                    aria-label="Search admin menu"
                    className="w-full bg-transparent border-0 text-[13px] text-[#F5F6F9] placeholder:text-[#7D808F] focus:outline-none"
                  />
                  {navSearch && (
                    <button
                      type="button"
                      onClick={() => setNavSearch('')}
                      aria-label="Clear menu search"
                      className="text-[#8B8E9C] hover:text-white p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Quiet "Menu" Header matching reference */}
            <div
              className={`pb-2 ${
                sidebarCollapsed ? 'px-5 lg:px-0 lg:text-center' : 'px-5'
              }`}
            >
              <p className="text-[11.5px] font-medium text-[#8B8E9C] tracking-[0.01em]">
                Menu
              </p>
            </div>

            {/* Scrollable Navigation Menu (All 15 items preserved verbatim) */}
            <nav
              className="flex-1 overflow-y-auto admin-glass-scroll pb-3 space-y-3"
              aria-label="Admin CMS navigation"
            >
              {groupedNav.length === 0 ? (
                <div className={`px-5 py-6 text-center ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                  <p className="text-xs text-[#8B8E9C]">No matching modules</p>
                  <button
                    type="button"
                    onClick={() => setNavSearch('')}
                    className="mt-2 text-xs text-purple-300 hover:text-purple-200 underline"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                groupedNav.map((section, groupIdx) => (
                  <div key={section.group} className="space-y-0.5">
                    {!sidebarCollapsed && groupIdx > 0 && (
                      <p className="px-5 pt-2 pb-1 text-[10.5px] font-medium text-[#6C6F7E] tracking-[0.04em]">
                        {section.group}
                      </p>
                    )}
                    {section.items.map((entry) => {
                      const Icon = entry.icon;
                      const isActive = (activeEntry?.id || 'overview') === entry.id;
                      const showUnreadBadge = entry.id === 'enquiries' && Boolean(unreadBadgeLabel);
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => navigateAdminTab(entry.id)}
                          aria-current={isActive ? 'page' : undefined}
                          title={sidebarCollapsed ? entry.label : undefined}
                          className={`admin-nav-btn ${isActive ? 'is-active' : ''} ${
                            sidebarCollapsed
                              ? 'px-5 lg:px-0 lg:justify-center justify-between'
                              : 'px-5 justify-between gap-2.5'
                          }`}
                        >
                          <span
                            className={`flex items-center min-w-0 ${
                              sidebarCollapsed ? 'gap-3 lg:gap-0' : 'gap-3'
                            }`}
                          >
                            <Icon
                              className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                                isActive ? 'text-white' : 'text-[#8B8E9C]'
                              }`}
                            />
                            <span
                              className={`text-[13px] truncate ${
                                isActive ? 'font-medium text-white' : 'font-normal'
                              } ${sidebarCollapsed ? 'lg:hidden' : ''}`}
                            >
                              {entry.label}
                            </span>
                          </span>

                          {showUnreadBadge && (
                            <>
                              <span
                                className={`admin-violet-badge shrink-0 ${
                                  sidebarCollapsed ? 'lg:hidden' : ''
                                }`}
                              >
                                {unreadBadgeLabel}
                              </span>
                              {sidebarCollapsed && (
                                <span
                                  className="hidden lg:block admin-rail-badge-dot"
                                  aria-hidden="true"
                                />
                              )}
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </nav>
          </div>

          {/* Bottom Divider + Reference-Matched Footer Actions */}
          <div className="border-t border-white/[0.08] py-3.5 space-y-1.5 shrink-0">
            {/* Staff identity strip (expanded only) */}
            <div className={`px-5 pb-2 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
              <p className="text-[12.5px] font-medium text-[#F5F6F9] truncate">{displayName}</p>
              <p className="text-[11px] text-[#8B8E9C] capitalize">{displayRole}</p>
            </div>

            <Link
              to="/"
              title="Open Public Site"
              aria-label="Open Public Site"
              className={`flex items-center text-[13px] font-medium text-[#F5F6F9] hover:bg-white/[0.05] transition-colors h-10 ${
                sidebarCollapsed ? 'px-5 lg:px-0 lg:justify-center gap-3' : 'px-5 gap-3'
              }`}
            >
              <span className="w-[22px] h-[22px] rounded-full bg-white text-[#14151B] inline-flex items-center justify-center shrink-0 shadow-sm">
                <Globe className="w-3.5 h-3.5" />
              </span>
              <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                <span>Public Site</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D2D5E0]" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => void signOut()}
              title="Sign Out"
              aria-label="Sign Out"
              className={`w-full flex items-center text-[13px] text-[#9699A6] hover:text-white hover:bg-white/[0.04] transition-colors h-10 ${
                sidebarCollapsed ? 'px-5 lg:px-0 lg:justify-center gap-3' : 'px-5 gap-3'
              }`}
            >
              <span className="w-[22px] h-[22px] rounded-full bg-white/[0.1] text-[#D2D5E0] inline-flex items-center justify-center shrink-0">
                <LogOut className="w-3 h-3" />
              </span>
              <span className={`whitespace-nowrap ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                Sign Out
              </span>
            </button>
          </div>
        </aside>

        {/* ================================================================
            FLOATING SMOKED-GLASS MAIN WORKSPACE SHELL
           ================================================================ */}
        <div className="admin-glass-shell rounded-[18px] flex-1 flex flex-col min-w-0 lg:h-full overflow-hidden">
          {/* Top Workspace Bar */}
          <header className="h-14 px-3.5 sm:px-6 border-b border-white/[0.08] bg-black/20 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Mobile Sidebar Trigger */}
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-white/[0.04] border border-white/[0.09] text-[#E2E4EC] hover:text-white hover:bg-white/[0.08]"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Desktop Sidebar Rail Toggle */}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                className="hidden lg:inline-flex p-1.5 rounded-lg text-[#9699A6] hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label={sidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'}
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>

              <div className="text-[12.5px] text-[#8B8E9C] flex items-center gap-2 min-w-0 truncate">
                <span className="hidden sm:inline whitespace-nowrap">RHT CMS</span>
                <span className="hidden sm:inline text-white/25">/</span>
                <span className="text-[#F5F6F9] font-medium truncate">
                  {activeEntry?.label || 'Dashboard Overview'}
                </span>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.1] text-xs font-medium text-[#E5E7F0] hover:border-purple-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Live Ecosystem</span>
              <ArrowRight className="w-3.5 h-3.5 text-purple-300" />
            </Link>
          </header>

          {/* Scrollable Module Content Canvas */}
          <main className="admin-glass-workspace flex-1 overflow-y-auto admin-glass-scroll p-5 sm:p-6 lg:p-8">
            <div className="max-w-7xl w-full mx-auto space-y-6">
              {/* One-Click Database Seed Banner when Firestore hasn't been initialized yet */}
              {!isSeededInFirestore && (
                <div className="p-4 sm:p-5 rounded-2xl border border-purple-400/30 bg-purple-500/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center shrink-0">
                      <Database className="w-4 h-4 text-purple-300" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#F5F6F9]">
                        Initialize Editable Starter Ecosystem in Firestore
                      </p>
                      <p className="text-xs text-[#B4B7C4] mt-0.5 leading-relaxed">
                        Currently displaying local starter templates. Seed them once to Firestore so all edits, brand themes, and live metrics persist across sessions.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeed()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-br from-[#B56BFF] to-[#9333EA] text-white text-xs font-medium hover:brightness-110 shadow-[0_6px_20px_-6px_rgba(168,85,247,0.65)] shrink-0 disabled:opacity-50 whitespace-nowrap"
                  >
                    {seeding ? 'Seeding Database...' : 'Seed Starter Data'}
                  </button>
                </div>
              )}

              {seedNotice && (
                <p
                  role={seedNotice.type === 'error' ? 'alert' : 'status'}
                  className={`text-xs rounded-xl px-4 py-2.5 border ${
                    seedNotice.type === 'error'
                      ? 'text-red-200 bg-red-500/12 border-red-400/30'
                      : 'text-purple-200 bg-purple-500/12 border-purple-400/30'
                  }`}
                >
                  {seedNotice.message}
                </p>
              )}

              {activeEntry?.id === 'overview' && <AdminOverview onNavigateTab={navigateAdminTab} />}
              {activeEntry?.id === 'pages' && <AdminPagesBuilder />}
              {activeEntry?.id === 'portfolio' && <AdminPortfolioCorporate mode="portfolio" />}
              {activeEntry?.id === 'corporate' && <AdminPortfolioCorporate mode="corporate" />}
              {activeEntry?.id === 'brands' && <AdminBrandsManager />}
              {activeEntry?.id === 'projects' && <AdminProjectsManager />}
              {activeEntry?.id === 'media' && <AdminMediaLibrary />}
              {activeEntry?.id === 'theme' && <AdminThemeNavSeo section="theme" />}
              {activeEntry?.id === 'navigation' && <AdminThemeNavSeo section="navigation" />}
              {activeEntry?.id === 'seo' && <AdminThemeNavSeo section="seo" />}
              {activeEntry?.id === 'enquiries' && (
                <AdminOperations
                  section="enquiries"
                  onScheduleEnquiry={(enq) => {
                    setCalendarPrefill(enq);
                    navigateAdminTab('calendar');
                  }}
                />
              )}
              {activeEntry?.id === 'calendar' && (
                <AdminExecutiveCalendar
                  prefillEnquiry={calendarPrefill}
                  onClearPrefill={() => setCalendarPrefill(null)}
                />
              )}
              {activeEntry?.id === 'users' && <AdminOperations section="users" />}
              {activeEntry?.id === 'settings' && <AdminOperations section="settings" />}
              {activeEntry?.id === 'revisions' && <AdminOperations section="revisions" />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
