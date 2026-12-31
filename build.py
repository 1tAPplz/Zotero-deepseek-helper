"""Build the local XPI from a fixed allowlist. Run with Python 3."""
from pathlib import Path
import json
import zipfile
import hashlib

root = Path(__file__).resolve().parent
manifest = json.loads((root / "manifest.json").read_text(encoding="utf8"))
assert manifest["applications"]["zotero"]["id"] == "deepseek-helper@local"
files = ["manifest.json", "bootstrap.js", "prefs.js", "LICENSE"]
out = root / ("zotero-deepseek-helper-" + manifest["version"] + ".xpi")
with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root / name, name)
with zipfile.ZipFile(out) as archive:
    assert archive.namelist() == files
    assert archive.testzip() is None
    for name in files:
        assert archive.read(name) == (root / name).read_bytes()
print(out.name, hashlib.sha256(out.read_bytes()).hexdigest())
