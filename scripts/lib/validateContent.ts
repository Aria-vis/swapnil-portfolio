import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import matter from 'gray-matter';
import { ZodError, type z } from 'zod';
import { parse as parseYaml } from 'yaml';
import {
  parseProjectSections,
  type ProjectSections,
} from '../../src/content/markdown';
import {
  aboutEducationSchema,
  aboutExperienceSchema,
  aboutResumeSchema,
  aboutSkillsSchema,
  aboutStoryFrontmatterSchema,
  designSchema,
  projectFrontmatterSchema,
  regionsFileSchema,
  siteSchema,
  slotsFileSchema,
  slugSchema,
  writingFrontmatterSchema,
  type DesignData,
  type ProjectFrontmatter,
  type RegionData,
  type SiteConfigData,
  type SlotData,
  type WritingFrontmatter,
} from '../../src/content/schemas';
import {
  resolveProjectSlots,
  type PlacedLandmark,
  type SlotResolutionResult,
} from '../../src/content/slots';

export interface ValidatedProject {
  readonly slug: string;
  readonly frontmatter: ProjectFrontmatter;
  readonly sections: ProjectSections;
  readonly body: string;
  readonly isFixture: boolean;
}

export interface ValidatedWriting {
  readonly slug: string;
  readonly frontmatter: WritingFrontmatter;
  readonly body: string;
  readonly isFixture: boolean;
}

export interface ValidatedDesign {
  readonly slug: string;
  readonly data: DesignData;
  readonly isFixture: boolean;
}

export interface ValidatedAbout {
  readonly story?: {
    frontmatter: z.infer<typeof aboutStoryFrontmatterSchema>;
    body: string;
  };
  readonly education?: z.infer<typeof aboutEducationSchema>;
  readonly skills?: z.infer<typeof aboutSkillsSchema>;
  readonly experience?: z.infer<typeof aboutExperienceSchema>;
  readonly resume?: z.infer<typeof aboutResumeSchema>;
}

export interface ValidatedContentBundle {
  readonly site: SiteConfigData;
  readonly regions: RegionData[];
  readonly slots: SlotData[];
  readonly projects: ValidatedProject[];
  readonly writing: ValidatedWriting[];
  readonly designs: ValidatedDesign[];
  readonly about: ValidatedAbout;
  readonly placement: SlotResolutionResult;
  readonly fixtureProjects: ValidatedProject[];
  readonly fixtureWriting: ValidatedWriting[];
  readonly fixtureDesigns: ValidatedDesign[];
}

export interface ValidateContentOptions {
  readonly rootDir: string;
  readonly contentDir?: string;
  readonly publicDir?: string;
  readonly includeFixtures?: boolean;
  readonly requireLaunch?: boolean;
}

export interface ValidationOutcome {
  readonly ok: boolean;
  readonly errors: string[];
  readonly warnings: string[];
  readonly bundle: ValidatedContentBundle | null;
}

const PLACEHOLDER_WORDS_REGEX = /\b(TODO|TBD|PENDING)\b/i;
const LOREM_REGEX = /\blorem\b/i;
const OWNER_TOKEN_REGEX = /\{\{\s*OWNER\b/i;
const TEMPLATE_MARKER_REGEX = /<[a-zA-Z][^>\n]{0,60}>/;

function stripFencedCodeBlocks(markdown: string): string {
  return markdown.replace(/```[\s\S]*?```/g, '');
}

function findPlaceholderIssues(
  value: unknown,
  pathLabel: string,
  options: { isMarkdownBody?: boolean } = {},
): string[] {
  const issues: string[] = [];

  if (typeof value === 'string') {
    const checkText = options.isMarkdownBody
      ? stripFencedCodeBlocks(value)
      : value;

    if (PLACEHOLDER_WORDS_REGEX.test(value)) {
      issues.push(
        `${pathLabel}: contains placeholder marker (TODO/TBD/PENDING).`,
      );
    }
    if (LOREM_REGEX.test(value)) {
      issues.push(`${pathLabel}: contains placeholder word "lorem".`);
    }
    if (OWNER_TOKEN_REGEX.test(value)) {
      issues.push(`${pathLabel}: contains unresolved {{OWNER:...}} marker.`);
    }
    if (TEMPLATE_MARKER_REGEX.test(checkText)) {
      issues.push(`${pathLabel}: contains unresolved <...> template marker.`);
    }
    return issues;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      issues.push(...findPlaceholderIssues(item, `${pathLabel}[${index}]`));
    });
    return issues;
  }

  if (value && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      issues.push(...findPlaceholderIssues(nested, `${pathLabel}.${key}`));
    }
  }

  return issues;
}

function formatZodError(error: ZodError, fileLabel: string): string[] {
  return error.issues.map((issue) => {
    const pathStr = issue.path.length > 0 ? issue.path.join('.') : '(root)';
    return `${fileLabel} [${pathStr}]: ${issue.message}`;
  });
}

function readYamlFile<T>(
  filePath: string,
  schema: z.ZodType<T>,
  label: string,
  errors: string[],
): T | null {
  if (!existsSync(filePath)) {
    errors.push(`Missing required file: ${label}`);
    return null;
  }
  try {
    const raw = readFileSync(filePath, 'utf8');
    const parsed = parseYaml(raw) as unknown;
    const result = schema.safeParse(parsed);
    if (!result.success) {
      errors.push(...formatZodError(result.error, label));
      return null;
    }
    return result.data;
  } catch (err) {
    errors.push(
      `${label}: failed to parse YAML (${err instanceof Error ? err.message : String(err)})`,
    );
    return null;
  }
}

function resolveAssetPath(
  assetRef: string,
  itemDir: string,
  publicDir: string,
): string {
  if (assetRef.startsWith('/')) {
    return join(publicDir, assetRef.slice(1));
  }
  if (isAbsolute(assetRef)) {
    return assetRef;
  }
  return resolve(itemDir, assetRef);
}

function checkApprovedEnvelope(
  envelope: {
    status: 'draft' | 'review' | 'published';
    ownerApproved: boolean;
    approvedAt?: string;
  },
  label: string,
  errors: string[],
): void {
  if (envelope.status === 'published') {
    if (!envelope.ownerApproved) {
      errors.push(`${label}: published item must have ownerApproved: true.`);
    }
    if (!envelope.approvedAt) {
      errors.push(`${label}: published item must include approvedAt date.`);
    }
  }
}

function checkSlug(slug: string, label: string, errors: string[]): void {
  const res = slugSchema.safeParse(slug);
  if (!res.success) {
    errors.push(...formatZodError(res.error, label));
  }
}

function loadProjectCollection(
  projectsRoot: string,
  publicDir: string,
  isFixture: boolean,
  errors: string[],
): ValidatedProject[] {
  if (!existsSync(projectsRoot)) {
    return [];
  }

  const entries = readdirSync(projectsRoot, { withFileTypes: true }).filter(
    (entry) => entry.isDirectory(),
  );
  const seenSlugs = new Set<string>();
  const items: ValidatedProject[] = [];

  for (const entry of entries) {
    const slug = entry.name;
    const itemDir = join(projectsRoot, slug);
    const indexFile = join(itemDir, 'index.md');
    const label = isFixture
      ? `fixture project "${slug}"`
      : `content/projects/${slug}/index.md`;

    checkSlug(slug, label, errors);
    if (seenSlugs.has(slug)) {
      errors.push(`${label}: duplicate project slug "${slug}".`);
      continue;
    }
    seenSlugs.add(slug);

    if (!existsSync(indexFile)) {
      errors.push(`${label}: missing index.md.`);
      continue;
    }

    let parsedMatter: matter.GrayMatterFile<string>;
    try {
      parsedMatter = matter(readFileSync(indexFile, 'utf8'));
    } catch (err) {
      errors.push(
        `${label}: failed to parse frontmatter (${err instanceof Error ? err.message : String(err)})`,
      );
      continue;
    }

    const schemaResult = projectFrontmatterSchema.safeParse(parsedMatter.data);
    if (!schemaResult.success) {
      errors.push(...formatZodError(schemaResult.error, label));
      continue;
    }

    const fm = schemaResult.data;
    const body = parsedMatter.content.trim();
    const sections = parseProjectSections(body);

    if (fm.status === 'published') {
      checkApprovedEnvelope(fm, label, errors);
      errors.push(...findPlaceholderIssues(fm, label));
      errors.push(
        ...findPlaceholderIssues(body, `${label} body`, {
          isMarkdownBody: true,
        }),
      );

      if (fm.architecture?.diagram) {
        const diagramPath = resolveAssetPath(
          fm.architecture.diagram,
          itemDir,
          publicDir,
        );
        if (!existsSync(diagramPath)) {
          errors.push(
            `${label}: missing architecture diagram file "${fm.architecture.diagram}".`,
          );
        }
      }

      for (const [idx, media] of (fm.media ?? []).entries()) {
        const mediaPath = resolveAssetPath(media.src, itemDir, publicDir);
        if (!existsSync(mediaPath)) {
          errors.push(
            `${label}: missing media[${idx}] image file "${media.src}".`,
          );
        }
      }
    }

    items.push({ slug, frontmatter: fm, sections, body, isFixture });
  }

  return items;
}

function loadWritingCollection(
  writingRoot: string,
  publicDir: string,
  isFixture: boolean,
  errors: string[],
): ValidatedWriting[] {
  if (!existsSync(writingRoot)) {
    return [];
  }

  const files = readdirSync(writingRoot, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && entry.name.endsWith('.md'),
  );
  const seenSlugs = new Set<string>();
  const items: ValidatedWriting[] = [];

  for (const file of files) {
    const slug = file.name.replace(/\.md$/, '');
    const filePath = join(writingRoot, file.name);
    const label = isFixture
      ? `fixture writing "${slug}"`
      : `content/writing/${file.name}`;

    checkSlug(slug, label, errors);
    if (seenSlugs.has(slug)) {
      errors.push(`${label}: duplicate writing slug "${slug}".`);
      continue;
    }
    seenSlugs.add(slug);

    let parsedMatter: matter.GrayMatterFile<string>;
    try {
      parsedMatter = matter(readFileSync(filePath, 'utf8'));
    } catch (err) {
      errors.push(
        `${label}: failed to parse frontmatter (${err instanceof Error ? err.message : String(err)})`,
      );
      continue;
    }

    const schemaResult = writingFrontmatterSchema.safeParse(parsedMatter.data);
    if (!schemaResult.success) {
      errors.push(...formatZodError(schemaResult.error, label));
      continue;
    }

    const fm = schemaResult.data;
    const body = parsedMatter.content.trim();

    if (fm.cover && !fm.coverAlt) {
      errors.push(`${label}: cover image requires coverAlt text.`);
    }

    if (fm.status === 'published') {
      checkApprovedEnvelope(fm, label, errors);
      errors.push(...findPlaceholderIssues(fm, label));
      errors.push(
        ...findPlaceholderIssues(body, `${label} body`, {
          isMarkdownBody: true,
        }),
      );

      if (!body && !fm.externalUrl) {
        errors.push(
          `${label}: published writing entry must include Markdown body or externalUrl.`,
        );
      }

      if (fm.cover) {
        const coverPath = resolveAssetPath(fm.cover, writingRoot, publicDir);
        if (!existsSync(coverPath)) {
          errors.push(`${label}: missing cover image file "${fm.cover}".`);
        }
      }
    }

    items.push({ slug, frontmatter: fm, body, isFixture });
  }

  return items;
}

function loadDesignsCollection(
  designsRoot: string,
  publicDir: string,
  isFixture: boolean,
  errors: string[],
): ValidatedDesign[] {
  if (!existsSync(designsRoot)) {
    return [];
  }

  const files = readdirSync(designsRoot, { withFileTypes: true }).filter(
    (entry) =>
      entry.isFile() &&
      (entry.name.endsWith('.yaml') || entry.name.endsWith('.yml')),
  );
  const seenSlugs = new Set<string>();
  const items: ValidatedDesign[] = [];

  for (const file of files) {
    const slug = file.name.replace(/\.(yaml|yml)$/, '');
    const filePath = join(designsRoot, file.name);
    const label = isFixture
      ? `fixture design "${slug}"`
      : `content/designs/${file.name}`;

    checkSlug(slug, label, errors);
    if (seenSlugs.has(slug)) {
      errors.push(`${label}: duplicate design slug "${slug}".`);
      continue;
    }
    seenSlugs.add(slug);

    const data = readYamlFile(filePath, designSchema, label, errors);
    if (!data) {
      continue;
    }

    if (data.status === 'published') {
      checkApprovedEnvelope(data, label, errors);
      errors.push(...findPlaceholderIssues(data, label));

      if (data.canva?.linkType === 'edit' && data.editLinkConfirmed !== true) {
        errors.push(
          `${label}: Canva edit links require editLinkConfirmed: true after explicit owner confirmation.`,
        );
      }

      const imagePath = resolveAssetPath(data.image, designsRoot, publicDir);
      if (!existsSync(imagePath)) {
        errors.push(`${label}: missing design image file "${data.image}".`);
      }
    }

    items.push({ slug, data, isFixture });
  }

  return items;
}

function loadAboutSection(
  aboutRoot: string,
  publicDir: string,
  errors: string[],
): ValidatedAbout {
  if (!existsSync(aboutRoot)) {
    return {};
  }

  const about: {
    story?: ValidatedAbout['story'];
    education?: ValidatedAbout['education'];
    skills?: ValidatedAbout['skills'];
    experience?: ValidatedAbout['experience'];
    resume?: ValidatedAbout['resume'];
  } = {};

  const storyPath = join(aboutRoot, 'story.md');
  if (existsSync(storyPath)) {
    const parsed = matter(readFileSync(storyPath, 'utf8'));
    const res = aboutStoryFrontmatterSchema.safeParse(parsed.data);
    if (!res.success) {
      errors.push(...formatZodError(res.error, 'content/about/story.md'));
    } else {
      const body = parsed.content.trim();
      if (res.data.portrait && !res.data.portraitAlt) {
        errors.push('content/about/story.md: portrait requires portraitAlt.');
      }
      if (res.data.status === 'published') {
        checkApprovedEnvelope(res.data, 'content/about/story.md', errors);
        errors.push(
          ...findPlaceholderIssues(res.data, 'content/about/story.md'),
        );
        errors.push(
          ...findPlaceholderIssues(body, 'content/about/story.md body', {
            isMarkdownBody: true,
          }),
        );
        if (res.data.portrait) {
          const imgPath = resolveAssetPath(
            res.data.portrait,
            aboutRoot,
            publicDir,
          );
          if (!existsSync(imgPath)) {
            errors.push(
              `content/about/story.md: missing portrait file "${res.data.portrait}".`,
            );
          }
        }
      }
      about.story = { frontmatter: res.data, body };
    }
  }

  const educationPath = join(aboutRoot, 'education.yaml');
  if (existsSync(educationPath)) {
    const edu = readYamlFile(
      educationPath,
      aboutEducationSchema,
      'content/about/education.yaml',
      errors,
    );
    if (edu) {
      if (edu.status === 'published') {
        checkApprovedEnvelope(edu, 'content/about/education.yaml', errors);
        errors.push(
          ...findPlaceholderIssues(edu, 'content/about/education.yaml'),
        );
      }
      about.education = edu;
    }
  }

  const skillsPath = join(aboutRoot, 'skills.yaml');
  if (existsSync(skillsPath)) {
    const skills = readYamlFile(
      skillsPath,
      aboutSkillsSchema,
      'content/about/skills.yaml',
      errors,
    );
    if (skills) {
      if (skills.status === 'published') {
        checkApprovedEnvelope(skills, 'content/about/skills.yaml', errors);
        errors.push(
          ...findPlaceholderIssues(skills, 'content/about/skills.yaml'),
        );
      }
      about.skills = skills;
    }
  }

  const experiencePath = join(aboutRoot, 'experience.yaml');
  if (existsSync(experiencePath)) {
    const exp = readYamlFile(
      experiencePath,
      aboutExperienceSchema,
      'content/about/experience.yaml',
      errors,
    );
    if (exp) {
      if (exp.status === 'published') {
        checkApprovedEnvelope(exp, 'content/about/experience.yaml', errors);
        errors.push(
          ...findPlaceholderIssues(exp, 'content/about/experience.yaml'),
        );
      }
      about.experience = exp;
    }
  }

  const resumePath = join(aboutRoot, 'resume.yaml');
  if (existsSync(resumePath)) {
    const resume = readYamlFile(
      resumePath,
      aboutResumeSchema,
      'content/about/resume.yaml',
      errors,
    );
    if (resume) {
      if (resume.status === 'published') {
        checkApprovedEnvelope(resume, 'content/about/resume.yaml', errors);
        errors.push(
          ...findPlaceholderIssues(resume, 'content/about/resume.yaml'),
        );
        const pdfPath = resolveAssetPath(resume.file, publicDir, publicDir);
        if (!existsSync(pdfPath)) {
          errors.push(
            `content/about/resume.yaml: resume PDF "${resume.file}" not found in public/.`,
          );
        }
      }
      about.resume = resume;
    }
  }

  return about;
}

/**
 * Validates the entire content tree and enforces every gate from Blueprint Section 19.8.
 */
export function validateContent(
  options: ValidateContentOptions,
): ValidationOutcome {
  const errors: string[] = [];
  const warnings: string[] = [];
  const contentDir = options.contentDir ?? join(options.rootDir, 'content');
  const publicDir = options.publicDir ?? join(options.rootDir, 'public');
  const includeFixtures = options.includeFixtures ?? false;
  const requireLaunch = options.requireLaunch ?? false;

  const site = readYamlFile(
    join(contentDir, 'site.yaml'),
    siteSchema,
    'content/site.yaml',
    errors,
  );
  const regionsFile = readYamlFile(
    join(contentDir, 'world', 'regions.yaml'),
    regionsFileSchema,
    'content/world/regions.yaml',
    errors,
  );
  const slotsFile = readYamlFile(
    join(contentDir, 'world', 'slots.yaml'),
    slotsFileSchema,
    'content/world/slots.yaml',
    errors,
  );

  const regions = regionsFile?.regions ?? [];
  const slots = slotsFile?.slots ?? [];

  if (site) {
    const heroIsPublished = site.hero.status === 'published' || requireLaunch;
    if (heroIsPublished) {
      if (!site.hero.ownerApproved || !site.hero.approvedAt) {
        errors.push(
          'content/site.yaml: published Realm hero requires ownerApproved: true and approvedAt.',
        );
      }
      if (!site.hero.headline?.trim()) {
        errors.push(
          'content/site.yaml: Realm hero is missing owner-supplied headline.',
        );
      }
      if (!site.hero.valueProposition?.trim()) {
        errors.push(
          'content/site.yaml: Realm hero is missing owner-supplied valueProposition.',
        );
      }
      if (!site.hero.intro?.trim()) {
        errors.push(
          'content/site.yaml: Realm hero is missing owner-supplied intro.',
        );
      }
      if (!site.hero.highlights || site.hero.highlights.length < 3) {
        errors.push(
          'content/site.yaml: Realm hero requires 3 to 6 owner-chosen highlights.',
        );
      }
      errors.push(
        ...findPlaceholderIssues(site.hero, 'content/site.yaml.hero'),
      );
    }
  }

  const projects = loadProjectCollection(
    join(contentDir, 'projects'),
    publicDir,
    false,
    errors,
  );
  const writing = loadWritingCollection(
    join(contentDir, 'writing'),
    publicDir,
    false,
    errors,
  );
  const designs = loadDesignsCollection(
    join(contentDir, 'designs'),
    publicDir,
    false,
    errors,
  );
  const about = loadAboutSection(join(contentDir, 'about'), publicDir, errors);

  if (site?.hero.resumeLinked) {
    if (!about.resume) {
      errors.push(
        'content/site.yaml: hero.resumeLinked is true, but content/about/resume.yaml is missing.',
      );
    } else {
      const pdfPath = resolveAssetPath(about.resume.file, publicDir, publicDir);
      if (!existsSync(pdfPath)) {
        errors.push(
          `content/site.yaml: resume is linked, but "${about.resume.file}" does not exist in public/.`,
        );
      }
    }
  }

  let fixtureProjects: ValidatedProject[] = [];
  let fixtureWriting: ValidatedWriting[] = [];
  let fixtureDesigns: ValidatedDesign[] = [];

  if (includeFixtures) {
    const fixtureRoot = join(contentDir, '__fixtures__');
    fixtureProjects = loadProjectCollection(
      join(fixtureRoot, 'projects'),
      publicDir,
      true,
      errors,
    );
    fixtureWriting = loadWritingCollection(
      join(fixtureRoot, 'writing'),
      publicDir,
      true,
      errors,
    );
    fixtureDesigns = loadDesignsCollection(
      join(fixtureRoot, 'designs'),
      publicDir,
      true,
      errors,
    );
  }

  const publishedProjects = projects.filter(
    (p) => p.frontmatter.status === 'published',
  );
  const landmarkInputs = [
    ...publishedProjects,
    ...(includeFixtures ? fixtureProjects : []),
  ].map((p) => ({
    slug: p.slug,
    region: p.frontmatter.world.region,
    archetype: p.frontmatter.world.archetype,
    slot: p.frontmatter.world.slot,
    accent: p.frontmatter.world.accent,
  }));

  const placement = resolveProjectSlots(landmarkInputs, regions, slots);
  errors.push(...placement.errors);

  if (errors.length > 0 || !site) {
    return { ok: false, errors, warnings, bundle: null };
  }

  const publishedSlugs = new Set(publishedProjects.map((p) => p.slug));
  const publishedPlacements: PlacedLandmark[] = placement.placements.filter(
    (p) => publishedSlugs.has(p.slug),
  );
  const publishedSet: SlotResolutionResult = {
    placements: includeFixtures ? placement.placements : publishedPlacements,
    settlements: placement.settlements,
    errors: placement.errors,
  };

  return {
    ok: true,
    errors,
    warnings,
    bundle: {
      site,
      regions,
      slots,
      projects: publishedProjects,
      writing: writing.filter((w) => w.frontmatter.status === 'published'),
      designs: designs.filter((d) => d.data.status === 'published'),
      about,
      placement: publishedSet,
      fixtureProjects,
      fixtureWriting,
      fixtureDesigns,
    },
  };
}
