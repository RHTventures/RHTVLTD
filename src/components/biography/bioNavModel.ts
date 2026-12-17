import type { BrandEntity, SocialLink } from '../../types/cms';

export type BioModalEndpointId =
  | 'personal-info'
  | 'hobbies'
  | 'blogs'
  | 'business-development'
  | 'digital-marketing'
  | 'sales-representative'
  | 'social-media-management'
  | 'leadership'
  | 'academic'
  | 'internships'
  | 'trainings'
  | 'clients'
  | 'brands'
  | 'gallery'
  | 'brand-setup'
  | 'contact';

export interface BioNavDropdownItem {
  id: string;
  label: string;
  description?: string;
  kind: 'scroll' | 'route' | 'download' | 'modal';
  target: string;
  modalId?: BioModalEndpointId;
}

export interface BioNavDropdownGroup {
  id: string;
  label: string;
  items: BioNavDropdownItem[];
}

export interface BioModalEndpointMeta {
  id: BioModalEndpointId;
  groupId: string;
  groupLabel: string;
  title: string;
  subtitle: string;
}

export type BioSocialPlatform = 'linkedin' | 'x' | 'facebook' | 'instagram' | 'youtube';

export interface BioSocialLinkItem {
  platform: BioSocialPlatform;
  label: string;
  url: string;
}

export interface NotchScrollParams {
  scrollY: number;
  viewportHeight: number;
  profileTopDocumentY: number | null;
}

export interface NotchOpticalState {
  vanish: number;
  heroExpand: number;
  bezelOpacity: number;
  contentOpacity: number;
  melt: number;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const inv = 1 - c;
  return 1 - inv * inv * inv;
}

/**
 * Computes normalized linear-clamped [0, 1] scroll progress from Hero top until
 * the Profile section (#story) arrives in the viewport.
 */
export function computeNotchVanishProgress({
  scrollY,
  viewportHeight,
  profileTopDocumentY,
}: NotchScrollParams): number {
  const startY = 4;
  const vanishCompleteY =
    profileTopDocumentY !== null && Number.isFinite(profileTopDocumentY)
      ? Math.max(startY + 280, profileTopDocumentY - 120)
      : Math.max(startY + 280, viewportHeight * 0.82);

  if (scrollY <= startY) return 0;
  if (scrollY >= vanishCompleteY) return 1;

  return (scrollY - startY) / (vanishCompleteY - startY);
}

/**
 * Derives synchronized optical curves from raw scroll progress [0, 1]:
 * - heroExpand reaches 1.0 rapidly (~first 22% of scroll) so the Founder portrait surface
 *   immediately extends upward over the top border and outward edge-to-edge before any seam can appear.
 * - bezelOpacity dissolves the entire unified upper border + both top corner panels together as one surface.
 * - contentOpacity glides and dissolves the corner brand & Contact/CV controls cleanly in lockstep.
 */
export function computeNotchOpticalState(progress: number): NotchOpticalState {
  const p = Math.max(0, Math.min(1, progress));
  const vanish = smoothstep(p);
  const heroExpand = easeOutCubic(p / 0.24);
  const bezelOpacity = 1 - smoothstep(p / 0.66);
  const contentOpacity = 1 - smoothstep(p / 0.78);
  const rawMelt = Math.sin(Math.min(1, p / 0.72) * Math.PI);
  const melt = rawMelt < 1e-6 ? 0 : Math.min(1, rawMelt);

  return {
    vanish,
    heroExpand,
    bezelOpacity,
    contentOpacity,
    melt,
  };
}

export const DEFAULT_FOUNDER_SOCIAL_URLS: Record<BioSocialPlatform, string> = {
  linkedin: 'https://www.linkedin.com/in/mr-rht/',
  x: 'https://x.com/mr_rht',
  facebook: 'https://www.facebook.com/mr.rht',
  instagram: 'https://www.instagram.com/mr_rht',
  youtube: 'https://www.youtube.com/@mr_rht',
};

const GENERIC_ROOT_URL_PATTERNS: Record<BioSocialPlatform, RegExp> = {
  linkedin: /^https?:\/\/(www\.)?linkedin\.com\/?$/i,
  x: /^https?:\/\/(www\.)?(x|twitter)\.com\/?$/i,
  facebook: /^https?:\/\/(www\.)?(facebook|fb)\.com\/?$/i,
  instagram: /^https?:\/\/(www\.)?instagram\.com\/?$/i,
  youtube: /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/?$/i,
};

export function formatFounderDisplayName(name: string): string {
  const cleaned = name.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  return cleaned || 'Rahat Iqbal';
}

export function getFounderMonogram(name: string): string {
  const cleaned = formatFounderDisplayName(name);
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RI';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatFounderLocationBadge(location?: string): string {
  const raw = (location || '').trim();
  if (!raw || /editable\s+in\s+admin/i.test(raw)) {
    return 'Dhaka / Bangladesh';
  }
  const parts = raw
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[parts.length - 2]} / ${parts[parts.length - 1]}`;
  }
  return raw;
}

function matchesSocialPlatform(link: SocialLink, platform: BioSocialPlatform): boolean {
  const label = (link.label || '').toLowerCase();
  const url = (link.url || '').toLowerCase().trim();
  if (!url || GENERIC_ROOT_URL_PATTERNS[platform].test(url)) {
    return false;
  }
  switch (platform) {
    case 'linkedin':
      return label.includes('linkedin') || url.includes('linkedin.com');
    case 'x':
      return (
        label === 'x' ||
        label.includes('twitter') ||
        label.includes('x /') ||
        url.includes('x.com/') ||
        url.includes('twitter.com/')
      );
    case 'facebook':
      return label.includes('facebook') || url.includes('facebook.com') || url.includes('fb.com');
    case 'instagram':
      return label.includes('instagram') || url.includes('instagram.com');
    case 'youtube':
      return label.includes('youtube') || url.includes('youtube.com') || url.includes('youtu.be');
  }
}

export function resolveFounderSocialUrl(
  socialLinks: SocialLink[] | undefined,
  platform: BioSocialPlatform,
  fallbackUrl: string
): string {
  const match = (socialLinks || []).find((link) => matchesSocialPlatform(link, platform));
  return match?.url?.trim() || fallbackUrl;
}

export function buildBioSocialLinks(
  socialLinks: SocialLink[] | undefined,
  linkedinFallback: string = DEFAULT_FOUNDER_SOCIAL_URLS.linkedin
): BioSocialLinkItem[] {
  return [
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      url: resolveFounderSocialUrl(socialLinks, 'linkedin', linkedinFallback),
    },
    {
      platform: 'x',
      label: 'X',
      url: resolveFounderSocialUrl(socialLinks, 'x', DEFAULT_FOUNDER_SOCIAL_URLS.x),
    },
    {
      platform: 'facebook',
      label: 'Facebook',
      url: resolveFounderSocialUrl(socialLinks, 'facebook', DEFAULT_FOUNDER_SOCIAL_URLS.facebook),
    },
    {
      platform: 'instagram',
      label: 'Instagram',
      url: resolveFounderSocialUrl(socialLinks, 'instagram', DEFAULT_FOUNDER_SOCIAL_URLS.instagram),
    },
    {
      platform: 'youtube',
      label: 'YouTube',
      url: resolveFounderSocialUrl(socialLinks, 'youtube', DEFAULT_FOUNDER_SOCIAL_URLS.youtube),
    },
  ];
}

export const BIO_MODAL_METADATA: Record<BioModalEndpointId, BioModalEndpointMeta> = {
  'personal-info': {
    id: 'personal-info',
    groupId: 'about-me',
    groupLabel: 'About Me',
    title: 'Personal Info',
    subtitle: 'Executive identity, location, languages & direct contact dossier',
  },
  hobbies: {
    id: 'hobbies',
    groupId: 'about-me',
    groupLabel: 'About Me',
    title: 'Hobbies & Pursuits',
    subtitle: 'Personal disciplines, creative craft & off-duty explorations',
  },
  blogs: {
    id: 'blogs',
    groupId: 'about-me',
    groupLabel: 'About Me',
    title: 'Blogs & Essays',
    subtitle: 'Long-form notes on business intelligence, digital growth & venture building',
  },
  'business-development': {
    id: 'business-development',
    groupId: 'career',
    groupLabel: 'Career',
    title: 'Business Development',
    subtitle: 'Client companies & commercial growth engagements as a Business Developer',
  },
  'digital-marketing': {
    id: 'digital-marketing',
    groupId: 'career',
    groupLabel: 'Career',
    title: 'Digital Marketing',
    subtitle: 'Client companies & performance marketing campaigns as a Digital Marketer',
  },
  'sales-representative': {
    id: 'sales-representative',
    groupId: 'career',
    groupLabel: 'Career',
    title: 'Sales Representative',
    subtitle: 'Client organizations & consultative revenue outcomes as a Sales Executive',
  },
  'social-media-management': {
    id: 'social-media-management',
    groupId: 'career',
    groupLabel: 'Career',
    title: 'Social Media Management',
    subtitle: 'Client accounts combining multi-platform social ops & business development',
  },
  leadership: {
    id: 'leadership',
    groupId: 'career',
    groupLabel: 'Career',
    title: 'Leadership & Ventures',
    subtitle: 'Holding governance, operating brands & institutional leadership mandates',
  },
  academic: {
    id: 'academic',
    groupId: 'foundation',
    groupLabel: 'Foundation',
    title: 'Academic Foundation',
    subtitle: 'Formal university degrees, academic distinction & quantitative focus',
  },
  internships: {
    id: 'internships',
    groupId: 'foundation',
    groupLabel: 'Foundation',
    title: 'Internships',
    subtitle: 'Applied industry internship programs, analytics & market research',
  },
  trainings: {
    id: 'trainings',
    groupId: 'foundation',
    groupLabel: 'Foundation',
    title: 'Trainings & Courses',
    subtitle: 'Online and offline professional certifications, bootcamps & workshops',
  },
  clients: {
    id: 'clients',
    groupId: 'partners',
    groupLabel: 'Partners',
    title: 'Clients',
    subtitle: 'Previous and active in-person clients receiving direct advisory & execution',
  },
  brands: {
    id: 'brands',
    groupId: 'partners',
    groupLabel: 'Partners',
    title: 'Brands & Organizations',
    subtitle: 'Companies worked for and operating brands currently supported',
  },
  gallery: {
    id: 'gallery',
    groupId: 'showcase',
    groupLabel: 'Showcase',
    title: 'Creative Gallery',
    subtitle: 'Curated showcase of edited images, visual assets & produced video reels',
  },
  'brand-setup': {
    id: 'brand-setup',
    groupId: 'showcase',
    groupLabel: 'Showcase',
    title: 'Brand Setup',
    subtitle: 'End-to-end brand architectures, positioning & digital identities built',
  },
  contact: {
    id: 'contact',
    groupId: 'contact',
    groupLabel: 'Direct Correspondence',
    title: 'Contact & Inquiry',
    subtitle: 'Direct channels and executive inquiry desk for partnerships, brands & advisory',
  },
};

export function getBioModalMeta(id: BioModalEndpointId): BioModalEndpointMeta {
  return BIO_MODAL_METADATA[id];
}

export function buildBioNavGroups(_brands?: BrandEntity[]): BioNavDropdownGroup[] {
  return [
    {
      id: 'about-me',
      label: 'About Me',
      items: [
        {
          id: 'about-home',
          label: 'Home',
          description: 'Return to portrait & hero view',
          kind: 'scroll',
          target: 'hero',
        },
        {
          id: 'about-personal-info',
          label: 'Personal Info',
          description: 'Core personal details & languages',
          kind: 'modal',
          target: 'personal-info',
          modalId: 'personal-info',
        },
        {
          id: 'about-hobbies',
          label: 'Hobbies',
          description: 'Personal interests & creative pursuits',
          kind: 'modal',
          target: 'hobbies',
          modalId: 'hobbies',
        },
        {
          id: 'about-blogs',
          label: 'Blogs',
          description: 'Articles on growth, BI & strategy',
          kind: 'modal',
          target: 'blogs',
          modalId: 'blogs',
        },
      ],
    },
    {
      id: 'career',
      label: 'Career',
      items: [
        {
          id: 'career-business-development',
          label: 'Business Development',
          description: 'Client companies & B2B pipeline work',
          kind: 'modal',
          target: 'business-development',
          modalId: 'business-development',
        },
        {
          id: 'career-digital-marketing',
          label: 'Digital Marketing',
          description: 'Paid acquisition, analytics & growth',
          kind: 'modal',
          target: 'digital-marketing',
          modalId: 'digital-marketing',
        },
        {
          id: 'career-sales-representative',
          label: 'Sales Representative',
          description: 'Sales executive targets & client retention',
          kind: 'modal',
          target: 'sales-representative',
          modalId: 'sales-representative',
        },
        {
          id: 'career-social-media-management',
          label: 'Social Media Management',
          description: 'Multi-channel social ops & BD growth',
          kind: 'modal',
          target: 'social-media-management',
          modalId: 'social-media-management',
        },
        {
          id: 'career-leadership',
          label: 'Leadership',
          description: 'Ventures & operating brand pages',
          kind: 'modal',
          target: 'leadership',
          modalId: 'leadership',
        },
      ],
    },
    {
      id: 'foundation',
      label: 'Foundation',
      items: [
        {
          id: 'foundation-academic',
          label: 'Academic',
          description: 'University degree & academic record',
          kind: 'modal',
          target: 'academic',
          modalId: 'academic',
        },
        {
          id: 'foundation-internships',
          label: 'Internships',
          description: 'Industry internship program details',
          kind: 'modal',
          target: 'internships',
          modalId: 'internships',
        },
        {
          id: 'foundation-trainings',
          label: 'Trainings',
          description: 'Online & offline courses & certifications',
          kind: 'modal',
          target: 'trainings',
          modalId: 'trainings',
        },
      ],
    },
    {
      id: 'partners',
      label: 'Partners',
      items: [
        {
          id: 'partners-clients',
          label: 'Clients',
          description: 'Previous & active in-person clients',
          kind: 'modal',
          target: 'clients',
          modalId: 'clients',
        },
        {
          id: 'partners-brands',
          label: 'Brands',
          description: 'Companies worked for & active brands',
          kind: 'modal',
          target: 'brands',
          modalId: 'brands',
        },
      ],
    },
    {
      id: 'showcase',
      label: 'Showcase',
      items: [
        {
          id: 'showcase-gallery',
          label: 'Gallery',
          description: 'Edited images, visuals & video reels',
          kind: 'modal',
          target: 'gallery',
          modalId: 'gallery',
        },
        {
          id: 'showcase-brand-setup',
          label: 'Brand Setup',
          description: 'All brands architected & launched',
          kind: 'modal',
          target: 'brand-setup',
          modalId: 'brand-setup',
        },
      ],
    },
  ];
}
