import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import type { EnquiryItem } from '../types/cms';
import { validateEnquiryDraft } from '../utils/ecosystem';
import { resolveContactCloseAction } from '../utils/contactCloseNavigation';
import { resolveContactChannels } from '../utils/contactChannelDetails';
import {
  computeContactPrismLight,
  type ContactStagePhase,
} from '../utils/contactStageTransition';
import { SeoHead } from '../components/shared/SeoHead';

export interface ContactPageProps {
  /** Optional 3D stage close callback provided by PublicLayout's ContactStageOverlay. */
  onRequestClose?: () => void;
  /** Active 3D transition phase for synchronized depth choreography. */
  transitionPhase?: ContactStagePhase;
}

const DISPLAY_FONT_STYLE: React.CSSProperties = {
  fontFamily: "'Jost', 'Outfit', system-ui, -apple-system, sans-serif",
};

export const ContactPage: React.FC<ContactPageProps> = ({
  onRequestClose,
  transitionPhase = 'open',
}) => {
  const {
    brands,
    corporateProfile,
    founderProfile,
    siteSettings,
    submitPublicEnquiry,
  } = useEcosystem();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const publishedBrands = useMemo(
    () => brands.filter((b) => b.status === 'published'),
    [brands]
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<EnquiryItem['category']>('general');
  const [brandSlug, setBrandSlug] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{ subject: string; email: string } | null>(
    null
  );

  useEffect(() => {
    if (!onRequestClose) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [onRequestClose]);

  useEffect(() => {
    const queryBrand = searchParams.get('brand');
    if (queryBrand) {
      setBrandSlug(queryBrand);
      setCategory('brand');
    }
  }, [searchParams]);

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

  // Subtle cursor-coupled Midnight Fern glass specular sheen (updates CSS vars directly, zero re-renders)
  const handleStagePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const light = computeContactPrismLight(nx, ny);
    el.style.setProperty('--c3d-sheen-x', `${light.sheenX}%`);
    el.style.setProperty('--c3d-sheen-y', `${light.sheenY}%`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validationError = validateEnquiryDraft({ name, email, subject, message });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicEnquiry({
        name: name.trim(),
        email: email.trim(),
        category,
        brandSlug: brandSlug || undefined,
        subject: subject.trim(),
        message: message.trim(),
        honeypot,
      });
      setSubmittedRef({ subject: subject.trim(), email: email.trim() });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (onRequestClose) {
      onRequestClose();
      return;
    }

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
  };

  const showBrandSelect =
    publishedBrands.length > 0 && (category === 'brand' || Boolean(brandSlug));

  return (
    <div
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      data-phase={transitionPhase}
      className="contact-stage-content relative isolate min-h-[calc(100svh-64px)] overflow-hidden bg-[#0A1412] text-[#DCEBE6]"
    >
      <SeoHead
        fallbackTitle={`Contact — ${siteSettings.siteName}`}
        fallbackDescription="Get in touch with RHT Ventures Ltd. for strategic partnerships, operating brand inquiries, advisory mandates, or direct correspondence."
      />

      {/* Atmospheric Midnight Fern canopy illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[580px] -z-10"
        style={{
          background:
            'radial-gradient(66% 58% at 50% 0%, rgba(77, 123, 115, 0.34) 0%, rgba(39, 82, 75, 0.16) 44%, rgba(10, 20, 18, 0) 82%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(56% 48% at 88% 92%, rgba(23, 50, 46, 0.44) 0%, rgba(10, 20, 18, 0) 72%)',
        }}
      />

      {/* Top specular botanical hairline framing the front-view plane */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8FB8AE]/55 to-transparent"
      />

      {/* Left & right delicate architectural trace lines in Midnight Fern eucalyptus */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 190"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-10 lg:top-12 left-0 w-44 lg:w-64 h-auto opacity-85 -z-10"
      >
        <defs>
          <linearGradient id="rht-trace-left" x1="0" y1="0" x2="220" y2="145" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DCEBE6" stopOpacity="0.68" />
            <stop offset="52%" stopColor="#8FB8AE" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#4D7B73" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path
          d="M-10 18 L56 122 C63 132 72 136 86 136 L220 136"
          stroke="url(#rht-trace-left)"
          strokeWidth="1.25"
          className="contact-trace-path"
        />
        <circle cx="224" cy="136" r="3.25" stroke="rgba(143,184,174,0.58)" strokeWidth="1.2" />
        <path
          d="M12 0 L66 84 C72 93 80 96 92 96 L112 96"
          stroke="rgba(143,184,174,0.14)"
          strokeWidth="1"
          className="contact-trace-path"
        />
        <circle cx="116" cy="96" r="2.75" stroke="rgba(143,184,174,0.22)" strokeWidth="1" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 260 190"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-16 lg:top-20 right-0 w-44 lg:w-64 h-auto opacity-85 -z-10"
      >
        <defs>
          <linearGradient id="rht-trace-right" x1="260" y1="150" x2="35" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DCEBE6" stopOpacity="0.62" />
            <stop offset="48%" stopColor="#8FB8AE" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#4D7B73" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path
          d="M270 164 L182 44 C175 35 166 32 154 32 L38 32"
          stroke="url(#rht-trace-right)"
          strokeWidth="1.25"
          className="contact-trace-path"
        />
        <circle cx="34" cy="32" r="3.25" stroke="rgba(143,184,174,0.58)" strokeWidth="1.2" />
        <path
          d="M270 112 L212 80 C204 76 196 74 186 74 L92 74"
          stroke="rgba(143,184,174,0.14)"
          strokeWidth="1"
          className="contact-trace-path"
        />
        <circle cx="88" cy="74" r="2.75" stroke="rgba(143,184,174,0.22)" strokeWidth="1" />
      </svg>

      {/* Top-right close button triggering the 3D reverse transition back */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-10 pt-5 lg:pt-6 flex justify-end">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close inquire page and return to previous page"
          data-testid="contact-close-btn"
          className="contact-3d-item inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-[#8FB8AE]/35 bg-[#17322E]/88 hover:bg-[#27524B] hover:border-[#DCEBE6]/60 backdrop-blur-md text-xs font-medium tracking-wide text-[#DCEBE6] hover:text-white shadow-[0_10px_28px_-10px_rgba(4,10,9,0.75),inset_0_1px_0_rgba(220,235,230,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FB8AE] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
          style={{ '--c3d-delay': '70ms', '--c3d-y': '-12px', '--c3d-z': '-35px' } as React.CSSProperties}
        >
          <X className="w-4 h-4 shrink-0 text-[#8FB8AE]" aria-hidden="true" />
          <span>Close</span>
        </button>
      </div>

      <section className="relative max-w-6xl mx-auto px-6 lg:px-10 pt-2 pb-16 lg:pb-20">
        {/* Oversized sculpted backdrop wordmark tinted in Midnight Fern */}
        <div
          aria-hidden="true"
          className="contact-3d-item pointer-events-none select-none text-center -mt-4 sm:-mt-6 -mb-5 sm:-mb-10 lg:-mb-14 overflow-hidden"
          style={{ '--c3d-delay': '60ms', '--c3d-y': '-18px', '--c3d-z': '-90px', '--c3d-rx': '6deg' } as React.CSSProperties}
        >
          <span
            className="inline-block font-display font-bold uppercase tracking-[-0.025em] leading-[0.86] text-[clamp(4.1rem,15vw,10.25rem)] bg-clip-text text-transparent"
            style={{
              ...DISPLAY_FONT_STYLE,
              backgroundImage:
                'linear-gradient(180deg, rgba(220,235,230,0.22) 0%, rgba(143,184,174,0.16) 52%, rgba(10,20,18,0) 94%)',
            }}
          >
            CONTACT
          </span>
        </div>

        {/* Two-column editorial split in Midnight Fern dark green glass */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-stretch">
          {/* Left Column: Editorial intro & 3 interactive Midnight Fern channel cards */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div
              className="contact-3d-item space-y-4"
              style={{ '--c3d-delay': '120ms', '--c3d-y': '24px', '--c3d-z': '-55px', '--c3d-rx': '-6deg' } as React.CSSProperties}
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#8FB8AE]/28 bg-[#17322E]/82 backdrop-blur-md shadow-[inset_0_1px_0_rgba(220,235,230,0.14)]">
                <span className="w-5 h-5 rounded-full bg-[#27524B]/80 border border-[#8FB8AE]/30 flex items-center justify-center">
                  <HelpCircle className="w-3 h-3 text-[#DCEBE6]" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium tracking-wide text-[#DCEBE6]">
                  Contact
                </span>
              </div>

              <h1
                className="font-display text-4xl sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.06] text-[#DCEBE6]"
                style={DISPLAY_FONT_STYLE}
              >
                Get in touch
              </h1>

              <p className="text-sm sm:text-[15px] text-[#8FB8AE] leading-relaxed max-w-sm">
                Have questions about strategic partnerships, portfolio brands, or advisory mandates? Reach the {siteSettings.siteName} desk directly.
              </p>
            </div>

            {/* 3 Stacked Midnight Fern Channel Cards */}
            <div className="space-y-3">
              {/* Email us */}
              <a
                href={channels.mailtoHref}
                data-testid="contact-card-email"
                style={{ '--c3d-delay': '180ms', '--c3d-x': '-14px', '--c3d-y': '24px', '--c3d-z': '-65px', '--c3d-rx': '-7deg', '--c3d-ry': '3deg' } as React.CSSProperties}
                className="contact-3d-item group flex items-center justify-between gap-4 p-4 sm:p-[18px] rounded-2xl border border-[#8FB8AE]/18 bg-gradient-to-br from-[#17322E]/72 via-[#112420]/88 to-[#0A1412]/94 hover:border-[#8FB8AE]/55 hover:from-[#27524B]/72 hover:via-[#17322E]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(220,235,230,0.12),0_14px_34px_-18px_rgba(4,10,9,0.85)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FB8AE]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-xl border border-[#4D7B73]/40 bg-[#0A1412]/80 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(220,235,230,0.1)]">
                    <Mail
                      className="w-4 h-4 text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-colors"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[#DCEBE6] leading-snug">
                      Email us
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#8FB8AE] truncate mt-0.5">
                      {channels.email}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full bg-[#17322E] border border-[#4D7B73]/45 group-hover:bg-[#27524B] group-hover:border-[#8FB8AE]/80 flex items-center justify-center shrink-0 transition-all duration-200"
                >
                  <ArrowUpRight className="w-4 h-4 text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>

              {/* Call us */}
              <a
                href={channels.telHref}
                data-testid="contact-card-phone"
                style={{ '--c3d-delay': '245ms', '--c3d-x': '-14px', '--c3d-y': '24px', '--c3d-z': '-65px', '--c3d-rx': '-7deg', '--c3d-ry': '3deg' } as React.CSSProperties}
                className="contact-3d-item group flex items-center justify-between gap-4 p-4 sm:p-[18px] rounded-2xl border border-[#8FB8AE]/18 bg-gradient-to-br from-[#17322E]/72 via-[#112420]/88 to-[#0A1412]/94 hover:border-[#8FB8AE]/55 hover:from-[#27524B]/72 hover:via-[#17322E]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(220,235,230,0.12),0_14px_34px_-18px_rgba(4,10,9,0.85)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FB8AE]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-xl border border-[#4D7B73]/40 bg-[#0A1412]/80 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(220,235,230,0.1)]">
                    <Phone
                      className="w-4 h-4 text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-colors"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[#DCEBE6] leading-snug">
                      Call us
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#8FB8AE] tabular-nums truncate mt-0.5">
                      {channels.phone}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full bg-[#17322E] border border-[#4D7B73]/45 group-hover:bg-[#27524B] group-hover:border-[#8FB8AE]/80 flex items-center justify-center shrink-0 transition-all duration-200"
                >
                  <ArrowUpRight className="w-4 h-4 text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>

              {/* Our location */}
              <a
                href={channels.mapsHref}
                target="_blank"
                rel="noreferrer"
                data-testid="contact-card-location"
                style={{ '--c3d-delay': '310ms', '--c3d-x': '-14px', '--c3d-y': '24px', '--c3d-z': '-65px', '--c3d-rx': '-7deg', '--c3d-ry': '3deg' } as React.CSSProperties}
                className="contact-3d-item group flex items-center justify-between gap-4 p-4 sm:p-[18px] rounded-2xl border border-[#8FB8AE]/18 bg-gradient-to-br from-[#17322E]/72 via-[#112420]/88 to-[#0A1412]/94 hover:border-[#8FB8AE]/55 hover:from-[#27524B]/72 hover:via-[#17322E]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(220,235,230,0.12),0_14px_34px_-18px_rgba(4,10,9,0.85)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FB8AE]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-xl border border-[#4D7B73]/40 bg-[#0A1412]/80 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(220,235,230,0.1)]">
                    <MapPin
                      className="w-4 h-4 text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-colors"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[#DCEBE6] leading-snug">
                      Our location
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#8FB8AE] truncate mt-0.5">
                      {channels.location}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full bg-[#17322E] border border-[#4D7B73]/45 group-hover:bg-[#27524B] group-hover:border-[#8FB8AE]/80 flex items-center justify-center shrink-0 transition-all duration-200"
                >
                  <ArrowUpRight className="w-4 h-4 text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </div>
          </div>

          {/* Right Column: Frosted Midnight Fern double-bezel form monolith */}
          <div
            className="contact-3d-item lg:col-span-7 flex flex-col"
            style={{ '--c3d-delay': '165ms', '--c3d-x': '18px', '--c3d-y': '30px', '--c3d-z': '-90px', '--c3d-rx': '-7deg', '--c3d-ry': '-3.5deg' } as React.CSSProperties}
          >
            <div className="contact-mf-monolith flex-1 rounded-2xl p-3 sm:p-4 border border-[#8FB8AE]/22 bg-gradient-to-br from-[#1A3934]/72 via-[#112420]/90 to-[#0A1412]/96 backdrop-blur-2xl shadow-[0_30px_84px_-24px_rgba(4,10,9,0.92),inset_0_1px_0_rgba(220,235,230,0.22)] flex flex-col">
              <span className="mf-specular-edge" aria-hidden="true" />
              {submittedRef ? (
                <div
                  data-testid="contact-success-panel"
                  className="relative z-10 flex-1 flex flex-col items-center justify-center py-14 px-6 text-center space-y-5 rounded-xl bg-[#0A1412]/80 border border-[#4D7B73]/28"
                >
                  <CheckCircle2 className="w-11 h-11 text-[#8FB8AE]" aria-hidden="true" />
                  <h2
                    className="font-display text-2xl font-medium text-[#DCEBE6]"
                    style={DISPLAY_FONT_STYLE}
                  >
                    Enquiry Logged Successfully
                  </h2>
                  <p className="text-sm text-[#8FB8AE] max-w-md leading-relaxed">
                    Thank you. Your message regarding{' '}
                    <span className="text-[#DCEBE6]">"{submittedRef.subject}"</span> has been recorded for executive review. Updates will be sent to{' '}
                    <span className="text-[#DCEBE6]">{submittedRef.email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="mf-btn-glass text-xs cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="relative z-10 flex-1 flex flex-col gap-2.5"
                  noValidate
                >
                  {/* Invisible honeypot field for spam mitigation */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="rht-website-field">Website</label>
                    <input
                      id="rht-website-field"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Name */}
                  <div className="rounded-xl bg-[#0A1412]/86 border border-[#4D7B73]/30 focus-within:border-[#8FB8AE]/80 focus-within:shadow-[0_0_0_3px_rgba(143,184,174,0.14)] transition-all">
                    <label htmlFor="enq-name" className="sr-only">
                      Full Name
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Name"
                      className="w-full px-4 py-3.5 bg-transparent text-sm text-[#DCEBE6] placeholder:text-[#8FB8AE]/65 focus:outline-none"
                    />
                  </div>

                  {/* Email */}
                  <div className="rounded-xl bg-[#0A1412]/86 border border-[#4D7B73]/30 focus-within:border-[#8FB8AE]/80 focus-within:shadow-[0_0_0_3px_rgba(143,184,174,0.14)] transition-all">
                    <label htmlFor="enq-email" className="sr-only">
                      Email Address
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email"
                      className="w-full px-4 py-3.5 bg-transparent text-sm text-[#DCEBE6] placeholder:text-[#8FB8AE]/65 focus:outline-none"
                    />
                  </div>

                  {/* Subject & Enquiry Desk */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-[#0A1412]/86 border border-[#4D7B73]/30 focus-within:border-[#8FB8AE]/80 focus-within:shadow-[0_0_0_3px_rgba(143,184,174,0.14)] transition-all">
                      <label htmlFor="enq-subject" className="sr-only">
                        Subject
                      </label>
                      <input
                        id="enq-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Subject"
                        className="w-full px-4 py-3.5 bg-transparent text-sm text-[#DCEBE6] placeholder:text-[#8FB8AE]/65 focus:outline-none"
                      />
                    </div>

                    <div className="relative rounded-xl bg-[#0A1412]/86 border border-[#4D7B73]/30 focus-within:border-[#8FB8AE]/80 focus-within:shadow-[0_0_0_3px_rgba(143,184,174,0.14)] transition-all">
                      <label htmlFor="enq-category" className="sr-only">
                        Enquiry Desk
                      </label>
                      <select
                        id="enq-category"
                        aria-label="Enquiry Desk"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as EnquiryItem['category'])}
                        className="w-full h-full appearance-none pl-4 pr-10 py-3.5 bg-[#0A1412] rounded-xl text-sm text-[#DCEBE6] focus:outline-none cursor-pointer"
                      >
                        <option value="general" className="bg-[#0A1412] text-[#DCEBE6]">
                          General Executive Enquiry
                        </option>
                        <option value="partnership" className="bg-[#0A1412] text-[#DCEBE6]">
                          Strategic Partnership
                        </option>
                        <option value="investment" className="bg-[#0A1412] text-[#DCEBE6]">
                          Venture / Capital Dialogue
                        </option>
                        <option value="brand" className="bg-[#0A1412] text-[#DCEBE6]">
                          Specific Portfolio Brand
                        </option>
                        <option value="media" className="bg-[#0A1412] text-[#DCEBE6]">
                          Media & Speaking
                        </option>
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-[#8FB8AE] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Optional Portfolio Brand selector */}
                  {showBrandSelect && (
                    <div className="relative rounded-xl bg-[#0A1412]/86 border border-[#4D7B73]/30 focus-within:border-[#8FB8AE]/80 focus-within:shadow-[0_0_0_3px_rgba(143,184,174,0.14)] transition-all">
                      <label htmlFor="enq-brand" className="sr-only">
                        Portfolio Brand
                      </label>
                      <select
                        id="enq-brand"
                        aria-label="Portfolio Brand"
                        value={brandSlug}
                        onChange={(e) => setBrandSlug(e.target.value)}
                        className="w-full appearance-none pl-4 pr-10 py-3.5 bg-[#0A1412] rounded-xl text-sm text-[#DCEBE6] focus:outline-none cursor-pointer"
                      >
                        <option value="" className="bg-[#0A1412] text-[#DCEBE6]">
                          RHT Ventures Ltd. (Parent Company)
                        </option>
                        {publishedBrands.map((b) => (
                          <option key={b.id} value={b.slug} className="bg-[#0A1412] text-[#DCEBE6]">
                            {b.name} — {b.category}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-[#8FB8AE] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  {/* Message */}
                  <div className="flex-1 flex flex-col rounded-xl bg-[#0A1412]/86 border border-[#4D7B73]/30 focus-within:border-[#8FB8AE]/80 focus-within:shadow-[0_0_0_3px_rgba(143,184,174,0.14)] transition-all">
                    <label htmlFor="enq-message" className="sr-only">
                      Message
                    </label>
                    <textarea
                      id="enq-message"
                      rows={7}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Message"
                      className="w-full flex-1 px-4 py-3.5 bg-transparent text-sm text-[#DCEBE6] placeholder:text-[#8FB8AE]/65 focus:outline-none resize-y min-h-[178px]"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="px-4 py-3 rounded-xl border border-red-400/35 bg-red-950/45 text-xs text-red-100"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="contact-submit-btn"
                    className="w-full h-13 inline-flex items-center justify-center px-6 rounded-xl bg-gradient-to-r from-[#1F443E] via-[#27524B] to-[#34665D] hover:from-[#27524B] hover:via-[#32645B] hover:to-[#407A70] text-[#DCEBE6] hover:text-white border border-[#8FB8AE]/55 hover:border-[#DCEBE6]/70 text-sm font-semibold tracking-[0.015em] shadow-[inset_0_1px_0_rgba(220,235,230,0.34),0_14px_34px_-10px_rgba(77,123,115,0.45)] disabled:opacity-50 transition-all duration-200 cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
