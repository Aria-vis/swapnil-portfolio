import { COLORS } from './tokens';

function hexToRgbChannels(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    throw new Error(`Expected 6-digit hex colour, received "${hex}".`);
  }
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function linearize(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgbChannels(hex);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function contrastRatio(
  foregroundHex: string,
  backgroundHex: string,
): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export interface ContrastAuditEntry {
  readonly id: string;
  readonly pair: string;
  readonly foreground: string;
  readonly background: string;
  readonly ratio: number;
  readonly minRequired: number;
  readonly usage: string;
  readonly passes: boolean;
}

export function runTokenContrastAudit(): ContrastAuditEntry[] {
  const pairs: ReadonlyArray<{
    id: string;
    pair: string;
    fg: string;
    bg: string;
    minRequired: number;
    usage: string;
  }> = [
    {
      id: 'bone-obsidian',
      pair: 'Bone on Obsidian',
      fg: COLORS.bone,
      bg: COLORS.obsidian,
      minRequired: 4.5,
      usage: 'Primary text on page canvas',
    },
    {
      id: 'bone-basalt',
      pair: 'Bone on Basalt',
      fg: COLORS.bone,
      bg: COLORS.basalt,
      minRequired: 4.5,
      usage: 'Primary text inside Basalt panels & dialogs',
    },
    {
      id: 'bone-slate-ash',
      pair: 'Bone on Slate Ash',
      fg: COLORS.bone,
      bg: COLORS.slateAsh,
      minRequired: 4.5,
      usage: 'Passive stack chips & raised surfaces',
    },
    {
      id: 'ash-obsidian',
      pair: 'Ash on Obsidian',
      fg: COLORS.ash,
      bg: COLORS.obsidian,
      minRequired: 4.5,
      usage: 'Muted metadata on dark page',
    },
    {
      id: 'ash-basalt',
      pair: 'Ash on Basalt',
      fg: COLORS.ash,
      bg: COLORS.basalt,
      minRequired: 4.5,
      usage: 'Muted captions & subtitles inside Basalt panels',
    },
    {
      id: 'gold-obsidian',
      pair: 'Gold on Obsidian',
      fg: COLORS.gold,
      bg: COLORS.obsidian,
      minRequired: 4.5,
      usage: 'Links & headings on dark background',
    },
    {
      id: 'gold-basalt',
      pair: 'Gold on Basalt',
      fg: COLORS.gold,
      bg: COLORS.basalt,
      minRequired: 4.5,
      usage: 'Secondary buttons, links & titles on Basalt',
    },
    {
      id: 'amber-basalt',
      pair: 'Amber on Basalt',
      fg: COLORS.amber,
      bg: COLORS.basalt,
      minRequired: 4.5,
      usage: 'Hover & focus ring highlights on Basalt',
    },
    {
      id: 'ink-parchment',
      pair: 'Ink on Parchment',
      fg: COLORS.ink,
      bg: COLORS.parchment,
      minRequired: 4.5,
      usage: 'Long-form reading surface',
    },
    {
      id: 'ink-vellum',
      pair: 'Ink on Vellum',
      fg: COLORS.ink,
      bg: COLORS.vellum,
      minRequired: 4.5,
      usage: 'Parchment chips & lightest highlight',
    },
    {
      id: 'ink-gold',
      pair: 'Ink on Gold',
      fg: COLORS.ink,
      bg: COLORS.gold,
      minRequired: 4.5,
      usage: 'Primary CTA button & active chip text',
    },
    {
      id: 'ink-amber',
      pair: 'Ink on Amber',
      fg: COLORS.ink,
      bg: COLORS.amber,
      minRequired: 4.5,
      usage: 'Primary CTA button hover text',
    },
    {
      id: 'crimson-parchment',
      pair: 'Crimson on Parchment',
      fg: COLORS.crimson,
      bg: COLORS.parchment,
      minRequired: 4.5,
      usage: 'Wax seal / emphasis text on parchment',
    },
    {
      id: 'bone-verdigris',
      pair: 'Bone on Verdigris',
      fg: COLORS.bone,
      bg: COLORS.verdigris,
      minRequired: 4.5,
      usage: 'Informational status badge fill',
    },
  ];

  return pairs.map((item) => {
    const ratio = contrastRatio(item.fg, item.bg);
    return {
      id: item.id,
      pair: item.pair,
      foreground: item.fg,
      background: item.bg,
      ratio,
      minRequired: item.minRequired,
      usage: item.usage,
      passes: ratio >= item.minRequired,
    };
  });
}
