import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const PROJECT_STATUSES = [
  'Released',
  'Active',
  'In Development',
  'Experimental',
  'On Hold',
  'Archived',
  'Planned',
  'Unknown',
] as const;

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string(),
    category: z.string(),
    status: z.enum(PROJECT_STATUSES).default('Unknown'),
    stack: z.array(z.string()).default([]),
    screenshots: z
      .array(
        z.object({
          src: z.string(),
          alt: z.string(),
          caption: z.string().optional(),
        }),
      )
      .default([]),
    version: z.string().default('Unknown'),
    createdDate: z.string().default('Unknown'),
    updatedDate: z.string().default('Unknown'),
    githubUrl: z.string().url().nullable().optional(),
    liveUrl: z.string().url().nullable().optional(),
    platform: z.string().optional(),
    features: z.array(z.string()).default([]),
    architecture: z.string().default('Not yet documented.'),
    timeline: z
      .array(
        z.object({
          date: z.string(),
          note: z.string(),
        }),
      )
      .default([]),
    changelog: z
      .array(
        z.object({
          version: z.string(),
          date: z.string(),
          changes: z.array(z.string()),
        }),
      )
      .default([]),
    knownIssues: z.array(z.string()).default([]),
    devNotes: z.string().default('No development notes recorded yet.'),
    relatedProjects: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    needsReview: z.boolean().default(false),
    order: z.number().default(99),
  }),
});

const lab = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/lab' }),
  schema: z.object({
    experimentId: z.string(),
    title: z.string(),
    slug: z.string(),
    hypothesis: z.string(),
    progress: z.string().default('Unknown'),
    status: z.enum(['Active', 'Experimental', 'On Hold', 'Archived', 'Unknown']).default('Experimental'),
    devNotes: z.string().default(''),
    challenges: z.array(z.string()).default([]),
    results: z.string().default('Pending observation / not yet recorded.'),
    nextSteps: z.array(z.string()).default([]),
    relatedProject: z.string().optional(),
    updatedDate: z.string().default('Unknown'),
  }),
});

const diary = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/diary' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    date: z.string(),
    lang: z.enum(['en', 'vi', 'bilingual']).default('en'),
    tags: z.array(z.string()).default([]),
    summary: z.string(),
    mood: z.string().optional(),
    listening: z.string().optional(),
    isTemplate: z.boolean().default(false),
  }),
});

const archive = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/archive' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    year: z.string(),
    kind: z.enum(['Project', 'Experiment', 'Website Version', 'Milestone', 'Discovery', 'Artifact']),
    summary: z.string(),
    dateLabel: z.string(),
    downloadUrl: z.string().optional(),
    downloadLabel: z.string().optional(),
    screenshot: z.string().optional(),
    relatedUrl: z.string().optional(),
  }),
});

export const collections = { projects, lab, diary, archive };
