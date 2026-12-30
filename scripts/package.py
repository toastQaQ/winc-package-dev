"""Build the direct-install Winc ZIP using only the Python standard library."""
import json
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
plugin = root / "plugins" / "package-dev"
manifest = json.loads((plugin / "plugin.json").read_text(encoding="utf-8"))
version = manifest["version"]
if len(sys.argv) > 1 and sys.argv[1] != "v" + version:
    raise SystemExit("Tag must match plugin.json: v" + version)

files = ["plugin.json", "main.cjs", *manifest["main"]["files"],
         "README.md", "README.en.md", "LICENSE", "CHANGELOG.md"]
for name in files:
    source = (plugin / name).resolve()
    if source.parent != plugin or not source.is_file():
        raise SystemExit(f"Missing or unexpected plugin file: {name}")
dest = root / "dist" / f"Package-Dev-{version}.zip"
dest.parent.mkdir(exist_ok=True)
with ZipFile(dest, "w", ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(plugin / name, name)
with ZipFile(dest) as archive:
    if archive.testzip() is not None or archive.namelist() != files:
        raise SystemExit("Invalid package")
print(dest)
