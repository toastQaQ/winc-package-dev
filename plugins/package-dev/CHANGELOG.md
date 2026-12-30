# 更新记录

## 1.2.1

- 终端退出后释放对应的终端 ID，避免已结束的任务占满 32 个名额。关闭 package.json 后退出的终端也会释放。
- 插件 ID 从 `local.package-dev` 改为 `toastqaq.package-dev`。升级前请停用或卸载旧版，避免重复显示按钮。

## 1.2.0

- 为每个 npm 脚本提供行尾运行按钮，包括 `serve`、`dev:alt`、`build` 和 `preview`。
- 同行脚本通过菜单选择，每组最多 32 项。
- 脚本名以独立参数传给 npm，支持空格和冒号。

## 1.1.0

- 支持 Windows 上的 WSL 工作区，自动选择所属发行版和包目录。

## 1.0.0

- 在本地项目的 `scripts.dev` 行尾添加运行按钮。
