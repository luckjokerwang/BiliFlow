export type HudViewMode = 'summary' | 'transcript' | 'community';

// Tab 视觉顺序与 [ / ] 循环顺序保持一致：AI 精读要点 -> 社区精选 -> 全文字幕心流。
const HUD_VIEW_ORDER: readonly HudViewMode[] = ['summary', 'community', 'transcript'];
export function getNextHudViewMode(mode: HudViewMode, reverse: boolean): HudViewMode {
  const index = HUD_VIEW_ORDER.indexOf(mode);
  const current = index >= 0 ? index : 0;
  const delta = reverse ? -1 : 1;
  return HUD_VIEW_ORDER[(current + delta + HUD_VIEW_ORDER.length) % HUD_VIEW_ORDER.length];
}

/** Clamps a community comment selection to valid bounds; 0 when no comments. */
export function clampCommunitySelection(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(index, count - 1));
}

/** Moves community selection one step, clamped at first/last. */
export function nextCommunitySelection(index: number, count: number, direction: -1 | 1): number {
  if (count <= 0) return 0;
  const current = clampCommunitySelection(index, count);
  return Math.max(0, Math.min(count - 1, current + direction));
}

/**
 * Calculates smooth scrolling offset for HUD scrollable containers.
 */
export function calculateHudScrollTop(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
  direction: -1 | 1,
  step = 96
): number {
  const maxScrollTop = Math.max(0, scrollHeight - clientHeight);
  return Math.max(0, Math.min(maxScrollTop, scrollTop + direction * step));
}

/**
 * Attaches a native non-passive wheel event listener to isolate HUD scrolling
 * and prevent events from bubbling to the parent Bilibili player container.
 */
export function attachHudWheelIsolation(container: HTMLElement): () => void {
  const handleWheel = (e: WheelEvent) => {
    e.stopPropagation();
    e.stopImmediatePropagation();
  };
  container.addEventListener('wheel', handleWheel, { passive: false });
  return () => {
    container.removeEventListener('wheel', handleWheel);
  };
}
