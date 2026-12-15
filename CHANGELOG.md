# Changelog

## [Unreleased]

### Added

- Added a setting to start the outline expanded, enabled by default.
- Added a shortcut recorder for the collapse / expand shortcut, defaulting to `Esc`.

### Fixed

- Reopening a Markdown preview now follows the default-expanded setting instead of a previously toggled state.
- Recording a shortcut updates the setting scope used by the active preview and refreshes the preview.

[中文变更日志（Simplified Chinese）](./CHANGELOG.zh-CN.md)

All notable changes to this project will be documented in this file.

## [0.2.0] - 2026-12-13

### Added
- Current section is highlighted in the outline while you scroll the preview.
- `Esc` inside the preview collapses or expands the outline panel.
- Preview screenshot in the README and on the Marketplace listing.

### Changed
- The outline panel now starts collapsed on first use; the toggle choice is remembered per workspace.

### Fixed
- `H1`/`H2` heading badges no longer wrap onto two lines.

## [0.1.0] - 2026-04-25

### Added
- Markdown preview outline panel on the right side.
- Click-to-scroll heading navigation (`H1`-`H6`).
- Resizable outline width with drag handle.
- Collapsible / expandable outline panel.
- Locale-aware UI labels (English by default, Chinese when `zh` locale is detected).
- Marketplace branding assets (icon + gallery banner style).

### Notes
- Editor outline is intentionally not provided by this extension.
- Use VS Code built-in Outline for editor view.
