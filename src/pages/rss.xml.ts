import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../site.config';
import { getAllTutorials } from '../utils/tutorials';

export async function GET(context: APIContext) {
  const tutorials = (await getAllTutorials()).sort(
    (a, b) => b.date.getTime() - a.date.getTime()
  );
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    stylesheet: '/rss/styles.xsl',
    trailingSlash: false,
    items: tutorials.map((t) => ({
      title: t.title,
      description: t.description,
      pubDate: t.date,
      link: t.url,
      categories: [t.category, ...t.tags],
    })),
    customData: `<language>${SITE.lang}</language>`,
  });
}
