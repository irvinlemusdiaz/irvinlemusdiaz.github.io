// Structured data (JSON-LD) for search engines: https://schema.org
// Base.astro always outputs the site + person nodes; pages add their own nodes through the `schema` prop.

export const SITE = 'https://irvinlemusdiaz.com';
export const PERSON_ID = `${SITE}/#irvin`;
export const WEBSITE_ID = `${SITE}/#website`;
export const BLOG_ID = `${SITE}/blog/#blog`;

export type Node = Record<string, unknown>;

export const abs = (path: string) => new URL(path, SITE).toString();

export const person: Node = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Irvin Lemus Diaz',
  url: abs('/hire/'),
  email: 'mailto:irvin.lemus.diaz@gmail.com',
  jobTitle: 'Freelance programmer',
  description: 'Freelance programmer building Godot apps, Python automation and self-hosted AI servers.',
  knowsAbout: ['Godot', 'GDScript', 'Python', 'Automation', 'Self-hosted AI', 'llama.cpp', 'Intel Arc GPUs', 'Linux'],
  sameAs: ['https://github.com/irvinlemusdiaz', 'https://www.linkedin.com/in/irvinlemusdiaz/'],
};

export const website: Node = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: abs('/'),
  name: 'irvin.lab',
  alternateName: 'Irvin Lemus Diaz',
  description: 'Lab notes, Intel Arc Pro B70 benchmarks and projects by Irvin Lemus Diaz.',
  inLanguage: 'en-US',
  publisher: { '@id': PERSON_ID },
};

/** Home › Section › Page. Pass the trail below Home, e.g. [{ name: 'Lab notes', path: '/blog/' }, ...]. */
export function breadcrumbs(trail: { name: string; path: string }[]): Node {
  const items = [{ name: 'Home', path: '/' }, ...trail];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

/** The page itself; `type` can be WebPage, CollectionPage, ProfilePage, ContactPage... */
export function webPage(type: string, path: string, name: string, description: string, extra: Node = {}): Node {
  return {
    '@type': type,
    '@id': `${abs(path)}#webpage`,
    url: abs(path),
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: 'en-US',
    ...extra,
  };
}

/** Serialize the full graph; `<` is escaped so the JSON can't close the <script> tag early. */
export function toJsonLd(nodes: Node[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
