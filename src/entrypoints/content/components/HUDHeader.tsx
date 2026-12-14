import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Zap,
  ShieldCheck,
  RefreshCw,
  Settings,
  X,
  Copy,
  BookOpen,
  HelpCircle,
  Check,
} from 'lucide-react';
import type { UserSettings } from '../../../types/settings';
import { HudViewMode } from '../../../utils/hudNavigation';
import { resolveShortcut, type ShortcutAction } from '../../../utils/shortcutDefinitions';

export interface HUDHeaderProps {
  settings: UserSettings;
  isDark: boolean;
  loading: boolean;
  isFallbackUsed?: boolean;
  usedModel?: string;
  hasSummary?: boolean;
  hasCopyableContent?: boolean;
  viewMode: HudViewMode;
  categoryLabel?: string | null;

  onViewModeChange: (mode: HudViewMode) => void;
  onRefresh: () => void;
  onOpenOptions: () => void;
  onClose: () => void;
  onCopyMarkdown?: () => void | Promise<boolean>;
  onToggleHelp: () => void;

  helpTriggerRef?: React.RefObject<HTMLButtonElement | null>;

  pendingNoteSyncCount?: number;
  onExportToBiliNote?: () => void;

  onRetryNoteSync?: () => void;
}

export type HeaderFeedbackAction = 'copy' | 'note' | 'refresh';

/** 按钮就地微反馈文案；与全局 Toast 无关，始终可见。 */
export function getHeaderFeedbackLabel(
  action: HeaderFeedbackAction,
  viewMode: HudViewMode
): string {
  if (action === 'copy') return '已复制';
  if (action === 'note') return '已导入';
  return viewMode === 'summary' ? '已重新提炼' : '已重新加载';
}

export const HUDHeader = React.memo<HUDHeaderProps>(
  ({
    settings,
    isDark,
    loading,
    viewMode,
    isFallbackUsed,
    usedModel,
    hasSummary,
    hasCopyableContent,
    onViewModeChange,
    categoryLabel,
    onOpenOptions,
    onClose,
    helpTriggerRef,
    onToggleHelp,
    onRefresh,
    onCopyMarkdown,
    onExportToBiliNote,
    pendingNoteSyncCount = 0,
    onRetryNoteSync,
  }) => {
    const [feedback, setFeedback] = useState<{
      action: HeaderFeedbackAction;
      label: string;
    } | null>(null);
    const feedbackTimerRef = useRef<number | null>(null);

    useEffect(() => {
      return () => {
        clearTimeout(feedbackTimerRef.current ?? undefined);
      };
    }, []);

    const showFeedback = useCallback(
      (action: HeaderFeedbackAction) => {
        clearTimeout(feedbackTimerRef.current ?? undefined);
        setFeedback({ action, label: getHeaderFeedbackLabel(action, viewMode) });
        feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 1500);
      },
      [viewMode]
    );

    const handleCopy = async () => {
      const copied = await onCopyMarkdown?.();
      if (copied !== false) showFeedback('copy');
    };

    const handleExportNote = () => {
      onExportToBiliNote?.();
      showFeedback('note');
    };

    const handleRefresh = () => {
      onRefresh();
      showFeedback('refresh');
    };

    const displayShortcut = (action: ShortcutAction): string =>
      resolveShortcut(action, settings);
    const refreshLabel =
      viewMode === 'community'
        ? '重新加载社区精选'
        : viewMode === 'transcript'
        ? '重新加载全文字幕'
        : '重新提炼视频';
    const copyLabel =
      viewMode === 'community'
        ? '复制当前评论'
        : viewMode === 'transcript'
        ? '复制当前字幕'
        : '一键复制 Markdown 笔记';

    /** 1.5s 就地反馈胶囊，不依赖全局 Toast。 */
    const feedbackPill = (action: HeaderFeedbackAction) =>
      feedback?.action === action ? (
        <span
          data-testid={`header-feedback-${action}`}
          className={`inline-flex items-center gap-0.5 text-[10px] font-bold rounded-full px-1.5 py-0.5 animate-fade-in ${
            isDark
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          <Check className="w-3 h-3 shrink-0" />
          {feedback.label}
        </span>
      ) : null;

    return (
      <div
        className={`flex flex-col border-b select-none shrink-0 [&_button]:outline-none [&_button]:focus:outline-none [&_button]:focus-visible:ring-2 [&_button]:focus-visible:ring-sky-400/60 ${
          isDark ? 'border-slate-800' : 'border-slate-100'
        }`}
      >
        <div className="p-3.5 pb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1.5 rounded-xl bg-gradient-to-tr from-sky-500 to-cyan-400 text-white shadow-md shadow-sky-500/20 shrink-0">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-sm font-bold tracking-tight ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  BiliFlow
                </span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded-full bg-sky-500/15 text-sky-500 font-bold">
                  HUD
                </span>
                <kbd
                  className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border transition-colors ${
                    isDark
                      ? 'bg-slate-800/80 text-slate-400 border-slate-700/60'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                  title={`快捷键: ${displayShortcut('toggle')} (按快捷键可随时唤起/隐藏)`}
                >
                  {displayShortcut('toggle')}
                </kbd>
                {categoryLabel && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full border whitespace-nowrap ${
                      isDark
                        ? 'text-sky-300 bg-sky-500/10 border-sky-500/20'
                        : 'text-sky-600 bg-sky-50 border-sky-200'
                    }`}
                    title="当前视频所属 B 站主分区"
                  >
                    {categoryLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {pendingNoteSyncCount > 0 && onRetryNoteSync && (
              <button
                type="button"
                onClick={onRetryNoteSync}
                className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 cursor-pointer"
                title="重试将本地待同步笔记写入 B站官方笔记"
                aria-label={`待同步 ${pendingNoteSyncCount} 条，点击重试`}
              >
                <RefreshCw className="w-3 h-3" />
                <span>待同步 {pendingNoteSyncCount} 条</span>
              </button>
            )}
            {hasSummary && !loading && onExportToBiliNote && (
              <button
                type="button"
                onClick={handleExportNote}
                className={`inline-flex items-center gap-0.5 p-1.5 rounded-lg transition-colors cursor-pointer ${
                  feedback?.action === 'note'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : isDark
                    ? 'text-sky-400 hover:text-sky-200 hover:bg-slate-800'
                    : 'text-sky-600 hover:text-sky-800 hover:bg-slate-100'
                }`}
                title="将整篇 AI 精读与感悟完整导入 B站官方笔记"
                aria-label="导入整篇笔记至 B站官方笔记"
              >
                {feedback?.action === 'note' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5" />
                )}
                {feedbackPill('note')}
              </button>
            )}
            {hasCopyableContent && !loading && onCopyMarkdown && (
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-0.5 p-1.5 rounded-lg transition-colors cursor-pointer ${
                  feedback?.action === 'copy'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : isDark
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
                title={
                  viewMode === 'summary'
                    ? '一键复制 Markdown 笔记 (兼容 B 站评论区)'
                    : `${copyLabel}为 Markdown (${displayShortcut('copyMarkdown')})`
                }
                aria-label={copyLabel}
              >
                {feedback?.action === 'copy' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {feedbackPill('copy')}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleHelp}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isDark
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
              title={`快捷键帮助 (${displayShortcut('help')})`}
              aria-label="打开快捷键帮助"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className={`inline-flex items-center gap-0.5 p-1.5 rounded-lg transition-colors cursor-pointer ${
                feedback?.action === 'refresh'
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
              title={refreshLabel}
              aria-label={refreshLabel}
            >
              {feedback?.action === 'refresh' ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              )}
              {feedbackPill('refresh')}
            </button>
            <button
              type="button"
              onClick={onOpenOptions}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isDark
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
              title="打开设置工作台"
              aria-label="打开设置工作台"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isDark
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
              title="关闭 (Esc)"
              aria-label="关闭浮层"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        {isFallbackUsed && (
          <div className="px-3.5 pb-1.5 -mt-0.5">
            <span
              className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-semibold whitespace-nowrap"
              title={`容灾兜底生效中 (${usedModel || '备用模型'})`}
            >
              <ShieldCheck className="w-2.5 h-2.5 shrink-0" /> 容灾兜底 ·{' '}
              {usedModel || '备用模型'}
            </span>
          </div>
        )}

        <div className="px-3.5 pb-2.5 flex items-center gap-1">
          {(['summary', 'community', 'transcript'] as const).map((mode) => {
            const isActive = viewMode === mode;
            const label =
              mode === 'summary'
                ? '⚡ AI 精读要点'
                : mode === 'community'
                ? '💬 社区精选'
                : '📜 全文字幕心流';
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onViewModeChange(mode)}
                aria-pressed={isActive}
                aria-keyshortcuts="Tab [ ]"
                title={`${label} · Tab / Shift+Tab 循环视图 · ${displayShortcut('prevView')} / ${displayShortcut('nextView')} 前后切换`}
                className={`flex-1 min-w-0 px-1.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-500 text-white'
                    : isDark
                    ? 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);
