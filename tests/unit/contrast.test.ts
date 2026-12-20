import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  relativeLuminance,
  runTokenContrastAudit,
} from '@/core/contrast';
import { COLORS } from '@/core/tokens';

describe('WCAG 2.2 AA colour contrast audit', () => {
  it('computes relative luminance bounds accurately', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#FFFFFF')).toBe(1);
  });

  it('rejects malformed hex strings', () => {
    expect(() => relativeLuminance('#FFF')).toThrow(/6-digit hex/i);
  });

  it('computes symmetric contrast ratios and passes all 14 semantic pairs', () => {
    expect(contrastRatio(COLORS.bone, COLORS.obsidian)).toBe(
      contrastRatio(COLORS.obsidian, COLORS.bone),
    );

    const audit = runTokenContrastAudit();
    expect(audit).toHaveLength(14);

    for (const entry of audit) {
      expect(entry.passes, `${entry.pair} ratio ${entry.ratio}`).toBe(true);
      expect(entry.ratio).toBeGreaterThanOrEqual(entry.minRequired);
    }
  });
});
