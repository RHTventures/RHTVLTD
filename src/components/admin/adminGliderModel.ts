export interface GliderPosition {
  top: number;
  height: number;
  visible: boolean;
}

/**
 * Resolves the fallback vertical offset & height for the radio glider bar
 * when DOM geometry is unavailable (e.g. initial SSR/first paint), and hides
 * the glider cleanly if the active tab is currently filtered out of view.
 */
export function computeFallbackGliderPosition(
  visibleIds: readonly string[],
  activeId: string,
  rowHeightPx = 42
): GliderPosition {
  const index = visibleIds.indexOf(activeId);
  if (index < 0 || visibleIds.length === 0) {
    return { top: 0, height: rowHeightPx, visible: false };
  }
  return {
    top: index * rowHeightPx,
    height: rowHeightPx,
    visible: true,
  };
}
