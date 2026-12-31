# 构建与测试

[返回首页](../README.md) · [使用指南](guide.md) · [权限说明](../SECURITY.md)

## 从源码打包

在仓库根目录使用 Python 3，运行以下命令。

```sh
python build.py
```

脚本从 `manifest.json` 读取版本，生成根目录下的 XPI。它会核对插件 ID、归档完整性，并逐字节检查 `manifest.json`、`bootstrap.js`、`prefs.js` 与 `LICENSE`。模板包、截图和测试文件不参与运行。ZIP 元数据可能导致本机重建文件与预览包整体校验值不同。

若要核对下载的预览包，在仓库根目录运行以下命令，与 [SHA256SUMS](../downloads/SHA256SUMS) 比较。

```powershell
Get-FileHash .\downloads\zotero-deepseek-helper-1.3.xpi -Algorithm SHA256
```

## 离线回归测试

先准备 Node.js、Playwright、Chromium、Python 3、openpyxl 和 python-docx。首次安装依赖需要网络，安装完毕后测试不需要真实 API Key。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
python -m pip install openpyxl python-docx
node --check bootstrap.js
node --check prefs.js
node tests/smoke.cjs
python tests/office.py
```

- `CHROME_PATH` 可指定已有 Chrome 可执行文件，`SHOTS` 可指定截图目录。
- 浏览器测试用模拟文库、网络、文件和外部应用，覆盖文献范围、PDF 页码、子笔记、模板、矩阵筛选、历史恢复及导出。
- Office 测试在内存中独立读取 DOCX 和 XLSX，检查中文、特殊字符、表格、数字和文本类型。
- 正式发布前应在测试文库验证真实 Zotero 的插件升级、批注读取、原页导航、切换附件、多个窗口、文件选择器和外部应用启动。兼容接口需实际支持模型与工具调用。
