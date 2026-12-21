import { type LandmarkArchetype } from '@/content/schemas';
import { type PlacedLandmark } from '@/content/slots';

export interface WorldProjectEntry {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly region: string;
  readonly archetype: LandmarkArchetype;
  readonly position: { readonly x: number; readonly z: number };
  readonly accent: string;
  readonly rank: number;
  readonly isFixture: boolean;
}

/**
 * Dev-only fixture landmarks exercising all 10 archetypes & 5 regions in Phase 4
 * whenever real owner projects have not been collected yet (gated behind import.meta.env.DEV).
 */
export function getDevFixtureWorldProjects(): WorldProjectEntry[] {
  if (!import.meta.env.DEV) {
    return [];
  }

  return [
    {
      slug: 'fixture-observatory',
      title: 'FIXTURE: Aurelian Sky Observatory',
      summary:
        'Development fixture verifying observatory placement & dossier framing.',
      stack: ['Python', 'PyTorch', 'TypeScript'],
      region: 'aurelian-highlands',
      archetype: 'observatory',
      position: { x: -340, z: -640 },
      accent: '#C9A24B',
      rank: 1,
      isFixture: true,
    },
    {
      slug: 'fixture-watchtower',
      title: 'FIXTURE: Northcrag Signal Tower',
      summary: 'Development fixture for highland watchtower archetype.',
      stack: ['Rust', 'WebGL', 'CUDA'],
      region: 'aurelian-highlands',
      archetype: 'watchtower',
      position: { x: -80, z: -760 },
      accent: '#C9A24B',
      rank: 2,
      isFixture: true,
    },
    {
      slug: 'fixture-abbey',
      title: 'FIXTURE: Eldercrest Ruins',
      summary: 'Development fixture for ruined abbey archetype.',
      stack: ['Transformers', 'Ray'],
      region: 'aurelian-highlands',
      archetype: 'ruined-abbey',
      position: { x: 240, z: -680 },
      accent: '#C9A24B',
      rank: 3,
      isFixture: true,
    },
    {
      slug: 'fixture-lighthouse',
      title: 'FIXTURE: Saltglass Beacon',
      summary: 'Development fixture for lighthouse harbour archetype.',
      stack: ['DuckDB', 'Polars', 'SQL'],
      region: 'saltglass-coast',
      archetype: 'lighthouse-harbour',
      position: { x: -420, z: 720 },
      accent: '#2F6F66',
      rank: 4,
      isFixture: true,
    },
    {
      slug: 'fixture-shipyard',
      title: 'FIXTURE: Tidewater Drydock',
      summary: 'Development fixture for shipyard archetype.',
      stack: ['Apache Arrow', 'D3'],
      region: 'saltglass-coast',
      archetype: 'shipyard',
      position: { x: -160, z: 780 },
      accent: '#2F6F66',
      rank: 5,
      isFixture: true,
    },
    {
      slug: 'fixture-forge',
      title: 'FIXTURE: Ironwood Foundry',
      summary: 'Development fixture for forge archetype.',
      stack: ['Go', 'gRPC', 'PostgreSQL'],
      region: 'ironwood',
      archetype: 'forge',
      position: { x: -720, z: -260 },
      accent: '#8C5A2B',
      rank: 6,
      isFixture: true,
    },
    {
      slug: 'fixture-mill',
      title: 'FIXTURE: Blackbrook Watermill',
      summary: 'Development fixture for waterwheel mill archetype.',
      stack: ['Kafka', 'Redis', 'Docker'],
      region: 'ironwood',
      archetype: 'waterwheel-mill',
      position: { x: -840, z: -40 },
      accent: '#8C5A2B',
      rank: 7,
      isFixture: true,
    },
    {
      slug: 'fixture-bridge',
      title: 'FIXTURE: Spanvault Bridge Keep',
      summary: 'Development fixture for bridge fortress archetype.',
      stack: ['Linux', 'C++', 'eBPF'],
      region: 'ironwood',
      archetype: 'bridge-fortress',
      position: { x: -460, z: -120 },
      accent: '#8C5A2B',
      rank: 8,
      isFixture: true,
    },
    {
      slug: 'fixture-hamlet',
      title: 'FIXTURE: Calderwick Commons',
      summary: 'Development fixture for walled hamlet archetype.',
      stack: ['React', 'TypeScript', 'Vite'],
      region: 'gilt-plains',
      archetype: 'walled-hamlet',
      position: { x: 420, z: -180 },
      accent: '#E8B04A',
      rank: 9,
      isFixture: true,
    },
    {
      slug: 'fixture-windmill',
      title: 'FIXTURE: Sunridge Windmill Grange',
      summary: 'Development fixture for windmill grange archetype.',
      stack: ['Compiler', 'AST', 'WASM'],
      region: 'tinkers-reach',
      archetype: 'windmill-grange',
      position: { x: 480, z: 720 },
      accent: '#8E1B1F',
      rank: 10,
      isFixture: true,
    },
  ];
}

export function buildPlacedWorldProjects(
  manifestProjects: ReadonlyArray<{
    readonly slug: string;
    readonly title: string;
    readonly summary: string;
    readonly rank?: number;
    readonly stack: ReadonlyArray<{ readonly name: string }>;
  }>,
  placements: readonly PlacedLandmark[],
): WorldProjectEntry[] {
  if (manifestProjects.length > 0 && placements.length > 0) {
    const bySlug = new Map(manifestProjects.map((p) => [p.slug, p]));
    const mapped: WorldProjectEntry[] = [];
    placements.forEach((pl, idx) => {
      const proj = bySlug.get(pl.slug);
      if (!proj) {
        return;
      }
      mapped.push({
        slug: pl.slug,
        title: proj.title,
        summary: proj.summary,
        stack: proj.stack.map((s) => s.name),
        region: pl.region,
        archetype: pl.archetype,
        position: pl.position,
        accent: pl.accent,
        rank: proj.rank ?? idx + 1,
        isFixture: false,
      });
    });
    return mapped.sort((a, b) => a.rank - b.rank);
  }

  return getDevFixtureWorldProjects();
}
