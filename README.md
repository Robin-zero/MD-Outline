# Markdown Outline

[中文文档（Simplified Chinese）](./README.zh-CN.md)

A focused VS Code extension that adds an interactive outline panel to **Markdown Preview**.

![Markdown Preview with the outline panel](./media/branding/preview.png)

## Features

- Right-side outline panel in Markdown preview
- Current section highlighted while you scroll
- Click heading item to scroll to section
- Hover over or focus a heading item to see its full title
- Drag handle to resize outline width
- A thin outline scrollbar appears on hover or keyboard focus when the outline overflows
- Toggle the outline with `Esc` while the preview is focused. The hint sits beside the collapse button and underneath the expand button
- Choose whether the outline starts expanded, enabled by default
- Manual toggles apply to the current preview. Reopening uses the default-expanded setting
- Outline labels and settings follow the VS Code display language, with Chinese and English available

## Scope

- This extension only enhances **Markdown Preview**.
- For editor outline, use VS Code built-in **Outline** view.

## Settings

`Markdown Outline: Default Expanded` controls whether the outline starts expanded each time a preview opens. The setting is enabled by default.

## Installation

Install from VS Code Marketplace and open any Markdown preview.

## Development

```bash
npm install
```

Create a local `testFolder/` directory with a Markdown file that contains headings. Press `F5` to run **Run Extension (Open testFolder)**. The launch task compiles the extension before opening the Extension Development Host. Open your Markdown file in that window and run **Markdown: Open Preview to the Side**.

> **Already installed from the Marketplace?** VS Code loads only one extension per `publisher.name`, and the installed copy normally wins, so the dev host would run the old code. Disable (not uninstall) the installed **Markdown Outline** before debugging, or launch the dev host with `--disable-extension RobinZhao.markdown-outline` — the entry in `--extensionDevelopmentPath` stays enabled.

## Publish Info

- Publisher ID: `RobinZhao`
- Repository: `https://github.com/Robin-zero/MD-Outline`

## License

MIT
