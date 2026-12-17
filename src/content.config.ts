import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const KATEGORIE = [
  'Svačiny na trénink',
  'Hlavní jídla',
  'Lehké večeře',
  'Luštěniny',
  'Polévky',
] as const;

const recepty = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recepty' }),
  schema: ({ image }) =>
    z.object({
      nazev: z.string(),
      slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
      kategorie: z.enum(KATEGORIE),
      uvod: z.string(),
      cas: z.string(),
      cas_celkem_min: z.number().int().positive().optional(),
      porce: z.string(),
      bilkoviny: z.string().optional(),
      trvanlivost: z.string().optional(),
      foto: image(),
      foto_popis: z.string().optional(),
      suroviny: z.array(z.string()).min(1),
      postup: z.array(z.string()).min(1),
      tip: z.string().optional(),
      datum: z.coerce.date(),
      koncept: z.boolean().default(false),
    }),
});

export const collections = { recepty };
