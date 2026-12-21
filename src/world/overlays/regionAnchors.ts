export interface RegionAnchor {
  readonly id: string;
  readonly name: string;
  readonly theme: string;
  readonly position: readonly [number, number, number];
}

export const REGION_ANCHORS: readonly RegionAnchor[] = [
  {
    id: 'aurelian-highlands',
    name: 'Aurelian Highlands',
    theme: 'AI & ML',
    position: [0, 210, -640],
  },
  {
    id: 'saltglass-coast',
    name: 'Saltglass Coast',
    theme: 'Data Science',
    position: [-240, 48, 720],
  },
  {
    id: 'ironwood',
    name: 'Ironwood',
    theme: 'Backend & Systems',
    position: [-680, 96, 20],
  },
  {
    id: 'gilt-plains',
    name: 'Gilt Plains',
    theme: 'Frontend & Product',
    position: [630, 82, 0],
  },
  {
    id: 'tinkers-reach',
    name: "Tinker's Reach",
    theme: 'Tools & Algorithms',
    position: [520, 108, 560],
  },
];
