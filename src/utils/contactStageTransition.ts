export type ContactStagePhase = 'closed' | 'opening' | 'open' | 'closing';

export const CONTACT_OPEN_DURATION_MS = 780;
export const CONTACT_CLOSE_DURATION_MS = 580;
export const CONTACT_REDUCED_DURATION_MS = 160;

export function isContactPathname(pathname: string): boolean {
  return pathname === '/contact' || pathname.startsWith('/contact/');
}

/**
 * The header ContactSlideButton remains locked in its active brand-green state
 * while the Contact page is opening or open, and immediately releases back to
 * its default resting state as soon as closing begins.
 */
export function shouldLockContactButton(phase: ContactStagePhase): boolean {
  return phase === 'opening' || phase === 'open';
}

export function isContactStageMounted(phase: ContactStagePhase): boolean {
  return phase !== 'closed';
}

/**
 * The underlying page recedes in 3D Z-depth while Contact is opening or open,
 * and surges back to neutral focus as soon as closing begins.
 */
export function isBackgroundStageReceded(phase: ContactStagePhase): boolean {
  return phase === 'opening' || phase === 'open';
}

export function resolveTransitionDurationMs(
  direction: 'open' | 'close',
  prefersReducedMotion: boolean
): number {
  if (prefersReducedMotion) return CONTACT_REDUCED_DURATION_MS;
  return direction === 'open' ? CONTACT_OPEN_DURATION_MS : CONTACT_CLOSE_DURATION_MS;
}

/**
 * Synchronizes route changes (clicking Inquire, browser Back/Forward, or
 * clicking another top-bar nav link while Contact is open) with the 3D stage
 * phase machine.
 */
export function resolvePhaseForRouteSync(
  currentPhase: ContactStagePhase,
  isOnContactRoute: boolean
): ContactStagePhase {
  if (isOnContactRoute) {
    if (currentPhase === 'closed' || currentPhase === 'closing') {
      return 'opening';
    }
    return currentPhase;
  }

  if (currentPhase === 'open' || currentPhase === 'opening') {
    return 'closing';
  }
  return currentPhase;
}

export interface ContactPrismLight {
  /** Normalized horizontal sheen position in percent [12, 88]. */
  sheenX: number;
  /** Normalized vertical sheen position in percent [8, 72]. */
  sheenY: number;
  /** Subtle ambient glass rim tilt in degrees [-1.4, 1.4]. */
  tiltX: number;
  tiltY: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Computes subtle cursor-coupled ambient glass specular coordinates for the
 * open Contact monolith without distorting readable form typography.
 */
export function computeContactPrismLight(nx: number, ny: number): ContactPrismLight {
  const cx = clamp(Number.isFinite(nx) ? nx : 0, -1, 1);
  const cy = clamp(Number.isFinite(ny) ? ny : 0, -1, 1);

  return {
    sheenX: Number((50 + cx * 34).toFixed(2)),
    sheenY: Number((26 + cy * 24).toFixed(2)),
    tiltX: Number((-cy * 1.15).toFixed(3)) || 0,
    tiltY: Number((cx * 1.35).toFixed(3)) || 0,
  };
}
