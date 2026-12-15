export interface MarkdownRendererLike {
  renderer: {
    render(
      tokens: unknown[],
      options: unknown,
      environment?: { resourceProvider?: unknown },
    ): string;
  };
}

export function appendPreviewSettingsMarker(
  markdown: MarkdownRendererLike,
  getSettings: () => { defaultExpanded: boolean; language: string },
): void {
  const originalRender = markdown.renderer.render;
  markdown.renderer.render = function (tokens, options, environment) {
    const html = originalRender.call(this, tokens, options, environment);
    if (!environment?.resourceProvider) {
      return html;
    }

    // 内置预览通过渲染结果接收配置，保留普通 Markdown 渲染结果。
    const { defaultExpanded, language } = getSettings();
    const uiLanguage = /^zh(?:-|$)/i.test(language) ? "zh" : "en";
    return `<span id="__md-outline-settings" hidden data-default-expanded="${defaultExpanded}" data-ui-language="${uiLanguage}"></span>\n${html}`;
  };
}
