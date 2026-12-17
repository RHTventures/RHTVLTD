import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import type { EnquiryItem } from '../../types/cms';
import { validateEnquiryDraft } from '../../utils/ecosystem';
import { resolveContactChannels } from '../../utils/contactChannelDetails';
import { CV_PROFILE } from './cvPortfolioData';

interface BioInquiryDeskProps {
  variant?: 'modal' | 'embedded';
  idPrefix?: string;
}

export const BioInquiryDesk: React.FC<BioInquiryDeskProps> = ({
  variant = 'modal',
  idPrefix = 'bio-enq',
}) => {
  const {
    brands,
    corporateProfile,
    founderProfile,
    siteSettings,
    submitPublicEnquiry,
  } = useEcosystem();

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

  const channels = useMemo(() => {
    const resolved = resolveContactChannels({
      siteEmail: siteSettings.contactEmail,
      corporateEmail: corporateProfile.contactEmail,
      founderEmail: founderProfile.contactEmail || CV_PROFILE.email,
      corporateLocation: corporateProfile.location,
      founderLocation: founderProfile.location || CV_PROFILE.location,
    });
    return {
      ...resolved,
      email: resolved.email || CV_PROFILE.email,
      mailtoHref: resolved.mailtoHref || `mailto:${CV_PROFILE.email}`,
      phone: resolved.phone || CV_PROFILE.phone,
      telHref: resolved.telHref || `tel:${CV_PROFILE.phone.replace(/\s+/g, '')}`,
      location:
        resolved.location && !/editable/i.test(resolved.location)
          ? resolved.location
          : CV_PROFILE.location,
    };
  }, [
    siteSettings.contactEmail,
    corporateProfile.contactEmail,
    founderProfile.contactEmail,
    corporateProfile.location,
    founderProfile.location,
  ]);

  const showBrandSelect =
    publishedBrands.length > 0 && (category === 'brand' || Boolean(brandSlug));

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

  return (
    <div
      className={`bio-inq-grid${variant === 'embedded' ? ' bio-inq-grid--embedded' : ''}`}
      data-testid={variant === 'modal' ? 'bio-modal-inquiry-desk' : 'bio-footer-inquiry-desk'}
    >
      {/* Left Column: Direct Inquiry intro & 3 Interactive Channel Cards */}
      <div className="bio-inq-left">
        <div className="bio-inq-intro">
          <h3 className="bio-inq-heading">Get in touch</h3>
          <p className="bio-inq-lead">
            Have questions about business development, digital growth mandates, strategic
            partnerships, or operating brands? Reach MD. Rahat Iqbal &amp; the{' '}
            {siteSettings.siteName} desk directly.
          </p>
        </div>

        <div className="bio-inq-channels">
          <a href={channels.mailtoHref} className="bio-inq-channel-card">
            <div className="bio-inq-channel-main">
              <span className="bio-inq-channel-icon" aria-hidden="true">
                <Mail className="w-4 h-4" />
              </span>
              <div className="bio-inq-channel-text">
                <p className="bio-inq-channel-label">Email us</p>
                <p className="bio-inq-channel-value">{channels.email}</p>
              </div>
            </div>
            <span className="bio-inq-channel-arrow" aria-hidden="true">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>

          <a href={channels.telHref} className="bio-inq-channel-card">
            <div className="bio-inq-channel-main">
              <span className="bio-inq-channel-icon" aria-hidden="true">
                <Phone className="w-4 h-4" />
              </span>
              <div className="bio-inq-channel-text">
                <p className="bio-inq-channel-label">Call us</p>
                <p className="bio-inq-channel-value tabular-nums">{channels.phone}</p>
              </div>
            </div>
            <span className="bio-inq-channel-arrow" aria-hidden="true">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>

          <a
            href={channels.mapsHref}
            target="_blank"
            rel="noreferrer"
            className="bio-inq-channel-card"
          >
            <div className="bio-inq-channel-main">
              <span className="bio-inq-channel-icon" aria-hidden="true">
                <MapPin className="w-4 h-4" />
              </span>
              <div className="bio-inq-channel-text">
                <p className="bio-inq-channel-label">Location</p>
                <p className="bio-inq-channel-value">{channels.location}</p>
              </div>
            </div>
            <span className="bio-inq-channel-arrow" aria-hidden="true">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>
        </div>
      </div>

      {/* Right Column: Frosted Arctic Harbor Inquiry Form */}
      <div className="bio-inq-form-shell">
        {submittedRef ? (
          <div className="bio-inq-success" data-testid={`${idPrefix}-success`}>
            <CheckCircle2 className="w-11 h-11 text-[#e8eff3]" aria-hidden="true" />
            <h4 className="bio-inq-success-title">Enquiry Logged Successfully</h4>
            <p className="bio-inq-success-copy">
              Thank you. Your message regarding{' '}
              <strong>&ldquo;{submittedRef.subject}&rdquo;</strong> has been recorded for executive
              review. Updates will be sent to <strong>{submittedRef.email}</strong>.
            </p>
            <button
              type="button"
              onClick={() => setSubmittedRef(null)}
              className="bio-ep-secondary-btn"
            >
              Submit Another Enquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bio-inq-form" noValidate>
            {/* Invisible honeypot field for spam mitigation */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor={`${idPrefix}-website`}>Website</label>
              <input
                id={`${idPrefix}-website`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="bio-inq-field">
              <label htmlFor={`${idPrefix}-name`} className="sr-only">
                Full Name
              </label>
              <input
                id={`${idPrefix}-name`}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="bio-inq-input"
              />
            </div>

            <div className="bio-inq-field">
              <label htmlFor={`${idPrefix}-email`} className="sr-only">
                Email Address
              </label>
              <input
                id={`${idPrefix}-email`}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="bio-inq-input"
              />
            </div>

            <div className="bio-inq-row-2">
              <div className="bio-inq-field">
                <label htmlFor={`${idPrefix}-subject`} className="sr-only">
                  Subject
                </label>
                <input
                  id={`${idPrefix}-subject`}
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject"
                  className="bio-inq-input"
                />
              </div>

              <div className="bio-inq-field bio-inq-select-wrap">
                <label htmlFor={`${idPrefix}-category`} className="sr-only">
                  Enquiry Desk
                </label>
                <select
                  id={`${idPrefix}-category`}
                  aria-label="Enquiry Desk"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EnquiryItem['category'])}
                  className="bio-inq-select"
                >
                  <option value="general">General Executive Enquiry</option>
                  <option value="partnership">Strategic Partnership</option>
                  <option value="investment">Venture / Capital Dialogue</option>
                  <option value="brand">Specific Portfolio Brand</option>
                  <option value="media">Media &amp; Speaking</option>
                </select>
                <ChevronDown className="bio-inq-select-chevron" aria-hidden="true" />
              </div>
            </div>

            {showBrandSelect && (
              <div className="bio-inq-field bio-inq-select-wrap">
                <label htmlFor={`${idPrefix}-brand`} className="sr-only">
                  Portfolio Brand
                </label>
                <select
                  id={`${idPrefix}-brand`}
                  aria-label="Portfolio Brand"
                  value={brandSlug}
                  onChange={(e) => setBrandSlug(e.target.value)}
                  className="bio-inq-select"
                >
                  <option value="">RHT Ventures Ltd. (Parent Company)</option>
                  {publishedBrands.map((b) => (
                    <option key={b.id} value={b.slug}>
                      {b.name} — {b.category}
                    </option>
                  ))}
                </select>
                <ChevronDown className="bio-inq-select-chevron" aria-hidden="true" />
              </div>
            )}

            <div className="bio-inq-field bio-inq-field--grow">
              <label htmlFor={`${idPrefix}-message`} className="sr-only">
                Message
              </label>
              <textarea
                id={`${idPrefix}-message`}
                rows={6}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Message"
                className="bio-inq-textarea"
              />
            </div>

            {errorMsg && (
              <div role="alert" className="bio-inq-error">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-testid={`${idPrefix}-submit`}
              className="bio-inq-submit"
            >
              {submitting ? 'Submitting…' : 'Submit Inquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
