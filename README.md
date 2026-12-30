# Zotero DeepSeek 助手

[![Version](https://img.shields.io/badge/version-1.0-blue)](https://github.com/1tAPplz/Zotero-deepseek-helper/releases)
[![Zotero](https://img.shields.io/badge/Zotero-7%E2%80%9311-red)](https://www.zotero.org/)
[![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)](#已知限制)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

在 Zotero 里直接与文献对话：用 **DeepSeek API**、**OpenAI（GPT）** 或本机 **DSH（headless）** 读取当前 PDF 的正文、题录和批注，完成问答、翻译、总结，以及基于本地工作区的文件任务。

> 当前版本：**1.0** · 适用：Zotero 7–11 · 已在 Windows + Zotero 10.0.11 上实测

## 界面布局

```text
后端 ▾   模型 ▾   推理 ▾   权限 ▾   更多操作 ▾   打开工作区   关闭
┌──────────────────────────────────────────────────────────────────┐
│  回答区（历史对话）                                                │
└──────────────────────────────────────────────────────────────────┘
┌───────────────────────────────────────────────┐   ┌──────────┐
│ 在这里输入问题…（Enter 发送，Shift+Enter 换行）  │   │  发送    │
└───────────────────────────────────────────────┘   └──────────┘
状态信息 / 撤销清空
▸ 设置（API Key / 工作区 / 工具）
```

顶部只保留一行紧凑工具栏，不再显示文献路径、工作区路径、上下文估算等小字，把空间留给回答区和输入区。

## 功能亮点

- **围绕当前文献对话**：自动识别当前 PDF 阅读器标签页对应的父条目（或在库视图中使用选中的条目），并通过只读的 Zotero 工具读取题录、摘要、正文、批注和评论，无需手动复制 PDF。
- **统一为自由提问**：所有请求都在同一个对话中完成，支持翻译、总结、解释和其他文献任务；移除了旧版的“操作”选择器。
- **精简的交互**：直接在下拉框里选择模型，没有“切换模型”按钮；**Enter 发送**、**Shift+Enter 换行**；支持中文输入法组合输入保护。
- **三档文件权限**：仅可查看、工作区内修改、完全权限；选择完全权限前会弹出风险确认。详见[权限模式](#权限模式)。
- **清空对话可撤销**：清空前自动保存恢复快照，清空后状态栏旁出现「撤销清空」；关闭重开仍可恢复，发送新消息后旧快照失效。详见[对话历史与恢复](#对话历史与恢复)。
- **“更多操作”菜单**：刷新模型、压缩上下文、清空对话集中在一个菜单中。
- **多个后端**：DeepSeek API、OpenAI 兼容 API、本机 DSH（headless）。
- **上下文自动压缩**：接近上下文窗口时自动把较早对话压缩为摘要检查点，近期对话保留原文；也可手动压缩。
- **本地文件与联网工具**：列出、读取、搜索和编辑文本文件；使用 Bing 搜索网页并抓取正文。
- **可调推理等级与用量**：支持 low / medium / high / max 等推理等级，并显示实际 token 用量。
- **本地持久化**：每篇文献拥有独立的历史和工作区，支持 Markdown 回答渲染和 `history.backup.json` 自动备份。

## 安装

### 从 Releases 安装（推荐）

1. 打开本仓库的 [Releases](https://github.com/1tAPplz/Zotero-deepseek-helper/releases) 页面，下载最新的 `.xpi` 文件（当前为 `zotero-deepseek-helper-1.0.xpi`）。
2. 打开 Zotero → **工具 → 插件** → 右上角齿轮 → **Install Plugin From File…**，选择下载的 `.xpi`。
3. 如果 Zotero 提示插件未签名，请确认继续启用。

### 从源码打包

仓库根目录下的以下文件就是完整插件：

```text
bootstrap.js
manifest.json
prefs.js
README.md
```

在 Windows PowerShell 中把它们压缩为 `.xpi`：

```powershell
Compress-Archive -Path .\bootstrap.js,.\manifest.json,.\prefs.js,.\README.md -DestinationPath .\zotero-deepseek-helper-1.0.xpi
```

然后在 Zotero 中通过 **Install Plugin From File…** 安装这个 `.xpi`。`LICENSE`、`CHANGELOG.md` 等说明文件不参与运行，无需打包。

## 快速开始

1. 在 Zotero 中选中一篇文献，或打开它的 PDF 标签页。
2. 点击主工具栏的 **DeepSeek 助手 / DS** 按钮，或通过「工具 → DeepSeek 助手…」打开对话窗口。阅读器的文字选择弹窗、阅读器工具栏和右键菜单也可以打开助手。
3. 展开底部 **设置**，配置至少一个后端：
   - **DeepSeek API**：填写 DeepSeek API Key，或在已配置 DSH 的本机上自动读取 `~/.dsh/.credentials.yaml` 中的 `DEEPSEEK_API_KEY`。
   - **OpenAI（GPT）**：填写 OpenAI API Key 和 Base URL（默认 `https://api.openai.com/v1`），支持 OpenAI 兼容的 `/chat/completions` 服务。
   - **DSH（本机 headless）**：需要本机已有 Node.js、DSH，以及可用的 DeepSeek 凭据。
4. 在顶部工具栏选择模型；如需工具调用，按下面说明启用本地文件工具和权限。
5. 在下方提问框输入问题，按 **Enter** 发送。回答显示在上方；多轮对话自动保存在本地。

## 权限模式

本地文件工具默认关闭。在 **设置** 中勾选 **启用本地文件工具** 后，可在顶部 **权限** 下拉框中选择以下模式：

| 模式 | 可读范围 | 可写范围 | 说明 |
| --- | --- | --- | --- |
| **仅可查看** | 当前文献工作区 | 不可写 | 只读时会隐藏 `write_file` / `edit_file`，直接调用也会被拒绝 |
| **工作区内修改** | 当前文献工作区 | 当前文献工作区 | 路径必须是相对工作区的路径，禁止绝对路径和 `..` |
| **完全权限** | 工作区外也可读取 | 工作区外也可修改 | 允许绝对路径和 `..`；选择时需确认风险 |

- 新安装默认是 **仅可查看**；升级时会沿用旧设置（曾允许写入的用户显示为「工作区内修改」，否则为「仅可查看」）。
- 通过下拉框选择 **完全权限** 时会弹出确认框，取消则保持原权限。
- API 模式的「完全权限」仅解除**文件工具**的路径限制：仍然只提供文本文件工具，单次读取不超过 300 KB，不新增命令执行工具。
- DSH 后端在启用本地文件工具且权限为「工作区内修改」时传入 `--permission-mode workspace-write --approval-policy never`；完全权限时传入 `--permission-mode danger-full-access --approval-policy never`，由 DSH 自身的权限系统执行，可运行外部命令。请只在信任当前任务时使用。
- 只读或未启用本地文件工具时，不会给 DSH 额外传权限参数。

## 工具

API 模式的自由提问会按需向模型提供以下工具；所有工具调用都计入步数上限。

| 类别 | 工具 | 作用 |
| --- | --- | --- |
| Zotero 文献（默认只读） | `get_document_info` | 读取当前文献的题录、摘要和附件概况 |
| | `read_document` | 按页读取当前 PDF 文本层的正文 |
| | `search_document` | 在文献正文中搜索关键词 |
| | `get_document_annotations` | 读取当前文献的高亮、批注和评论 |
| 本地文件（需启用） | `list_directory` | 列出目录内容 |
| | `read_file` | 读取文本文件（带行号，可指定 offset / limit） |
| | `search_files` | 按文件名递归搜索（最多 5 层） |
| | `write_file` / `edit_file` | 创建、覆盖或修改文本文件（受权限模式限制） |
| 联网（默认开启） | `web_search` | 用 Bing 搜索网页，返回标题、URL 和摘要 |
| | `web_fetch` | 抓取 http/https 网页并提取纯文本正文 |

- 文献工具不需要启用本地文件工具，会自动随文献问答提供；目前正文提取依赖 PDF 的文本层，扫描版 PDF 没有 OCR。
- `web_fetch` 支持 `start_char` / `max_chars` 分页读取（默认 12000，最大 40000 字符）；拒绝 localhost、`.local`、`.internal`、私有/保留 IP、带用户名密码的 URL 和 IPv6 字面量地址，只允许 http/https。
- 联网请求使用匿名请求（不带 Zotero Cookie），走系统代理；网页内容作为不可信外部资料处理。
- 每轮工具调用默认上限为 30 步，可在「设置」调整为 4–100；达到上限时会再发起一次不带工具的总结请求，让模型基于已有结果回答。

## 对话历史与恢复

每篇文献在 **工作区根目录**（默认 `%USERPROFILE%\ZoteroDeepSeekWorkspaces`）下有独立目录：

```text
<工作区根目录>\
  <文献标题前 48 字> [<Zotero 条目 key>]\
    history.json               ← 当前对话记录
    history.backup.json        ← 上一版 history.json 的自动备份
    history.before-clear.json  ← 最近一次「清空对话」的恢复快照（撤销成功后删除）
    workspace\                 ← 该文献独立的工作区
```

- 按 Enter 或点击「发送」后立即写入 `history.json`；回答成功后追加并再次保存。即使 API 请求失败或插件重启，本轮问题也不会丢失。
- 每次覆盖历史前会保留上一版为 `history.backup.json`；若主历史损坏或缺失，会尝试从备份恢复。
- **清空对话可撤销**：清空前先把完整对话和压缩状态保存到 `history.before-clear.json`；保存成功后才清空并删除 `history.json` 与备份。清空后状态行右侧出现 **「撤销清空」**，点击即可恢复显示并重建 `history.json`。
- 恢复快照是持久化的：关闭助手窗口后再打开，仍可点击「撤销清空」。发送新消息后旧快照会自动失效；再次清空非空对话时，会以最新一次清空的内容生成新的恢复快照。如果连恢复快照也无法写入，插件会中止清空并提示原因。
- 清空对话不会删除 `workspace` 目录中的文件。每篇文献有独立助手窗口，不会混用历史或工作区。
- 鼠标悬停在顶部工具栏可查看当前文献、工作区与历史文件的完整路径；也可用「打开工作区」在资源管理器中打开 `workspace` 目录。

## 上下文压缩、推理与用量

- **自动上下文压缩**默认开启，阈值可在设置中调整（0 = 按模型窗口自动）。上下文窗口和最大输出 token 数从 `/models` 返回值中读取；例如 `DeepSeek-V4.1-Flash` 的窗口为 1,048,576 tokens。默认阈值参考 DSH 的 compaction-basic：`min(窗口×0.8, 窗口−最大输出−65536)`。
- 接近阈值时，较早的对话会被压缩成摘要检查点，近期对话保持原文；完整原始记录仍保留在 `history.json` 并在界面显示，压缩结果单独存放，不会删除原文。
- 也可以在「更多操作 → 压缩上下文」手动触发一次压缩；DSH 后端使用自己的上下文管理，不启用插件的自动压缩。
- 顶部 **推理** 下拉框提供默认、low、medium、high、max。它会作为 `reasoning_effort` 发给 API；不同模型支持程度不同，不支持时请选择「默认（不设置）」。
- 每次回答后显示本次 API 用量（输入、输出、合计 token，以及 API 返回时的缓存命中/推理 token）。上下文压缩摘要的额外消耗单独显示为「摘要消耗」。

## 设置

| 设置项 | 默认值 | 说明 |
| --- | --- | --- |
| 后端 | DeepSeek API | 可选 DeepSeek API、OpenAI（GPT）、DSH（本机 headless） |
| DeepSeek API Key / API 地址 | 空 / `https://api.deepseek.com` | 密钥只保存在本机 Zotero 偏好中 |
| OpenAI API Key / Base URL / 模型 | 空 / `https://api.openai.com/v1` / 自动拉取 | 支持 OpenAI 兼容接口；模型可在顶部刷新和选择 |
| DSH bin.js 路径 / profile | 自动探测 / `headless` | 需要本机已安装 Node.js 与 DSH |
| 工具步数上限 | 30 | 范围 4–100 |
| 自动上下文压缩 / 阈值 | 开启 / 0 | 0 表示按模型窗口自动计算 |
| 工作区根目录 | `%USERPROFILE%\ZoteroDeepSeekWorkspaces` | 每篇文献自动创建子目录 |
| 本地文件工具 | 关闭 | 启用后按顶部「权限」模式工作 |
| 联网工具 | 开启 | `web_search` / `web_fetch` |

工具优先使用 `POST /chat/completions` 的 OpenAI 兼容格式；DeepSeek 与 OpenAI 的 Key、Base URL 和模型分别保存，切换后端不会互相覆盖。遇到网络异常、超时、HTTP 429 或 5xx 时会自动重试最多 3 次（退避 1.2 / 2.4 / 3.6 秒）。

## 隐私与安全

- API Key 和设置保存在你自己的 Zotero 偏好设置中（`extensions.zotero.deepseekHelper.*`），本仓库、安装包和日志都不包含任何人的 Key。
- 只有你按 Enter 或点击「发送」后，提问内容以及所选工具返回的内容才会作为上下文发送给你配置的 API 或本机 DSH。使用第三方 API 时请遵守相应服务的隐私政策。
- 插件不会自动上传文献库、工作区文件或历史记录；这些问题数据只保存在本地工作区根目录中。
- 使用「完全权限」前请确认任务可信：API 模式可读写本机文本文件，DSH 后端还可能运行外部命令。不要在不信任的提示词或网页内容下开启完全权限。
- 发现安全问题请按 [SECURITY.md](SECURITY.md) 私下报告，不要在公开 issue 中包含 API Key 或未发表论文内容。

## 已知限制

- 目前仅面向 Windows；已在 Windows + Zotero 10.0.11 上实测，Zotero 11 的适配依据官方开发文档但未实机验证。
- `read_document` 依赖 PDF 文本层；扫描版 PDF 没有 OCR，无法读取正文。
- 联网搜索依赖 Bing 可访问，页面结构变化可能影响结果解析；`web_fetch` 只支持 HTML/文本/JSON，不直接解析 PDF 或二进制文件。
- 不同模型（尤其 OpenAI 的不同 GPT 型号与兼容服务）对 `reasoning_effort` 的支持不同，不支持时请选择「默认（不设置）」；OpenAI 路径未对所有兼容服务逐一验证。
- DSH（headless）每次提问都会启动新会话，速度通常比直接调用 API 慢，并会消耗 DSH 的模型额度。
- 插件目前未签名，Zotero 可能提示第三方插件风险；自动更新尚未启用，请手动从 Releases 下载新版本。

## 许可证

本项目采用 [MIT License](LICENSE)。

更多变更见 [CHANGELOG.md](CHANGELOG.md)。

| `write_file` / `edit_file` | 在开启「允许写入」后创建或修改工作区内的文本文件 |

- 文献工具默认随文献问答自动提供；本地文件工具和联网工具可在「设置」中开关（联网工具默认开启）。
- `web_fetch` 支持 `max_chars`（默认 12000，最大 40000）和 `start_char` 分页读取；拒绝 localhost、内网/私有 IP 和非 http(s) 协议。
- 联网工具使用匿名请求（不带 Zotero 的 Cookie）；网页内容作为不可信的外部资料处理。
- 每轮工具调用有步数上限（默认 30，可在设置中调整）；达到上限时会要求模型基于已有结果给出总结。

## 设置说明

| 设置 | 说明 |
|---|---|
| 后端 | DeepSeek API / OpenAI（GPT）/ DSH（本机 headless） |
| 模型 / 推理 | 支持刷新模型列表、手动切换模型、选择推理等级 |
| 工具步数上限 | 每轮对话最多允许的工具调用轮次（4–100，默认 30） |
| 自动上下文压缩 | 默认开启；可设置阈值 token 数（0 = 按模型窗口自动） |
| 工作区根目录 | 每篇文献的子目录、history.json 和 workspace 都在此目录下 |
| 本地文件工具 | 默认关闭；开启后还需勾选「允许创建 / 修改文件」才能写入 |
| 联网工具 | 默认开启：web_search 和 web_fetch |
| 系统提示词 | 可自定义助手的回答风格和指令 |

上下文窗口和最大输出 token 数从 `/models` 返回值中读取；例如 DeepSeek-V4.1-Flash 的窗口为 1,048,576 tokens（1M）。自动压缩阈值参考 DSH 的 compaction-basic：`min(窗口×0.8, 窗口−最大输出−65536)`。

## 本地数据与隐私

- API Key、设置保存在你自己的 Zotero 偏好设置中，**仓库和安装包不包含任何人的 Key**。
- 每篇文献的历史保存在 `<工作区根目录>/<标题前48字> [<条目key>]/history.json`，同目录的 `workspace` 是该文献的独立工作区。
- 每次保存会保留上一版为 `history.backup.json`；「清空对话」会清空内存中的对话并删除该文献的 history 文件（不删除 workspace 中的文件）。
- 提问内容和启用的工具结果会发送给你选择的后端 API（DeepSeek / OpenAI / 本机 DSH）。使用第三方 API 时请遵守相应服务的隐私政策。
- 插件不会自动上传你的文献或工作区文件；只有模型决定调用的工具结果会作为对话上下文发送给 API。

## 已知限制

- 目前主要面向 Windows，在 Zotero 10 上做过实测；其它平台未验证。
- `read_document` 依赖 PDF 的文本层；扫描版 PDF 没有文本层时无法读取正文。
- 联网搜索依赖 Bing 可访问，搜索结果的结构可能随 Bing 页面变化；`web_fetch` 只支持 HTML/文本/JSON，不支持直接解析 PDF 或二进制文件。
- 不同模型（尤其是 OpenAI 不同 GPT 型号）对 `reasoning_effort` 的支持不同；不支持时请选择「默认（不设置）」。
- 插件目前未签名。Zotero 安装时可能提示第三方插件风险，请自行确认来源后继续。
- 自动更新尚未启用；后续会通过 GitHub Releases 的更新清单发布新版本。

## 许可证

本项目采用 [MIT License](LICENSE)。
