import { getCollection, type CollectionEntry } from 'astro:content';
import seriesData from '../data/series.json';

export type Post = CollectionEntry<'blog'>;

export interface SeriesInfo {
  title: string;
  short: string;
  description: string;
  /** Post ids in reading order. A post can also set `series:` and `part:` in its frontmatter instead. */
  posts?: string[];
}

const SERIES = seriesData as Record<string, SeriesInfo>;

/** Published posts (drafts too when running `npm run dev`), newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
  // Fill in series + part from src/data/series.json for posts that don't set them in frontmatter.
  for (const [id, info] of Object.entries(SERIES)) {
    (info.posts ?? []).forEach((postId, i) => {
      const p = posts.find((x) => x.id === postId);
      if (p && !p.data.series) {
        p.data.series = id;
        p.data.part = i + 1;
      }
    });
  }
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function seriesInfo(id?: string): SeriesInfo | undefined {
  return id ? SERIES[id] : undefined;
}

export function allSeries(): [string, SeriesInfo][] {
  return Object.entries(SERIES);
}

/** The posts of one series, in part order. */
export function seriesPosts(posts: Post[], id: string): Post[] {
  return posts
    .filter((p) => p.data.series === id)
    .sort((a, b) => (a.data.part ?? 0) - (b.data.part ?? 0));
}

/** "Rune on a B70 · part 4", or a fallback from the first tag. */
export function postLabel(p: Post): string {
  const s = seriesInfo(p.data.series);
  if (s && p.data.part) return `${s.short} · part ${p.data.part}`;
  if (s) return s.short;
  return p.data.tags[0] ?? '';
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const longDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
