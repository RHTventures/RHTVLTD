import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Play,
  X,
} from 'lucide-react';
import type { BrandEntity, ProfileDoc } from '../../types/cms';
import { useResolvedMedia } from '../../lib/permanentMedia';
import { STARTER_ASSETS } from '../../data/starterData';
import {
  CV_EDUCATION,
  CV_LANGUAGES,
  CV_LEADERSHIP,
  CV_PROFILE,
  CV_REFERENCES,
  filterPublishedVentures,
} from './cvPortfolioData';
import {
  BIO_BLOGS,
  BIO_BUSINESS_DEVELOPMENT_CLIENTS,
  BIO_DIGITAL_MARKETING_CLIENTS,
  BIO_EMPLOYER_BRANDS,
  BIO_GALLERY_ITEMS,
  BIO_HOBBIES,
  BIO_INTERNSHIPS,
  BIO_PARTNER_CLIENTS,
  BIO_SALES_REP_CLIENTS,
  BIO_SOCIAL_MEDIA_CLIENTS,
  BIO_TRAININGS,
  type BioCareerClientCard,
  type BioGalleryItem,
} from './bioEndpointData';
import {
  buildBioNavGroups,
  formatFounderDisplayName,
  formatFounderLocationBadge,
  getBioModalMeta,
  type BioModalEndpointId,
} from './bioNavModel';
import { BioInquiryDesk } from './BioInquiryDesk';

interface BioEndpointModalProps {
  endpointId: BioModalEndpointId | null;
  founderProfile?: ProfileDoc;
  corporateProfile?: ProfileDoc;
  brands: BrandEntity[];
  onClose: () => void;
  onSelectEndpoint: (id: BioModalEndpointId) => void;
  onNavigateRoute: (path: string) => void;
}

const ResolvedModalImage: React.FC<{
  src?: string | null;
  fallback: string;
  alt: string;
  loading?: 'eager' | 'lazy';
}> = ({ src, fallback, alt, loading = 'lazy' }) => {
  const { resolvedUrl } = useResolvedMedia(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedUrl, src]);

  const finalSrc = !failed && resolvedUrl ? resolvedUrl : fallback;

  return (
    <img
      src={finalSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed) setFailed(true);
      }}
    />
  );
};

const CareerClientGrid: React.FC<{
  cards: readonly BioCareerClientCard[];
  disciplineLabel: string;
}> = ({ cards, disciplineLabel }) => (
  <div className="bio-ep-stack">
    <div className="bio-ep-lead-bar">
      <p className="bio-ep-lead-text">
        Verified organizations and client engagements delivered in the capacity of{' '}
        <strong>{disciplineLabel}</strong> — detailing commercial scope and measurable execution.
      </p>
      <span className="bio-ep-count">
        {String(cards.length).padStart(2, '0')} Organizations
      </span>
    </div>

    <div className="bio-ep-grid bio-ep-grid--2">
      {cards.map((card, index) => (
        <article key={card.id} className="bio-ep-card">
          <div className="bio-ep-card-head">
            <span className="bio-ep-index">{String(index + 1).padStart(2, '0')}</span>
            <span
              className={`bio-ep-status${card.status === 'Active' ? ' is-active' : ''}`}
            >
              {card.status}
            </span>
          </div>

          <h3 className="bio-ep-card-title">{card.company}</h3>
          <p className="bio-ep-card-meta">
            {card.roleTitle} · {card.sector}
          </p>
          <p className="bio-ep-card-submeta">
            {card.period} — {card.location}
          </p>

          <ul className="bio-ep-bullets">
            {card.bullets.map((bullet, bIdx) => (
              <li key={bIdx}>{bullet}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  </div>
);

export const BioEndpointModal: React.FC<BioEndpointModalProps> = ({
  endpointId,
  founderProfile,
  corporateProfile,
  brands,
  onClose,
  onSelectEndpoint,
  onNavigateRoute,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeBlogId, setActiveBlogId] = useState<string | null>(null);
  const [clientFilter, setClientFilter] = useState<'All' | 'Active' | 'Previous'>('All');
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'image' | 'video'>('all');
  const [trainingFilter, setTrainingFilter] = useState<'All' | 'Online' | 'Offline'>('All');
  const [previewGalleryItem, setPreviewGalleryItem] = useState<BioGalleryItem | null>(null);

  const publishedBrands = useMemo(() => filterPublishedVentures(brands), [brands]);
  const navGroups = useMemo(() => buildBioNavGroups(brands), [brands]);

  // Reset per-view sub-states and scroll body to top whenever endpoint changes
  useEffect(() => {
    setActiveBlogId(null);
    setClientFilter('All');
    setGalleryFilter('all');
    setTrainingFilter('All');
    setPreviewGalleryItem(null);
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [endpointId]);

  // Lock body scroll & handle Escape key while open
  useEffect(() => {
    if (!endpointId) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (previewGalleryItem) {
          setPreviewGalleryItem(null);
        } else if (activeBlogId) {
          setActiveBlogId(null);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [endpointId, onClose, previewGalleryItem, activeBlogId]);

  if (!endpointId) return null;

  const meta = getBioModalMeta(endpointId);
  const siblingModalItems =
    navGroups
      .find((g) => g.id === meta.groupId)
      ?.items.filter((item) => item.kind === 'modal' && item.modalId) ?? [];

  const displayName = formatFounderDisplayName(founderProfile?.name || CV_PROFILE.fullName);
  const locationLabel = formatFounderLocationBadge(founderProfile?.location || CV_PROFILE.location);
  const contactEmail =
    founderProfile?.contactEmail && !/editable/i.test(founderProfile.contactEmail)
      ? founderProfile.contactEmail
      : CV_PROFILE.email;

  const handleCopy = (label: string, value: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField((prev) => (prev === label ? null : prev)), 2200);
    }
  };

  const handleRoute = (path: string) => {
    onClose();
    onNavigateRoute(path);
  };

  const renderEndpointContent = () => {
    switch (endpointId) {
      case 'contact':
        return <BioInquiryDesk variant="modal" idPrefix="bio-modal-enq" />;

      case 'personal-info': {
        const infoRows = [
          { label: 'Full Name', value: CV_PROFILE.fullName },
          { label: 'Executive Title', value: founderProfile?.headline || 'Founder & Managing Director, RHT Ventures Ltd.' },
          { label: 'Base Location', value: `${CV_PROFILE.location} (${locationLabel})` },
          { label: 'Core Focus', value: CV_PROFILE.headline },
          { label: 'Direct Email', value: contactEmail, copyKey: 'email', href: `mailto:${contactEmail}` },
          { label: 'Phone / WhatsApp', value: CV_PROFILE.phone, copyKey: 'phone', href: `tel:${CV_PROFILE.phone.replace(/\s+/g, '')}` },
        ];

        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-personal-hero">
              <div className="bio-ep-personal-portrait">
                <ResolvedModalImage
                  src={founderProfile?.portraitUrl}
                  fallback={STARTER_ASSETS.founderPortrait}
                  alt={displayName}
                  loading="eager"
                />
              </div>
              <div className="bio-ep-personal-summary">
                <span className="bio-ep-kicker">IDENTITY & POSITIONING</span>
                <h3 className="bio-ep-hero-name">{CV_PROFILE.fullName}</h3>
                <p className="bio-ep-hero-lead">{CV_PROFILE.positioning}</p>
                <div className="bio-ep-inline-meta">
                  <span>
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {CV_PROFILE.location}
                  </span>
                  <span>
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    {contactEmail}
                  </span>
                  <span>
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    {CV_PROFILE.phone}
                  </span>
                </div>
              </div>
            </div>

            <div className="bio-ep-grid bio-ep-grid--2">
              <section className="bio-ep-card">
                <span className="bio-ep-kicker">DOSSIER PARTICULARS</span>
                <dl className="bio-ep-dl">
                  {infoRows.map((row) => (
                    <div key={row.label} className="bio-ep-dl-row">
                      <dt>{row.label}</dt>
                      <dd>
                        {row.href ? (
                          <a href={row.href} className="bio-ep-inline-link">
                            {row.value}
                          </a>
                        ) : (
                          <span>{row.value}</span>
                        )}
                        {row.copyKey && (
                          <button
                            type="button"
                            onClick={() => handleCopy(row.copyKey!, row.value)}
                            className="bio-ep-copy-btn"
                            aria-label={`Copy ${row.label}`}
                          >
                            {copiedField === row.copyKey ? (
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <div className="bio-ep-stack bio-ep-stack--tight">
                <section className="bio-ep-card">
                  <span className="bio-ep-kicker">LANGUAGES & COMMUNICATION</span>
                  <div className="bio-ep-list-rows">
                    {CV_LANGUAGES.map((lang) => (
                      <div key={lang.label} className="bio-ep-list-row">
                        <span className="bio-ep-row-primary">{lang.label}</span>
                        <span className="bio-ep-row-secondary">{lang.proficiency}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bio-ep-card">
                  <span className="bio-ep-kicker">VERIFIED REFERENCES</span>
                  <div className="bio-ep-list-rows">
                    {CV_REFERENCES.map((ref) => (
                      <div key={ref.name} className="bio-ep-list-row">
                        <div>
                          <p className="bio-ep-row-primary">{ref.name}</p>
                          <p className="bio-ep-row-caption">
                            {ref.role} · {ref.organization}
                          </p>
                        </div>
                        <span className="bio-ep-row-secondary">{ref.phone}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        );
      }

      case 'hobbies':
        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Personal pursuits that sharpen creative direction, analytical clarity, and executive
                communication outside day-to-day commercial operations.
              </p>
              <span className="bio-ep-count">
                {String(BIO_HOBBIES.length).padStart(2, '0')} Pursuits
              </span>
            </div>
            <div className="bio-ep-grid bio-ep-grid--2">
              {BIO_HOBBIES.map((hobby) => (
                <article key={hobby.index} className="bio-ep-card">
                  <div className="bio-ep-card-head">
                    <span className="bio-ep-index">{hobby.index}</span>
                    <span className="bio-ep-kicker">{hobby.discipline}</span>
                  </div>
                  <h3 className="bio-ep-card-title">{hobby.title}</h3>
                  <p className="bio-ep-body-copy">{hobby.description}</p>
                  <ul className="bio-ep-bullets">
                    {hobby.highlights.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        );

      case 'blogs': {
        const selectedBlog = activeBlogId
          ? BIO_BLOGS.find((post) => post.id === activeBlogId) ?? null
          : null;

        if (selectedBlog) {
          return (
            <article className="bio-ep-article-reader">
              <button
                type="button"
                onClick={() => setActiveBlogId(null)}
                className="bio-ep-back-btn"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to all essays</span>
              </button>

              <div className="bio-ep-article-head">
                <span className="bio-ep-kicker">
                  {selectedBlog.category} · {selectedBlog.date} · {selectedBlog.readTime}
                </span>
                <h3 className="bio-ep-article-title">{selectedBlog.title}</h3>
                <p className="bio-ep-article-excerpt">{selectedBlog.excerpt}</p>
              </div>

              <div className="bio-ep-article-body">
                {selectedBlog.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="bio-ep-card">
                <span className="bio-ep-kicker">KEY TAKEAWAYS</span>
                <ul className="bio-ep-bullets">
                  {selectedBlog.takeaways.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        }

        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Field notes and structured essays written by MD. Rahat Iqbal across business
                intelligence, digital acquisition, content infrastructure, and venture building.
              </p>
              <span className="bio-ep-count">
                {String(BIO_BLOGS.length).padStart(2, '0')} Essays
              </span>
            </div>

            <div className="bio-ep-grid bio-ep-grid--3">
              {BIO_BLOGS.map((post) => (
                <article key={post.id} className="bio-ep-card bio-ep-card--interactive">
                  <div className="bio-ep-card-head">
                    <span className="bio-ep-index">{post.index}</span>
                    <span className="bio-ep-kicker">
                      {post.category} · {post.readTime}
                    </span>
                  </div>
                  <h3 className="bio-ep-card-title">{post.title}</h3>
                  <p className="bio-ep-body-copy">{post.excerpt}</p>
                  <div className="bio-ep-card-footer">
                    <span className="bio-ep-row-caption">Published {post.date}</span>
                    <button
                      type="button"
                      onClick={() => setActiveBlogId(post.id)}
                      className="bio-ep-action-link"
                    >
                      <span>Read essay</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      }

      case 'business-development':
        return (
          <CareerClientGrid
            cards={BIO_BUSINESS_DEVELOPMENT_CLIENTS}
            disciplineLabel="Business Developer"
          />
        );

      case 'digital-marketing':
        return (
          <CareerClientGrid
            cards={BIO_DIGITAL_MARKETING_CLIENTS}
            disciplineLabel="Digital Marketer"
          />
        );

      case 'sales-representative':
        return (
          <CareerClientGrid
            cards={BIO_SALES_REP_CLIENTS}
            disciplineLabel="Sales Executive"
          />
        );

      case 'social-media-management':
        return (
          <CareerClientGrid
            cards={BIO_SOCIAL_MEDIA_CLIENTS}
            disciplineLabel="Social Media Manager & Business Developer"
          />
        );

      case 'leadership':
        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-card bio-ep-holding-banner">
              <div className="bio-ep-holding-copy">
                <span className="bio-ep-kicker">PARENT HOLDING ECOSYSTEM</span>
                <h3 className="bio-ep-hero-name">
                  {corporateProfile?.name || 'RHT Ventures Ltd.'}
                </h3>
                <p className="bio-ep-body-copy">
                  {corporateProfile?.tagline ||
                    'Connecting founder stewardship, operational architecture, and independent operating brands under one disciplined roof.'}
                </p>
              </div>
              <div className="bio-ep-holding-actions">
                <button
                  type="button"
                  onClick={() => handleRoute('/home')}
                  className="bio-ep-primary-btn"
                >
                  <span>Explore Ventures</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRoute('/brands')}
                  className="bio-ep-secondary-btn"
                >
                  <span>All Brands</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoute('/projects')}
                  className="bio-ep-secondary-btn"
                >
                  <span>Projects</span>
                </button>
              </div>
            </div>

            <div className="bio-ep-section-block">
              <div className="bio-ep-lead-bar">
                <span className="bio-ep-kicker">OPERATING VENTURES & BRANDS</span>
                <span className="bio-ep-count">
                  {String(publishedBrands.length).padStart(2, '0')} Live Pages
                </span>
              </div>

              <div className="bio-ep-grid bio-ep-grid--3">
                {publishedBrands.map((brand, idx) => (
                  <article key={brand.id} className="bio-ep-card bio-ep-card--interactive">
                    <div className="bio-ep-card-head">
                      <span className="bio-ep-index">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="bio-ep-kicker">{brand.category || 'Operating Brand'}</span>
                    </div>
                    <h3 className="bio-ep-card-title">{brand.name}</h3>
                    <p className="bio-ep-body-copy">
                      {brand.tagline || brand.description}
                    </p>
                    <div className="bio-ep-card-footer">
                      <span className="bio-ep-row-caption">Independent Brand</span>
                      <button
                        type="button"
                        onClick={() => handleRoute(`/ventures/brands/${brand.slug}`)}
                        className="bio-ep-action-link"
                      >
                        <span>Visit brand page</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="bio-ep-section-block">
              <span className="bio-ep-kicker">INSTITUTIONAL & INSTRUCTIONAL LEADERSHIP</span>
              <div className="bio-ep-grid bio-ep-grid--2">
                {CV_LEADERSHIP.map((item, idx) => (
                  <article key={item.role} className="bio-ep-card">
                    <div className="bio-ep-card-head">
                      <span className="bio-ep-index">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="bio-ep-row-secondary">{item.period}</span>
                    </div>
                    <h3 className="bio-ep-card-title">{item.role}</h3>
                    <p className="bio-ep-card-meta">{item.organization}</p>
                    <p className="bio-ep-body-copy">{item.scope}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        );

      case 'academic':
        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Formal accounting and business studies education anchoring financial literacy,
                quantitative discipline, and analytical problem-solving.
              </p>
              <span className="bio-ep-count">
                {String(CV_EDUCATION.length).padStart(2, '0')} Credentials
              </span>
            </div>

            <div className="bio-ep-grid bio-ep-grid--2">
              {CV_EDUCATION.map((edu, idx) => (
                <article key={edu.degree} className="bio-ep-card">
                  <div className="bio-ep-card-head">
                    <span className="bio-ep-index">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="bio-ep-metric-highlight">{edu.metric}</span>
                  </div>
                  <h3 className="bio-ep-card-title">{edu.degree}</h3>
                  <p className="bio-ep-card-meta">{edu.major}</p>
                  <p className="bio-ep-card-submeta">
                    {edu.institution} · {edu.year}
                  </p>
                  {edu.status && <p className="bio-ep-body-copy">{edu.status}</p>}
                </article>
              ))}
            </div>

            <div className="bio-ep-card">
              <span className="bio-ep-kicker">ANALYTICAL & QUANTITATIVE FOCUS</span>
              <ul className="bio-ep-bullets">
                <li>
                  Financial & Managerial Accounting principles applied directly to marketing budgets
                  and unit economics.
                </li>
                <li>
                  5 years of independent instruction in Accounting, Finance, Management, Marketing,
                  and Academic English (2020–2025).
                </li>
                <li>
                  Represented Southeast University as institutional Brand Ambassador (2022–2024).
                </li>
              </ul>
            </div>
          </div>
        );

      case 'internships':
        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Hands-on industry internship program bridging university business education with
                live infotech campaign analytics and structured experimentation.
              </p>
              <span className="bio-ep-count">
                {String(BIO_INTERNSHIPS.length).padStart(2, '0')} Program
              </span>
            </div>

            {BIO_INTERNSHIPS.map((intern, idx) => (
              <article key={intern.id} className="bio-ep-card">
                <div className="bio-ep-card-head">
                  <span className="bio-ep-index">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="bio-ep-row-secondary">{intern.period}</span>
                </div>
                <h3 className="bio-ep-hero-name">{intern.role}</h3>
                <p className="bio-ep-card-meta">
                  {intern.company} — {intern.parentGroup} · {intern.location}
                </p>
                <p className="bio-ep-body-copy">{intern.focus}</p>
                <ul className="bio-ep-bullets">
                  {intern.highlights.map((h, hIdx) => (
                    <li key={hIdx}>{h}</li>
                  ))}
                </ul>
                <div className="bio-ep-inline-list">
                  {intern.tools.map((tool) => (
                    <span key={tool} className="bio-ep-inline-token">
                      {tool}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        );

      case 'trainings': {
        const filteredTrainings =
          trainingFilter === 'All'
            ? BIO_TRAININGS
            : BIO_TRAININGS.filter((t) => t.format === trainingFilter);

        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Structured online certifications, performance marketing bootcamps, and in-person
                professional workshops.
              </p>
              <div className="bio-ep-filter-row" role="tablist" aria-label="Filter trainings by format">
                {(['All', 'Online', 'Offline'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={trainingFilter === tab}
                    onClick={() => setTrainingFilter(tab)}
                    className={`bio-ep-filter-btn${trainingFilter === tab ? ' is-active' : ''}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="bio-ep-grid bio-ep-grid--2">
              {filteredTrainings.map((item, idx) => (
                <article key={item.id} className="bio-ep-card">
                  <div className="bio-ep-card-head">
                    <span className="bio-ep-index">{String(idx + 1).padStart(2, '0')}</span>
                    <span
                      className={`bio-ep-status${item.status === 'Completed' ? ' is-active' : ''}`}
                    >
                      {item.format} · {item.status}
                    </span>
                  </div>
                  <h3 className="bio-ep-card-title">{item.title}</h3>
                  <p className="bio-ep-card-meta">{item.issuer}</p>
                  <p className="bio-ep-body-copy">{item.focus}</p>
                </article>
              ))}
            </div>
          </div>
        );
      }

      case 'clients': {
        const filteredClients =
          clientFilter === 'All'
            ? BIO_PARTNER_CLIENTS
            : BIO_PARTNER_CLIENTS.filter((c) => c.relationship === clientFilter);

        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Previous and active in-person clients partnering directly for digital growth,
                business intelligence, campaign audits, and commercial advisory.
              </p>
              <div className="bio-ep-filter-row" role="tablist" aria-label="Filter clients by status">
                {(['All', 'Active', 'Previous'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={clientFilter === tab}
                    onClick={() => setClientFilter(tab)}
                    className={`bio-ep-filter-btn${clientFilter === tab ? ' is-active' : ''}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="bio-ep-grid bio-ep-grid--2">
              {filteredClients.map((client, idx) => (
                <article key={client.id} className="bio-ep-card">
                  <div className="bio-ep-card-head">
                    <span className="bio-ep-index">{String(idx + 1).padStart(2, '0')}</span>
                    <span
                      className={`bio-ep-status${client.relationship === 'Active' ? ' is-active' : ''}`}
                    >
                      {client.relationship}
                    </span>
                  </div>
                  <h3 className="bio-ep-card-title">{client.name}</h3>
                  <p className="bio-ep-card-meta">
                    {client.engagementType} · {client.location}
                  </p>
                  <p className="bio-ep-body-copy">{client.summary}</p>
                  <div className="bio-ep-inline-list">
                    {client.services.map((srv) => (
                      <span key={srv} className="bio-ep-inline-token">
                        {srv}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      }

      case 'brands':
        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-section-block">
              <div className="bio-ep-lead-bar">
                <span className="bio-ep-kicker">COMPANIES WORKED FOR & ACTIVE ROLES</span>
                <span className="bio-ep-count">
                  {String(BIO_EMPLOYER_BRANDS.length).padStart(2, '0')} Organizations
                </span>
              </div>

              <div className="bio-ep-grid bio-ep-grid--2">
                {BIO_EMPLOYER_BRANDS.map((org, idx) => (
                  <article key={org.id} className="bio-ep-card">
                    <div className="bio-ep-card-head">
                      <span className="bio-ep-index">{String(idx + 1).padStart(2, '0')}</span>
                      <span
                        className={`bio-ep-status${org.relationship === 'Current' ? ' is-active' : ''}`}
                      >
                        {org.relationship}
                      </span>
                    </div>
                    <h3 className="bio-ep-card-title">
                      {org.name}
                      {org.parent ? ` — ${org.parent}` : ''}
                    </h3>
                    <p className="bio-ep-card-meta">
                      {org.role} · {org.sector}
                    </p>
                    <p className="bio-ep-card-submeta">{org.period}</p>
                    <p className="bio-ep-body-copy">{org.summary}</p>
                  </article>
                ))}
              </div>
            </div>

            {publishedBrands.length > 0 && (
              <div className="bio-ep-section-block">
                <div className="bio-ep-lead-bar">
                  <span className="bio-ep-kicker">RHT PORTFOLIO OPERATING BRANDS</span>
                  <button
                    type="button"
                    onClick={() => handleRoute('/brands')}
                    className="bio-ep-action-link"
                  >
                    <span>Open Brands Directory</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="bio-ep-grid bio-ep-grid--3">
                  {publishedBrands.map((brand) => (
                    <article key={brand.id} className="bio-ep-card bio-ep-card--interactive">
                      <span className="bio-ep-kicker">{brand.category || 'Operating Brand'}</span>
                      <h3 className="bio-ep-card-title">{brand.name}</h3>
                      <p className="bio-ep-body-copy">
                        {brand.tagline || brand.description}
                      </p>
                      <div className="bio-ep-card-footer">
                        <span className="bio-ep-row-caption">RHT Ecosystem</span>
                        <button
                          type="button"
                          onClick={() => handleRoute(`/ventures/brands/${brand.slug}`)}
                          className="bio-ep-action-link"
                        >
                          <span>Explore</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'gallery': {
        const filteredGallery =
          galleryFilter === 'all'
            ? BIO_GALLERY_ITEMS
            : BIO_GALLERY_ITEMS.filter((item) => item.mediaType === galleryFilter);

        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Creative project showcase featuring curated visual edits, brand artwork, and
                produced multi-channel video reels.
              </p>
              <div className="bio-ep-filter-row" role="tablist" aria-label="Filter gallery by media type">
                {(
                  [
                    { id: 'all', label: 'All Works' },
                    { id: 'image', label: 'Images' },
                    { id: 'video', label: 'Videos' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={galleryFilter === tab.id}
                    onClick={() => setGalleryFilter(tab.id)}
                    className={`bio-ep-filter-btn${galleryFilter === tab.id ? ' is-active' : ''}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {previewGalleryItem && (
              <div className="bio-ep-lightbox-card">
                <div className="bio-ep-lightbox-media">
                  <img
                    src={previewGalleryItem.thumbnailUrl}
                    alt={previewGalleryItem.title}
                  />
                </div>
                <div className="bio-ep-lightbox-info">
                  <div className="bio-ep-card-head">
                    <span className="bio-ep-kicker">
                      {previewGalleryItem.category} · {previewGalleryItem.aspect}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewGalleryItem(null)}
                      className="bio-ep-secondary-btn"
                    >
                      Close preview
                    </button>
                  </div>
                  <h3 className="bio-ep-card-title">{previewGalleryItem.title}</h3>
                  <p className="bio-ep-body-copy">{previewGalleryItem.summary}</p>
                </div>
              </div>
            )}

            <div className="bio-ep-grid bio-ep-grid--3">
              {filteredGallery.map((item) => (
                <article key={item.id} className="bio-ep-media-card">
                  <button
                    type="button"
                    onClick={() => setPreviewGalleryItem(item)}
                    className="bio-ep-media-thumb-btn"
                    aria-label={`Preview ${item.title}`}
                  >
                    <img src={item.thumbnailUrl} alt={item.title} loading="lazy" />
                    <span className="bio-ep-media-overlay">
                      {item.mediaType === 'video' ? (
                        <>
                          <Play className="w-4 h-4" aria-hidden="true" />
                          <span>{item.duration || 'Video Reel'}</span>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-4 h-4" aria-hidden="true" />
                          <span>Inspect Visual</span>
                        </>
                      )}
                    </span>
                  </button>

                  <div className="bio-ep-media-body">
                    <div className="bio-ep-card-head">
                      <span className="bio-ep-index">{item.index}</span>
                      <span className="bio-ep-kicker">
                        {item.mediaType === 'video' ? (
                          <span className="bio-ep-media-kind">
                            <Film className="w-3 h-3" aria-hidden="true" /> Video
                          </span>
                        ) : (
                          <span className="bio-ep-media-kind">
                            <ImageIcon className="w-3 h-3" aria-hidden="true" /> Image
                          </span>
                        )}
                      </span>
                    </div>
                    <h3 className="bio-ep-card-title">{item.title}</h3>
                    <p className="bio-ep-card-meta">
                      {item.clientOrBrand} · {item.aspect}
                    </p>
                    <p className="bio-ep-body-copy">{item.summary}</p>
                    <div className="bio-ep-inline-list">
                      {item.deliverables.map((del) => (
                        <span key={del} className="bio-ep-inline-token">
                          {del}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      }

      case 'brand-setup':
        return (
          <div className="bio-ep-stack">
            <div className="bio-ep-lead-bar">
              <p className="bio-ep-lead-text">
                Complete brand architectures, visual identities, and digital foundations set up
                from ground zero — structured as living venture pages.
              </p>
              <span className="bio-ep-count">
                {String(publishedBrands.length + 1).padStart(2, '0')} Setups
              </span>
            </div>

            <div className="bio-ep-grid bio-ep-grid--2">
              <article className="bio-ep-media-card">
                <div className="bio-ep-media-thumb-static">
                  <ResolvedModalImage
                    src={corporateProfile?.heroImageUrl}
                    fallback={STARTER_ASSETS.corporateHq}
                    alt="RHT Ventures Ltd."
                    loading="lazy"
                  />
                </div>
                <div className="bio-ep-media-body">
                  <div className="bio-ep-card-head">
                    <span className="bio-ep-index">01</span>
                    <span className="bio-ep-status is-active">Parent Holding</span>
                  </div>
                  <h3 className="bio-ep-card-title">
                    {corporateProfile?.name || 'RHT Ventures Ltd.'}
                  </h3>
                  <p className="bio-ep-card-meta">
                    Brand Architecture · Holding Platform · 3D Identity
                  </p>
                  <p className="bio-ep-body-copy">
                    {corporateProfile?.tagline ||
                      'Complete parent holding identity, Midnight Fern ecosystem architecture, and multi-brand directory platform.'}
                  </p>
                  <div className="bio-ep-card-footer">
                    <span className="bio-ep-row-caption">Full Ecosystem Setup</span>
                    <button
                      type="button"
                      onClick={() => handleRoute('/home')}
                      className="bio-ep-action-link"
                    >
                      <span>Open venture page</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>

              {publishedBrands.map((brand, idx) => {
                const brandFallback =
                  idx % 3 === 0
                    ? STARTER_ASSETS.brandAether
                    : idx % 3 === 1
                      ? STARTER_ASSETS.brandVeridian
                      : STARTER_ASSETS.brandSolstice;
                return (
                  <article key={brand.id} className="bio-ep-media-card">
                    <div className="bio-ep-media-thumb-static">
                      <ResolvedModalImage
                        src={brand.coverImageUrl}
                        fallback={brandFallback}
                        alt={brand.name}
                        loading="lazy"
                      />
                    </div>
                    <div className="bio-ep-media-body">
                      <div className="bio-ep-card-head">
                        <span className="bio-ep-index">{String(idx + 2).padStart(2, '0')}</span>
                        <span className="bio-ep-kicker">{brand.category || 'Brand Setup'}</span>
                      </div>
                      <h3 className="bio-ep-card-title">{brand.name}</h3>
                      <p className="bio-ep-card-meta">
                        Positioning · Visual System · Dedicated Microsite
                      </p>
                      <p className="bio-ep-body-copy">
                        {brand.tagline || brand.description}
                      </p>
                      <div className="bio-ep-card-footer">
                        <span className="bio-ep-row-caption">Live Brand Setup</span>
                        <button
                          type="button"
                          onClick={() => handleRoute(`/ventures/brands/${brand.slug}`)}
                          className="bio-ep-action-link"
                        >
                          <span>View brand page</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
    }
  };

  return createPortal(
    <div
      className="bio-modal-portal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bio-endpoint-modal-title"
        className="bio-endpoint-window"
        data-testid="bio-endpoint-modal"
        data-endpoint={endpointId}
      >
        {/* Top Frosted Header Bar */}
        <header className="bio-endpoint-header">
          <div className="bio-endpoint-header-copy">
            <p className="bio-endpoint-kicker">{meta.groupLabel}</p>
            <h2 id="bio-endpoint-modal-title" className="bio-endpoint-title">
              {meta.title}
            </h2>
            <p className="bio-endpoint-subtitle">{meta.subtitle}</p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close window"
            data-testid="bio-endpoint-modal-close"
            className="bio-endpoint-close-btn"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Close</span>
          </button>
        </header>

        {/* Sibling Section Quick-Navigation Rail */}
        {siblingModalItems.length > 1 && (
          <nav
            className="bio-endpoint-tabs"
            aria-label={`${meta.groupLabel} sections`}
          >
            {siblingModalItems.map((item) => {
              const isCurrent = item.modalId === endpointId;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => {
                    if (item.modalId && !isCurrent) {
                      onSelectEndpoint(item.modalId);
                    }
                  }}
                  className={`bio-endpoint-tab${isCurrent ? ' is-active' : ''}`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Scrollable Arctic Harbor Content Canvas */}
        <div
          ref={bodyRef}
          className="bio-endpoint-body"
          data-lenis-prevent
        >
          {renderEndpointContent()}
        </div>
      </div>
    </div>,
    document.body
  );
};
