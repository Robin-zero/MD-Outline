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
- Starts collapsed on first use, then remembers your choice per workspace
- Locale-aware labels:
  - Default: English
  - Chinese UI when VS Code preview locale is `zh`

## Scope

- This extension only enhances **Markdown Preview**.
- For editor outline, use VS Code built-in **Outline** view.

## Installation

Install from VS Code Marketplace and open any Markdown preview.

## Development

```bash
npm install
npm run compile
```

Press `F5` to launch Extension Development Host.

## Publish Info

- Publisher ID: `RobinZhao`
- Repository: `https://github.com/Robin-zero/MD-Outline`

## License

MIT
