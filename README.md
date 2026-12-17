# Recepty Hokejové mámy

Sbírka receptů pro rodiny sportujících dětí od podcastu [Hokejová máma](https://www.hokejovamama.cz).
Web běží na adrese **recepty.hokejovamama.cz**.

- Každý recept má stálý odkaz, např. `/recepty/svestkove-proteinove-muffiny`, a vlastní PDF `/recepty/svestkove-proteinove-muffiny.pdf`.
- PDF (A4, jedna strana) a obrázek pro sdílení na sociálních sítích se vyrobí automaticky při každém buildu.
- Recepty přidáváš v administraci na `/admin`, bez programování.

---

## Jak přidat nový recept (administrace)

1. Otevři **https://recepty.hokejovamama.cz/admin** a klikni na **Přihlásit pomocí GitHub**.
2. Vpravo nahoře klikni na **Nový Recept**.
3. Vyplň formulář:
   - **Název** – např. „Čočková polévka s mrkví“.
   - **Adresa (slug)** – nech prázdné, vytvoří se z názvu (`cockova-polevka-s-mrkvi`). Po zveřejnění ji už neměň, jinak přestanou fungovat odkazy v newsletteru.
   - **Kategorie**, **Krátký úvod**, **Fotka** (na šířku, ideálně 3 : 2, aspoň 1200 px).
   - **Čas přípravy** (jak se zobrazí), **Celkový čas v minutách** (jen číslo, pro Google), **Porce**, **Bílkoviny**, **Vydrží v lednici**.
   - **Suroviny** – každou zvlášť přes „Přidat surovinu“.
   - **Postup** – každý krok zvlášť, čísla se doplní samy.
   - **Tip na závěr**, **Datum přidání**.
4. Klikni na **Zveřejnit → Zveřejnit nyní**. Za 2–3 minuty je recept na webu i s PDF.

Odkaz do newsletteru pak je `https://recepty.hokejovamama.cz/recepty/<slug>` a na PDF `https://recepty.hokejovamama.cz/recepty/<slug>.pdf`.

Když recept chceš mít na webu schovaný, zaškrtni **Skrýt z webu (koncept)**.

> Tip: PDF musí být na jednu stránku. Když je recept dlouhý, písmo se samo zmenší. Kdyby se nevešel ani tak, build skončí chybou a stačí zkrátit postup nebo suroviny.

### Recept bez administrace

Každý recept je jeden soubor v `src/content/recepty/<slug>.md`. Fotka patří do `src/assets/recepty/`. Nejjednodušší je zkopírovat `svestkove-proteinove-muffiny.md` a přepsat hodnoty.

---

## Spuštění na vlastním počítači

Potřebuješ [Node.js](https://nodejs.org) 22 nebo novější.

```bash
npm install
npx playwright install chromium   # prohlížeč pro výrobu PDF, stačí jednou
npm run dev                        # web na http://localhost:4321 (bez PDF)
npm run build                      # celý web včetně PDF do složky dist/
npm run preview                    # náhled hotového buildu
```

---

## Nasazení na Netlify

1. Přihlas se na [app.netlify.com](https://app.netlify.com) přes GitHub.
2. **Add new site → Import an existing project → GitHub** a vyber repozitář `nestrasil/recepty-hokejova-mama`.
3. Nastavení se načte samo ze souboru `netlify.toml` (build `npx playwright install chromium && npm run build`, složka `dist`). Klikni na **Deploy**.
4. Po pár minutách běží web na adrese typu `recepty-hokejova-mama.netlify.app`. V **Site configuration → Change site name** si ji můžeš přejmenovat.

Každá změna v repozitáři (i uložení receptu v administraci) spustí nový build automaticky.

### Zapnutí přihlášení do administrace (jednorázově)

Administrace se přihlašuje přes GitHub. Netlify k tomu potřebuje „OAuth aplikaci“:

1. Na GitHubu otevři **Settings → Developer settings → OAuth Apps → New OAuth App** ([přímý odkaz](https://github.com/settings/applications/new)) a vyplň:
   - Application name: `Recepty Hokejové mámy`
   - Homepage URL: `https://recepty.hokejovamama.cz`
   - Authorization callback URL: `https://api.netlify.com/auth/done`
2. Po vytvoření zkopíruj **Client ID** a klikni na **Generate a new client secret**.
3. V Netlify otevři **Project configuration → Access & security → OAuth → Install provider**, vyber **GitHub** a vlož Client ID a Client secret.
4. Hotovo. Na `/admin` se teď přihlásíš svým GitHub účtem. Upravovat recepty můžou jen lidé, kteří mají do repozitáře přístup.

---

## Připojení subdomény recepty.hokejovamama.cz

DNS domény hokejovamama.cz spravuje **Cloudflare** (nameservery `megan.ns.cloudflare.com` a `bayan.ns.cloudflare.com`).

1. V Netlify: **Domain management → Add a domain** → napiš `recepty.hokejovamama.cz` → **Verify** → **Add domain**. Netlify ti ukáže, kam má záznam vést (např. `recepty-hokejova-mama.netlify.app`).
2. V Cloudflare: [dash.cloudflare.com](https://dash.cloudflare.com) → doména **hokejovamama.cz** → **DNS → Records → Add record**:
   - Type: `CNAME`
   - Name: `recepty`
   - Target: `recepty-hokejova-mama.netlify.app` (adresa z kroku 1)
   - Proxy status: **DNS only** (šedý mráček). S oranžovým mráčkem by Netlify nemohl vydat HTTPS certifikát.
3. Ulož. Do pár minut (max. pár hodin) Netlify subdoménu ověří a sám zapne HTTPS (Let’s Encrypt).

Hlavní web www.hokejovamama.cz se tím nijak nemění.

---

## Jak je projekt postavený

| Co | Kde |
| --- | --- |
| Recepty (Markdown + frontmatter) | `src/content/recepty/*.md` |
| Fotky receptů | `src/assets/recepty/` |
| Kontrola polí receptu | `src/content.config.ts` |
| Úvodní stránka s filtry a hledáním | `src/pages/index.astro` |
| Detail receptu | `src/pages/recepty/[slug].astro` |
| Tisková šablona PDF | `src/pages/tisk/[slug].astro` |
| Šablona obrázku pro sdílení (OG) | `src/pages/og/[slug].astro` |
| Výroba PDF a OG obrázků po buildu | `scripts/generuj-pdf.mjs` |
| Administrace (Decap CMS) | `public/admin/config.yml` |
| Logo, písma a barvy | `public/brand/`, `src/styles/global.css` |

- **Astro** vyrábí čistě statické stránky, žádná databáze ani přihlašování pro čtenáře.
- **PDF** vyrábí po buildu Playwright (Chromium) z tiskové šablony. Písma Teko a Inter jsou do PDF vložená, takže čeština se zobrazí správně všude.
- **Fotky** se při buildu zmenší a převedou do WebP, se záložním JPG.
- **SEO**: title a description, Open Graph obrázek pro každý recept, strukturovaná data schema.org/Recipe, `sitemap.xml`.
- Zaškrtnuté suroviny si prohlížeč pamatuje (localStorage), tlačítko Sdílet používá sdílení v mobilu, jinak zkopíruje odkaz.

### Vzhled podle brand manuálu

- Barvy: modrá `#228BE6`, tmavá `#0B2C3D`, červená `#BB110A`, pozadí `#EEF3F8`, karty bílé se zaoblením 12 px.
- Písma: Teko SemiBold (nadpisy), Inter (text).
- Logo: `public/brand/HM_logo.svg` (bílé, do tmavé hlavičky), další varianty `logo-modre.svg` a `logo-tmave.svg`. Když chceš jiné logo, nahraď soubor `HM_logo.svg` (nebo změň cestu v `src/components/Header.astro`).

### Co ještě doplnit

- Skutečná fotka muffinů (teď je tam zástupný obrázek). Nahraj ji v administraci u receptu.
- Odkaz na Spotify v `src/components/Footer.astro` (teď vede na www.hokejovamama.cz).
