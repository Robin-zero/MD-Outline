# Markdown Outline

[English README](./README.md)

一个专注于 **Markdown 预览视图** 的 VS Code 扩展，提供交互式大纲面板。

![Markdown 预览大纲面板](./media/branding/preview.png)

## 功能

- 预览视图右侧大纲面板
- 滚动预览时高亮当前章节
- 点击标题项滚动定位到对应章节
- 鼠标悬停或键盘聚焦标题项时显示完整标题
- 拖拽分隔条调整大纲宽度
- 大纲需要滚动时，细滚动条在鼠标悬停或键盘聚焦时显示
- 聚焦预览后按 `Esc` 展开或收起大纲。展开时提示在按钮左侧，收起时在按钮下方
- 可在设置中选择是否默认展开大纲面板，默认展开
- 手动切换只影响当前预览；关闭后重新打开时按默认展开设置初始化
- 大纲文案和设置跟随 VS Code 显示语言，支持中英文自动切换

## 范围说明

- 本扩展只增强 **Markdown 预览视图**。
- 编辑器大纲请使用 VS Code 内置 **Outline** 视图。

## 设置

**Markdown 大纲 › 默认展开**（`markdown-outline.defaultExpanded`）控制每次打开预览时是否展开大纲面板，默认开启。

## 安装

从 VS Code Marketplace 安装后，打开任意 Markdown 预览即可使用。

## 开发

```bash
npm install
```

创建本地 `testFolder/` 目录，放入一个包含标题的 Markdown 文件。按 `F5` 运行 **Run Extension (Open testFolder)**，启动任务会先编译扩展，再打开扩展开发宿主。在该窗口打开 Markdown 文件，执行 **Markdown: 打开侧边预览**。

> **已经装过市场版本时**：同一 `publisher.name` 只会加载一份扩展，且通常是已安装的那份在生效，调试时跑的还是旧代码。调试前请先**禁用**（不是卸载）已安装的 **Markdown Outline**，或给开发宿主加参数 `--disable-extension RobinZhao.markdown-outline`（`--extensionDevelopmentPath` 指向的这份仍会加载）。

## 发布信息

- Publisher ID: `RobinZhao`
- Repository: `https://github.com/Robin-zero/MD-Outline`

## 许可证

MIT
