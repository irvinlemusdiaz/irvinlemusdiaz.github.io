import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    // Optional series, e.g. series: rune + part: 3 (series titles live in src/data/series.json)
    series: z.string().optional(),
    part: z.number().optional(),
    // Optional search overrides: a sharper <title> and a meta description under ~155 characters
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    // Drafts show up with `npm run dev` but are left out of the live site.
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    kind: z.string(), // e.g. "Desktop App", "Android App", "Homelab"
    stack: z.array(z.string()).default([]),
    status: z.enum(['released', 'in-progress', 'coming-soon']).default('released'),
    order: z.number().default(100),
    color: z.enum(['blue', 'coral', 'lime', 'ink']).default('blue'),
    link: z.string().optional(), // download / repo link
    linkLabel: z.string().optional(),
    // Search: schema.org applicationCategory (e.g. EducationalApplication) and operating system (e.g. "Windows")
    category: z.string().optional(),
    os: z.string().optional(),
    // Optional search overrides: a descriptive <title> and a meta description under ~155 characters
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    // Optional playable web build in public/games/<folder>/index.html
    godotEmbed: z.string().optional(),
    screenshots: z
      .array(z.object({ src: z.string(), alt: z.string(), caption: z.string().optional() }))
      .default([]),
  }),
});

export const collections = { blog, projects };
