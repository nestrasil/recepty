import { getCollection, type CollectionEntry } from 'astro:content';

export type Recept = CollectionEntry<'recepty'>;

export const WEB = 'https://www.hokejovamama.cz';

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const slugReceptu = (r: Recept) => r.data.slug || slugify(r.id);

export async function vsechnyRecepty() {
  const all = await getCollection('recepty', (r) => !r.data.koncept);
  return all.sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime());
}
