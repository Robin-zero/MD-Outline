export interface HeadingItem {
  level: number;
  title: string;
  line: number;
}

const ATX_HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/;

export function parseMarkdownHeadings(content: string): HeadingItem[] {
  const lines = content.split(/\r?\n/);
  const result: HeadingItem[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = ATX_HEADING_RE.exec(line);
    if (!match) {
      continue;
    }

    const marks = match[1];
    const rawTitle = match[2].trim();
    if (!rawTitle) {
      continue;
    }

    result.push({
      level: marks.length,
      title: rawTitle,
      line: i
    });
  }

  return result;
}
