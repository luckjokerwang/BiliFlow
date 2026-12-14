import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  formatSummaryAsMarkdown,
  formatSummaryForComment,
  formatCurrentViewAsMarkdown,
  formatTranscriptAsMarkdown,
  formatCommunityAsMarkdown,
  copyTextToClipboard,
} from '../src/utils/exportUtils';
import { VideoSummaryResult } from '../src/types';
import type { CommunityCommentItem, CommunityDigest } from '../src/types/community';
import type { CurrentViewMarkdownData } from '../src/utils/exportUtils';

describe('exportUtils', () => {
  const sampleSummary: VideoSummaryResult = {
    bvid: 'BV1xx411c7mD',
    cid: '12345',
    title: '深入理解 TypeScript 类型系统',
    oneSentenceSummary: '系统讲解 TypeScript 高级类型与泛型设计模式。',
    highlights: [
      { id: 1, timestamp: 65, timestampStr: '01:05', title: '类型体操基础', keyPoint: '条件类型的推断原理。' },
      { id: 2, timestamp: 245, timestampStr: '04:05', title: '分布式条件类型', keyPoint: '联合类型触发分发的条件与修饰符。' },
    ],
    createdAt: 1600000000000,
    schemaVersion: 2,
  };

  describe('formatSummaryAsMarkdown', () => {
    it('should format a complete summary into structured markdown', () => {
      const md = formatSummaryAsMarkdown(sampleSummary);
      expect(md).toContain('### ⚡ 《深入理解 TypeScript 类型系统》AI 核心要点提炼');
      expect(md).toContain('> **全片核心**：系统讲解 TypeScript 高级类型与泛型设计模式。');
      expect(md).toContain('1. **[01:05] 类型体操基础**');
      expect(md).toContain('   条件类型的推断原理。');
      expect(md).toContain('2. **[04:05] 分布式条件类型**');
      expect(md).toContain('*由 BiliFlow (极速心流) 智能提炼*');
    });

    it('should handle summary without title gracefully', () => {
      const withoutTitle = { ...sampleSummary, title: '' };
      const md = formatSummaryAsMarkdown(withoutTitle);
      expect(md).toContain('### ⚡ AI 核心要点提炼');
    });

    it('should return empty string on null or undefined input', () => {
      expect(formatSummaryAsMarkdown(null as any)).toBe('');
      expect(formatSummaryAsMarkdown(undefined as any)).toBe('');
    });
  });

  describe('formatSummaryForComment', () => {
    it('should format a summary into Bilibili comment-friendly text with timestamps', () => {
      const comment = formatSummaryForComment(sampleSummary);
      expect(comment).toContain('【⚡ BiliFlow AI 视频亮点直达】');
      expect(comment).toContain('全片核心：系统讲解 TypeScript 高级类型与泛型设计模式。');
      expect(comment).toContain('1. 01:05 类型体操基础 - 条件类型的推断原理。');
      expect(comment).toContain('2. 04:05 分布式条件类型 - 联合类型触发分发的条件与修饰符。');
      expect(comment).toContain('(由 BiliFlow 极速心流生成)');
    });

    it('should return empty string on null or undefined input', () => {
      expect(formatSummaryForComment(null as any)).toBe('');
      expect(formatSummaryForComment(undefined as any)).toBe('');
    });
  });

  describe('current-view Markdown copy', () => {
    const subtitles = [
      { from: 65, to: 67, content: '第三句' },
      { from: 1.8, to: 3, content: '第一句' },
      { from: 3601, to: 3603, content: '小时级时间戳' },
      { from: 10, to: 11, content: '   ' },
    ];
    const comments: CommunityCommentItem[] = [
      {
        id: 'c1', author: '甲', content: ' 首条评论 ', likeCount: 12, replyCount: 2,
        publishedAt: 0, isPinned: true, isUpLiked: false,
        subReplies: [
          {
            id: 'r1', author: '乙', content: '第一条回复', likeCount: 3, replyCount: 1,
            publishedAt: 0, isPinned: false, isUpLiked: false,
            subReplies: [{
              id: 'r2', author: '丙', content: '嵌套回复', likeCount: 1, replyCount: 0,
              publishedAt: 0, isPinned: false, isUpLiked: false,
            }],
          },
          {
            id: 'r3', author: '丁', content: '第二条回复', likeCount: 0, replyCount: 0,
            publishedAt: 0, isPinned: false, isUpLiked: false,
          },
        ],
      },
      {
        id: 'c2', author: '戊', content: '第二条评论', likeCount: 5, replyCount: 0,
        publishedAt: 0, isPinned: false, isUpLiked: false,
      },
    ];
    const digest: CommunityDigest = {
      bvid: sampleSummary.bvid, cid: sampleSummary.cid, aid: '1', comments,
      danmaku: [], commentTotal: 2, danmakuSampleCount: 0, errors: {}, fetchedAt: 0,
    };
    const data: CurrentViewMarkdownData = {
      summary: sampleSummary, annotations: [], title: '测试视频', subtitles, communityDigest: digest,
    };

    it('copies only transcript text in timestamp order, without mutating input', () => {
      const md = formatCurrentViewAsMarkdown('transcript', data);
      expect(md).toBe('# 测试视频 · 全文字幕\n\n- [00:01] 第一句\n- [01:05] 第三句\n- [01:00:01] 小时级时间戳');
      expect(md).not.toContain('类型系统');
      expect(md).not.toContain('首条评论');
      expect(subtitles.map((item) => item.from)).toEqual([65, 1.8, 3601, 10]);
    });

    it('copies only community comments with author, likes, ordered nested replies', () => {
      const md = formatCurrentViewAsMarkdown('community', data);
      expect(md).toBe([
        '# 测试视频 · 社区精选评论', '',
        '- **甲** · 12 赞', '  首条评论',
        '  - **乙** · 3 赞', '    第一条回复',
        '    - **丙** · 1 赞', '      嵌套回复',
        '  - **丁** · 0 赞', '    第二条回复',
        '- **戊** · 5 赞', '  第二条评论',
      ].join('\n'));
      expect(md).not.toContain('AI 核心要点');
      expect(md).not.toContain('第三句');
    });

    it('preserves annotated summary behavior only in summary view', () => {
      const annotated = {
        ...data,
        annotations: [{
          id: 'a1', timestamp: 65, timestampStr: '01:05', type: 'insight' as const,
          content: '个人思考', highlightId: 1, createdAt: 0, updatedAt: 0,
        }],
      };
      const md = formatCurrentViewAsMarkdown('summary', annotated);
      expect(md).toContain('AI 精读与学习笔记');
      expect(md).toContain('个人思考');
      expect(md).toContain('条件类型的推断原理');
      expect(formatCurrentViewAsMarkdown('summary', data)).toBe(formatSummaryAsMarkdown(sampleSummary));
      expect(formatCurrentViewAsMarkdown('transcript', annotated)).not.toContain('个人思考');
      expect(formatCurrentViewAsMarkdown('community', annotated)).not.toContain('个人思考');
    });

    it('returns empty output for each empty current view even when other views have data', () => {
      expect(formatCurrentViewAsMarkdown('transcript', { ...data, subtitles: [] })).toBe('');
      expect(formatCurrentViewAsMarkdown('transcript', { ...data, subtitles: [{ from: 0, to: 1, content: ' ' }] })).toBe('');
      expect(formatCurrentViewAsMarkdown('community', { ...data, communityDigest: null })).toBe('');
      expect(formatCurrentViewAsMarkdown('community', { ...data, communityDigest: { ...digest, comments: [] } })).toBe('');
      expect(formatCurrentViewAsMarkdown('summary', { ...data, summary: null })).toBe('');
      expect(formatTranscriptAsMarkdown('视频', [])).toBe('');
      expect(formatCommunityAsMarkdown('视频', [])).toBe('');
    });
  });

  describe('copyTextToClipboard', () => {
    beforeEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('should call navigator.clipboard.writeText if available', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal('navigator', {
        clipboard: {
          writeText: writeTextMock,
        },
      });

      const res = await copyTextToClipboard('test content');
      expect(res).toBe(true);
      expect(writeTextMock).toHaveBeenCalledWith('test content');
    });

    it('should return false for empty string', async () => {
      const res = await copyTextToClipboard('');
      expect(res).toBe(false);
    });

    it('should return false when clipboard is unavailable and document is undefined', async () => {
      vi.stubGlobal('navigator', {});
      const res = await copyTextToClipboard('fallback test');
      expect(res).toBe(false);
    });
  });
});
