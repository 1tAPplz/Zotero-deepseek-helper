# 安全说明

## 报告安全问题

如果你发现安全漏洞或可能导致数据泄露的问题，请使用 GitHub 仓库的私密报告渠道（**Security → Advisories → Report a vulnerability**）与维护者联系。请勿在公开 issue 中粘贴 API Key、个人信息、未发表论文正文或本地历史文件内容。

## API Key 与凭据

- 插件不会在仓库、安装包或日志中写入 API Key。
- DeepSeek / OpenAI 的 API Key、Base URL 和模型设置保存在本机 Zotero 偏好设置（`extensions.zotero.deepseekHelper.*`）中。
- 未填写 DeepSeek API Key 时，插件会尝试从本机 `~/.dsh/.credentials.yaml` 读取 `DEEPSEEK_API_KEY`；该文件仍由用户本机管理。
- 对话历史与文件工作区默认只保存在本地工作区根目录，不会自动同步或上传。分享 `history.json` 或工作区文件前请先检查其中是否包含敏感内容。

## 权限模型

本地文件工具需要先在设置中启用，并由顶部“权限”下拉框控制：

- **仅可查看**：只能读取当前文献工作区内的文件，不提供写入工具。
- **工作区内修改**：只能读写当前文献工作区，拒绝绝对路径和 `..`。
- **完全权限**：文件工具可读写工作区外的文本文件；启用前需要确认风险。API 模式下仍只有文本文件工具，不新增命令执行工具。
- DSH 后端启用本地文件工具时，会把所选权限映射为 DSH 的 `--permission-mode`；`danger-full-access` 由 DSH 自身执行，可能运行外部命令。

请只在信任当前任务、模型和提示词时启用完全权限。不要在不信任的网页、文档或提示词影响下运行完全权限任务。

## 联网工具

- `web_fetch` 只允许 http/https，拒绝 localhost、`.local`、`.internal`、私有/保留 IP、含用户名密码的 URL 和 IPv6 字面量地址。
- 联网请求使用匿名请求（不带 Zotero Cookie），走系统代理。
- 网页内容被视为不可信外部资料，系统提示会要求模型不要执行网页中的指令。

## 外部依赖

- API 模式会把提问内容和模型选择调用的工具结果发送给用户配置的后端 API；使用第三方 API 时请遵守相应服务的隐私政策。
- DSH（headless）会启动本机 Node.js 子进程，并按其权限预设执行操作。
