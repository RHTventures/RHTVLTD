import type { AdminPermission } from '../../utils/ecosystem';

export interface AdminNavMeta {
  id: string;
  label: string;
  group: string;
  permission: AdminPermission;
  keywords?: string[];
}

export const ADMIN_NAV_META: readonly AdminNavMeta[] = [
  { id: 'overview', label: 'Dashboard Overview', group: 'Command', permission: 'overview:read', keywords: ['home', 'metrics', 'summary', 'kpi'] },
  { id: 'pages', label: 'Pages & Visual Builder', group: 'Content', permission: 'pages:write', keywords: ['cms', 'sections', 'builder', 'routes'] },
  { id: 'portfolio', label: 'Personal Portfolio', group: 'Content', permission: 'portfolio:write', keywords: ['founder', 'cv', 'resume', 'biography', 'timeline'] },
  { id: 'corporate', label: 'RHT Corporate', group: 'Content', permission: 'corporate:write', keywords: ['holding', 'company', 'ventures'] },
  { id: 'brands', label: 'Multi-Brand Registry', group: 'Content', permission: 'brands:write', keywords: ['ventures', 'themes', 'cartstacks', 'subsidiaries'] },
  { id: 'projects', label: 'Projects & Tracking', group: 'Content', permission: 'projects:write', keywords: ['milestones', 'delivery', 'progress', 'roadmap'] },
  { id: 'media', label: 'Media Library', group: 'Assets', permission: 'media:write', keywords: ['images', 'videos', 'uploads', 'slots', 'files'] },
  { id: 'theme', label: 'UI & Global Theme', group: 'Design', permission: 'theme:write', keywords: ['colors', 'fonts', 'appearance', 'tokens'] },
  { id: 'navigation', label: 'Navigation Menus', group: 'Design', permission: 'navigation:write', keywords: ['header', 'footer', 'links'] },
  { id: 'seo', label: 'SEO & Sitemap', group: 'Design', permission: 'seo:write', keywords: ['meta', 'robots', 'search', 'opengraph'] },
  { id: 'enquiries', label: 'Enquiries Inbox', group: 'Operations', permission: 'enquiries:manage', keywords: ['messages', 'leads', 'contact', 'inbox'] },
  { id: 'calendar', label: 'Executive Calendar', group: 'Operations', permission: 'calendar:manage', keywords: ['schedule', 'events', 'meetings', 'google'] },
  { id: 'users', label: 'Users & RBAC', group: 'Governance', permission: 'users:manage', keywords: ['roles', 'staff', 'permissions', 'access'] },
  { id: 'settings', label: 'System Settings', group: 'Governance', permission: 'settings:write', keywords: ['backup', 'maintenance', 'domain', 'health'] },
  { id: 'revisions', label: 'Revisions & Audit Logs', group: 'Governance', permission: 'revisions:restore', keywords: ['history', 'snapshots', 'restore', 'audit'] },
] as const;

export function filterAdminNav<T extends AdminNavMeta>(items: readonly T[], rawQuery: string): T[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [...items];
  return items.filter((item) => {
    if (item.label.toLowerCase().includes(q)) return true;
    if (item.group.toLowerCase().includes(q)) return true;
    if (item.id.toLowerCase().includes(q)) return true;
    if (item.keywords?.some((kw) => kw.toLowerCase().includes(q))) return true;
    return false;
  });
}

export function groupAdminNav<T extends AdminNavMeta>(
  items: readonly T[]
): Array<{ group: string; items: T[] }> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const existing = map.get(item.group);
    if (existing) {
      existing.push(item);
    } else {
      map.set(item.group, [item]);
    }
  }
  return Array.from(map.entries()).map(([group, groupItems]) => ({
    group,
    items: groupItems,
  }));
}

export function formatBadgeCount(count: number): string | null {
  if (!Number.isFinite(count) || count <= 0) return null;
  if (count > 99) return '99+';
  return String(Math.floor(count));
}
