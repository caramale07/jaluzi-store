# Jaluz Store website

A one-page business-card site for a store in Baku that sells window blinds (jaluzi) and gates and doors (darvaza) for garages, parking areas and houses. There is no shop and no cart. Visitors can call, write on WhatsApp or request a master to take measurements, and they can see the store on a map.

Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies, no CDN, no web fonts. Every asset path is relative, so the site works at a domain root and under a subpath such as `https://<user>.github.io/jaluzi-store/`.

## Features

- Interactive hero: a wall of vertical slats on a canvas. Slats rotate open around the pointer and show a dusk scene of Baku behind them. Touch drag works, an idle auto sweep plays a couple of passes when nobody interacts and then the hero settles and stops redrawing, and the loop pauses when the tab is hidden or the hero is off-screen. With `prefers-reduced-motion: reduce` the hero is a static, partly open frame with no animation.
- Azerbaijani (default) and Russian, with a switcher. The choice is stored in `localStorage` and `?lang=ru` or `?lang=az` overrides it.
- Product overview, how we work, a "call a master" form, contacts and an embedded Google Map.
- Mobile first, with a bottom action bar (Call, WhatsApp, Measure) on phones.

## Files

```
index.html                  page structure
css/styles.css              all styles
js/config.js                contact data, map, hero knobs, RU and AZ texts
js/i18n.js                  language switching
js/hero.js                  slat animation
js/main.js                  contacts rendering, menu, map loading, form
tests/smoke.mjs             smoke tests (static checks, optional browser checks)
assets/favicon.svg          icon
assets/og-image.svg         social preview image
.github/workflows/pages.yml GitHub Pages deployment
```

## Preview locally

```
python3 -m http.server 8080
```

Open http://localhost:8080/. To check the subpath case, serve the parent folder and open `/jaluzi-store/`.

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. In the repository go to Settings, Pages, and set Source to "GitHub Actions".
3. Push to `main` (or run the "Deploy to GitHub Pages" workflow manually). The workflow in `.github/workflows/pages.yml` copies the site files into `_site` and publishes them.

Any other static host (Netlify, Cloudflare Pages, nginx) also works: upload the files as they are.

The `og:image` tag uses a relative path. Social networks usually need an absolute URL and often do not render SVG, so after you know the final domain, replace it with an absolute link to a PNG. `og:title` and `og:description` follow the selected language in the browser, but crawlers do not run JavaScript and read the Azerbaijani text in `index.html`.

## Placeholders to replace before launch

All of these live in `js/config.js` and are marked `PLACEHOLDER` there. The values on the page are visibly fake (`XX`).

| Field in `js/config.js` | Current value | What to put |
| --- | --- | --- |
| `phones[0].display` and `.tel` | `+994 XX XXX XX XX` | Real phone number. `tel` has no spaces |
| `whatsapp` | `994XXXXXXXXX` | WhatsApp number, digits only, with country code |
| `whatsappDisplay` | `+994 XX XXX XX XX` | The same number as shown to visitors |
| `email` | `info@jaluzstore.example` | Real email |
| `address.ru` and `address.az` | street is real, house number is `XX` | House number |
| `hours.ru` and `hours.az` | `XX:00 - XX:00` | Opening hours, with days if needed |
| `socials.instagram`, `facebook`, `tiktok` | empty | Profile URLs. An empty value hides the icon |
| `brand` | `Jaluz Store` | Taken from the map listing. Change if the brand differs |

While a value is still a placeholder (it contains `X`, has too few digits, or the email ends in `.example`), `js/main.js` disables the matching links so visitors are not sent to dead numbers. Call links, WhatsApp links and the email link lose their `href` and are shown dimmed. The request form is disabled and shows a "contacts will appear soon" notice. Everything switches on by itself once real values are in `js/config.js`.

## Copy to confirm with the owner

The texts describe a typical blinds and gates business, not facts supplied by the owner. Check these in `js/config.js` before launch and edit or remove what does not apply:

- The product catalog: five blind types (`j.*`) and six gate and door types (`d.*`), including "entry doors and house gates" (`d.house.*`). The brief gave blinds and gates for garage, parking and house, so remove any type the store does not sell, in `index.html` and in the form `<select>`.
- The process: the master measures at the customer's place, the store manufactures to size, and installs (`s1` to `s4`, `b1` to `b4`, `hero.fact1` to `hero.fact3`, `hero.lead`).
- "Price is given after measurement" (`products.lead`, `b3.d`).
- Time slots in the form (`f.time.*`).

Claims about free measurement, "no hidden payments", "any sizes" and the service area were removed because the owner never stated them. Add them back only if they are true.

## Azerbaijani text

The Azerbaijani dictionary was written without a native review. One wrong word was fixed (`f.time` and `msg.time` now say "Əlverişli vaxt", convenient time). Ask a native speaker to read the whole `az` block in `js/config.js` before launch. The message sent to the store is built from these strings.

## Map

The map link `https://maps.app.goo.gl/qfjtwduYH9igCAGT6?g_st=ic` resolves to the place "Jaluz Store - Жалюзи Шторы" on Academician Hasan Aliyev St, Baku. The embedded map uses the key-free `maps.google.com/maps?q=...&output=embed` form, and the "Open in Google Maps" button uses the original short link. Both are in `CONFIG.map`. The map iframe loads only when the visitor scrolls near it.

The embed searches by the place name and street, so Google picks the pin. The sandbox used to build this site could not render the map and the short link carries no coordinates, only a place id, so the pin was not checked visually. After deploying, confirm the pin is right. To remove the doubt, open the place in Google Maps, choose Share, Embed a map, and paste the `src` of the iframe it gives you into `CONFIG.map.embedSrc`.

## Request form

The site has no backend. When the visitor submits the form (name and phone are required), the page builds a message in the current language and opens `https://wa.me/<number>?text=...`. The page also shows fallback links to call and to send the same text by email (`mailto:`). Nothing is stored or sent to any server by the site.

To use a form service instead (Formspree, Getform and similar), replace the submit handler in `js/main.js`: send `collect()` as JSON with `fetch` to the service URL and show the confirmation block on success.

## Editing texts and languages

All visible texts are in `window.JALUZI_I18N` in `js/config.js`, keyed by the `data-i18n` names in `index.html`. Each key must exist in both `ru` and `az`. `{brand}` is replaced by `CONFIG.brand`. To add a language, add a dictionary, add its code to `LANGS` in `js/i18n.js` and add a button with `data-lang-btn`.

## Hero tuning

`CONFIG.hero` in `js/config.js`:

| Key | Effect |
| --- | --- |
| `slatWidth`, `slatWidthMobile` | Slat width in px on desktop and under 640px |
| `radiusRatio`, `minRadius` | How wide the opening around the pointer is |
| `maxAngleDeg` | How far each slat turns when fully open |
| `easeSpeed` | Speed at which slats follow their target (higher is snappier) |
| `pointerSmoothing` | How quickly the opening follows the cursor |
| `idleDelayMs` | Wait before the auto sweep starts |
| `sweepSpeed` | Speed of the auto sweep |
| `sweepCycles` | Full left-right passes before the hero settles and stops. `0` turns the sweep off. Any pointer or touch input restarts the count |

The scene behind the slats is drawn in `drawScene` in `js/hero.js`.

## Tests

```
node tests/smoke.mjs
```

The static checks need only Node: RU and AZ dictionaries have the same keys, every `data-i18n` key used in `index.html` exists, no em dashes, relative asset paths. Browser checks (hero opening, header strip, idle sweep settling, reduced motion, placeholder guard, language switch, layout overflow, console errors) run when Playwright is available: set `PW_ROOT` to a folder that resolves `playwright-core` and, if needed, `CHROME_PATH` to a Chromium binary. Without them the browser checks are skipped. The checks use the read-only `window.JaluziHero` hook from `js/hero.js`.
