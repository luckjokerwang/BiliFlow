#!/usr/bin/env node

/**
 * BiliFlow 演示图生成器
 * 用法：npm run screenshots
 *
 * 通过 Vite 以服务端渲染方式挂载当前仓库真实的 React 组件
 * （ToggleSwitch / FeatureFlagsTab / HUDHeader / HudOverlay 子组件），
 * 再用本机 Chromium 对渲染页面截图。输出目录：assets/screenshots/
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { chromium } from 'playwright';
import { transformWithEsbuild } from 'vite';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'screenshots');

const WIDTH = 1440;
const HEIGHT = 900;
const SCALE = 2; // 高清 2x

let COMPONENT_CSS = '';

async function buildComponentCss() {
  const raw = fs.readFileSync(path.join(ROOT, 'src/entrypoints/content/style.css'), 'utf-8');
  const result = await postcss([
    tailwindcss({
      config: path.join(ROOT, 'tailwind.config.js'),
      content: [
        path.join(ROOT, 'src/components/**/*.{ts,tsx}'),
        path.join(ROOT, 'src/entrypoints/options/components/**/*.{ts,tsx}'),
        path.join(ROOT, 'src/entrypoints/content/components/**/*.{ts,tsx}'),
      ],
    }),
  ]).process(raw, { from: path.join(ROOT, 'src/entrypoints/content/style.css') });
  // :host 规则在普通页面无意义，移除以免覆盖 body 样式
  return result.css.replace(/:host\s*\{[^}]*\}/g, '');
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: Inter, -apple-system, BlinkMacSystemFont, 'HarmonyOS Sans SC',
      'PingFang SC', 'Microsoft YaHei UI', 'Noto Sans CJK SC', sans-serif;
    background: #0b1220;
    color: #e2e8f0;
    -webkit-font-smoothing: antialiased;
  }
  .stage { width: ${WIDTH}px; height: ${HEIGHT}px; position: relative; overflow: hidden; }
  .stage.light { background: #f5f7fa; color: #0f172a; }
  /* Bilibili-like player backdrop */
  .player {
    position: absolute; inset: 60px 40px auto 40px; height: 620px; border-radius: 18px;
    background:
      radial-gradient(ellipse at 28% 30%, rgba(0,174,236,0.35), transparent 55%),
      radial-gradient(ellipse at 75% 70%, rgba(251,114,153,0.28), transparent 55%),
      linear-gradient(135deg, #1e2b46 0%, #101a2e 55%, #0a1020 100%);
    border: 1px solid rgba(148,163,184,0.2);
    box-shadow: 0 24px 60px rgba(0,0,0,0.45);
    overflow: hidden;
  }
  .stage.light .player {
    background:
      radial-gradient(ellipse at 28% 30%, rgba(0,174,236,0.22), transparent 55%),
      radial-gradient(ellipse at 75% 70%, rgba(251,114,153,0.2), transparent 55%),
      linear-gradient(135deg, #e6edf7 0%, #dbe6f5 55%, #cfd9ea 100%);
    border-color: rgba(100,116,139,0.25);
    box-shadow: 0 20px 45px rgba(15,23,42,0.18);
  }
  .player::before {
    content: ''; position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .brand { position: absolute; left: 70px; top: 92px; display: flex; align-items: center; gap: 12px; }
  .brand-badge {
    width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center;
    background: linear-gradient(135deg, #0ea5e9, #22d3ee); color: white; font-size: 22px;
    box-shadow: 0 8px 24px rgba(14,165,233,0.4);
  }
  .brand-title { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
  .brand-sub { font-size: 12px; opacity: 0.62; margin-top: 3px; }
  .video-title { position: absolute; left: 70px; top: 160px; font-size: 34px; font-weight: 800; letter-spacing: -0.03em; }
  .video-meta { position: absolute; left: 70px; top: 210px; font-size: 14px; opacity: 0.62; }
  .stage.light .video-title { color: #0f172a; }
  .stage.light .video-meta { color: #475569; }
  /* Native progress bar */
  .progress-wrap { position: absolute; left: 70px; right: 430px; bottom: 56px; }
  .progress-track {
    position: relative; height: 5px; border-radius: 999px;
    background: rgba(148,163,184,0.4);
  }
  .progress-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 46%; border-radius: 999px; background: #38bdf8; }
  .progress-marker {
    position: absolute; top: -5px; width: 4px; height: 15px; border-radius: 999px;
    background: #7dd3fc; box-shadow: 0 0 12px 2px rgba(56,189,248,0.9);
  }
  .progress-thumb {
    position: absolute; left: 46%; top: -5px; width: 16px; height: 16px; border-radius: 50%;
    background: #fff; border: 3px solid #38bdf8; transform: translateX(-50%);
    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
  }
  /* Hover AI card */
  .hover-card {
    position: absolute; right: 48px; bottom: 120px; width: 300px; padding: 14px 16px;
    border-radius: 14px; background: rgba(15,23,42,0.96); border: 1px solid rgba(56,189,248,0.35);
    box-shadow: 0 18px 42px rgba(0,0,0,0.5);
  }
  .hover-card-title { font-size: 12px; font-weight: 800; color: #7dd3fc; margin-bottom: 8px; }
  .hover-card-row { display: flex; gap: 8px; align-items: baseline; font-size: 12px; line-height: 1.6; color: #e2e8f0; }
  .hover-card-row b { color: #38bdf8; font-family: ui-monospace, monospace; font-size: 11px; }
  .stage.light .hover-card { background: rgba(255,255,255,0.97); border-color: rgba(14,165,233,0.4); }
  .stage.light .hover-card-row { color: #1e293b; }
  /* HUD panel */
  .hud {
    position: absolute; right: 40px; top: 92px; width: 372px;
    border-radius: 18px; background: rgba(15,23,42,0.95); border: 1px solid rgba(100,116,139,0.5);
    box-shadow: 0 24px 60px rgba(0,0,0,0.55); overflow: hidden; backdrop-filter: blur(16px);
  }
  .hud-head { padding: 12px 14px 8px; border-bottom: 1px solid rgba(100,116,139,0.25); }
  .hud-tabs { display: flex; gap: 6px; padding: 9px 12px; }
  .hud-tab { flex: 1; text-align: center; font-size: 11px; font-weight: 700; padding: 7px 4px; border-radius: 8px; color: #94a3b8; background: rgba(51,65,85,0.5); }
  .hud-tab.active { background: #0ea5e9; color: white; }
  .stage.light .hud-tab { background: #f1f5f9; color: #64748b; }
  .hud-body { padding: 8px 14px 16px; }
  .hud-item { padding: 10px; border-radius: 10px; margin-top: 8px; border: 1px solid transparent; }
  .hud-item.active { background: rgba(14,165,233,0.12); border-color: rgba(14,165,233,0.4); }
  .hud-time { font-family: ui-monospace, monospace; color: #38bdf8; font-size: 13px; font-weight: 700; }
  .hud-title { font-size: 16px; font-weight: 700; margin-top: 6px; }
  .hud-desc { font-size: 13px; opacity: 0.65; margin-top: 8px; line-height: 1.6; }
  .stage.light .hud-title { color: #0f172a; }
  .stage.light .hud-desc { color: #475569; }
  /* Section cards */
  .section { padding: 28px 32px; border-radius: 18px; border: 1px solid rgba(100,116,139,0.3); background: rgba(17,26,46,0.94); }
  .stage.light .section { background: #fff; border-color: #dbe3ee; }
  .section-title { font-size: 20px; font-weight: 800; margin-bottom: 6px; }
  .section-sub { font-size: 12px; opacity: 0.6; }
  .stage.light .section-title { color: #0f172a; }
  .stage.light .section-sub { color: #475569; }
  .section-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
  .section-icon { width: 30px; height: 30px; border-radius: 8px; background: rgba(14,165,233,0.2); color: #38bdf8; display: grid; place-items: center; }
  .callout { display: flex; gap: 10px; align-items: center; font-size: 13px; font-weight: 700; color: #7dd3fc; }
  .stage.light .callout { color: #0284c7; }
  /* Popup mock */
  .popup {
    position: absolute; width: 380px; padding: 18px; border-radius: 18px;
    background: #0f172a; border: 1px solid rgba(100,116,139,0.45);
    box-shadow: 0 24px 60px rgba(0,0,0,0.55);
  }
  .popup.light { background: #fff; border-color: #cbd5e1; box-shadow: 0 20px 45px rgba(15,23,42,0.18); color: #0f172a; }
  .popup-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 12px; border-bottom: 1px solid rgba(100,116,139,0.3); }
  .popup-title { font-size: 16px; font-weight: 800; }
  .popup-version { font-family: ui-monospace, monospace; font-size: 11px; color: #38bdf8; background: rgba(14,165,233,0.15); padding: 2px 6px; border-radius: 999px; }
  .popup-row { display: flex; align-items: center; gap: 8px; padding: 10px; border-radius: 10px; margin-top: 8px; border: 1px solid rgba(100,116,139,0.35); font-size: 12px; }
  .popup-row.on { border-color: rgba(14,165,233,0.5); background: rgba(14,165,233,0.1); }
  .popup-pill { font-size: 10px; font-weight: 700; border-radius: 999px; padding: 2px 7px; background: rgba(14,165,233,0.18); color: #7dd3fc; }
  .popup-pill.off { background: rgba(100,116,139,0.2); color: #94a3b8; }
  .switch { margin-left: auto; width: 34px; height: 20px; border-radius: 999px; background: #0ea5e9; position: relative; }
  .switch.off { background: #475569; }
  .switch::after { content: ''; position: absolute; width: 14px; height: 14px; border-radius: 50%; background: white; top: 3px; left: 17px; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  .switch.off::after { left: 3px; }
  .popup-status { display: flex; align-items: center; gap: 8px; padding: 10px; border-radius: 10px; margin-top: 12px; font-size: 12px; font-weight: 700; color: #6ee7b7; background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.35); }
  .popup.light .popup-status { color: #047857; background: #ecfdf5; border-color: #a7f3d0; }
  .popup-context { font-size: 10px; font-weight: 700; color: #6ee7b7; }
  .stage.light .popup-context { color: #059669; }
  .footer-note { position: absolute; left: 40px; bottom: 24px; font-size: 12px; opacity: 0.6; }
  .footer-note.safe { bottom: 20px; right: 40px; text-align: right; }
`;

function layout(title, theme, body) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${COMPONENT_CSS}</style><style>${CSS}</style></head><body><div class="stage ${theme}">${body}</div></body></html>`;
}

const TARGETS = [
  {
    name: 'screenshot-hero-1440x900.png',
    title: 'BiliFlow v2.5.0 · 三视图 HUD 全景',
    html: (ctx) => {
      const header = renderToString(
        React.createElement(ctx.HUDHeader, {
          settings: ctx.DEFAULT_SETTINGS,
          isDark: true,
          loading: false,
          hasSummary: true,
          viewMode: 'summary',
          onViewModeChange: () => {},
          onRefresh: () => {},
          onOpenOptions: () => {},
          onClose: () => {},
          onToggleHelp: () => {},
          onCopyMarkdown: () => {},
          onExportToBiliNote: () => {},
        })
      );
      const body = `
        <div class="player">
          <div class="brand"><div class="brand-badge">⚡</div><div><div class="brand-title">BiliFlow</div><div class="brand-sub">键盘流 AI 观影助手</div></div></div>
          <div class="video-title">三视图 HUD · 进度条发光打点 · 并排 AI 卡片</div>
          <div class="video-meta">BV1xx411c7mD · 22:10 · 1080P 高清</div>
          <div class="progress-wrap"><div class="progress-track">
            <div class="progress-fill"></div>
            ${[12, 28, 46, 63, 82].map((l) => `<div class="progress-marker" style="left:${l}%"></div>`).join('')}
            <div class="progress-thumb"></div>
          </div></div>
        </div>
        <div class="hover-card">
          <div class="hover-card-title">✦ AI 要点 · 02:36</div>
          <div class="hover-card-row"><b>01</b><span>核心论点：三个判断依据</span></div>
          <div class="hover-card-row"><b>02</b><span>术语表：注意力机制的本质</span></div>
          <div class="hover-card-row"><b>03</b><span>可执行收获：如何应用到学习</span></div>
        </div>
        <div class="hud">${header}<div class="hud-body">
          <div class="hud-item active"><div class="hud-time">02:36</div><div class="hud-title">关键转折：三个判断依据</div><div class="hud-desc">作者从语境、证据与反例三个角度推导结论。</div></div>
          <div class="hud-item"><div class="hud-time">08:12</div><div class="hud-title">术语澄清：注意力机制</div><div class="hud-desc">用生活化类比解释模型如何分配权重。</div></div>
          <div class="hud-item"><div class="hud-time">15:40</div><div class="hud-title">行动建议：建立反馈闭环</div><div class="hud-desc">把抽象结论转化为可执行的下一步。</div></div>
        </div></div>
        <div class="footer-note">真实 React 组件渲染 · v2.5.0</div>`;
      return layout('BiliFlow 首屏主图', 'dark', body);
    },
  },
  {
    name: 'screenshot-timeline-hover-1440x900.png',
    title: '进度条高能锚点 + 并排 AI 卡片特写',
    html: (ctx) => {
      const preview = renderToString(
        React.createElement(ctx.TimelinePreview, {
          isDark: true,
          showMarkers: true,
          showHoverCard: true,
        })
      );
      const body = `
        <div class="player" style="inset: 80px 40px auto 40px; height: 420px;">
          <div class="video-title" style="top: 60px; font-size: 28px;">进度条高能锚点 · 悬停即览</div>
          <div class="video-meta" style="top: 108px;">亮蓝微条标注高能时间戳，点击直达</div>
          <div class="progress-wrap" style="bottom: 70px; right: 40px;"><div class="progress-track">
            <div class="progress-fill"></div>
            ${[12, 28, 46, 63, 82].map((l) => `<div class="progress-marker" style="left:${l}%"></div>`).join('')}
            <div class="progress-thumb" style="left:46%"></div>
          </div></div>
          <div class="hover-card" style="bottom: 118px; right: 60px;">
            <div class="hover-card-title">✦ AI 要点 · 02:36</div>
            <div class="hover-card-row"><b>01</b><span>核心论点：三个判断依据</span></div>
            <div class="hover-card-row"><b>02</b><span>术语表：注意力机制的本质</span></div>
            <div class="hover-card-row"><b>03</b><span>可执行收获：如何应用到学习</span></div>
          </div>
        </div>
        <div style="position:absolute; left:40px; right:40px; top:540px;">${preview}</div>
        <div class="footer-note">进度条打点与并排卡片可独立开关 · 实时生效</div>`;
      return layout('进度条特写', 'dark', body);
    },
  },
  {
    name: 'screenshot-three-views-1440x900.png',
    title: 'HUD 三视图对比',
    html: (ctx) => {
      const header = renderToString(
        React.createElement(ctx.HUDHeader, {
          settings: ctx.DEFAULT_SETTINGS,
          isDark: false,
          loading: false,
          hasSummary: true,
          viewMode: 'summary',
          onViewModeChange: () => {},
          onRefresh: () => {},
          onOpenOptions: () => {},
          onClose: () => {},
          onToggleHelp: () => {},
        })
      );
      const views = [
        {
          title: 'AI 精读要点',
          tag: '⚡',
          rows: [
            ['02:36', '关键转折：三个判断依据', '结构化提炼核心观点与术语表'],
            ['08:12', '术语澄清：注意力机制', '展开可查看原文字幕依据'],
            ['15:40', '行动建议：建立反馈闭环', '提炼可执行收获'],
          ],
        },
        {
          title: '全文字幕心流',
          tag: '📜',
          rows: [
            ['02:36', '我们先看第一个判断依据', '逐句浏览 · 播放跟随'],
            ['03:10', '这里其实有一个关键前提', '按 / 搜索 · 点击跳转'],
            ['04:02', '所以结论并不是凭空来的', '完整转写不遗漏'],
          ],
        },
        {
          title: '社区精选',
          tag: '💬',
          rows: [
            ['05:20', '高赞评论：这段讲得太透了', '不调用 LLM · 零 Token'],
            ['09:45', '高能弹幕：这里封神', '本地规则聚合'],
            ['14:08', '楼中楼补充：原文出处', '时间戳可点击直达'],
          ],
        },
      ];
      const columns = views
        .map(
          (v, i) => `
          <div class="section" style="flex:1; padding:26px; min-height:560px;">
            <div class="section-head"><span class="section-icon">${v.tag}</span><div><div class="section-title" style="font-size:16px;">${v.title}</div><div class="section-sub">[ / ] 循环切换视图</div></div></div>
            ${v.rows
              .map(
                (r, j) => `<div class="hud-item ${i === 0 && j === 0 ? 'active' : ''}" style="padding:16px; margin-top:14px;">
                  <div class="hud-time">${r[0]}</div><div class="hud-title">${r[1]}</div><div class="hud-desc">${r[2]}</div>
                </div>`
              )
              .join('')}
          </div>`
        )
        .join('');
      const body = `
        <div style="display:flex; align-items:flex-start; justify-content:space-between; padding:40px 40px 26px; gap:24px;">
          <div>
            <div style="font-size:34px;font-weight:800;color:#0f172a;">HUD 三视图 · 同一视频，三种读法</div>
            <div style="font-size:13px;color:#475569;margin-top:6px;">要点 / 字幕 / 社区，按键即时切换，不打断观影</div>
          </div>
          <div style="width:372px; transform:scale(0.62); transform-origin:top right; flex-shrink:0;">${header}</div>
        </div>
        <div style="display:flex; gap:16px; padding:0 40px;">${columns}</div>
        <div class="footer-note safe" style="color:#475569;">不填 API Key 也能先用「全文字幕」与「社区精选」</div>`;
      return layout('三视图对比', 'light', body);
    },
  },
  {
    name: 'screenshot-popup-settings-1440x900.png',
    title: 'Popup 快捷控制与设置中心实时预览',
    html: (ctx) => {
      const timeline = renderToString(
        React.createElement(ctx.TimelinePreview, {
          isDark: false,
          showMarkers: true,
          showHoverCard: true,
        })
      );
      const hudPreview = renderToString(
        React.createElement(ctx.HudShapePreview, {
          isDark: false,
          defaultHudOpen: true,
          showClosedLauncher: true,
        })
      );
      const realToggles = [
        React.createElement(ctx.ToggleSwitch, {
          key: 'markers',
          label: '进度条高能亮点打点',
          description: '亮蓝微条标注高能时间戳',
          checked: true,
          isDark: false,
          onChange: () => {},
        }),
        React.createElement(ctx.ToggleSwitch, {
          key: 'hover',
          label: '鼠标划过展示并排 AI 卡片',
          description: '与原生缩略图并排展示要点',
          checked: true,
          isDark: false,
          onChange: () => {},
        }),
      ].map((el) => renderToString(el)).join('');
      const body = `
        <div class="popup light" style="left:48px; top:90px; width:420px;">
          <div class="popup-header"><div class="popup-title">⚡ BiliFlow <span class="popup-version">v2.5.0</span></div><span class="popup-context">当前视频页实时热更新</span></div>
          <div style="margin-top:14px;font-size:12px;opacity:0.7;">快捷开关</div>
          <div class="popup-row on"><span>自动提炼</span><span class="popup-pill">已开启</span><span class="switch"></span></div>
          <div class="popup-row on"><span>进度打点</span><span class="popup-pill">已开启</span><span class="switch"></span></div>
          <div class="popup-row"><span>悬浮卡片</span><span class="popup-pill off">已关闭</span><span class="switch off"></span></div>
          <div class="popup-status">✓ 已关闭悬浮卡片（当前视频页已同步）</div>
        </div>
        <div style="position:absolute; right:48px; top:90px; width:820px; bottom:90px;">
          <div class="section" style="background:#fff;border-color:#dbe3ee; height:100%; display:flex; flex-direction:column; justify-content:center;">
            <div class="section-head"><span class="section-icon">◎</span><div><div class="section-title" style="color:#0f172a;">设置中心 · 实时效果预览</div><div class="section-sub">每个开关都有状态胶囊与生效时机提示</div></div></div>
            ${realToggles}
            <div style="height:20px"></div>
            ${timeline}
            <div style="height:24px"></div>
            ${hudPreview}
          </div>
        </div>
        <div class="footer-note" style="color:#475569;">Soft Paper 浅色 · 深色暗夜双主题</div>`;
      return layout('Popup 与设置中心', 'light', body);
    },
  },
];

async function renderScene(target, ctx) {
  const html = target.html(ctx);
  const tempPage = path.join(ROOT, `.wxt`, `screenshot-${target.name}.html`);
  fs.mkdirSync(path.dirname(tempPage), { recursive: true });
  fs.writeFileSync(tempPage, html, 'utf-8');
  return tempPage;
}

async function main() {
  COMPONENT_CSS = await buildComponentCss();
  const vite = await createServer({
    root: ROOT,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });

  let browser;
  try {
    // 真实 React 组件经 Vite SSR 加载；截图页面只消费渲染产物。
    const modules = await Promise.all([
      vite.ssrLoadModule('/src/components/common/ToggleSwitch.tsx'),
      vite.ssrLoadModule('/src/entrypoints/options/components/FeatureFlagsTab.tsx'),
      vite.ssrLoadModule('/src/entrypoints/content/components/HUDHeader.tsx'),
      vite.ssrLoadModule('/src/constants/index.ts'),
    ]);
    const ctx = {
      ToggleSwitch: modules[0].ToggleSwitch,
      TimelinePreview: modules[1].TimelinePreview,
      HudShapePreview: modules[1].HudShapePreview,
      HUDHeader: modules[2].HUDHeader,
      DEFAULT_SETTINGS: modules[3].DEFAULT_SETTINGS,
    };

    const executablePath =
      process.env.BILIFLOW_CHROME ||
      (fs.existsSync('/usr/bin/google-chrome-stable')
        ? '/usr/bin/google-chrome-stable'
        : undefined);
    browser = await chromium.launch({
      headless: true,
      executablePath,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });

    for (const target of TARGETS) {
      const tempPage = await renderScene(target, ctx);
      const page = await browser.newPage({
        viewport: { width: WIDTH, height: HEIGHT },
        deviceScaleFactor: SCALE,
      });
      await page.goto(`file://${tempPage}`, { waitUntil: 'load' });
      await page.waitForTimeout(220); // wait for fonts/paint
      const output = path.join(OUT, target.name);
      await page.screenshot({ path: output });
      await page.close();
      fs.unlinkSync(tempPage);
      console.log(`[BiliFlow] generated ${path.relative(ROOT, output)}`);
    }
  } finally {
    await browser?.close();
    await vite.close();
  }
}

main().catch((err) => {
  console.error('[BiliFlow] screenshot generation failed:', err);
  process.exit(1);
});
