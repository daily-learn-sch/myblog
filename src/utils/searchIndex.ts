import { SITE } from '../site.config';
import { getAllTutorials, formatDate } from './tutorials';

export interface SearchIndexItem {
  slug: string;
  url: string;
  title: string;
  shortTitle: string;
  description: string;
  category: string;
  series: string;
  tags: string[];
  date: string;
  readMin: number;
  isPrivate: boolean;
}

export async function buildSearchIndex(): Promise<SearchIndexItem[]> {
  const allTutorials = await getAllTutorials();
  return [
    ...allTutorials.map((t) => ({
      slug: t.slug,
      url: t.url,
      title: t.title,
      shortTitle: t.shortTitle,
      description: t.description,
      category: t.category,
      series: t.series,
      tags: t.tags,
      date: formatDate(t.date),
      readMin: t.readMin,
      isPrivate: false,
    })),
    ...SITE.privateGuides.map((g) => ({
      slug: g.slug,
      url: g.url,
      title: g.title,
      shortTitle: g.shortTitle,
      description: g.description,
      category: g.category,
      series: g.series,
      tags: [...g.tags],
      date: g.date,
      readMin: g.readMin,
      isPrivate: true,
    })),
  ];
}
