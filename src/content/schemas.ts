import { z } from 'zod';

export const ARCHETYPES = [
  'watchtower',
  'observatory',
  'forge',
  'waterwheel-mill',
  'lighthouse-harbour',
  'bridge-fortress',
  'walled-hamlet',
  'ruined-abbey',
  'windmill-grange',
  'shipyard',
] as const;

export type LandmarkArchetype = (typeof ARCHETYPES)[number];

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugSchema = z
  .string()
  .regex(
    SLUG_REGEX,
    'Slug must contain only lowercase letters, digits, and single hyphens.',
  );

export const isoDateSchema = z.iso.date({
  message: 'Date must be a valid ISO calendar date (YYYY-MM-DD).',
});

export const httpsUrlSchema = z
  .url({ message: 'URL must be a valid URL.' })
  .refine((val) => val.startsWith('https://'), {
    message: 'URL must use the https:// protocol.',
  });

export const contentStatusSchema = z.enum(['draft', 'review', 'published']);

export const provenanceSchema = z.enum([
  'owner-provided',
  'owner-edited-with-assistance',
]);

export const envelopeSchema = z.object({
  status: contentStatusSchema,
  ownerApproved: z.boolean(),
  approvedAt: isoDateSchema.optional(),
  provenance: provenanceSchema,
});

export const regionSchema = z.object({
  id: slugSchema,
  name: z.string().min(1),
  theme: z.string().min(1),
  direction: z.string().min(1),
  terrainStyle: z.string().min(1),
  colour: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Colour must be a 6-digit hex.'),
});

export const regionsFileSchema = z.object({
  regions: z.array(regionSchema).min(1),
});

export const slotSchema = z.object({
  id: slugSchema,
  region: slugSchema,
  position: z.object({
    x: z.number(),
    z: z.number(),
  }),
  preferredArchetypes: z.array(z.enum(ARCHETYPES)).optional(),
});

export const slotsFileSchema = z.object({
  slots: z.array(slotSchema),
});

export const stackItemSchema = z.object({
  name: z.string().min(1),
  group: z.string().min(1),
});

export const projectResultSchema = z.object({
  metric: z.string().min(1),
  value: z.string().min(1),
  context: z
    .string()
    .min(1, 'Every result entry must include measurement context.'),
});

export const projectMediaSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1, 'Every media item must include meaningful alt text.'),
  caption: z.string().optional(),
});

export const projectResourceSchema = z.object({
  label: z.string().min(1),
  url: httpsUrlSchema,
});

export const projectFrontmatterSchema = envelopeSchema
  .extend({
    title: z.string().min(1),
    summary: z.string().max(240).optional().default(''),
    depth: z.enum(['showcase', 'compact']),
    featured: z.boolean().optional().default(false),
    rank: z.number().int().optional(),
    role: z.string().min(1).optional(),
    timeframe: z.string().optional(),
    projectStatus: z.string().optional(),
    stack: z.array(stackItemSchema).optional().default([]),
    links: z.object({
      repo: httpsUrlSchema.optional(),
      repoNote: z.string().min(1).optional(),
      live: httpsUrlSchema.optional(),
    }),
    contributions: z.array(z.string().min(1)).optional(),
    results: z.array(projectResultSchema).optional(),
    architecture: z
      .object({
        diagram: z.string().min(1).optional(),
      })
      .optional(),
    media: z.array(projectMediaSchema).optional(),
    resources: z.array(projectResourceSchema).optional(),
    world: z.object({
      region: slugSchema,
      archetype: z.enum(ARCHETYPES),
      slot: slugSchema.optional(),
      accent: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .optional(),
    }),
  })
  .superRefine((data, ctx) => {
    if (!data.links.repo && !data.links.repoNote) {
      ctx.addIssue({
        code: 'custom',
        path: ['links', 'repo'],
        message: 'Provide links.repo or links.repoNote for private repos.',
      });
    }
    if (data.depth === 'showcase') {
      if (!data.role) {
        ctx.addIssue({
          code: 'custom',
          path: ['role'],
          message: 'Showcase projects must specify role.',
        });
      }
      if (!data.contributions || data.contributions.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['contributions'],
          message: 'Showcase projects must include specific contributions.',
        });
      }
    }
  });

export const writingFrontmatterSchema = envelopeSchema.extend({
  title: z.string().min(1),
  category: z.string().min(1),
  publishedAt: isoDateSchema,
  summary: z.string().min(1).max(320),
  cover: z.string().min(1).optional(),
  coverAlt: z.string().min(1).optional(),
  externalUrl: httpsUrlSchema.optional(),
  platform: z.string().min(1).optional(),
  canonicalUrl: httpsUrlSchema.optional(),
  tags: z.array(z.string().min(1)).optional(),
});

export const designSchema = envelopeSchema.extend({
  title: z.string().min(1),
  description: z.string().min(1).max(500),
  image: z.string().min(1),
  alt: z.string().min(1, 'Every design must include alt text.'),
  category: z.string().min(1),
  context: z.string().optional(),
  createdAt: isoDateSchema.optional(),
  canva: z
    .object({
      url: httpsUrlSchema,
      linkType: z.enum(['view', 'edit', 'template']),
    })
    .optional(),
  publishedUrl: httpsUrlSchema.optional(),
  editLinkConfirmed: z.boolean().optional(),
});

export const aboutStoryFrontmatterSchema = envelopeSchema.extend({
  portrait: z.string().min(1).optional(),
  portraitAlt: z.string().min(1).optional(),
});

export const aboutEducationSchema = envelopeSchema.extend({
  items: z.array(
    z.object({
      institution: z.string().min(1),
      degree: z.string().min(1),
      programme: z.string().min(1),
      start: z.string().min(1),
      end: z.string().optional(),
      location: z.string().optional(),
      grade: z.string().optional(),
      coursework: z.array(z.string().min(1)).optional(),
    }),
  ),
});

export const aboutSkillsSchema = envelopeSchema.extend({
  coreStrengths: z.array(z.string().min(1)).max(6).optional(),
  categories: z.array(
    z.object({
      name: z.string().min(1),
      skills: z.array(z.string().min(1)).min(1),
    }),
  ),
});

export const aboutExperienceSchema = envelopeSchema.extend({
  items: z.array(
    z.object({
      type: z.enum([
        'internship',
        'position',
        'leadership',
        'competition',
        'certification',
        'achievement',
      ]),
      title: z.string().min(1),
      organisation: z.string().min(1),
      start: z.string().min(1),
      end: z.string().optional(),
      bullets: z.array(z.string().min(1)).min(1),
    }),
  ),
});

export const aboutResumeSchema = envelopeSchema.extend({
  file: z.string().min(1),
  updatedAt: isoDateSchema,
  contactDetailsConfirmed: z.boolean().optional(),
});

export const siteSchema = z.object({
  projectName: z.string().min(1),
  ownerName: z.string().min(1),
  repository: z.string().min(1),
  siteUrl: httpsUrlSchema.optional(),
  tabTitle: z.string().min(1),
  seoDefaultDescription: z.string().min(1),
  hero: z.object({
    status: contentStatusSchema,
    ownerApproved: z.boolean(),
    approvedAt: isoDateSchema.optional(),
    provenance: provenanceSchema.optional(),
    headline: z.string().optional(),
    valueProposition: z.string().optional(),
    intro: z.string().optional(),
    highlights: z.array(z.string().min(1)).optional(),
    availability: z.string().optional(),
    resumeLinked: z.boolean().optional(),
  }),
  links: z.object({
    github: httpsUrlSchema.optional(),
    linkedin: httpsUrlSchema.optional(),
    other: z
      .array(
        z.object({
          label: z.string().min(1),
          url: httpsUrlSchema,
        }),
      )
      .optional(),
  }),
  contact: z
    .object({
      emailParts: z
        .object({
          user: z.string().min(1),
          domain: z.string().min(1),
          tld: z.string().min(1),
        })
        .optional(),
    })
    .optional(),
});

export type RegionData = z.infer<typeof regionSchema>;
export type SlotData = z.infer<typeof slotSchema>;
export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;
export type WritingFrontmatter = z.infer<typeof writingFrontmatterSchema>;
export type DesignData = z.infer<typeof designSchema>;
export type SiteConfigData = z.infer<typeof siteSchema>;
