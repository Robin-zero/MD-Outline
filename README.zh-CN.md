# Markdown Outline

[English README](./README.md)

一个专注于 **Markdown 预览视图** 的 VS Code 扩展，提供交互式大纲面板。

![Markdown 预览大纲面板](./media/branding/preview.png)

## 功能

- 预览视图右侧大纲面板
- 滚动预览时高亮当前章节
- 点击标题项滚动定位到对应章节
- 拖拽分隔条调整大纲宽度
- 大纲面板收起 / 展开按钮，预览内按 `Esc` 同样可以切换
- 可在设置中选择是否默认展开大纲面板，默认展开
- 可在设置中通过“Record shortcut”录制展开 / 收起快捷键，默认 `Esc`
- 手动切换只影响当前预览；关闭后重新打开时按默认展开设置初始化
- 语言自适应标签：
  - 默认英文
  - 当 VS Code 预览语言环境为 `zh` 时显示中文

## 范围说明

- 本扩展只增强 **Markdown 预览视图**。
- 编辑器大纲请使用 VS Code 内置 **Outline** 视图。

## 设置

- `Markdown Outline: Default Expanded` 控制没有已保存状态时预览打开后的初始状态。
- `Markdown Outline: Toggle Shortcut` 显示当前快捷键。点击设置描述中的 **Record shortcut**，在录制页按下单键或组合键后保存。点击 **Reset shortcut** 可恢复为 `Esc`。

## 安装

从 VS Code Marketplace 安装后，打开任意 Markdown 预览即可使用。

## 开发

```bash
npm install
npm run compile
```

按 `F5` 启动扩展开发宿主，打开 `testFolder/` 下的 Markdown 文件，再执行 **Markdown: 打开侧边预览**。

> **已经装过市场版本时**：同一 `publisher.name` 只会加载一份扩展，且通常是已安装的那份在生效，调试时跑的还是旧代码。调试前请先**禁用**（不是卸载）已安装的 **Markdown Outline**，或给开发宿主加参数 `--disable-extension RobinZhao.markdown-outline`（`--extensionDevelopmentPath` 指向的这份仍会加载）。

## 发布信息

- Publisher ID: `RobinZhao`
- Repository: `https://github.com/Robin-zero/MD-Outline`

## 许可证

MIT
