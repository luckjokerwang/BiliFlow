export interface HudCloseHintInput {
  wasOpen: boolean;
  isOpen: boolean;
  showClosedHudLauncher: boolean;
  alreadyShown: boolean;
}

/**
 * 首次收起 HUD 且没有常驻心流入口时，才闪现防迷路提示。
 * 仅由「展开 → 收起」的用户动作触发，初始渲染或重复收起不触发。
 */
export function shouldShowHudCloseHint({
  wasOpen,
  isOpen,
  showClosedHudLauncher,
  alreadyShown,
}: HudCloseHintInput): boolean {
  return wasOpen && !isOpen && !showClosedHudLauncher && !alreadyShown;
}
