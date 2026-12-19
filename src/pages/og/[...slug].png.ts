// Builds one 1200×630 social preview image per page type:
//   /og/site.png, /og/benchmarks.png, /og/blog/<post>.png, /og/projects/<project>.png
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import bench from '../../data/benchmarks.json';
import { getPosts, seriesInfo, seriesPosts, longDate } from '../../lib/site';
import { renderCard, type Card } from '../../lib/og';

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPosts();
  const projects = await getCollection('projects');

  const postCards = posts.map((p) => {
    const s = seriesInfo(p.data.series);
    const total = p.data.series ? seriesPosts(posts, p.data.series).length : 0;
    const card: Card = {
      eyebrow: s && p.data.part ? `LAB NOTE · ${s.short.toUpperCase()} · PART ${p.data.part}` : 'LAB NOTE',
      title: p.data.title,
      sub: [longDate(p.data.date), ...p.data.tags.slice(0, 2)].join(' · '),
      pips: s && p.data.part && total > 1 ? { done: p.data.part, total } : undefined,
    };
    return { params: { slug: `blog/${p.id}` }, props: card };
  });

  const projectCards = projects.map((p) => ({
    params: { slug: `projects/${p.id}` },
    props: {
      eyebrow: `PROJECT · ${p.data.kind.toUpperCase()}`,
      title: p.data.seoTitle ?? p.data.title,
      sub: p.data.stack.slice(0, 4).join(' · '),
    } satisfies Card,
  }));

  return [
    {
      params: { slug: 'site' },
      props: {
        eyebrow: 'FREELANCE PROGRAMMER · HOMELAB · GODOT',
        title: 'I build Godot apps, automation and private AI servers.',
        sub: 'Then I publish what I measure.',
      } satisfies Card,
    },
    {
      params: { slug: 'benchmarks' },
      props: {
        eyebrow: 'BENCHMARKS · INTEL ARC PRO B70 · 32 GB',
        title: `${bench.headline[0].n} tok/s on one Intel Arc Pro B70`,
        sub: 'Local LLM numbers, with the setup for every run',
      } satisfies Card,
    },
    ...postCards,
    ...projectCards,
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const png = await renderCard(props as Card);
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
