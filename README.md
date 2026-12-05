<div align="center">

<img src="public/icons/icon-128.png" alt="BiliFlow Logo" width="112" height="112" />

# ⚡ BiliFlow (极速心流)

### 无需鼠标、不占屏幕 · 键盘流一键呼出 HUD，直达亮点的 B 站 AI 助手

[![Version](https://img.shields.io/badge/version-2.5.0-00AEEC.svg?style=flat-square)](https://github.com/luckjokerwang/BiliFlow/releases)
[![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-blue.svg?style=flat-square)](https://developer.chrome.com/docs/extensions/mv3/)
[![Firefox Add-on](https://img.shields.io/badge/Firefox-AMO%20Available-orange.svg?style=flat-square)](https://addons.mozilla.org/zh-CN/firefox/addon/biliflow/)
[![License](https://img.shields.io/badge/license-MIT-emerald.svg?style=flat-square)](LICENSE)

[安装](#-安装与使用指南) · [核心功能](#-核心功能特性) · [快捷键速查](#-键盘流全景速查) · [更新日志](CHANGELOG.md) · [本地开发](#-本地开发与构建) · [隐私安全](#-隐私与安全承诺-privacy--security)

</div>

---

![BiliFlow v2.5.0 首屏：三视图 HUD、进度条发光打点与并排 AI 卡片](assets/screenshots/screenshot-hero-1440x900.png)

## 🎯 3 秒看懂：为什么是 BiliFlow？

传统视频总结扩展用侧边栏挤占 40% 屏幕、强迫鼠标反复点击、生成长篇大论打断观影。BiliFlow 把总结做成 **半透明 HUD + 全键盘交互流**：

- **不挡画面**：`Alt + S` 呼出，`Esc` 退场，关掉时所有原生按键还给 B 站播放器。
- **不找重点**：数字键 `1`~`9` 直达亮点；进度条亮蓝打点悬停即看 AI 要点。
- **不用 Key 也能先用**：**全文字幕心流**与**社区精选**全部本地生成，不调用 LLM、不消耗 Token；填 Key 后才解锁 AI 精读要点。
- **数据只在本地**：BYOK 模式，API Key、配置、总结缓存只存浏览器 `storage.local`，无开发者服务器中转。

---

## ✨ 核心功能特性

### 1. ⌨️ 全键盘流精准导航与无感防冲突

- **全局唤起**：默认 `Alt + S`（支持自定义录制，如 `Alt + F`、`Ctrl + Shift + S`）；
- **亮点直达**：按数字键 `1`~`9`，毫秒级跳跃至该亮点开始的画面；
- **上下翻阅**：`J` / `K` 切换上一个 / 下一个亮点，`↑` / `↓` 平滑滚动当前视图；
- **闪电退场**：按 `Esc` 立即隐藏浮层；首次收起会闪现不遮挡观影的轻提示，按快捷键随时唤回；
- **输入框保护**：在评论区或弹幕打字时自动屏蔽快捷键，避免误触。

### 2. 📖 HUD 三视图：要点 / 字幕 / 社区

![HUD 三视图：AI 精读要点、全文字幕心流、社区精选](assets/screenshots/screenshot-three-views-1440x900.png)

- **AI 精读要点**：结构化提炼核心观点、术语表与可执行收获，支持展开查看对应的原文字幕依据；
- **全文字幕心流**：逐句浏览完整转写，`/` 聚焦搜索框，播放自动跟随并可点击任意字幕跳转；
- **社区精选**：本地规则聚合高赞评论与高能弹幕，时间戳可点击直达；**不填 API Key 也能用，全程不调用 LLM、不消耗 Token**；
- **无缝切换**：`[` / `]` 循环切换视图，输入框内保留原生按键行为。

### 3. ⏱️ B 站播放器原生时间轴发光打点

![进度条高能锚点与并排悬浮 AI 卡片](assets/screenshots/screenshot-timeline-hover-1440x900.png)

- **智能锚点投影**：AI 提炼的亮点时间戳按视频总时长映射为进度条发光锚点；
- **悬停预览气泡**：鼠标移到打点上，与 B 站原生缩略图并排浮现 AI 要点卡片；
- **独立开关**：打点与悬浮卡片可分别开关，设置中心提供实时效果预览；
- **点击精准跳播**：点击打点直接调用底层播放器 Seek，无需打开完整 HUD。

### 4. 📝 原生笔记闭环与一键截图

- **本地优先队列**：笔记抽屉未打开时先排队保存要点，抽屉出现后自动回放注入，避免失败与数据丢失；
- **时间戳直录**：自动唤起 B 站笔记、插入原生时间戳并抓取当前画面截图（`Alt + N`）；
- **Markdown 导出**：`Alt + C` 将当前总结与感悟复制为 Markdown 文本；
- **就地微反馈**：复制、导入笔记、刷新后按钮自身显示 1.5 秒绿色成功态，即使关闭全局 Toast 也能确认操作成功。

### 5. 🎬 全场景覆盖与 0ms SPA 路由切换

- **全站路由覆盖**：普通视频、多 P 合集、番剧 / 纪录片 / 国创 / 电视剧、媒体列表；
- **原生播放器兼容**：兼容 `<bwp-video>` 与 HEVC / Dash 硬件加速解码；
- **主世界桥接技术**：实时拦截 B 站 SPA 路由切换，切集或切视频无感响应；
- **章节续播**：点击亮点后恢复该章节上次的播放位置，按 `bvid + cid + 亮点 ID` 隔离，多 P 互不干扰。

### 6. 🤖 多模型支持与智能容灾

- **内置 9 大主流厂商**：DeepSeek、SenseNova（商汤日日新）、Google Gemini、SiliconFlow、OpenAI、Moonshot AI（Kimi）、智谱 GLM、Ollama（本地私有）、OpenRouter；
- **纯净模型池**：从服务商 `/v1/models` 一键拉取，仅保留勾选的精选模型；
- **任意自定义厂商**：自由配置私有 ID、名称、Base URL 与 API Key；
- **瀑布式故障转移**：主用模型遭遇限流（429）、余额不足（402）或超时时自动遍历其他已配置厂商重试，并在 HUD 标记当前备用模型；
- **长视频保护**：字幕均匀下采样 + 并发 Map 阶段，严格控制 Prompt 预算，1~3 小时视频全片脉络不丢失。

### 7. 🎛️ 快捷开关与设置中心实时预览

![Popup 快捷控制与设置中心实时预览](assets/screenshots/screenshot-popup-settings-1440x900.png)

- **Popup 快捷开关**：自动提炼、进度打点、悬浮卡片改为带图标、状态胶囊和滑块的交互行，点击立即反馈生效时机；
- **标签页上下文感知**：在 B 站视频页提示“当前视频页实时热更新”，否则提示“将在打开 B 站视频时生效”；
- **设置页实时预览**：开关旁直接演示进度条打点、并排 AI 卡片、HUD 展开与心流入口的显隐变化；
- **双主题**：Soft Paper 护眼暖白与深邃暗夜，开关与卡片均有清晰对比度。

---

## ⌨️ 键盘流全景速查

| 按键 | 动作 | 说明 |
| :--- | :--- | :--- |
| `Alt + S`（默认） | **唤起 / 隐藏 HUD** | 可在设置中录制任意快捷键 |
| `1` ~ `9` | **秒级直达亮点** | 跳转到对应提炼节点的精确起播时间戳 |
| `J` / `K` | **下一个 / 上一个亮点** | 在核心观点之间快速轮转 |
| `↑` / `↓` | **平滑滚动当前视图** | HUD 展开时阻止播放器调节音量 |
| `[` / `]` | **上一个 / 下一个视图** | 要点 → 字幕 → 社区循环切换 |
| `/` | **搜索全文字幕** | 在全文字幕视图聚焦搜索框 |
| `O` | **展开 / 收起字幕依据** | 查看当前亮点对应的原文字幕 |
| `Alt + N` | **截图并记入笔记** | 插入时间戳 + 当前画面截图 |
| `Alt + C` | **复制 Markdown** | 导出当前总结与感悟 |
| `Alt + R` | **刷新当前视图** | 重新总结 / 重新加载字幕或社区精选 |
| `Alt + H` | **快捷键帮助** | 在 HUD 内查看实时按键提示 |
| `Esc` | **瞬间退场** | 退出浮层，恢复沉浸观影 |

---

## 📦 安装与使用指南

### 商店安装

- **Firefox**：前往 [Firefox Add-ons 商店页面](https://addons.mozilla.org/zh-CN/firefox/addon/biliflow/) 安装。
- **Chrome / Edge**：从下方 Releases 下载对应安装包，按“本地加载”方式安装。

### 从 Releases 下载安装包

1. 前往 [Releases](https://github.com/luckjokerwang/BiliFlow/releases) 下载最新版本的压缩包；
   - **Chrome / Edge / Chromium 内核浏览器**：下载 `biliflow-<版本>-chrome.zip`；
   - **Firefox 浏览器**：下载 `biliflow-<版本>-firefox.zip`。
2. 解压下载的 `.zip` 文件；
3. 打开浏览器扩展管理页面：
   - **Chrome**：访问 `chrome://extensions/`，开启 **“开发者模式”**，点击 **“加载已解压的扩展程序”**，选择解压出的目录；
   - **Edge**：访问 `edge://extensions/`，开启开发人员模式，加载解压目录；
   - **Firefox**：访问 `about:debugging#/runtime/this-firefox`，点击 **“临时载入附加组件”** 选择 `manifest.json`。
4. 打开任意 B 站视频页：没有 Key 也能直接用**全文字幕**和**社区精选**；需要 AI 精读要点时，再到设置中心填入自己的大模型 API Key。

---

## 🛠️ 本地开发与构建

本项目使用 [WXT](https://wxt.dev/) 构建，遵循 **Spec-Driven Development (SDD)** 规范与自动化测试。

```bash
# 1. 克隆代码仓库
git clone https://github.com/luckjokerwang/BiliFlow.git
cd BiliFlow

# 2. 安装依赖
npm ci

# 3. 运行类型检查与单元测试
npm run typecheck
npm test

# 4. 启动本地开发热重载
npm run dev

# 5. 重新生成演示图（基于真实 React 组件 + 本机 Chromium）
npm run screenshots

# 6. 打包 Chrome 与 Firefox 发布压缩包
npm run zip:all
```

完整版本历史见 [CHANGELOG.md](CHANGELOG.md)。

---

## 🔒 隐私与安全承诺 (Privacy & Security)

- **BYOK 纯本地运行**：所有 API Key、个人配置与总结缓存均仅存储在浏览器的 `storage.local` 本地沙盒中；
- **0 服务端中转**：总结所需文本由浏览器后台直接发往你配置的模型服务商官方端点（如 DeepSeek、OpenAI、Gemini），不经过任何第三方代理服务器；
- **不收集数据**：没有开发者服务器，不收集个人数据、浏览历史或遥测信息；
- **零 Token 功能本地生成**：全文字幕与社区精选不调用大模型。

---

## 💬 反馈与贡献

遇到问题或有功能建议？欢迎提交 [GitHub Issue](https://github.com/luckjokerwang/BiliFlow/issues)，也欢迎 Pull Request。提 Issue 时附上浏览器版本、B 站视频链接与复现步骤，能显著提高定位速度。

如果 BiliFlow 帮到了你，欢迎在 GitHub 点个 Star ⭐ 或在所用商店留一条评分——这会直接决定项目还能维护多久。

---

## 📄 开源许可证

本项目基于 [MIT License](LICENSE) 开源发布。
