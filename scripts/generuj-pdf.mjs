// Po `astro build` vyrobí z tiskových šablon PDF (A4, jedna strana) a Open Graph obrázky.
//   dist/tisk/<slug>.html -> dist/recepty/<slug>.pdf
//   dist/og/<slug>.html   -> dist/recepty/<slug>-og.jpg
// Pomocné šablony pak smaže, aby nebyly na webu.
import { createServer } from 'node:http';
import { readFile, readdir, rm, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const DIST = new URL('../dist/', import.meta.url).pathname;
const TYPY = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

const server = createServer(async (req, res) => {
  const cesta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try {
    const soubor = join(DIST, cesta);
    if (!soubor.startsWith(DIST)) throw new Error('mimo dist');
    const data = await readFile(soubor);
    res.writeHead(200, { 'content-type': TYPY[extname(soubor)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

const slugy = async (dir) =>
  (await readdir(join(DIST, dir)).catch(() => [])).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let chyba = false;
try {
  const page = await browser.newPage();

  for (const slug of await slugy('tisk')) {
    await page.setViewportSize({ width: 794, height: 1123 });
    await page.goto(`${base}/tisk/${slug}.html`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Když se recept nevejde na jednu stranu, postupně zmenšuj písmo (až na 70 %).
    const meritko = await page.evaluate(() => {
      const el = document.getElementById('obsah');
      let s = 1;
      while (el.scrollHeight > el.clientHeight + 1 && s > 0.7) {
        s = Math.round((s - 0.03) * 100) / 100;
        document.documentElement.style.setProperty('--s', String(s));
      }
      return { s, preteka: el.scrollHeight > el.clientHeight + 1 };
    });
    const cil = join(DIST, 'recepty', `${slug}.pdf`);
    await page.pdf({ path: cil, preferCSSPageSize: true, printBackground: true });
    const strany = ((await readFile(cil, 'latin1')).match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    if (strany !== 1 || meritko.preteka) {
      console.error(`✗ ${slug}.pdf: ${strany} stran${meritko.preteka ? ', text se nevejde ani zmenšený' : ''}. Zkrať recept.`);
      chyba = true;
    } else {
      console.log(`✓ recepty/${slug}.pdf (${Math.round((await stat(cil)).size / 1024)} kB, písmo ${Math.round(meritko.s * 100)} %)`);
    }
  }

  await page.setViewportSize({ width: 1200, height: 630 });
  for (const slug of await slugy('og')) {
    await page.goto(`${base}/og/${slug}.html`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(DIST, 'recepty', `${slug}-og.jpg`), type: 'jpeg', quality: 85 });
    console.log(`✓ recepty/${slug}-og.jpg`);
  }
} finally {
  await browser.close();
  server.close();
}

await rm(join(DIST, 'tisk'), { recursive: true, force: true });
await rm(join(DIST, 'og'), { recursive: true, force: true });
if (chyba) process.exit(1);
