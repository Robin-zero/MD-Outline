# Markdown Outline

[中文文档（Simplified Chinese）](./README.zh-CN.md)

A focused VS Code extension that adds an interactive outline panel to **Markdown Preview**.

![Markdown Preview with the outline panel](./media/branding/preview.png)

## Features

- Right-side outline panel in Markdown preview
- Current section highlighted while you scroll
- Click heading item to scroll to section
- Drag handle to resize outline width
- Collapse / expand toggle button, or press `Esc` inside the preview
- Choose whether the outline starts expanded, enabled by default
- Record a custom collapse / expand shortcut from Settings, defaulting to `Esc`
- Manual toggles apply to the current preview. Reopening uses the default-expanded setting
- Locale-aware labels:
  - Default: English
  - Chinese UI when VS Code preview locale is `zh`

## Scope

- This extension only enhances **Markdown Preview**.
- For editor outline, use VS Code built-in **Outline** view.

## Settings

- `Markdown Outline: Default Expanded` controls the initial state when the preview has no saved state.
- `Markdown Outline: Toggle Shortcut` shows the current shortcut. Select **Record shortcut** in its setting description, press a key or key combination in the recorder, and save. Select **Reset shortcut** to restore `Esc`.

## Installation

Install from VS Code Marketplace and open any Markdown preview.

## Development

```bash
npm install
npm run compile
```

Press `F5` to launch Extension Development Host, then open a Markdown file from `testFolder/` and run **Markdown: Open Preview to the Side**.

> **Already installed from the Marketplace?** VS Code loads only one extension per `publisher.name`, and the installed copy normally wins, so the dev host would run the old code. Disable (not uninstall) the installed **Markdown Outline** before debugging, or launch the dev host with `--disable-extension RobinZhao.markdown-outline` — the entry in `--extensionDevelopmentPath` stays enabled.

## Publish Info

- Publisher ID: `RobinZhao`
- Repository: `https://github.com/Robin-zero/MD-Outline`

## License

MIT
