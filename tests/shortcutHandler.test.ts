import { describe, it, expect, vi } from 'vitest';
import {
  matchesShortcut,
  handleFullscreenKeyDown,
} from '../src/entrypoints/content/hooks/useFullscreenDetector';
import {
  resolveShortcut,
  validateShortcutBinding,
} from '../src/utils/shortcutDefinitions';
import { DEFAULT_SETTINGS } from '../src/constants';

function makeKeyEvent(opts: {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
  preventDefault?: any;
  stopPropagation?: any;
  stopImmediatePropagation?: any;
}): KeyboardEvent {
  return {
    key: opts.key,
    code: opts.code ?? (opts.key.length === 1 ? `Key${opts.key.toUpperCase()}` : opts.key),
    ctrlKey: opts.ctrlKey ?? false,
    altKey: opts.altKey ?? false,
    shiftKey: opts.shiftKey ?? false,
    metaKey: opts.metaKey ?? false,
    preventDefault: opts.preventDefault ?? vi.fn(),
    stopPropagation: opts.stopPropagation ?? vi.fn(),
    stopImmediatePropagation: opts.stopImmediatePropagation ?? vi.fn(),
  } as unknown as KeyboardEvent;
}

describe('matchesShortcut', () => {
  it('matches single letter keys accurately without modifiers', () => {
    const eventK = makeKeyEvent({ key: 'k', code: 'KeyK' });
    expect(matchesShortcut(eventK, 'K')).toBe(true);
    expect(matchesShortcut(eventK, 'k')).toBe(true);

    const eventJ = makeKeyEvent({ key: 'j', code: 'KeyJ' });
    expect(matchesShortcut(eventJ, 'J')).toBe(true);
    expect(matchesShortcut(eventJ, 'K')).toBe(false);
  });

  it('rejects single keys when unwanted modifier keys are pressed', () => {
    const eventWithAlt = makeKeyEvent({ key: 'k', code: 'KeyK', altKey: true });
    expect(matchesShortcut(eventWithAlt, 'K')).toBe(false);

    const eventWithCtrl = makeKeyEvent({ key: 'k', code: 'KeyK', ctrlKey: true });
    expect(matchesShortcut(eventWithCtrl, 'K')).toBe(false);

    const eventWithShift = makeKeyEvent({ key: 'k', code: 'KeyK', shiftKey: true });
    expect(matchesShortcut(eventWithShift, 'K')).toBe(false);
  });

  it('matches composite shortcuts like Alt+S and Alt+N', () => {
    const eventAltS = makeKeyEvent({ key: 's', code: 'KeyS', altKey: true });

    expect(matchesShortcut(eventAltS, 'Alt+S')).toBe(true);

    const eventAltN = makeKeyEvent({ key: 'n', code: 'KeyN', altKey: true });
    expect(matchesShortcut(eventAltN, 'Alt+N')).toBe(true);
    expect(matchesShortcut(eventAltN, 'Alt+S')).toBe(false);
  });

  it('handles empty or undefined shortcut safely', () => {
    const event = makeKeyEvent({ key: 'k' });
    expect(matchesShortcut(event, '')).toBe(false);
    expect(matchesShortcut(event, undefined)).toBe(false);
  });
});

describe('arrow highlight shortcuts', () => {
  it('resolves built-in arrow bindings and keeps them editable', () => {
    expect(resolveShortcut('prevHighlightArrow', DEFAULT_SETTINGS)).toBe('ArrowUp');
    expect(resolveShortcut('nextHighlightArrow', DEFAULT_SETTINGS)).toBe('ArrowDown');
    expect(resolveShortcut('prevHighlightArrow', {
      ...DEFAULT_SETTINGS,
      shortcutPrevHighlightArrow: 'Ctrl+ArrowUp',
    })).toBe('Ctrl+ArrowUp');
  });

  it('matches arrow keys only when modifiers agree', () => {
    const up = makeKeyEvent({ key: 'ArrowUp', code: 'ArrowUp' });
    const down = makeKeyEvent({ key: 'ArrowDown', code: 'ArrowDown' });
    expect(matchesShortcut(up, 'ArrowUp')).toBe(true);
    expect(matchesShortcut(down, 'ArrowDown')).toBe(true);
    expect(matchesShortcut(makeKeyEvent({ key: 'ArrowUp', code: 'ArrowUp', altKey: true }), 'ArrowUp')).toBe(false);
  });
});

describe('resolveShortcut', () => {
  it('treats an explicitly empty binding as disabled', () => {
    expect(resolveShortcut('copyMarkdown', {
      ...DEFAULT_SETTINGS,
      shortcutCopyMarkdown: '',
    })).toBe('');
    expect(matchesShortcut(makeKeyEvent({ key: 'c', code: 'KeyC', altKey: true }), '')).toBe(false);
  });

  it('uses defaults only when the setting is absent', () => {
    expect(resolveShortcut('toggle', { ...DEFAULT_SETTINGS, shortcutToggle: undefined })).toBe('Alt+S');
    expect(resolveShortcut('quickNote', { ...DEFAULT_SETTINGS, shortcutQuickNote: undefined })).toBe('Alt+N');
    expect(resolveShortcut('prevView', DEFAULT_SETTINGS)).toBe('[');
    expect(resolveShortcut('nextView', DEFAULT_SETTINGS)).toBe(']');
  });

  it('returns the custom binding when configured', () => {
    expect(resolveShortcut('toggle', { ...DEFAULT_SETTINGS, shortcutToggle: 'Ctrl+T' })).toBe('Ctrl+T');
  });
});

describe('validateShortcutBinding', () => {
  it('accepts a free combination', () => {
    expect(validateShortcutBinding({
      action: 'toggle',
      binding: 'Ctrl+Shift+Y',
      settings: DEFAULT_SETTINGS,
    })).toEqual({ ok: true });
  });

  it('rejects reserved navigation and number keys', () => {
    for (const binding of ['Tab', 'Enter', ' ', 'Escape', '5']) {
      const result = validateShortcutBinding({
        action: 'toggle',
        binding,
        settings: DEFAULT_SETTINGS,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.reason).toBe('reserved');
    }
    expect(validateShortcutBinding({
      action: 'toggle',
      binding: 'Ctrl+5',
      settings: DEFAULT_SETTINGS,
    })).toEqual({ ok: true });
  });

  it('rejects conflicts against other actions regardless of case or modifier order', () => {
    const result = validateShortcutBinding({
      action: 'quickNote',
      binding: 's+alt',
      settings: DEFAULT_SETTINGS,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('conflict');
      expect(result.message).toContain('HUD');
    }
    expect(validateShortcutBinding({
      action: 'toggle',
      binding: 'Alt+S',
      settings: DEFAULT_SETTINGS,
    })).toEqual({ ok: true });
  });

  it('rejects a conflicting restore-default binding', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      shortcutQuickNote: 'Alt+S',
      shortcutToggle: 'Ctrl+T',
    };
    const result = validateShortcutBinding({
      action: 'toggle',
      binding: 'Alt+S',
      settings,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('conflict');
  });
});

describe('handleFullscreenKeyDown - view-scoped copy', () => {
  it.each(['summary', 'transcript', 'community'] as const)(
    'dispatches the shared copy callback in %s view',
    (viewMode) => {
      const options = {
        isOpen: true,
        viewMode,
        settings: DEFAULT_SETTINGS,
        onCopyMarkdown: vi.fn(),
      };
      const event = makeKeyEvent({ key: 'c', code: 'KeyC', altKey: true });
      expect(handleFullscreenKeyDown(event, options)).toBe(true);
      expect(options.onCopyMarkdown).toHaveBeenCalledTimes(1);
      expect(event.preventDefault).toHaveBeenCalled();
    }
  );

  it('dispatches copy even when the current view is empty so the caller can show its empty-state toast', () => {
    const options = {
      isOpen: true,
      viewMode: 'community' as const,
      settings: DEFAULT_SETTINGS,
      hasSummary: false,
      onCopyMarkdown: vi.fn(),
    };
    const event = makeKeyEvent({ key: 'c', code: 'KeyC', altKey: true });
    expect(handleFullscreenKeyDown(event, options)).toBe(true);
    expect(options.onCopyMarkdown).toHaveBeenCalledTimes(1);
  });
});

describe('handleFullscreenKeyDown - unified arrow scrolling and highlight jumps', () => {
  const createBaseOptions = () => ({
    isOpen: true,
    viewMode: 'summary' as const,
    settings: DEFAULT_SETTINGS,
    isShortcutHelpOpen: false,
    hasSummary: true,
    onScrollCurrentView: vi.fn(),
    onPrevHighlight: vi.fn(),
    onNextHighlight: vi.fn(),
    onNumberKeySeek: vi.fn(),
  });

  it('scrolls current view on ArrowUp and ArrowDown in summary view without jumping highlights', () => {
    const options = createBaseOptions();

    const upEvent = makeKeyEvent({ key: 'ArrowUp' });
    const downEvent = makeKeyEvent({ key: 'ArrowDown' });

    const handledUp = handleFullscreenKeyDown(upEvent, options);
    expect(handledUp).toBe(true);
    expect(options.onScrollCurrentView).toHaveBeenCalledWith(-1);
    expect(options.onPrevHighlight).not.toHaveBeenCalled();
    expect(upEvent.preventDefault).toHaveBeenCalled();
    expect(upEvent.stopPropagation).toHaveBeenCalled();
    expect(upEvent.stopImmediatePropagation).toHaveBeenCalled();

    const handledDown = handleFullscreenKeyDown(downEvent, options);
    expect(handledDown).toBe(true);
    expect(options.onScrollCurrentView).toHaveBeenCalledWith(1);
    expect(options.onNextHighlight).not.toHaveBeenCalled();
    expect(downEvent.preventDefault).toHaveBeenCalled();
    expect(downEvent.stopPropagation).toHaveBeenCalled();
    expect(downEvent.stopImmediatePropagation).toHaveBeenCalled();
  });

  it('scrolls current view on ArrowUp and ArrowDown in transcript view', () => {
    const options = { ...createBaseOptions(), viewMode: 'transcript' as const };
    const upEvent = makeKeyEvent({ key: 'ArrowUp' });
    const downEvent = makeKeyEvent({ key: 'ArrowDown' });

    handleFullscreenKeyDown(upEvent, options);
    expect(options.onScrollCurrentView).toHaveBeenCalledWith(-1);
    expect(options.onPrevHighlight).not.toHaveBeenCalled();

    handleFullscreenKeyDown(downEvent, options);
    expect(options.onScrollCurrentView).toHaveBeenCalledWith(1);
    expect(options.onNextHighlight).not.toHaveBeenCalled();
  });

  it('preserves direct number key seek (1-9) in summary view', () => {
    const options = createBaseOptions();
    const eventDigit3 = makeKeyEvent({ key: '3' });

    const handled = handleFullscreenKeyDown(eventDigit3, options);
    expect(handled).toBe(true);
    expect(options.onNumberKeySeek).toHaveBeenCalledWith(3);
    expect(options.onScrollCurrentView).not.toHaveBeenCalled();
  });

  it('preserves node navigation shortcuts (K and J) for seeking highlights', () => {
    const options = createBaseOptions();
    const eventK = makeKeyEvent({ key: 'k' });
    const eventJ = makeKeyEvent({ key: 'j' });

    const handledK = handleFullscreenKeyDown(eventK, options);
    expect(handledK).toBe(true);
    expect(options.onPrevHighlight).toHaveBeenCalledTimes(1);

    const handledJ = handleFullscreenKeyDown(eventJ, options);
    expect(handledJ).toBe(true);
    expect(options.onNextHighlight).toHaveBeenCalledTimes(1);
  });
});

describe('handleFullscreenKeyDown - community keyboard selection', () => {
  const communityOptions = () => ({
    isOpen: true,
    viewMode: 'community' as const,
    settings: DEFAULT_SETTINGS,
    isShortcutHelpOpen: false,
    onCommunitySelect: vi.fn((_direction: -1 | 1) => true),
    onToggleCommunityReplies: vi.fn(() => true),
    onScrollCurrentView: vi.fn(),
  });

  it('selects comments with arrows and consumes the key', () => {
    const options = communityOptions();
    const up = makeKeyEvent({ key: 'ArrowUp' });
    const down = makeKeyEvent({ key: 'ArrowDown' });

    expect(handleFullscreenKeyDown(up, options)).toBe(true);
    expect(options.onCommunitySelect).toHaveBeenCalledWith(-1);
    expect(up.preventDefault).toHaveBeenCalled();
    expect(up.stopImmediatePropagation).toHaveBeenCalled();

    expect(handleFullscreenKeyDown(down, options)).toBe(true);
    expect(options.onCommunitySelect).toHaveBeenCalledWith(1);
    expect(options.onScrollCurrentView).not.toHaveBeenCalled();
  });

  it('still consumes arrows with no comments so B站 volume is unchanged', () => {
    const options = {
      ...communityOptions(),
      onCommunitySelect: vi.fn(() => false),
    };
    const event = makeKeyEvent({ key: 'ArrowDown' });

    expect(handleFullscreenKeyDown(event, options)).toBe(true);
    expect(options.onCommunitySelect).toHaveBeenCalledWith(1);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(options.onScrollCurrentView).not.toHaveBeenCalled();
  });

  it('uses the quotes binding to toggle all replies of the selected comment', () => {
    const options = communityOptions();
    const event = makeKeyEvent({ key: 'o' });

    expect(handleFullscreenKeyDown(event, options)).toBe(true);
    expect(options.onToggleCommunityReplies).toHaveBeenCalledTimes(1);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('does not consume O when the selected comment has no replies', () => {
    const options = {
      ...communityOptions(),
      onToggleCommunityReplies: vi.fn(() => false),
    };
    const event = makeKeyEvent({ key: 'o' });

    expect(handleFullscreenKeyDown(event, options)).toBe(false);
    expect(options.onToggleCommunityReplies).toHaveBeenCalledTimes(1);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it('respects a custom quotes binding', () => {
    const options = {
      ...communityOptions(),
      settings: { ...DEFAULT_SETTINGS, shortcutToggleQuotes: 'Alt+Q' },
    };
    const wrong = makeKeyEvent({ key: 'o' });
    const custom = makeKeyEvent({ key: 'q', altKey: true });

    expect(handleFullscreenKeyDown(wrong, options)).toBe(false);
    expect(handleFullscreenKeyDown(custom, options)).toBe(true);
    expect(options.onToggleCommunityReplies).toHaveBeenCalledTimes(1);
  });

  it('does not take arrows while typing, help is open, or a modifier is held', () => {
    const typing = makeKeyEvent({ key: 'ArrowDown' });
    typing.composedPath = () =>
      [{ tagName: 'INPUT', isContentEditable: false }] as unknown as EventTarget[];
    const options = communityOptions();
    expect(handleFullscreenKeyDown(typing, options)).toBe(false);
    expect(options.onCommunitySelect).not.toHaveBeenCalled();
    const helpOpen = communityOptions();
    helpOpen.isShortcutHelpOpen = true;
    const helpEvent = makeKeyEvent({ key: 'ArrowDown' });
    expect(handleFullscreenKeyDown(helpEvent, helpOpen)).toBe(true);
    expect(helpOpen.onCommunitySelect).not.toHaveBeenCalled();
    expect(helpOpen.onScrollCurrentView).toHaveBeenCalledWith(1);

    for (const modifier of ['ctrlKey', 'altKey', 'shiftKey', 'metaKey'] as const) {
      const modified = communityOptions();
      const event = makeKeyEvent({ key: 'ArrowDown', [modifier]: true });
      expect(handleFullscreenKeyDown(event, modified)).toBe(true);
      expect(modified.onCommunitySelect).not.toHaveBeenCalled();
      expect(modified.onScrollCurrentView).toHaveBeenCalledWith(1);
    }
  });
});
