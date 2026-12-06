import React, { useEffect, useRef } from 'react';
import { Quote, Volume2 } from 'lucide-react';
import { OriginalQuote } from '../../../types';
import { findActiveQuoteIndex } from '../../../utils/timelineCalculator';
import { alignElementInViewport } from '../../../utils/scrollPositioning';

export interface OriginalQuotesListProps {
  isDark: boolean;
  quotes: OriginalQuote[];
  currentPlaybackSec: number;
  onSeekQuote: (seconds: number) => void;
}

export const OriginalQuotesList: React.FC<OriginalQuotesListProps> = ({
  isDark,
  quotes,
  currentPlaybackSec,
  onSeekQuote,
}) => {
  if (!quotes || quotes.length === 0) {
    return null;
  }

  const activeQuoteIndex = findActiveQuoteIndex(quotes, currentPlaybackSec);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLDivElement | null>(null);
  const hasInitialPositionedRef = useRef(false);

  // Instantly align on mount; later follow only when the active line leaves view.
  useEffect(() => {
    if (activeQuoteIndex < 0 || !activeItemRef.current || !containerRef.current) return;
    const behavior: ScrollBehavior = hasInitialPositionedRef.current ? 'smooth' : 'auto';
    hasInitialPositionedRef.current = true;
    alignElementInViewport(containerRef.current, activeItemRef.current, {
      behavior,
      onlyIfOutside: behavior === 'smooth',
    });
  }, [activeQuoteIndex]);

  return (
    <div
      className={`mt-3 p-3 rounded-xl border text-[11px] space-y-2 transition-all select-text ${
        isDark
          ? 'bg-slate-900/90 border-slate-700/60 text-slate-300'
          : 'bg-slate-100/90 border-slate-200 text-slate-700'
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header Info */}
      <div className="flex items-center justify-between gap-1 flex-wrap text-[11px] font-mono text-slate-400 pb-1.5 border-b border-slate-700/30">
        <span className="flex items-center gap-1 text-sky-400 font-medium">
          <Quote className="w-2.5 h-2.5" />
          <span>原文字幕依据 ({quotes.length} 段)</span>
          {activeQuoteIndex >= 0 && (
            <span className="text-[11px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-normal">
              播至 {activeQuoteIndex + 1}/{quotes.length}
            </span>
          )}
        </span>
        <span className="text-[11px] text-slate-400">点击任意句可精准跳转</span>
      </div>

      {/* Quotes Scrollable Container with centered active positioning */}
      <div
        ref={containerRef}
        className="relative space-y-1.5 max-h-[240px] overflow-y-auto pr-1"
      >
        {quotes.map((quote, qIdx) => {
          const isQuoteActive = activeQuoteIndex === qIdx;

          return (
            <div
              key={`${quote.timestamp}_${qIdx}`}
              ref={isQuoteActive ? activeItemRef : null}
              role="button"
              tabIndex={0}
              onClick={() => onSeekQuote(quote.timestamp)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onSeekQuote(quote.timestamp);
                }
              }}
              className={`p-2 rounded-lg transition-all flex items-start gap-1.5 cursor-pointer ${
                isQuoteActive
                  ? isDark
                    ? 'bg-sky-500/25 border-l-2 border-l-sky-400 border-y border-y-sky-500/30 border-r border-r-sky-500/30 text-sky-100 font-medium shadow-sm'
                    : 'bg-sky-100/90 border-l-2 border-l-sky-500 border-y border-y-sky-200 border-r border-r-sky-200 text-sky-950 font-medium shadow-sm'
                  : isDark
                  ? 'opacity-75 hover:opacity-100 hover:bg-slate-800/80 hover:text-slate-100'
                  : 'opacity-75 hover:opacity-100 hover:bg-white hover:text-slate-900'
              }`}
            >
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded shrink-0 border mt-0.5 transition-colors ${
                  isQuoteActive
                    ? 'bg-sky-500 text-white border-transparent font-bold shadow-xs'
                    : isDark
                    ? 'bg-slate-800 text-slate-400 border-slate-700'
                    : 'bg-slate-200 text-slate-600 border-slate-300'
                }`}
              >
                {quote.timestampStr}
              </span>
              <p className="flex-1 min-w-0 text-[11px] leading-relaxed break-words">{quote.content}</p>
              {isQuoteActive && (
                <span className="shrink-0 text-sky-400 animate-pulse mt-0.5" title="正在播放该句">
                  <Volume2 className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
