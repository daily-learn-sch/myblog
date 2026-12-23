import { getCollection, type CollectionEntry } from 'astro:content';

export type TutorialEntry = CollectionEntry<'tutorials'>;

export interface EnrichedTutorial {
  entry: TutorialEntry;
  slug: string;
  url: string;
  title: string;
  shortTitle: string;
  description: string;
  date: Date;
  updated: Date;
  category: string;
  series: string;
  seriesOrder: number;
  tags: string[];
  difficulty: string;
  featured: boolean;
  chars: number;
  readMin: number;
  mermaidCount: number;
}

export function computeArticleMetrics(body: string = '') {
  const clean = body
    .replace(/```[\s\S]*?```/g, (m) => m.slice(0, 120))
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/[#>*`_\-\[\]\(\)|]/g, ' ');
  const cjk = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = (clean.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  const totalChars = body.length;
  const readMin = Math.max(3, Math.round((cjk / 420) + (words / 220)));
  const mermaidCount = (body.match(/```mermaid\b/g) || []).length;
  return { chars: totalChars, readMin, mermaidCount };
}

export async function getAllTutorials(): Promise<EnrichedTutorial[]> {
  const entries = await getCollection('tutorials', ({ data }) => !data.draft);
  return entries
    .map((entry) => {
      const slug = entry.id.replace(/\.md$/, '');
      const metrics = computeArticleMetrics(entry.body ?? '');
      return {
        entry,
        slug,
        url: `/tutorials/${slug}`,
        title: entry.data.title,
        shortTitle: entry.data.shortTitle ?? entry.data.title,
        description: entry.data.description,
        date: entry.data.date,
        updated: entry.data.updated ?? entry.data.date,
        category: entry.data.category,
        series: entry.data.series,
        seriesOrder: entry.data.seriesOrder,
        tags: entry.data.tags,
        difficulty: entry.data.difficulty,
        featured: entry.data.featured,
        ...metrics,
      };
    })
    .sort((a, b) => {
      const diff = b.updated.getTime() - a.updated.getTime();
      if (diff !== 0) return diff;
      return b.date.getTime() - a.date.getTime();
    });
}

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatCharsWan(tutorials: EnrichedTutorial[]): string {
  const total = tutorials.reduce((acc, t) => acc + t.chars, 0);
  return (total / 10000).toFixed(1);
}
