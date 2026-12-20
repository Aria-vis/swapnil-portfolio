import { describe, expect, it } from 'vitest';
import { type RegionData, type SlotData } from '@/content/schemas';
import { resolveProjectSlots, type LandmarkInput } from '@/content/slots';

const REGIONS: RegionData[] = [
  {
    id: 'aurelian-highlands',
    name: 'Aurelian Highlands',
    theme: 'AI and Machine Learning',
    direction: 'north',
    terrainStyle: 'alpine-peaks',
    colour: '#C9A24B',
  },
];

const SLOTS: SlotData[] = [
  {
    id: 'ah-01',
    region: 'aurelian-highlands',
    position: { x: -300, z: -600 },
  },
  {
    id: 'ah-02',
    region: 'aurelian-highlands',
    position: { x: 0, z: -700 },
  },
];

describe('landmark slot resolution', () => {
  it('assigns pinned slots, falls back to next free slot, then deterministic frontier', () => {
    const inputs: LandmarkInput[] = [
      {
        slug: 'alpha',
        region: 'aurelian-highlands',
        archetype: 'observatory',
        slot: 'ah-02',
      },
      {
        slug: 'beta',
        region: 'aurelian-highlands',
        archetype: 'watchtower',
      },
      {
        slug: 'gamma',
        region: 'aurelian-highlands',
        archetype: 'ruined-abbey',
      },
    ];

    const res1 = resolveProjectSlots(inputs, REGIONS, SLOTS);
    const res2 = resolveProjectSlots(inputs, REGIONS, SLOTS);

    expect(res1.errors).toEqual([]);
    expect(res1.placements).toEqual(res2.placements);

    const alpha = res1.placements.find((p) => p.slug === 'alpha');
    const beta = res1.placements.find((p) => p.slug === 'beta');
    const gamma = res1.placements.find((p) => p.slug === 'gamma');

    expect(alpha?.slotId).toBe('ah-02');
    expect(alpha?.placementSource).toBe('pinned');
    expect(beta?.slotId).toBe('ah-01');
    expect(beta?.placementSource).toBe('region-slot');
    expect(gamma?.placementSource).toBe('frontier');
  });

  it('rejects duplicate explicit slot assignments and unknown regions', () => {
    const inputs: LandmarkInput[] = [
      {
        slug: 'one',
        region: 'aurelian-highlands',
        archetype: 'observatory',
        slot: 'ah-01',
      },
      {
        slug: 'two',
        region: 'aurelian-highlands',
        archetype: 'watchtower',
        slot: 'ah-01',
      },
      {
        slug: 'three',
        region: 'nonexistent-region',
        archetype: 'forge',
      },
    ];

    const res = resolveProjectSlots(inputs, REGIONS, SLOTS);
    expect(
      res.errors.some((e) => e.includes('Duplicate slot assignment')),
    ).toBe(true);
    expect(res.errors.some((e) => e.includes('unknown region'))).toBe(true);
  });

  it('groups overflow projects beyond 8 per region into a settlement cluster', () => {
    const many: LandmarkInput[] = Array.from({ length: 10 }, (_, idx) => ({
      slug: `proj-${idx + 1}`,
      region: 'aurelian-highlands',
      archetype: 'observatory',
    }));

    const res = resolveProjectSlots(many, REGIONS, SLOTS);
    expect(res.errors).toEqual([]);
    expect(res.settlements).toHaveLength(1);
    expect(res.settlements[0]?.projectSlugs).toHaveLength(3);
  });
});
