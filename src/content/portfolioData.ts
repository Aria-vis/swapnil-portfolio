import manifest from '@/content/generated/manifest.json';
import {
  getDevFixtureAbout,
  getDevFixtureDesigns,
  getDevFixtureHero,
  getDevFixtureProjects,
  getDevFixtureWriting,
} from '@/content/devFixtures';
import type {
  PortfolioAbout,
  PortfolioData,
  PortfolioDesign,
  PortfolioHero,
  PortfolioProject,
  PortfolioRegion,
  PortfolioWriting,
} from '@/content/portfolioTypes';
import type { LandmarkArchetype } from '@/content/schemas';
import type { PlacedLandmark } from '@/content/slots';

interface RawManifestSite {
  projectName?: string;
  ownerName?: string;
  repository?: string;
  siteUrl?: string;
  tabTitle?: string;
  seoDefaultDescription?: string;
  hero?: {
    status?: string;
    ownerApproved?: boolean;
    headline?: string;
    valueProposition?: string;
    intro?: string;
    highlights?: string[];
    availability?: string;
    resumeLinked?: boolean;
  };
  links?: {
    github?: string;
    linkedin?: string;
    other?: Array<{ label: string; url: string }>;
  };
  contact?: {
    emailParts?: { user: string; domain: string; tld: string };
  };
}

interface RawManifestProject {
  slug: string;
  title: string;
  summary: string;
  depth: 'showcase' | 'compact';
  featured?: boolean;
  rank?: number;
  role?: string;
  timeframe?: string;
  projectStatus?: string;
  stack: Array<{ name: string; group: string }>;
  links: { repo?: string; repoNote?: string; live?: string };
  contributions?: string[];
  results?: Array<{ metric: string; value: string; context: string }>;
  architecture?: { diagram?: string };
  media?: Array<{ src: string; alt: string; caption?: string }>;
  resources?: Array<{ label: string; url: string }>;
  sections?: {
    problem?: string;
    motivation?: string;
    architecture?: string;
    methodology?: string;
    implementation?: string;
  };
  world: {
    region: string;
    archetype: LandmarkArchetype;
    slot?: string;
    accent?: string;
  };
}

interface RawManifestWriting {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  summary: string;
  cover?: string;
  coverAlt?: string;
  externalUrl?: string;
  platform?: string;
  canonicalUrl?: string;
  tags?: string[];
  body?: string;
  readingMinutes?: number;
}

interface RawManifestDesign {
  slug: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  category: string;
  context?: string;
  createdAt?: string;
  canva?: { url: string; linkType: 'view' | 'edit' | 'template' };
  publishedUrl?: string;
  editLinkConfirmed?: boolean;
  imageMeta?: {
    width?: number;
    height?: number;
    webpSrcSet?: string;
    avifSrcSet?: string;
  };
}

interface RawManifestAboutEnvelope {
  status?: string;
  ownerApproved?: boolean;
}

interface RawManifestAbout {
  story?: {
    frontmatter: RawManifestAboutEnvelope & {
      portrait?: string;
      portraitAlt?: string;
    };
    body: string;
  };
  education?: RawManifestAboutEnvelope & {
    items: NonNullable<PortfolioAbout['education']>['items'];
  };
  skills?: RawManifestAboutEnvelope & {
    coreStrengths?: string[];
    categories: NonNullable<PortfolioAbout['skills']>['categories'];
  };
  experience?: RawManifestAboutEnvelope & {
    items: NonNullable<PortfolioAbout['experience']>['items'];
  };
  resume?: RawManifestAboutEnvelope & {
    file: string;
    updatedAt: string;
    contactDetailsConfirmed?: boolean;
  };
}

export function estimateReadingMinutes(markdownBody: string): number {
  const words = markdownBody.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function isApprovedPublished(env?: RawManifestAboutEnvelope): boolean {
  return env?.status === 'published' && env.ownerApproved === true;
}

function buildRealProjects(
  rawProjects: RawManifestProject[],
  placements: PlacedLandmark[],
): PortfolioProject[] {
  const placementBySlug = new Map(placements.map((p) => [p.slug, p]));
  return rawProjects
    .map((proj, index) => {
      const placed = placementBySlug.get(proj.slug);
      return {
        slug: proj.slug,
        title: proj.title,
        summary: proj.summary,
        depth: proj.depth,
        featured: proj.featured ?? false,
        rank: proj.rank ?? index + 1,
        role: proj.role,
        timeframe: proj.timeframe,
        projectStatus: proj.projectStatus,
        stack: proj.stack,
        links: proj.links,
        contributions: proj.contributions ?? [],
        results: proj.results ?? [],
        architecture: proj.architecture,
        media: proj.media ?? [],
        resources: proj.resources ?? [],
        sections: proj.sections ?? {},
        world: {
          region: proj.world.region,
          archetype: proj.world.archetype,
          slot: proj.world.slot,
          accent: placed?.accent ?? proj.world.accent ?? '#C9A24B',
        },
        position: placed?.position ?? { x: 0, z: 0 },
        isFixture: false,
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

function resolveHero(site: RawManifestSite): PortfolioHero {
  const hero = site.hero;
  const approved = hero?.status === 'published' && hero.ownerApproved === true;
  if (approved) {
    return {
      headline: hero?.headline,
      valueProposition: hero?.valueProposition,
      intro: hero?.intro,
      highlights: hero?.highlights ?? [],
      availability: hero?.availability,
      resumeLinked: Boolean(hero?.resumeLinked),
      isPending: false,
      isFixture: false,
    };
  }

  if (import.meta.env.DEV) {
    const devHero = getDevFixtureHero();
    if (devHero) {
      return devHero;
    }
  }

  return {
    highlights: [],
    resumeLinked: Boolean(hero?.resumeLinked),
    isPending: true,
    isFixture: false,
  };
}

function resolveAbout(rawAbout: RawManifestAbout | undefined): PortfolioAbout {
  const realStory =
    rawAbout?.story && isApprovedPublished(rawAbout.story.frontmatter)
      ? {
          portrait: rawAbout.story.frontmatter.portrait,
          portraitAlt: rawAbout.story.frontmatter.portraitAlt,
          body: rawAbout.story.body,
          isFixture: false,
        }
      : undefined;

  const realEducation =
    rawAbout?.education && isApprovedPublished(rawAbout.education)
      ? { items: rawAbout.education.items, isFixture: false }
      : undefined;

  const realSkills =
    rawAbout?.skills && isApprovedPublished(rawAbout.skills)
      ? {
          coreStrengths: rawAbout.skills.coreStrengths ?? [],
          categories: rawAbout.skills.categories,
          isFixture: false,
        }
      : undefined;

  const realExperience =
    rawAbout?.experience && isApprovedPublished(rawAbout.experience)
      ? { items: rawAbout.experience.items, isFixture: false }
      : undefined;

  const realResume =
    rawAbout?.resume && isApprovedPublished(rawAbout.resume)
      ? {
          file: rawAbout.resume.file,
          updatedAt: rawAbout.resume.updatedAt,
          contactDetailsConfirmed: rawAbout.resume.contactDetailsConfirmed,
          isFixture: false,
        }
      : undefined;

  const hasAnyRealAbout = Boolean(
    realStory || realEducation || realSkills || realExperience || realResume,
  );

  if (!import.meta.env.DEV || hasAnyRealAbout) {
    return {
      story: realStory,
      education: realEducation,
      skills: realSkills,
      experience: realExperience,
      resume: realResume,
    };
  }

  const devAbout = getDevFixtureAbout();
  return {
    story: realStory ?? devAbout.story,
    education: realEducation ?? devAbout.education,
    skills: realSkills ?? devAbout.skills,
    experience: realExperience ?? devAbout.experience,
    resume: realResume ?? devAbout.resume,
  };
}

let cachedPortfolioData: PortfolioData | null = null;

/**
 * Returns compiled owner content when published, or explicit DEV-only fixtures during development.
 * Production builds never bundle or display development fixture records.
 */
export function getPortfolioData(): PortfolioData {
  if (cachedPortfolioData) {
    return cachedPortfolioData;
  }

  const site = (manifest.site ?? {}) as RawManifestSite;
  const regions = (manifest.regions ?? []) as PortfolioRegion[];
  const placements = (manifest.placement?.placements ?? []) as PlacedLandmark[];

  const rawProjects = (manifest.projects ?? []) as RawManifestProject[];
  const realProjects = buildRealProjects(rawProjects, placements);
  const projects =
    realProjects.length > 0
      ? realProjects
      : import.meta.env.DEV
        ? getDevFixtureProjects()
        : [];

  const featuredExplicit = projects.filter((p) => p.featured);
  const featuredProjects = (
    featuredExplicit.length > 0 ? featuredExplicit : projects
  ).slice(0, 3);

  const rawWriting = (manifest.writing ?? []) as RawManifestWriting[];
  const realWriting: PortfolioWriting[] = rawWriting
    .map((w) => ({
      slug: w.slug,
      title: w.title,
      category: w.category,
      publishedAt: w.publishedAt,
      summary: w.summary,
      cover: w.cover,
      coverAlt: w.coverAlt,
      externalUrl: w.externalUrl,
      platform: w.platform,
      canonicalUrl: w.canonicalUrl,
      tags: w.tags ?? [],
      body: w.body ?? '',
      readingMinutes: w.readingMinutes ?? estimateReadingMinutes(w.body ?? ''),
      isFixture: false,
    }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const writing =
    realWriting.length > 0
      ? realWriting
      : import.meta.env.DEV
        ? getDevFixtureWriting()
        : [];

  const rawDesigns = (manifest.designs ?? []) as RawManifestDesign[];
  const realDesigns: PortfolioDesign[] = rawDesigns.map((d) => ({
    slug: d.slug,
    title: d.title,
    description: d.description,
    image: d.image,
    alt: d.alt,
    category: d.category,
    context: d.context,
    createdAt: d.createdAt,
    canva: d.canva,
    publishedUrl: d.publishedUrl,
    editLinkConfirmed: d.editLinkConfirmed,
    imageMeta: d.imageMeta,
    isFixture: false,
  }));

  const designs =
    realDesigns.length > 0
      ? realDesigns
      : import.meta.env.DEV
        ? getDevFixtureDesigns()
        : [];

  const hero = resolveHero(site);
  const about = resolveAbout(manifest.about as RawManifestAbout | undefined);

  const usingFixtures =
    hero.isFixture ||
    projects.some((p) => p.isFixture) ||
    writing.some((w) => w.isFixture) ||
    designs.some((d) => d.isFixture);

  cachedPortfolioData = {
    ownerName: site.ownerName ?? 'Swapnil Arya',
    siteTitle: site.tabTitle ?? 'Swapnil Arya — Game of Ariavis',
    repository: site.repository ?? 'Aria-vis/swapnil-portfolio',
    links: {
      github: site.links?.github,
      linkedin: site.links?.linkedin,
      other: site.links?.other ?? [],
    },
    contact: {
      emailParts: site.contact?.emailParts,
    },
    hero,
    regions,
    placements,
    projects,
    featuredProjects,
    writing,
    designs,
    about,
    usingFixtures,
  };

  return cachedPortfolioData;
}
