# BiliFlow — Chrome Web Store Listing & Compliance

## 1. Extension Metadata

- **Name**: BiliFlow - 极速心流 B站视频总结与键盘导航
- **Short Name**: BiliFlow
- **Version**: 2.5.0
- **Primary Language**: 中文 (简体) / Chinese (Simplified)
- **Category**: Productivity / Accessibility
- **Single Purpose**: 提供无需鼠标打扰的极速键盘流 B 站视频核心内容提取与时间戳秒级跳转。

---

## 2. Store Listing Copy

### 2.1 Short Description (132 chars max)
无需鼠标、不占屏幕，快捷键呼出 HUD；要点 / 字幕 / 社区三视图 + 进度条打点，毫秒级直达 B 站视频核心内容。

### 2.2 Detailed Description
> 内容来源：`STORE_COPY.md` → 「详细描述（中文）」。Store Copy 更新后请同步此处。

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

## 4. Permissions Justification (权限申报合规说明)

| Permission / Host | Justification for Reviewers (审核声明) |
| :--- | :--- |
| **`storage`** | 用于在用户本地持久化保存 API Key 配置、快捷键设置与视频总结缓存，避免重复请求。 |
| **`*://*.bilibili.com/*`** | 用于在 B 站播放页注入 Shadow DOM HUD 组件并控制播放器 `currentTime` 跳转。 |
| **`https://*/*` 与 `http://*/*`** | 扩展支持 BYOK 自定义 OpenAI 兼容服务商：用户可填写任意厂商的 Base URL，因此必须声明通用网络 host 权限。请求仅在用户主动配置服务商后发往对应端点；扩展不收集数据，也没有任何开发者控制的服务器。 |

> 注意：上述网络权限是“可发起请求”的授权，不会在用户未配置厂商时主动访问任意站点。字幕与总结数据只从 B 站官方接口读取，并直接发送到用户配置的 LLM 端点。

---

## 5. Privacy & Data Handling

- **Data Collection**: 不收集任何个人数据、追踪数据或浏览历史，不向开发者服务器传输数据。
- **External Transmission**: 仅将视频字幕、简介等总结所需文本从客户端直接发送至用户配置的大模型服务商（如 DeepSeek / OpenAI / Gemini），使用用户自己的 API Key。
- **Data Storage**: 用户设置与总结缓存严格保存在浏览器本地 `chrome.storage.local`。

---

## 6. Version History

完整版本历史见 [`CHANGELOG.md`](CHANGELOG.md)。关键里程碑：

- **v2.5.0**：Popup 快捷开关与设置页感知升级、HUD 就地微反馈与防迷路提示、新版演示图。
- **v2.4.0**：视频简介融合、社区楼中楼展开、长视频总结并发化、字阶排版重构。
- **v2.3.x**：分区自动总结策略、HUD 收起态心流入口、GitHub 反馈入口。
- **v2.2.0**：HUD 三视图切换、章节续播、社区精选。
- **v2.1.0**：全文字幕流、B 站笔记闭环、结构化总结产物。
- **v2.0.0**：统一功能开关中心、响应式热更新、HUD 架构重构与 SPA 防串集。
