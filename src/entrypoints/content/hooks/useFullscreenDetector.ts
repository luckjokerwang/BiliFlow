import { useState, useEffect } from 'react';
import { UserSettings } from '../../../types/settings';
import { isUserTyping } from '../../../utils/playerController';
import { HudViewMode, getNextHudViewMode } from '../../../utils/hudNavigation';
import { resolveShortcut } from '../../../utils/shortcutDefinitions';

export interface UseFullscreenDetectorProps {
  settings: UserSettings;
  isOpen: boolean;
  onToggleOpen: () => void;
  viewMode: HudViewMode;
  onViewModeChange: (mode: HudViewMode) => void;
  onClose: () => void;
  onPrevHighlight?: () => void;
  onNextHighlight?: () => void;
  onToggleQuotes?: () => void;
  onNumberKeySeek?: (digit: number) => void;
  onQuickNote?: () => void;
  onToggleHelp?: () => void;
  isShortcutHelpOpen?: boolean;
  onRefresh?: () => void;
  onCopyMarkdown?: () => void;
  onSearchTranscript?: () => void;
  onScrollCurrentView?: (direction: -1 | 1) => void;
  /** 社区视图方向键移动选中评论；无评论时返回 false 让默认滚动行为接管。 */
  onCommunitySelect?: (direction: -1 | 1) => boolean;
  /** 社区视图 O 键切换选中评论的全部回复；无可用回复时返回 false。 */
  onToggleCommunityReplies?: () => boolean;
  hasSummary?: boolean;
}
export interface UseFullscreenDetectorReturn {
  isFullscreen: boolean;
}

export function matchesShortcut(e: KeyboardEvent, shortcutStr?: string): boolean {
  if (!shortcutStr) return false;

  const parts = shortcutStr.split('+').map((p) => p.trim().toLowerCase());
  const needCtrl = parts.includes('ctrl') || parts.includes('control');
  const needAlt = parts.includes('alt') || parts.includes('option');
  const needShift = parts.includes('shift');
  const needMeta = parts.includes('meta') || parts.includes('cmd') || parts.includes('command');

  if (e.ctrlKey !== needCtrl) return false;
  if (e.altKey !== needAlt) return false;
  if (e.shiftKey !== needShift) return false;
  if (e.metaKey !== needMeta) return false;

  const keyPart = parts.find(
    (p) => !['ctrl', 'control', 'alt', 'option', 'shift', 'meta', 'cmd', 'command'].includes(p)
  );
  if (!keyPart) return false;

  const keyLower = e.key.toLowerCase();
  const codeLower = e.code.toLowerCase();
  return (
    keyLower === keyPart ||
    codeLower === `key${keyPart}` ||
    codeLower === `digit${keyPart}` ||
    codeLower === keyPart
  );
}

export function consumeKey(e: KeyboardEvent): void {
  e.preventDefault();
  e.stopPropagation();
  e.stopImmediatePropagation();
}

export interface HandleFullscreenKeyDownOptions {
  isOpen: boolean;
  viewMode: HudViewMode;
  settings: UserSettings;
  isShortcutHelpOpen?: boolean;
  hasSummary?: boolean;
  onToggleHelp?: () => void;
  onClose?: () => void;
  onToggleOpen?: () => void;
  onQuickNote?: () => void;
  onViewModeChange?: (mode: HudViewMode) => void;
  onRefresh?: () => void;
  onCopyMarkdown?: () => void;
  onSearchTranscript?: () => void;
  onScrollCurrentView?: (direction: -1 | 1) => void;
  onPrevHighlight?: () => void;
  onNextHighlight?: () => void;
  onToggleQuotes?: () => void;
  onNumberKeySeek?: (digit: number) => void;
  onCommunitySelect?: (direction: -1 | 1) => boolean;
  onToggleCommunityReplies?: () => boolean;
}

export function handleFullscreenKeyDown(
  e: KeyboardEvent,
  options: HandleFullscreenKeyDownOptions
): boolean {
  const {
    isOpen,
    viewMode,
    settings,
    isShortcutHelpOpen = false,
    hasSummary = false,
    onToggleHelp,
    onClose,
    onToggleOpen,
    onQuickNote,
    onViewModeChange,
    onRefresh,
    onCopyMarkdown,
    onSearchTranscript,
    onScrollCurrentView,
    onPrevHighlight,
    onNextHighlight,
    onToggleQuotes,
    onNumberKeySeek,
    onCommunitySelect,
    onToggleCommunityReplies,
  } = options;

  if (e.key === 'Escape' && isOpen) {
    consumeKey(e);
    if (isShortcutHelpOpen) onToggleHelp?.();
    else onClose?.();
    return true;
  }

  if (isUserTyping(e)) return false;

  if (matchesShortcut(e, resolveShortcut('toggle', settings))) {
    consumeKey(e);
    onToggleOpen?.();
    return true;
  }
  if (matchesShortcut(e, resolveShortcut('quickNote', settings))) {
    consumeKey(e);
    onQuickNote?.();
    return true;
  }

  if (!isOpen) return false;

  if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) {
    consumeKey(e);
    onViewModeChange?.(getNextHudViewMode(viewMode, e.shiftKey));
    return true;
  }

  if (matchesShortcut(e, resolveShortcut('help', settings))) {
    consumeKey(e);
    onToggleHelp?.();
    return true;
  }
  if (matchesShortcut(e, resolveShortcut('refresh', settings))) {
    consumeKey(e);
    onRefresh?.();
    return true;
  }
  if (matchesShortcut(e, resolveShortcut('copyMarkdown', settings))) {
    if (!hasSummary) return false;
    consumeKey(e);
    onCopyMarkdown?.();
    return true;
  }
  if (matchesShortcut(e, resolveShortcut('prevView', settings))) {
    consumeKey(e);
    onViewModeChange?.(getNextHudViewMode(viewMode, true));
    return true;
  }
  if (matchesShortcut(e, resolveShortcut('nextView', settings))) {
    consumeKey(e);
    onViewModeChange?.(getNextHudViewMode(viewMode, false));
    return true;
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    const direction: -1 | 1 = e.key === 'ArrowUp' ? -1 : 1;
    // 社区视图始终接管方向键，避免 B 站播放器调音量；有评论时选中评论，
    // 无评论时仅消费按键并保留选中状态。打字、帮助面板、带修饰键时保留原行为。
    if (
      viewMode === 'community' &&
      !isShortcutHelpOpen &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey &&
      !e.shiftKey
    ) {
      onCommunitySelect?.(direction);
      consumeKey(e);
      return true;
    }
    consumeKey(e);
    onScrollCurrentView?.(direction);
    return true;
  }

  if (viewMode === 'community') {
    // O 复用 quotes 绑定：社区视图下切换选中评论的全部回复；无回复时不消费按键。
    if (
      !isShortcutHelpOpen &&
      matchesShortcut(e, resolveShortcut('quotes', settings)) &&
      onToggleCommunityReplies?.()
    ) {
      consumeKey(e);
      return true;
    }
    return false;
  }

  if (viewMode === 'transcript') {
    if (matchesShortcut(e, resolveShortcut('searchTranscript', settings))) {
      consumeKey(e);
      onSearchTranscript?.();
      return true;
    }
    return false;
  }

  if (matchesShortcut(e, resolveShortcut('prev', settings))) {
    consumeKey(e);
    onPrevHighlight?.();
    return true;
  }
  if (matchesShortcut(e, resolveShortcut('next', settings))) {
    consumeKey(e);
    onNextHighlight?.();
    return true;
  }
  if (matchesShortcut(e, resolveShortcut('quotes', settings))) {
    consumeKey(e);
    onToggleQuotes?.();
    return true;
  }

  if (
    settings.enableNumberKeySeek &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.metaKey &&
    !e.shiftKey
  ) {
    const digit = parseInt(e.key, 10);
    if (digit >= 1 && digit <= 9) {
      consumeKey(e);
      onNumberKeySeek?.(digit);
      return true;
    }
  }

  return false;
}

export function useFullscreenDetector({
  settings,
  isOpen,
  viewMode,
  onViewModeChange,
  onToggleOpen,
  onClose,
  onPrevHighlight,
  onNextHighlight,
  onToggleQuotes,
  onNumberKeySeek,
  onQuickNote,
  onToggleHelp,
  isShortcutHelpOpen = false,
  onRefresh,
  onCopyMarkdown,
  onSearchTranscript,
  onScrollCurrentView,
  onCommunitySelect,
  onToggleCommunityReplies,
  hasSummary = false,
}: UseFullscreenDetectorProps): UseFullscreenDetectorReturn {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const checkFullscreen = () => {
      const fullscreenDocument = document as Document & {
        webkitFullscreenElement?: Element | null;
        mozFullScreenElement?: Element | null;
      };
      const isFs = Boolean(
        fullscreenDocument.fullscreenElement ||
          fullscreenDocument.webkitFullscreenElement ||
          fullscreenDocument.mozFullScreenElement ||
          document.querySelector('.bpx-player-container[data-screen="web"]') ||
          document.querySelector('.bpx-player-container[data-screen="full"]')
      );
      setIsFullscreen(isFs);
    };

    document.addEventListener('fullscreenchange', checkFullscreen);
    document.addEventListener('webkitfullscreenchange', checkFullscreen);
    document.addEventListener('mozfullscreenchange', checkFullscreen);
    window.addEventListener('resize', checkFullscreen);
    checkFullscreen();

    return () => {
      document.removeEventListener('fullscreenchange', checkFullscreen);
      document.removeEventListener('webkitfullscreenchange', checkFullscreen);
      document.removeEventListener('mozfullscreenchange', checkFullscreen);
      window.removeEventListener('resize', checkFullscreen);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      handleFullscreenKeyDown(e, {
        isOpen,
        viewMode,
        settings,
        isShortcutHelpOpen,
        hasSummary,
        onToggleHelp,
        onClose,
        onToggleOpen,
        onQuickNote,
        onViewModeChange,
        onRefresh,
        onCopyMarkdown,
        onSearchTranscript,
        onScrollCurrentView,
        onPrevHighlight,
        onNextHighlight,
        onToggleQuotes,
        onNumberKeySeek,
        onCommunitySelect,
        onToggleCommunityReplies,
      });
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (!isOpen || isUserTyping(e)) return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') consumeKey(e);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
    };
  }, [
    settings,
    isOpen,
    viewMode,
    onViewModeChange,
    onToggleOpen,
    onClose,
    onPrevHighlight,
    onNextHighlight,
    onToggleQuotes,
    onNumberKeySeek,
    onQuickNote,
    onToggleHelp,
    isShortcutHelpOpen,
    onRefresh,
    onCopyMarkdown,
    onSearchTranscript,
    onScrollCurrentView,
    onCommunitySelect,
    onToggleCommunityReplies,
    hasSummary,
  ]);

  return { isFullscreen };
}
