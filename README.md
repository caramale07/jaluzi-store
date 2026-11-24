# Jaluz Store website

A one-page business-card site for a store in Baku that sells window blinds (jaluzi) and gates and doors (darvaza) for garages, parking areas and houses. There is no shop and no cart. Visitors can call, write on WhatsApp or request a master to take measurements, and they can see the store on a map.

Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies, no CDN, no web fonts. Every asset path is relative, so the site works at a domain root and under a subpath such as `https://<user>.github.io/jaluzi-store/`.

## Features

- Interactive hero: a wall of vertical slats on a canvas. Slats rotate open around the pointer and show a dusk scene of Baku behind them. Touch drag works, an idle auto sweep plays when nobody interacts, and the loop pauses when the tab is hidden or the hero is off-screen. With `prefers-reduced-motion: reduce` the hero is a static, partly open frame with no animation.
- Russian (default) and Azerbaijani, with a switcher. The choice is stored in `localStorage` and `?lang=ru` or `?lang=az` overrides it.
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

The `og:image` tag uses a relative path. Social networks usually need an absolute URL and often do not render SVG, so after you know the final domain, replace it with an absolute link to a PNG.

## Placeholders to replace before launch

All of these live in `js/config.js` and are marked `PLACEHOLDER` there. The values on the page are visibly fake (`XX`).

| Field in `js/config.js` | Current value | What to put |
| --- | --- | --- |
| `phones[0].display` and `.tel` | `+994 XX XXX XX XX` | Real phone number. `tel` has no spaces |
| `whatsapp` | `994XXXXXXXXX` | WhatsApp number, digits only, with country code |
| `whatsappDisplay` | `+994 XX XXX XX XX` | The same number as shown to visitors |
| `email` | `info@jaluzstore.example` | Real email |
| `address.ru` and `address.az` | street is real, house number is `XX` | House number |
| `hours.ru` and `hours.az` | `XX:00 - XX:00` | Opening hours |
| `socials.instagram`, `facebook`, `tiktok` | empty | Profile URLs. An empty value hides the icon |
| `brand` | `Jaluz Store` | Taken from the map listing. Change if the brand differs |

Until the WhatsApp number is replaced, the WhatsApp buttons open `https://wa.me/994`, which does not reach anyone.

The copy also says the measurement is free. Edit the texts in `js/config.js` (`hero.lead`, `hero.fact1`, `measure.title`, `s2.d`) if that is not the store's policy.

## Map

The map link `https://maps.app.goo.gl/qfjtwduYH9igCAGT6?g_st=ic` resolves to the place "Jaluz Store - Жалюзи Шторы" on Academician Hasan Aliyev St, Baku. The embedded map uses the key-free `maps.google.com/maps?q=...&output=embed` form, and the "Open in Google Maps" button uses the original short link. Both are in `CONFIG.map`. The map iframe loads only when the visitor scrolls near it.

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

The scene behind the slats is drawn in `drawScene` in `js/hero.js`.
