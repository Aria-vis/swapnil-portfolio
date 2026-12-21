export interface MarkdownHeading {
  readonly id: string;
  readonly text: string;
  readonly level: 2 | 3;
}

export function slugifyHeading(rawText: string): string {
  return rawText
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const counts = new Map<string, number>();
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match || !match[1] || !match[2]) {
      continue;
    }
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/\s+#+\s*$/, '').trim();
    const baseId = slugifyHeading(text) || 'section';
    const seen = counts.get(baseId) ?? 0;
    counts.set(baseId, seen + 1);
    const id = seen === 0 ? baseId : `${baseId}-${seen + 1}`;
    headings.push({ id, text, level });
  }

  return headings;
}
