import test from 'node:test';
import assert from 'node:assert/strict';
import type { BrandEntity } from '../../types/cms';
import {
  buildBioNavGroups,
  buildBioSocialLinks,
  computeNotchOpticalState,
  computeNotchVanishProgress,
  formatFounderDisplayName,
  formatFounderLocationBadge,
  getBioModalMeta,
  getFounderMonogram,
  resolveFounderSocialUrl,
} from './bioNavModel';

test('formatFounderDisplayName strips parenthetical alias and trims whitespace', () => {
  assert.equal(formatFounderDisplayName('Rahat Iqbal (RHT)'), 'Rahat Iqbal');
  assert.equal(formatFounderDisplayName('  '), 'Rahat Iqbal');
});

test('getFounderMonogram derives initials cleanly', () => {
  assert.equal(getFounderMonogram('Rahat Iqbal (RHT)'), 'RI');
  assert.equal(getFounderMonogram('Md. Rahat Iqbal'), 'MI');
  assert.equal(getFounderMonogram('Rahat'), 'RA');
});

test('formatFounderLocationBadge replaces CMS placeholder and formats city/country', () => {
  assert.equal(formatFounderLocationBadge('Editable in Admin CMS'), 'Dhaka / Bangladesh');
  assert.equal(formatFounderLocationBadge(''), 'Dhaka / Bangladesh');
  assert.equal(formatFounderLocationBadge('Rampura, Dhaka, Bangladesh'), 'Dhaka / Bangladesh');
  assert.equal(formatFounderLocationBadge('Melbourne, Australia'), 'Melbourne / Australia');
});

test('resolveFounderSocialUrl ignores generic placeholder root social URLs', () => {
  const fallback = 'https://www.linkedin.com/in/mr-rht/';
  assert.equal(
    resolveFounderSocialUrl([{ id: '1', label: 'LinkedIn', url: 'https://www.linkedin.com' }], 'linkedin', fallback),
    fallback
  );
  assert.equal(
    resolveFounderSocialUrl([{ id: '2', label: 'X / Twitter', url: 'https://x.com' }], 'x', 'https://x.com/mr_rht'),
    'https://x.com/mr_rht'
  );
  assert.equal(
    resolveFounderSocialUrl(
      [{ id: '1', label: 'LinkedIn', url: 'https://www.linkedin.com/in/custom-profile/' }],
      'linkedin',
      fallback
    ),
    'https://www.linkedin.com/in/custom-profile/'
  );
});

test('buildBioSocialLinks returns ordered LinkedIn, X, Facebook, Instagram, and YouTube buttons', () => {
  const socials = buildBioSocialLinks([
    { id: 's1', label: 'YouTube', url: 'https://www.youtube.com/@rahatiqbal' },
    { id: 's2', label: 'Facebook', url: 'https://www.facebook.com/rahat.custom' },
  ]);

  assert.deepEqual(
    socials.map((s) => s.platform),
    ['linkedin', 'x', 'facebook', 'instagram', 'youtube']
  );
  assert.equal(socials[2].url, 'https://www.facebook.com/rahat.custom');
  assert.equal(socials[4].url, 'https://www.youtube.com/@rahatiqbal');
});

test('buildBioNavGroups returns the exact 5 menus and sub-menu endpoints with scroll and modal routing', () => {
  const mockBrands = [
    { id: 'b1', slug: 'cartstacks', name: 'CartStacks', category: 'SaaS', status: 'published', sortOrder: 1 },
  ] as unknown as BrandEntity[];

  const groups = buildBioNavGroups(mockBrands);
  assert.deepEqual(
    groups.map((g) => g.label),
    ['About Me', 'Career', 'Foundation', 'Partners', 'Showcase']
  );

  const byId = Object.fromEntries(groups.map((g) => [g.id, g]));

  assert.deepEqual(
    byId['about-me'].items.map((i) => ({ label: i.label, kind: i.kind, target: i.target })),
    [
      { label: 'Home', kind: 'scroll', target: 'hero' },
      { label: 'Personal Info', kind: 'modal', target: 'personal-info' },
      { label: 'Hobbies', kind: 'modal', target: 'hobbies' },
      { label: 'Blogs', kind: 'modal', target: 'blogs' },
    ]
  );

  assert.deepEqual(
    byId['career'].items.map((i) => i.label),
    [
      'Business Development',
      'Digital Marketing',
      'Sales Representative',
      'Social Media Management',
      'Leadership',
    ]
  );

  assert.deepEqual(
    byId['foundation'].items.map((i) => i.label),
    ['Academic', 'Internships', 'Trainings']
  );

  assert.deepEqual(
    byId['partners'].items.map((i) => i.label),
    ['Clients', 'Brands']
  );

  assert.deepEqual(
    byId['showcase'].items.map((i) => i.label),
    ['Gallery', 'Brand Setup']
  );

  // Every modal item resolves complete metadata
  const modalItems = groups.flatMap((g) => g.items).filter((item) => item.kind === 'modal');
  assert.equal(modalItems.length, 15);
  for (const item of modalItems) {
    assert.ok(item.modalId, `Expected modalId on ${item.label}`);
    const meta = getBioModalMeta(item.modalId);
    assert.equal(meta.id, item.modalId);
    assert.ok(meta.title.length > 0);
    assert.ok(meta.subtitle.length > 0);
  }

  // Contact header button modal metadata resolves cleanly
  const contactMeta = getBioModalMeta('contact');
  assert.equal(contactMeta.id, 'contact');
  assert.equal(contactMeta.title, 'Contact & Inquiry');
});

test('computeNotchVanishProgress starts at 0, eases smoothly, and reaches 1 when Profile appears', () => {
  const profileTop = 960;
  const p0 = computeNotchVanishProgress({ scrollY: 0, viewportHeight: 900, profileTopDocumentY: profileTop });
  const pEarly = computeNotchVanishProgress({ scrollY: 160, viewportHeight: 900, profileTopDocumentY: profileTop });
  const pMid = computeNotchVanishProgress({ scrollY: 440, viewportHeight: 900, profileTopDocumentY: profileTop });
  const pLate = computeNotchVanishProgress({ scrollY: 720, viewportHeight: 900, profileTopDocumentY: profileTop });
  const pDone = computeNotchVanishProgress({ scrollY: 852, viewportHeight: 900, profileTopDocumentY: profileTop });

  assert.equal(p0, 0);
  assert.ok(pEarly > 0 && pEarly < pMid && pMid < pLate && pLate < 1);
  assert.ok(pMid > 0.25 && pMid < 0.75, `Expected smooth midpoint, got ${pMid}`);
  assert.equal(pDone, 1);
  assert.equal(
    computeNotchVanishProgress({ scrollY: 2400, viewportHeight: 900, profileTopDocumentY: profileTop }),
    1
  );
});

test('computeNotchOpticalState extends portrait surface early and dissolves upper bezel and corner content smoothly', () => {
  const start = computeNotchOpticalState(0);
  assert.deepEqual(start, {
    vanish: 0,
    heroExpand: 0,
    bezelOpacity: 1,
    contentOpacity: 1,
    melt: 0,
  });

  const early = computeNotchOpticalState(0.14);
  assert.ok(early.heroExpand > 0.7 && early.heroExpand < 1);
  assert.ok(early.bezelOpacity > 0.75 && early.bezelOpacity < 0.98);
  assert.ok(early.contentOpacity > early.bezelOpacity);

  const mid = computeNotchOpticalState(0.45);
  assert.equal(mid.heroExpand, 1);
  assert.ok(mid.bezelOpacity > 0.1 && mid.bezelOpacity < 0.4);
  assert.ok(mid.contentOpacity > 0.2 && mid.contentOpacity < 0.6);

  const end = computeNotchOpticalState(1);
  assert.deepEqual(end, {
    vanish: 1,
    heroExpand: 1,
    bezelOpacity: 0,
    contentOpacity: 0,
    melt: 0,
  });
});
