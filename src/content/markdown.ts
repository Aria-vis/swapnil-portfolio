export interface ProjectSections {
  readonly problem?: string;
  readonly motivation?: string;
  readonly architecture?: string;
  readonly methodology?: string;
  readonly implementation?: string;
}

const SECTION_HEADING_MAP: Record<string, keyof ProjectSections> = {
  problem: 'problem',
  'problem statement': 'problem',
  motivation: 'motivation',
  'motivation and context': 'motivation',
  architecture: 'architecture',
  'technical architecture': 'architecture',
  methodology: 'methodology',
  implementation: 'implementation',
  'important implementation details': 'implementation',
};

/**
 * Splits a project Markdown body by H2 headings (`## ...`) into typed sections.
 */
export function parseProjectSections(markdown: string): ProjectSections {
  const lines = markdown.split(/\r?\n/);
  const result: Partial<Record<keyof ProjectSections, string>> = {};
  let currentKey: keyof ProjectSections | null = null;
  let buffer: string[] = [];
  let inFence = false;

  const flush = (): void => {
    if (currentKey) {
      const content = buffer.join('\n').trim();
      if (content) {
        result[currentKey] = content;
      }
    }
    buffer = [];
  };

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
    }
    if (!inFence) {
      const match = /^##\s+(.+?)\s*$/.exec(line);
      if (match && match[1]) {
        flush();
        const normalized = match[1].toLowerCase().trim();
        currentKey = SECTION_HEADING_MAP[normalized] ?? null;
        continue;
      }
    }
    if (currentKey) {
      buffer.push(line);
    }
  }
  flush();

  return result;
}
