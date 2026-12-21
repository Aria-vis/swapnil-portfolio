import { type IconName } from './Icon';

export interface WayfinderItem {
  readonly to: string;
  readonly label: string;
  readonly fantasy: string;
  readonly description: string;
  readonly icon: IconName;
}

export const WAYFINDER_ITEMS: readonly WayfinderItem[] = [
  {
    to: '/',
    label: 'Home',
    fantasy: 'The Realm of Ariavis',
    description: 'Introduction, strengths, and featured work',
    icon: 'home',
  },
  {
    to: '/projects',
    label: 'Projects',
    fantasy: 'The Map of Ariaros',
    description: 'Technical builds and engineering dossiers',
    icon: 'projects',
  },
  {
    to: '/writing',
    label: 'Writing',
    fantasy: 'Scripts & Scrolls',
    description: 'Articles, essays, and technical notes',
    icon: 'writing',
  },
  {
    to: '/designs',
    label: 'Designs',
    fantasy: 'Banners',
    description: 'Posters, graphics, and visual compositions',
    icon: 'designs',
  },
  {
    to: '/about',
    label: 'About',
    fantasy: 'The Chronicles of Ariavis',
    description: 'Background, education, skills, and experience',
    icon: 'about',
  },
  {
    to: '/contact',
    label: 'Contact',
    fantasy: 'Send a Raven',
    description: 'Email, profiles, and direct correspondence',
    icon: 'contact',
  },
];
