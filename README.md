# Zotero DeepSeek 助手

在 Zotero 里与你的文献对话：通过 **DeepSeek**、**OpenAI（GPT）** 或本机 **DSH** 直接读取当前 PDF 的正文和批注，完成翻译、总结、问答，并可使用联网搜索、上下文自动压缩和可调推理等级。

> 当前版本：**1.9.3** · 适用：Zotero 7–11（Windows 上实测）

## 功能

- **文献问答**：围绕当前文献进行多轮对话，支持自由提问和自定义指令。
- **直接读取 Zotero 文献**：自动读取当前 PDF 的文本层、题录信息、批注和评论，无需手动复制 PDF。
- **翻译与总结**：一键翻译成中文/英文，或总结文献要点。
- **联网工具**：`web_search` 搜索网页（Bing），`web_fetch` 抓取指定网页的正文；长页面支持分页读取。
- **上下文自动压缩**：接近上下文窗口时自动把早期对话压缩为摘要检查点，近期对话保持原文；也可手动点击「压缩上下文」。完整的原始对话仍保留在本地历史中。
- **可调推理等级**：支持默认（不设置）、low、medium、high、max，按所选模型的支持情况生效。
- **Token 用量**：每次回答后显示本次调用实际消耗的输入、输出、合计 token，以及缓存命中/推理 token（如果 API 返回）。
- **本地历史和工作区**：每篇文献拥有独立的 `history.json` 和 `workspace` 文件夹，重启或重新打开后可以继续之前的对话；支持「打开工作区」。
- **本地文件工具**：可选择启用，在限定工作目录内列出、读取、搜索和编辑文本文件。
- **多种后端**：DeepSeek API、OpenAI 兼容 API、本机 DSH（headless）。

## 安装

### 从 Releases 安装

1. 在本仓库的 **Releases** 页面下载最新的 `.xpi` 文件。
2. 打开 Zotero → **工具 → 插件** → 右上角齿轮 → **Install Plugin From File…**，选择下载的 `.xpi`。
3. 如果 Zotero 提示插件未签名，请确认继续启用。

### 从源码打包

仓库根目录下的以下文件就是完整的插件：

```text
bootstrap.js
manifest.json
prefs.js
README.md
```

在 Windows PowerShell 中把它们压缩为 `.xpi`：

```powershell
Compress-Archive -Path .\bootstrap.js,.\manifest.json,.\prefs.js,.\README.md -DestinationPath .\zotero-deepseek-helper.xpi
```

然后在 Zotero 中通过「Install Plugin From File…」安装这个 `.xpi`。

## 快速开始

1. 在 Zotero 中选中一篇文献，或打开它的 PDF 标签页。
2. 点击工具栏的 **DeepSeek 助手 / DS** 按钮，或通过「工具 → DeepSeek 助手…」打开对话窗口。
3. 展开「设置」，填入**你自己的 API Key**：
   - DeepSeek 后端：在「DeepSeek API Key」中填写；
   - 或把「后端」切换为 **OpenAI（GPT）**，填写「OpenAI API Key」和 Base URL；
   - 如果本机 `~/.dsh/.credentials.yaml` 中已有 `DEEPSEEK_API_KEY`，DeepSeek 后端会自动读取。
4. 保存设置并点击「刷新模型」选择模型，然后输入问题、点击「运行」开始对话。

> 首次使用时默认工作区根目录是本机用户主目录下的 `ZoteroDeepSeekWorkspaces`；可在「设置」中改为任意你喜欢的路径。

## 工具

在 API 模式的「自由对话 / 提问」中，模型可以按需调用：

| 工具 | 作用 |
|---|---|
| `get_document_info` | 读取当前 Zotero 文献的题录信息和附件概况 |
| `read_document` | 按页读取当前 PDF 的正文文本层 |
| `search_document` | 在当前文献正文中搜索关键词 |
| `get_document_annotations` | 读取当前文献的批注、高亮和评论 |
| `web_search` | 用 Bing 搜索网页，返回标题、URL 和摘要 |
| `web_fetch` | 抓取 http/https 网页并提取纯文本正文 |
| `list_directory` / `read_file` / `search_files` | 在文献工作区内列出、读取或搜索文件 |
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
