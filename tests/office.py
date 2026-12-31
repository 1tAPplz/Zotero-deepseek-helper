"""Check Office output with independent file readers (requires node, openpyxl and python-docx)."""
from io import BytesIO
from pathlib import Path
import subprocess,zipfile,base64
from openpyxl import load_workbook
from docx import Document
root=Path(__file__).resolve().parents[1]
js=r"""
const vm=require("node:vm"),fs=require("node:fs");
const scope={TextEncoder};
vm.runInNewContext(fs.readFileSync("bootstrap.js","utf8"),scope);
const d=scope.DeepSeekHelper;
const cells=[["项目","值","ID","计算","样本","特殊字符",...Array(21).fill("附列")],
["学习与反馈",-1.25,"0012","=1+1","123456789012345678","A < B & C",...Array(21).fill("列")]];
for (const [kind,input] of [["xlsx",cells],["docx","# 文献研究\n\n|指标|发现|\n|---|---|\n|A & B|小于 < 3|\n\n来源 [[D2:p1]]"]]){
 console.log(Buffer.from(d.officeFile(kind,input)).toString("base64"));
}
"""
outputs=subprocess.check_output(["node","-e",js],cwd=root).splitlines()
assert len(outputs)==2
xlsx,docx=[base64.b64decode(s) for s in outputs]
for b in (xlsx,docx):
    with zipfile.ZipFile(BytesIO(b)) as z:
        assert z.testzip() is None
        assert all("vba" not in x.lower() and b'TargetMode="External"' not in z.read(x) for x in z.namelist())
sheet=load_workbook(BytesIO(xlsx)).active
assert sheet.freeze_panes=="A2" and sheet.auto_filter.ref=="A1:AA2"
assert sheet["B2"].value==-1.25 and sheet["A2"].value=="学习与反馈"
assert sheet["C2"].value=="0012" and sheet["E2"].value=="123456789012345678"
assert sheet["D2"].value=="=1+1" and sheet["D2"].data_type=="s"
assert sheet["F2"].value=="A < B & C" and sheet["AA2"].value=="列"
doc=Document(BytesIO(docx))
assert doc.tables[0].cell(1,0).text=="A & B"
assert doc.tables[0].cell(1,1).text=="小于 < 3"
assert doc.paragraphs[1].text=="文献研究" and doc.paragraphs[-1].text=="来源 [[D2:p1]]"
print("PASS Office ZIP, worksheet types and formatting, Chinese text, escaping, literal formula, Word table and citation.")
