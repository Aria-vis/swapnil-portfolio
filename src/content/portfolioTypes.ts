import type { LandmarkArchetype } from '@/content/schemas';
import type { PlacedLandmark } from '@/content/slots';

export interface PortfolioRegion {
  readonly id: string;
  readonly name: string;
  readonly theme: string;
  readonly direction: string;
  readonly terrainStyle: string;
  readonly colour: string;
}

export interface PortfolioStackItem {
  readonly name: string;
  readonly group: string;
}

export interface PortfolioProjectResult {
  readonly metric: string;
  readonly value: string;
  readonly context: string;
}

export interface PortfolioProjectMedia {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}

export interface PortfolioProjectResource {
  readonly label: string;
  readonly url: string;
}

export interface PortfolioProjectSections {
  readonly problem?: string;
  readonly motivation?: string;
  readonly architecture?: string;
  readonly methodology?: string;
  readonly implementation?: string;
}

export interface PortfolioProject {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly depth: 'showcase' | 'compact';
  readonly featured: boolean;
  readonly rank: number;
  readonly role?: string;
  readonly timeframe?: string;
  readonly projectStatus?: string;
  readonly stack: readonly PortfolioStackItem[];
  readonly links: {
    readonly repo?: string;
    readonly repoNote?: string;
    readonly live?: string;
  };
  readonly contributions: readonly string[];
  readonly results: readonly PortfolioProjectResult[];
  readonly architecture?: {
    readonly diagram?: string;
  };
  readonly media: readonly PortfolioProjectMedia[];
  readonly resources: readonly PortfolioProjectResource[];
  readonly sections: PortfolioProjectSections;
  readonly world: {
    readonly region: string;
    readonly archetype: LandmarkArchetype;
    readonly slot?: string;
    readonly accent: string;
  };
  readonly position: { readonly x: number; readonly z: number };
  readonly isFixture: boolean;
}

export interface PortfolioWriting {
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly publishedAt: string;
  readonly summary: string;
  readonly cover?: string;
  readonly coverAlt?: string;
  readonly externalUrl?: string;
  readonly platform?: string;
  readonly canonicalUrl?: string;
  readonly tags: readonly string[];
  readonly body: string;
  readonly readingMinutes: number;
  readonly isFixture: boolean;
}

export interface PortfolioDesign {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly image: string;
  readonly alt: string;
  readonly category: string;
  readonly context?: string;
  readonly createdAt?: string;
  readonly canva?: {
    readonly url: string;
    readonly linkType: 'view' | 'edit' | 'template';
  };
  readonly publishedUrl?: string;
  readonly editLinkConfirmed?: boolean;
  readonly imageMeta?: {
    readonly width?: number;
    readonly height?: number;
    readonly webpSrcSet?: string;
    readonly avifSrcSet?: string;
  };
  readonly isFixture: boolean;
}

export interface PortfolioAboutEducationItem {
  readonly institution: string;
  readonly degree: string;
  readonly programme: string;
  readonly start: string;
  readonly end?: string;
  readonly location?: string;
  readonly grade?: string;
  readonly coursework?: readonly string[];
}

export interface PortfolioAboutSkillCategory {
  readonly name: string;
  readonly skills: readonly string[];
}

export interface PortfolioAboutExperienceItem {
  readonly type:
    | 'internship'
    | 'position'
    | 'leadership'
    | 'competition'
    | 'certification'
    | 'achievement';
  readonly title: string;
  readonly organisation: string;
  readonly start: string;
  readonly end?: string;
  readonly bullets: readonly string[];
}

export interface PortfolioAbout {
  readonly story?: {
    readonly portrait?: string;
    readonly portraitAlt?: string;
    readonly body: string;
    readonly isFixture: boolean;
  };
  readonly education?: {
    readonly items: readonly PortfolioAboutEducationItem[];
    readonly isFixture: boolean;
  };
  readonly skills?: {
    readonly coreStrengths: readonly string[];
    readonly categories: readonly PortfolioAboutSkillCategory[];
    readonly isFixture: boolean;
  };
  readonly experience?: {
    readonly items: readonly PortfolioAboutExperienceItem[];
    readonly isFixture: boolean;
  };
  readonly resume?: {
    readonly file: string;
    readonly updatedAt: string;
    readonly contactDetailsConfirmed?: boolean;
    readonly isFixture: boolean;
  };
}

export interface PortfolioHero {
  readonly headline?: string;
  readonly valueProposition?: string;
  readonly intro?: string;
  readonly highlights: readonly string[];
  readonly availability?: string;
  readonly resumeLinked: boolean;
  readonly isPending: boolean;
  readonly isFixture: boolean;
}

export interface PortfolioContactConfig {
  readonly emailParts?: {
    readonly user: string;
    readonly domain: string;
    readonly tld: string;
  };
}

export interface PortfolioData {
  readonly ownerName: string;
  readonly siteTitle: string;
  readonly repository: string;
  readonly links: {
    readonly github?: string;
    readonly linkedin?: string;
    readonly other: readonly { readonly label: string; readonly url: string }[];
  };
  readonly contact: PortfolioContactConfig;
  readonly hero: PortfolioHero;
  readonly regions: readonly PortfolioRegion[];
  readonly placements: readonly PlacedLandmark[];
  readonly projects: readonly PortfolioProject[];
  readonly featuredProjects: readonly PortfolioProject[];
  readonly writing: readonly PortfolioWriting[];
  readonly designs: readonly PortfolioDesign[];
  readonly about: PortfolioAbout;
  readonly usingFixtures: boolean;
}
