import type { APIRoute } from 'astro';
import { vsechnyRecepty, slugReceptu } from '../lib/recepty';

export const GET: APIRoute = async ({ site }) => {
  const recepty = await vsechnyRecepty();
  const urls = [
    `<url><loc>${new URL('/', site)}</loc></url>`,
    ...recepty.map(
      (r) => `<url><loc>${new URL(`/recepty/${slugReceptu(r)}`, site)}</loc><lastmod>${r.data.datum.toISOString().slice(0, 10)}</lastmod></url>`,
    ),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
