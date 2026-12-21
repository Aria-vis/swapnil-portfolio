import { ABOUT_CHAPTERS, type AboutChapter } from '@/core/config';
import { type PrimaryOverlay, type WorldLocation } from '@/core/stores';

export interface RouteWorldMapping {
  readonly location: WorldLocation | null;
  readonly overlay: PrimaryOverlay | null;
  readonly title: string;
  readonly plainLabel: string;
}

const VALID_CHAPTERS = new Set<string>(ABOUT_CHAPTERS);

export function isAboutChapter(value: string): value is AboutChapter {
  return VALID_CHAPTERS.has(value);
}

/**
 * Pure route-to-world mapper (Blueprint Sections 7.3 & 18.5).
 * Translates any application pathname into the target world location and overlay.
 */
export function mapPathnameToWorld(pathname: string): RouteWorldMapping {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const segments = clean.split('/').filter(Boolean);

  if (segments.length === 0) {
    return {
      location: 'realm',
      overlay: null,
      title: 'The Realm of Ariavis',
      plainLabel: 'Home',
    };
  }

  const [section, param] = segments;

  if (section === 'projects') {
    if (segments.length === 1) {
      return {
        location: 'map',
        overlay: null,
        title: 'The Map of Ariaros',
        plainLabel: 'Projects',
      };
    }
    if (segments.length === 2 && param) {
      return {
        location: 'map',
        overlay: { type: 'dossier', slug: param },
        title: 'Project Dossier',
        plainLabel: 'Projects',
      };
    }
  }

  if (section === 'writing') {
    if (segments.length === 1) {
      return {
        location: 'writing',
        overlay: null,
        title: 'Scripts & Scrolls',
        plainLabel: 'Writing',
      };
    }
    if (segments.length === 2 && param) {
      return {
        location: 'writing',
        overlay: { type: 'reading', slug: param },
        title: 'Scroll',
        plainLabel: 'Writing',
      };
    }
  }

  if (section === 'designs') {
    if (segments.length === 1) {
      return {
        location: 'designs',
        overlay: null,
        title: 'Banners',
        plainLabel: 'Designs',
      };
    }
    if (segments.length === 2 && param) {
      return {
        location: 'designs',
        overlay: { type: 'lightbox', slug: param },
        title: 'Banner',
        plainLabel: 'Designs',
      };
    }
  }

  if (section === 'about') {
    if (
      segments.length === 1 ||
      (segments.length === 2 && param && isAboutChapter(param))
    ) {
      return {
        location: 'about',
        overlay: null,
        title: 'The Chronicles of Ariavis',
        plainLabel: 'About',
      };
    }
  }

  if (section === 'contact' && segments.length === 1) {
    return {
      location: 'contact',
      overlay: null,
      title: 'Send a Raven',
      plainLabel: 'Contact',
    };
  }

  if (section === 'credits' && segments.length === 1) {
    return {
      location: null,
      overlay: { type: 'credits' },
      title: 'Credits & Licences',
      plainLabel: 'Credits',
    };
  }

  if (
    import.meta.env.DEV &&
    section === 'style-guide' &&
    segments.length === 1
  ) {
    return {
      location: null,
      overlay: null,
      title: 'Style Guide (Dev)',
      plainLabel: 'Style Guide',
    };
  }

  return {
    location: null,
    overlay: null,
    title: 'You have wandered off the map.',
    plainLabel: 'Not Found',
  };
}
