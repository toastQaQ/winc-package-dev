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

# The manual ZIP runs Node directly. Registry/Git installations use the
# architecture-specific launcher listed in the repository manifest.
manifest["main"].pop("binaries", None)
manifest["main"]["command"] = 'node "${plugin:dir}/main.cjs"'
manifest["main"]["files"] = ["locate.cjs"]
manifest["permissions"] = [
    p for p in manifest["permissions"] if not p.get("command", "").startswith("${plugin:dir}/.winc-bin/")
]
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
        if name == "plugin.json":
            archive.writestr(name, json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        else:
            archive.write(plugin / name, name)
with ZipFile(dest) as archive:
    if archive.testzip() is not None or archive.namelist() != files:
        raise SystemExit("Invalid package")
print(dest)
