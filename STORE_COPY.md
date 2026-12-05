# BiliFlow 商店文案事实源

本文件是所有应用商店描述的**单一事实源**。Chrome / Edge / Firefox 商店文案都从这里取内容，请勿在各商店文件里各写一套功能描述。

- 中文详细描述 → `CHROMEWEBSTORE.md` 与 `FIREFOX_STORE_LISTING.md` 的「详细描述」
- 中英双语详细描述 → `EDGE_STORE_LISTING.md`
- 更新日志 → `CHANGELOG.md`（不是本文件）

功能变化后：先改本文件，再同步到各商店文件。版本号由 `scripts/bump-version.mjs` 管理，本文件不写死版本号。

---

## 短描述（中文，≤ 132 字符）

无需鼠标、不占屏幕，快捷键呼出 HUD；要点 / 字幕 / 社区三视图 + 进度条打点，毫秒级直达 B 站视频核心内容。

## 短描述（English, ≤ 132 chars）

No mouse, no clutter. Keyboard-first HUD with summary, transcript and community views, timeline markers, and instant jumping on Bilibili.

---

## 详细描述（中文）

⚡ **BiliFlow（极速心流）—— 为“沉浸观影与高效学习”而生的 B 站 AI 视频总结与键盘导航助手**

厌倦了笨重侧边栏挤占 40% 屏幕、反复鼠标点击、长篇大论打断观影的体验吗？BiliFlow 采用半透明 HUD（Heads-Up Display）与全键盘交互流，让你双手不离开键盘，核心干货一触即达。

### ✨ 核心功能

**⌨️ 全键盘极速流**
- `Alt + S` 一键呼出 / 收起 HUD（快捷键可自定义），`Esc` 瞬间退场；
- 数字键 `1`~`9` 毫秒级直达对应亮点时间戳，`J` / `K` 在节点间巡航；
- `[` / `]` 切换视图，`↑` / `↓` 平滑滚动，`/` 搜索字幕，`O` 展开字幕依据；
- HUD 关闭时，J/K/O 与数字键完全让渡给 B 站原生播放器；评论区或弹幕打字时自动屏蔽快捷键。

**📖 HUD 三视图**
- **AI 精读要点**：结构化提炼核心观点、术语表与可执行收获，可展开查看原文字幕依据；
- **全文字幕心流**：逐句浏览完整转写，播放跟随、点击跳转与搜索一应俱全；
- **社区精选**：本地规则聚合高赞评论与高能弹幕，时间戳可点击直达，全程不调用 LLM、不消耗 Token。

**⏱️ 原生进度条发光打点**
- 亮点时间戳映射为 B 站原生进度条锚点，悬停预览、点击精准 Seek，无需打开面板。

**📝 原生笔记闭环**
- 要点先进入本地队列，笔记抽屉未打开也不丢失，抽屉出现后自动回放注入；
- `Alt + N` 一键截图并插入原生时间戳，`Alt + C` 复制 Markdown 总结。

**🎬 全场景覆盖**
- 普通视频、多 P 合集、番剧 / 国创 / 纪录片 / 电视剧、媒体列表全支持；
- 主世界桥接技术实现 SPA 切集无感响应；按章节续播，记住每个亮点的播放位置。

**🤖 多模型与智能容灾**
- 内置 DeepSeek、Google Gemini、SiliconFlow、OpenAI、SenseNova（商汤）、Moonshot AI（Kimi）、智谱 GLM、本地 Ollama、OpenRouter；
- 主用模型限流 / 余额不足 / 超时时自动遍历其他已配置厂商重试；
- 长视频均匀下采样 + 并发 Map 阶段，1~3 小时视频也能严格控制 Token 预算。

**🔒 隐私优先（BYOK）**
- 支持任意自定义 OpenAI 兼容服务商；所有 API Key、配置与总结缓存只保存在浏览器本地；
- 没有任何开发者服务器，字幕与总结文本只发往你主动配置的大模型端点。

### 🚀 快速上手

1. 安装 BiliFlow；
2. 打开设置页，填入你自己的大模型 API Key（支持 DeepSeek、Gemini 等主流服务商；无 Key 也可体验社区精选）；
3. 打开任意 B 站视频页，按 `Alt + S` 开启极速心流体验。

---

## Detailed Description (English)

⚡ **BiliFlow — the keyboard-first AI video summary and navigation companion for Bilibili.**

Tired of clunky sidebars taking up 40% of your screen, repetitive mouse clicks, and long walls of text that break your viewing flow? BiliFlow uses a translucent HUD and a pure keyboard workflow so your hands never leave the keyboard.

### ✨ Key Features

**⌨️ Keyboard-First Flow**
- `Alt + S` toggles the HUD (customizable), `Esc` dismisses it instantly;
- Number keys `1`~`9` jump to highlights, `J` / `K` cruise between nodes;
- `[` / `]` switch views, `↑` / `↓` scroll smoothly, `/` searches the transcript, `O` expands subtitle evidence;
- With the HUD closed, native Bilibili shortcuts stay untouched; typing in comments or danmaku never triggers hotkeys.

**📖 Three HUD Views**
- **AI Highlights**: structured insights, glossary, and actionable takeaways with expandable subtitle evidence;
- **Full Transcript**: browse the complete transcript with playback following, click-to-seek and search;
- **Community Picks**: local aggregation of top comments and high-energy danmaku with clickable timestamps — no LLM calls, no token cost.

**⏱️ Native Timeline Markers**
- Highlights are projected onto Bilibili's native progress bar as glowing anchors; hover to preview, click to seek.

**📝 Native Note Workflow**
- A local-first queue keeps your notes even before the note drawer opens, then replays them automatically;
- `Alt + N` captures a screenshot with a native timestamp; `Alt + C` copies the summary as Markdown.

**🎬 Full Scene Coverage**
- Regular videos, multi-part series, Bangumi, anime, documentaries, TV shows, and media lists;
- Main-world bridge for instant SPA route switching; per-chapter playback position memory.

**🤖 Multi-Provider & Failover**
- Built-in support for DeepSeek, Gemini, SiliconFlow, OpenAI, SenseNova, Kimi, Zhipu GLM, local Ollama, and OpenRouter;
- Automatic failover across all configured providers on rate limits, insufficient balance, or timeouts;
- Uniform downsampling and concurrent map stage keep prompts within budget even for 1–3 hour videos.

**🔒 Privacy First (BYOK)**
- Any custom OpenAI-compatible endpoint is supported; API keys, settings, and summary caches stay strictly local;
- No developer server. Transcript and summary text are sent only to the provider you configure.

### 🚀 Getting Started

1. Install BiliFlow;
2. Open settings and enter your own LLM API key (DeepSeek, Gemini, etc. — community picks work without a key);
3. Open any Bilibili video and press `Alt + S`.

---

## 搜索关键词

`Bilibili, B站, AI视频总结, 键盘流, 快捷键, HUD, 进度条打点, 全文字幕, 社区精选, B站笔记, DeepSeek, Gemini, 效率工具, 学习工具, 视频笔记`
