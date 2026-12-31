# Zotero DeepSeek Helper

Read papers side by side in Zotero, check the cited PDF pages, and build a review matrix across reading sessions. The interface and bundled prompts are in Chinese.

[Download the 1.3 preview](https://github.com/1tAPplz/Zotero-deepseek-helper/raw/refs/heads/main/downloads/zotero-deepseek-helper-1.3.xpi) · [Releases](https://github.com/1tAPplz/Zotero-deepseek-helper/releases) · [中文](README.md)

![Review matrix showing two studies and their review status](docs/images/matrix.png)

## Getting started

1. Save the XPI. In Zotero, open **Tools → Plugins**, select the gear menu, and choose **Install Plugin From File**. Save drafts and back up your workspace before upgrading.
2. Open a PDF with a text layer. Click **DS**, then **设置** (Settings). Configure DeepSeek or an OpenAI-compatible endpoint and a model that supports tool calls.
3. Select **文献范围** (Reading scope) to pick up to 12 papers from one library. Try **多文献比较** (Compare papers). Review the prompt before sending.
4. Click a page marker to inspect the source. A marker means the assistant retrieved text from that PDF page in the current turn. Check that the passage actually supports the claim.
5. Choose **核对表格 → 加入矩阵** to check the table and add rows to a topic. Repeat across batches. Mark verified rows **已核对** and click **撰写综述** to draft a prompt based on those rows.

Use **我的模板** to import or share selected [reading templates](通用阅读模板.json). Save answers as Zotero child notes or Word documents. Export tables as XLSX, CSV or JSON. Opening a file in another application requires confirmation.

## Privacy and compatibility

The configured API receives prompts, relevant conversation history, selected titles and requested source excerpts. Web tools are enabled by default. Local file tools are disabled by default. Keys are stored in Zotero preferences. The optional local DSH backend uses its own permissions and does not offer the Zotero document tools.

The unsigned 1.3 preview passed offline interface tests and independent DOCX and XLSX checks. It has not been tested end to end in a live Zotero library. The manifest declares Zotero 7–11. Screenshots use simulated records.

[Checksum](downloads/SHA256SUMS) · [Privacy and permissions](SECURITY.md) · [Build and test](docs/development.md) · [MIT license](LICENSE)
