# 维护与发布

## 首次上传

在 GitHub 创建空仓库，建议命名为 `winc-package-dev`。若要供其他人直接安装，请使用公开仓库。下面的命令在解压后的项目根目录执行。将地址中的 YOUR_ACCOUNT 替换为仓库所属账号或组织名。

```sh
git init -b main
git add .
git status --short
git commit -m "Release Package Dev 1.2.0"
git remote add origin https://github.com/YOUR_ACCOUNT/winc-package-dev.git
git push -u origin main
```

确认 GitHub 根目录可见 `.github/workflows/check-release.yml`、`README.md` 和 `plugins/`。网页拖放容易漏掉隐藏目录，使用 Git 上传可保留工作流。

## 发布安装包

1. 运行 `node --test tests/plugin.test.cjs` 和 `python3 scripts/package.py`。有 Winc CLI 时再运行 `winc plugin check plugins/package-dev`。
2. 在 Winc 中用可信示例项目验证本地及 WSL 的行尾按钮、同行菜单、保存后更新和终端工作目录。
3. 确认默认分支测试通过，再创建与清单版本匹配的标签。首次发布可执行下列命令。

```sh
git tag v1.2.0
git push origin v1.2.0
```

标签推送会触发 GitHub Actions。测试通过后，工作流检查版本号并创建附带插件 ZIP 的 Release 草稿。打开 GitHub Releases，确认附件和更新说明，再手动发布。若仓库禁用了 Actions，可手动创建 Release 并上传 dist 下的 ZIP。

后续更新先修改 `plugins/package-dev/plugin.json` 中的版本号和同目录的 CHANGELOG.md，提交后使用新标签。保留现有插件 ID 可维持插件身份。请勿把源码仓库压缩包当作单插件安装包。

此流程用于 GitHub 直接分发。若申请 Winc 官方市场收录，请另行核对 [Winc Registry 代码插件要求](https://github.com/DEEIX-AI/winc-registry/blob/main/docs/plugins/README.md#code-plugins)，包括预编译程序和登记文件。
