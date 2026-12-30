# Package Dev

[English](README.en.md) · [更新记录](CHANGELOG.md)

在 Winc 0.4.0 或更高版本中打开已保存的 `package.json`。点击顶层 `scripts` 对象中任意脚本行尾的 **▶ 脚本名**，在当前包目录执行 `npm run -- 脚本名`。同一行有多个脚本时，点击菜单选择。工具不会修改原文件。

## 环境与安装

从 1.2.0 或更早版本升级时，请先停用或卸载 `local.package-dev`，再安装 `toastqaq.package-dev`，避免重复显示按钮。

在「设置 → 插件 → 添加插件」选择 Git 地址、插件目录或发行版 ZIP，确认权限后启用。Git 来源跟随默认分支，ZIP 更新需要手动重新安装。

- 本地项目需要 Node.js 和 npm。Windows 使用随 Node.js 安装的 npm CLI，其他本地系统从 PATH 查找 npm。
- WSL 项目需要 Windows 端的 Node.js 和 wsl.exe，以及目标发行版内的 Bash、Node.js 和 npm。插件通过交互式 Bash 加载环境，适用于通过 .bashrc 初始化的 nvm。
- 当前仅使用 npm，不自动识别其他包管理器。暂不支持 SSH 和容器工作区。

## 权限与数据

通过市场或 Git 安装时，Winc 会从本项目 GitHub Release 下载适用于当前系统的启动程序，校验后放在插件的 `.winc-bin` 目录。该程序只负责通过本机 Node.js 启动同目录上一级的 `main.cjs`，并传递标准输入和输出。手动安装的 Package-Dev ZIP 直接使用 Node.js。

插件读取 Winc 传入的 package.json 文本、路径、版本号及 WSL 发行版信息，在内存中定位脚本。关闭文档后释放对应记录。插件自身不将这些信息写入磁盘，不发送网络请求，也不收集遥测。

- **所有文件** 是一项范围较大的授权。Winc 0.4.0 的内置终端需要本地启动目录，在纯 WSL 工作区时插件使用本地插件目录启动 wsl.exe，再切换到 Linux 包目录。
- **node** 用于运行插件和 Windows 本地 npm CLI。**npm** 用于其他本地环境。**wsl.exe** 用于进入当前发行版。
- 打开文件只生成按钮。点击后 npm 会执行项目定义的代码，可能包括前置和后置脚本。脚本可以访问文件和网络，请先检查脚本内容。

## 排查

没有按钮时，请确认文件名、JSON 语法和顶层 scripts 字段，保存后重新打开。编辑期间按钮暂时隐藏。若仍无效，在 Winc 的命令面板中搜索 Package Dev，查看输出或重新启动进程。若 WSL 提示找不到 npm，在目标发行版运行 `bash -ic 'command -v npm'` 检查环境。
