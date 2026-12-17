import rss from '@astrojs/rss';
import series from '../../data/series.json';
import { getPosts, seriesPosts } from '../../lib/site';

// One feed per series: /series/rune.xml, /series/godot-apps.xml
export function getStaticPaths() {
  return Object.keys(series).map((id) => ({ params: { series: id } }));
}

export async function GET(context) {
  const id = context.params.series;
  const info = series[id];
  const posts = seriesPosts(await getPosts(), id)
    .filter((p) => !p.data.draft)
    .reverse(); // newest part first, like most feeds
  return rss({
    title: `irvin.lab: ${info.title}`,
    description: info.description,
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.part ? `Part ${p.data.part}: ${p.data.title}` : p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `/blog/${p.id}/`,
      categories: p.data.tags,
    })),
    customData: '<language>en-us</language>',
  });
}
