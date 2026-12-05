# 为 BiliFlow 做贡献

感谢你愿意让 BiliFlow 更好。这里说明如何提交反馈、运行项目与发起 Pull Request。

---

## 🐛 提交反馈

- **Bug**：用 [Bug 反馈模板](https://github.com/luckjokerwang/BiliFlow/issues/new?template=bug_report.yml) 提交，附上复现步骤、浏览器版本与 BiliFlow 版本。
- **功能建议**：用 [功能建议模板](https://github.com/luckjokerwang/BiliFlow/issues/new?template=feature_request.yml) 提交。
- **提交前**：先搜索已有 Issue，并在 [CHANGELOG.md](CHANGELOG.md) 确认是否已在更新版本修复。

> **安全提醒**：任何情况下都不要在 Issue、截图或日志里粘贴你的 API Key。BiliFlow 是 BYOK 项目，密钥只应存在于你自己的浏览器中。

---

## 🛠️ 本地开发

```bash
git clone https://github.com/luckjokerwang/BiliFlow.git
cd BiliFlow
npm ci
npm run typecheck
npm test
npm run dev
```

`npm run dev` 会启动 WXT 开发服务器，按提示把生成的扩展加载到浏览器。

技术栈：WXT + React 18 + TypeScript + Tailwind（Shadow DOM 隔离），Chrome MV3 / Firefox MV2 双端构建。

---

## 📐 开发约定

- 非平凡功能先定义数据契约（`src/types/`），再实现；边界条件（无字幕、网络失败、DOM 变化）要在设计阶段考虑。
- 内容脚本不直接跨域请求；所有外部 API 走 background 消息路由。
- 内容脚本注入的 UI 必须在 Shadow DOM 内，样式不泄漏到 B 站页面。
- 标识符、代码注释、commit subject 用英文；用户可见文案与文档用简体中文。
- 纯函数（解析器、时间轴、字幕处理）请补上 Vitest 测试。

---

## 🔀 Pull Request

1. 从 `main` 开一个功能分支。
2. 保持改动聚焦，一个 PR 只做一件事。
3. 提交前运行 `npm run typecheck && npm test`，确保全绿。
4. 在 PR 描述里写清楚：解决了什么问题、如何验证、是否影响现有配置。
5. 版本号由维护者用 `npm run bump:patch/minor/major` 统一管理，PR 中**不要**手动改版本号。

---

## 📚 文档同步

如果你改了用户可见功能，请同步更新：

- `STORE_COPY.md`：所有商店文案的单一事实源；
- `README.md`：功能列表与快捷键表；
- `CHANGELOG.md`：按版本追加用户视角的变化条目。

发版流程与商店文案维护见 `.agents/rules/git-workflow.md`、`CHROMEWEBSTORE.md`、`EDGE_STORE_LISTING.md`、`FIREFOX_STORE_LISTING.md`。
