# Package Dev for Winc

[简体中文](README.md) · [Plugin guide](plugins/package-dev/README.en.md) · [MIT](LICENSE)

Run npm scripts directly from a saved `package.json` in Winc. Click **▶ dev**, **▶ build**, or any other script label to start it in the integrated terminal. Scripts on the same line share a menu. Each command starts in its own package directory, including nested packages and Windows-hosted WSL projects.

## Install

Use Winc 0.4.0 or later with Node.js and npm. In **Settings → Plugins → Add Plugin**, paste the HTTPS clone URL of this repository or select the plugin ZIP from Releases. Review the [permissions](plugins/package-dev/README.en.md), enable the plugin, then open a trusted project.

## Develop

Run these commands from the repository root with Node.js 20+ and Python 3.9+. No external dependencies are required.

```sh
node --test tests/plugin.test.cjs
python3 scripts/package.py
winc plugin check plugins/package-dev
```

The last command requires the Winc CLI. The ZIP appears in `dist/`. Load `plugins/package-dev` as a development plugin to test the UI. For releases, push a tag matching the manifest version with a leading `v` after reviewing the changes. The workflow creates a draft release.

Independent community project distributed under the [MIT License](LICENSE).
