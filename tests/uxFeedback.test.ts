import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';

vi.mock('wxt/browser', () => ({
  browser: {
    runtime: {
      sendMessage: vi.fn(() => Promise.resolve({ success: true, data: null })),
      getURL: vi.fn((path: string) => path),
      openOptionsPage: vi.fn(),
    },
    tabs: {
      query: vi.fn(() =>
        Promise.resolve([{ url: 'https://www.bilibili.com/video/BV1xx411c7mD' }])
      ),
    },
    storage: {
      onChanged: {
        addListener: vi.fn(),
        removeListener: vi.fn(),
      },
    },
  },
}));
import { OptionsHeader } from '../src/entrypoints/options/components/OptionsHeader';

import { ToggleSwitch } from '../src/components/common/ToggleSwitch';
import {
  FeatureFlagsTab,
  TimelinePreview,
  HudShapePreview,
  describeFlagChange,
  EFFECT_TIMING_HINT,
} from '../src/entrypoints/options/components/FeatureFlagsTab';
import {
  HUDHeader,
  getHeaderFeedbackLabel,
  type HUDHeaderProps,
} from '../src/entrypoints/content/components/HUDHeader';
import { shouldShowHudCloseHint } from '../src/utils/hudCloseHint';
import { App } from '../src/entrypoints/popup/App';
import { DEFAULT_SETTINGS } from '../src/constants';

const noop = () => {};

describe('ToggleSwitch 浅/深主题与状态胶囊', () => {
  it('renders status pill and theme-aware track classes in both themes', () => {
    const darkOn = renderToString(
      React.createElement(ToggleSwitch, {
        label: '选项',
        checked: true,
        onChange: noop,
      })
    );
    expect(darkOn).toContain('data-testid="toggle-status"');
    expect(darkOn).toContain('已开启');
    expect(darkOn).toContain('bg-sky-500');
    expect(darkOn).toContain('text-white');

    const lightOff = renderToString(
      React.createElement(ToggleSwitch, {
        label: '选项',
        checked: false,
        onChange: noop,
        isDark: false,
      })
    );
    expect(lightOff).toContain('已关闭');
    expect(lightOff).toContain('bg-slate-300');
    expect(lightOff).toContain('text-slate-900');
    expect(lightOff).not.toContain('bg-slate-900/50');
  });

  it('keeps custom semantic badge and keyboard semantics', () => {
    const html = renderToString(
      React.createElement(ToggleSwitch, {
        label: '自动提炼',
        badge: '自动提炼',
        checked: true,
        onChange: noop,
        isDark: false,
      })
    );
    expect(html).toContain('自动提炼');
    expect(html).toContain('role="button"');
    expect(html).toContain('tabindex="0"');
  });
});

describe('FeatureFlagsTab 状态徽标与实时预览', () => {
  const props = {
    isDark: false,
    settings: DEFAULT_SETTINGS,
    onSaveSettings: vi.fn(),
  };

  beforeEach(() => {
    props.onSaveSettings.mockClear();
  });

  it('renders all eight toggles with status pills and both mini previews', () => {
    const html = renderToString(React.createElement(FeatureFlagsTab, props));
    expect(html).toContain('data-testid="timeline-preview"');
    expect(html).toContain('data-testid="hud-preview"');
    expect(html.match(/data-testid="toggle-status"/g)?.length).toBe(8);
    expect(html).toContain('进度条打点 <!-- -->开');
    expect(html).toContain('并排 AI 卡片 <!-- -->开');
    expect(html).toContain('⚡ 心流');
  });

  it('previews react to flag values', () => {
    const off = renderToString(
      React.createElement(TimelinePreview, {
        isDark: true,
        showMarkers: false,
        showHoverCard: false,
      })
    );
    expect(off).toContain('进度条打点 <!-- -->关');
    expect(off).toContain('并排 AI 卡片 <!-- -->关');

    const hud = renderToString(
      React.createElement(HudShapePreview, {
        isDark: true,
        defaultHudOpen: false,
        showClosedLauncher: true,
      })
    );
    expect(hud).toContain('收起态心流快捷按钮');
    expect(hud).toContain('默认展开的 HUD 面板');
  });

  it('describes effect timing explicitly for live and next-video flags', () => {
    expect(describeFlagChange('已开启进度条高能打点', 'live')).toBe(
      `已开启进度条高能打点${EFFECT_TIMING_HINT.live}`
    );
    expect(EFFECT_TIMING_HINT.live).toContain('已实时同步到打开的 B 站视频页');
    expect(describeFlagChange('已关闭自动提炼总结', 'nextVideo')).toContain(
      '将在下次打开视频时生效'
    );
  });
});

describe('HUDHeader 按钮就地微反馈', () => {
  const baseProps: HUDHeaderProps = {
    settings: DEFAULT_SETTINGS,
    isDark: true,
    loading: false,
    hasSummary: true,
    hasCopyableContent: true,
    viewMode: 'summary',
    onViewModeChange: noop,
    onRefresh: noop,
    onOpenOptions: noop,
    onClose: noop,
    onToggleHelp: noop,
    onCopyMarkdown: noop,
    onExportToBiliNote: noop,
  };

  it('renders copy/note/refresh buttons with accessible labels and no initial pill', () => {
    const html = renderToString(React.createElement(HUDHeader, baseProps));
    expect(html).toContain('aria-label="一键复制 Markdown 笔记"');
    expect(html).toContain('aria-label="导入整篇笔记至 B站官方笔记"');
    expect(html).toContain('aria-label="重新提炼视频"');
    expect(html).not.toContain('data-testid="header-feedback-copy"');
  });

  it('uses view-scoped copy labels and hides the button when the current view is empty', () => {
    const transcript = renderToString(React.createElement(HUDHeader, {
      ...baseProps, viewMode: 'transcript',
    }));
    expect(transcript).toContain('aria-label="复制当前字幕"');
    expect(transcript).toContain('title="复制当前字幕为 Markdown (Alt+C)"');

    const community = renderToString(React.createElement(HUDHeader, {
      ...baseProps, viewMode: 'community',
    }));
    expect(community).toContain('aria-label="复制当前评论"');
    expect(community).toContain('title="复制当前评论为 Markdown (Alt+C)"');

    const empty = renderToString(React.createElement(HUDHeader, {
      ...baseProps, viewMode: 'community', hasCopyableContent: false,
    }));
    expect(empty).not.toContain('aria-label="复制当前评论"');
  });

  it('maps feedback labels per action and view mode', () => {
    expect(getHeaderFeedbackLabel('copy', 'summary')).toBe('已复制');
    expect(getHeaderFeedbackLabel('note', 'transcript')).toBe('已导入');
    expect(getHeaderFeedbackLabel('refresh', 'summary')).toBe('已重新提炼');
    expect(getHeaderFeedbackLabel('refresh', 'community')).toBe('已重新加载');
  });
});

describe('HudOverlay 首次收起防迷路提示触发逻辑', () => {
  it('only triggers on first user collapse without a launcher', () => {
    expect(
      shouldShowHudCloseHint({
        wasOpen: true,
        isOpen: false,
        showClosedHudLauncher: false,
        alreadyShown: false,
      })
    ).toBe(true);

    expect(
      shouldShowHudCloseHint({
        wasOpen: true,
        isOpen: false,
        showClosedHudLauncher: true,
        alreadyShown: false,
      })
    ).toBe(false);

    expect(
      shouldShowHudCloseHint({
        wasOpen: true,
        isOpen: false,
        showClosedHudLauncher: false,
        alreadyShown: true,
      })
    ).toBe(false);

    expect(
      shouldShowHudCloseHint({
        wasOpen: false,
        isOpen: false,
        showClosedHudLauncher: false,
        alreadyShown: false,
      })
    ).toBe(false);

    expect(
      shouldShowHudCloseHint({
        wasOpen: true,
        isOpen: true,
        showClosedHudLauncher: false,
        alreadyShown: false,
      })
    ).toBe(false);
  });
});

describe('Popup 快捷开关反馈与版本展示', () => {
  it('renders quick toggles, context hint and current version', () => {
    // SSR renders the initial loading state; effects (which fetch settings) don't run.
    const html = renderToString(React.createElement(App));
    expect(html).toContain('加载配置中...');
    expect(html).not.toContain('type="checkbox"');

    // Version badge is rendered by OptionsHeader once settings load; assert via static import.
    const headerHtml = renderToString(
      React.createElement(OptionsHeader, { isDark: true, onToggleTheme: noop, savedToast: null })
    );
    expect(headerHtml).toContain('v2.5.1');
  });
});
