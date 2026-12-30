# Package Dev

Install the plugin directory, Git HTTPS URL, or release ZIP from **Settings → Plugins → Add Plugin** in Winc 0.4.0+. Enable it and open a trusted project. Save a valid `package.json` and click a label next to a top-level script. Multiple scripts on one line share a menu. Unsaved edits temporarily hide the buttons.

## Requirements

Local projects require Node.js and npm. Windows uses the npm CLI bundled with Node.js. Other local systems use npm from PATH. WSL requires Node.js and wsl.exe on Windows, plus Bash and npm in the target distribution. Check the latter with `bash -ic 'command -v npm'`. SSH, containers and automatic package manager selection are unsupported.

## Permissions and privacy

Winc provides file text, paths, revisions and WSL distribution details. The plugin keeps document state in memory until close. It does not persist this data, send network requests or collect telemetry.

All-files access is broad. Winc 0.4.0 requires a local terminal working directory, so the plugin starts wsl.exe in the local plugin directory outside the WSL workspace. Node runs the plugin and the local Windows npm CLI. Other local platforms invoke npm directly. WSL runs npm via interactive Bash in the package directory.

Opening a file does not run project scripts. Clicks execute npm scripts, including applicable pre/post hooks, with your account's privileges. Review the project before running any script. Use the command palette to inspect plugin output or restart the process if labels are missing.
