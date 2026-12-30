# Package Dev for Winc

[English](README.en.md) · [使用说明](plugins/package-dev/README.md) · [更新记录](plugins/package-dev/CHANGELOG.md) · [MIT](LICENSE)

打开 `package.json`，点击脚本行尾的 **▶**，直接在 Winc 内置终端运行对应的 npm 脚本。支持本地项目和 Windows 上的 WSL 工作区。

```text
"scripts": {
  "serve": "vue-cli-service serve",    ▶ serve
  "dev": "vite",                       ▶ dev
  "dev:alt": "vite --mode alt",        ▶ dev:alt
  "build": "vite build",               ▶ build
  "preview": "vite preview"            ▶ preview
}
```

上图为文本示意。按钮由编辑器绘制，不会写入文件。多个脚本位于同一行时，点击 **▶ 运行** 选择脚本。子项目从当前文件所在目录启动。

## 安装

**从 1.2.0 或更早版本升级** 请先停用或卸载旧插件 `local.package-dev`，再安装新版 `toastqaq.package-dev`。Winc 会将两个 ID 识别为不同插件，同时启用会重复显示按钮。

需要 Winc 0.4.0 或更高版本、Node.js 和 npm。使用 WSL 时，Windows 端需要 Node.js，发行版内的交互式 Bash 需要能找到 npm。

1. 在 Winc 中打开「设置 → 插件 → 添加插件」。
2. 选择 Git 地址，粘贴本仓库的 HTTPS 克隆地址。也可以从 Releases 下载 `Package-Dev-版本号.zip` 并选择 ZIP 安装。
3. 阅读[权限说明](plugins/package-dev/README.md)，启用插件并授权。
4. 打开可信项目，保存 `package.json`，点击要运行的脚本。按终端中的 `Ctrl+C` 可以停止开发服务。

仅运行你信任的项目。npm 也可能执行对应的前置和后置脚本。

## 开发与验证

在仓库根目录使用 Node.js 20+ 和 Python 3.9+。无需安装第三方依赖。

```sh
node --test tests/plugin.test.cjs
python3 scripts/package.py
```

安装包生成在 `dist/`。Windows 可将 `python3` 换为 `py -3`。安装 Winc CLI 后可另行执行 `winc plugin check plugins/package-dev`。本地调试时可解压手动安装包，选择「加载开发插件」并指向解压目录。

- [插件源码](plugins/package-dev/) 包含入口、脚本定位和清单。
- [回归测试](tests/plugin.test.cjs) 回放编辑器事件，检查按钮和终端参数，不运行实际项目脚本。
- [维护与发布](RELEASING.md) 介绍首次上传、版本更新和 GitHub Releases。

本项目为独立社区插件，使用 MIT 许可证。
