# ⚡ BiliFlow（极速心流）— Firefox Add-ons (AMO) 上架资料

> 功能描述来源：`STORE_COPY.md` → 「详细描述（中文）」。本文件只保留 AMO 特有字段与发布说明，功能变化请先改 `STORE_COPY.md`，再同步此处。

---

## 基本信息

- **扩展名称**：BiliFlow - 极速心流 B站视频总结与键盘导航
- **短描述（≤ 132 字符）**：无需鼠标、不占屏幕，快捷键呼出 HUD；要点 / 字幕 / 社区三视图 + 进度条打点，毫秒级直达 B 站视频核心内容。
- **分类**：生产力（Productivity）/ 辅助功能（Accessibility）
- **主页 URL**：https://github.com/luckjokerwang/BiliFlow
- **支持 URL**：https://github.com/luckjokerwang/BiliFlow/issues
- **隐私政策 URL**：https://github.com/luckjokerwang/BiliFlow#-隐私与安全承诺-privacy--security
- **商店页面**：https://addons.mozilla.org/zh-CN/firefox/addon/biliflow/
- **最低 Firefox 版本**：109.0（manifest `strict_min_version`）
- **数据收集声明**：`data_collection_permissions.required = ["none"]` — 不收集任何数据。

---

## 详细描述（直接粘贴到 AMO 后台）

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

## 搜索关键词

`Bilibili, B站, AI视频总结, 键盘流, 快捷键, HUD, 进度条打点, 全文字幕, 社区精选, B站笔记, DeepSeek, Gemini, 效率工具, 学习工具, 视频笔记`

---

## 隐私与数据声明（AMO 审核用）

- **不收集数据**：无分析、无遥测、无浏览历史收集。
- **本地存储**：API Key、用户设置与总结缓存存储在 `browser.storage.local`。
- **外部传输**：字幕与总结文本仅从浏览器后台发往用户主动配置的大模型端点；扩展本身没有开发者控制的服务器。
- **网络权限**：因支持任意自定义 OpenAI 兼容服务商（BYOK），声明 `http/https` 通配 host 权限。请求仅发生在用户配置服务商之后。

---

## 发布说明

AMO 的 `release-note` 由 `.github/workflows/publish-firefox.yml` 自动从 `CHANGELOG.md` 对应版本段落提取，无需在 AMO 后台手写。完整历史见 [`CHANGELOG.md`](CHANGELOG.md)。
