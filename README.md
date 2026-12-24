# ryanshook.org

**Live site:** [ryanshook.org](https://ryanshook.org)

The landing page for Ryan Shook — pastor and strategic AI advisor for churches and Christian organizations. Single self-contained HTML page with embedded styles, no JavaScript framework. This repository also holds the blog (Jekyll), which is served at [ryanshook.org/blog](https://ryanshook.org/blog).

## Project structure

```
ryanshook.github.io/
├── index.html              # Single-page landing
├── favicon.svg             # Charcoal RS mark with vermillion accent
├── CNAME                   # Custom domain
├── robots.txt              # Crawl directives
├── sitemap.xml             # Search index
├── images/
│   ├── headshot.jpg        # Hero portrait
│   ├── Ryan Speaking.jpg   # Speaking section
│   ├── logos/              # Church logos used in the hero strip
│   │   ├── woodlands.png
│   │   ├── lifechurch.svg
│   │   ├── elevation.png
│   │   └── saddleback.svg
│   └── …
├── chokepoints/            # Standalone interactive page
├── jesus/                  # Interactive page on the historical sources for Jesus
│   ├── index.html          # Page structure and fixed text
│   ├── style.css
│   ├── app.js              # Draws the charts, map, quotes and footnotes from data/
│   ├── stage.js            # Opening WebGL scene
│   └── data/               # JSON files that the page draws from
├── blog/                   # Jekyll blog, served at /blog (see blog/README.md)
└── bin/build               # Builds the root site and the blog into _site/
```

## Page sections

1. **Hero** (charcoal) — H1 with vermillion-accented keyword, lede, credit line, headshot, social links, and a "Churches I've worked with" logo strip.
2. **Mission** (white) — Christ-centered positioning statement.
3. **Strategic support every church needs** (gray) — 2×2 card grid of capabilities.
4. **Speaking & teaching** (white) — image + booking CTA.
5. **Testimonial** (gray) — pull quote with vermillion gradient bar.
6. **Final CTA** (charcoal) — "Working through a hard problem?" + email/LinkedIn buttons.
7. **Footer strip** (charcoal) — name, role, contact, location.

## Tech stack

- **Root site: HTML/CSS only.** No JS framework. Files are copied as they are.
- **Blog:** Jekyll with the Chirpy theme, in `blog/`.
- **Fonts:** [Inter Tight](https://fonts.google.com/specimen/Inter+Tight) + [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts CDN.
- **Hosting:** GitHub Pages, custom domain via CNAME.

## Design system

Tokens, IA, and live copy are documented in [`blog/design.md`](blog/design.md).

| Role | Value |
|---|---|
| Accent | `#fc5f2b` (vermillion) |
| Charcoal | `#18181b` |
| Surface | `#f4f4f5` |
| Hairline | `#e4e4e7` |
| Type | Inter Tight, weights 400 / 600 / 700 |
| Mono | JetBrains Mono 400 |
| Pill radius | 9999px |
| Card radius | 16px |

## SEO

Title, meta description, OG, Twitter card, and Schema.org `Person` + `ProfessionalService` blocks all align to the "AI advisor for churches and nonprofits" positioning. `<link rel="canonical">` set. Favicon at `/favicon.svg`.

## Local preview

```bash
(cd blog && bundle install)   # first time only
bin/build
python3 -m http.server 4173 -d _site
# then open http://localhost:4173/ and http://localhost:4173/blog/
```

To work on the blog only, with live reload:

```bash
cd blog
bundle exec jekyll serve --livereload
# then open http://localhost:4000/blog/
```

## Deployment

Push to `master`. The workflow `.github/workflows/pages-deploy.yml` runs `bin/build` and publishes the root site and the blog together. In Settings > Pages, Source must be "GitHub Actions".

## Contact

Ryan Shook · contact@ryanshook.org · Houston, Texas
