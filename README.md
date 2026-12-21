# refulyer.com.br

Website for **Núcleo Social e Cultural Refulyer**, a non-profit association in
Guapimirim (RJ, Brazil) that has offered free activities since 2002 —
currently capoeira, muay thai, ballet and drawing.

Jekyll site, deployed as static files on GitHub Pages. Content lives in
Markdown and YAML; the front-end is plain CSS and vanilla web components, no
bundler and no JavaScript framework. Site copy is Brazilian Portuguese; code,
file names and documentation are English.

## Running locally

```bash
bundle install
bundle exec jekyll serve --port 6223   # http://localhost:6223
```

`PORT` is defined in `.envrc` (untracked; copy from `.envrc.example`).

## Layout

```
_config.yml           site settings and organization details
index.md              home
blog.md               /blog/ — archive index
_posts/               42 posts imported from the old Blogger site
about.md              /sobre/
projects.md           /projetos/
support.md            /como-ajudar/
contact.md            /contato/
404.html

_data/
  navigation.yml      main menu
  projects.yml        activities (cards on home and /projetos/)
  slides.yml          home hero slider photos, in order
  stats.yml           headline numbers
  faq.yml             grouped questions (projects)

_layouts/
  default.html        html shell, header, social embeds, footer, scripts
  page.html           hero + content + closing call to action
  post.html           archived blog post: date, title, text, photo gallery

tools/
  import_blogger.py   Blogger takeout -> _posts + resized photos
  crop_photos.sh      _photos/ originals -> slider and card crops

_photos/              original photos (gitignored; kept outside the repo)

_includes/            head, header, footer, hero, stats, feature,
                      projects, gallery,
                      faq, cta

assets/css/           tokens.css, base.css, layout.css (joined by main.css)
assets/i18n/          en.json (English dictionary for i18next)
assets/js/            main.js, router.js, i18n.js, lib/i18next.js + components/
assets/images/        gitignored locally (all images and icons live in Cloud Storage)
```

## How it fits together

- **Content is data.** Every repeated block — projects, FAQ —
  comes from `_data/*.yml` and is rendered by a Liquid include.
  Page prose lives in the Markdown body; hero text and actions live in front
  matter.
- **Organization details are in one place.** Address, phone, e-mail, CNPJ,
  bank account and social links are set in `_config.yml` under
  `organization:` and read by the footer, the contact page
  and the donation card on `/como-ajudar/`. The official "about" paragraph
  is `about:` in the same file.
- **Web components carry behaviour, not content.** Three custom elements, each in
  its own file under `assets/js/components/`, extending `BaseElement`
  (shadow root + `template()` + attribute helpers):
  `site-nav`, `ref-image`, `faq-item`.
  They receive their data as attributes filled in by Liquid.
  `photo-gallery` and `photo-slider` are light-DOM elements instead: their
  `<img>` children stay in the page and are styled by `layout.css`. Purely
  presentational blocks (the project cards) are plain HTML from an include.
- **No layout jump while scripts and fonts load.** A custom element renders
  nothing of its own until `main.js` defines it, so `layout.css` gives each
  one, under `:not(:defined)`, the box it will have afterwards (the header bar,
  image ratios and captions, FAQ questions). The web fonts
  load with `display=swap`; `tokens.css` declares local fallbacks (`Fraunces
  Fallback`, `Inter Fallback`) resized to their metrics, so the swap does not
  reflow text. Check a change by loading a page with `main.js` and Google
  Fonts blocked and comparing it with the normal load.
- **Shadow DOM plus design tokens.** Component CSS is scoped to the component;
  the custom properties in `assets/css/tokens.css` cross the shadow boundary,
  so the whole site restyles from that one file.
- **No build step for the front-end.** ES modules and `@import` do the joining;
  Jekyll only renders the HTML.
- **Client-side navigation.** `assets/js/router.js` intercepts internal links,
  prefetches pages on hover/focus, and swaps `<main id="content">` inside
  `document.startViewTransition` while keeping `<site-nav>`, social embeds, and
  `<footer>` mounted.
- **Language toggle (Brazil / US flags).** Powered by vendored `i18next`
  (`assets/js/lib/i18next.js`) with English translations in
  `assets/i18n/en.json`. Preference persists in `localStorage` and can also be
  selected via `?lang=en` or `?lang=pt`.

## The news archive

`/blog/` lists every post imported from the institution's two old Blogger
sites, grouped by year; each post renders its text and a photo gallery with a
lightbox (`photo-gallery`, a light-DOM custom element so the grid stays in the
page CSS and the photos stay crawlable).

Re-running the import (idempotent; downloads are cached under
`~/.cache/refulyer-import`):

```bash
python3 -m venv .venv && .venv/bin/pip install -r tools/requirements.txt
.venv/bin/python tools/import_blogger.py \
  --takeout "~/Downloads/Takeout/Blogger/Blogs/Núcleo Social e Cultural Refulyer"
```

Photos are fetched from the Blogger CDN at twice the target size and re-encoded
to max 1000px, JPEG quality 72 — about 99MB for 1268 photos. `MAX_EDGE` and
`JPEG_QUALITY` at the top of the script are the knobs if that needs to shrink.

All images, icons, and blog photos are served from the Cloud Storage bucket
`refulyer-website-attachments` (readable object by object, not listable),
configured via `attachments_url` and `blog_photos_url` in `_config.yml`.
Nothing binary is stored in git. Uploading images:

```bash
gcloud storage cp assets/images/<file>.jpg gs://refulyer-website-attachments/images/ \
  --cache-control="public, max-age=31536000, immutable"
```

Every blog post and `/blog/` carry `<meta name="robots" content="noindex,
noimageindex, noarchive">` and `sitemap: false`. Institutional pages remain
indexable.

## Social embeds

`_includes/social.html` renders a Facebook Page plugin and an Instagram profile
embed above the footer on every page, driven by the `facebook` and `instagram`
URLs in `_config.yml`. The Facebook plugin is capped at 500px wide by Facebook
itself, so both panels are constrained to that width. Instagram officially
supports per-post embeds only (`https://www.instagram.com/p/<id>/embed`); the
profile embed used here is undocumented and may change.

## Logo and images

`assets/images/logo.png` is the institution's logo, trimmed and with the white
background removed; `assets/icons/favicon.png` is the same artwork squared.

The home hero is a photo slider (`<photo-slider>`, enabled by
`hero_slider: true` in `index.md`): nine photos from `_data/slides.yml`, fading
every 5 seconds, paused on hover or focus, with arrows, dots, swipe and arrow
keys; no autoplay under `prefers-reduced-motion`. The activity cards use one
photo each. Both sets are hand-picked crops (5:4 for the slider, 16:10 for the
cards) that keep the faces in frame, made from the originals in `_photos/` by
`tools/crop_photos.sh` — adjust a crop box there and re-run it.

The page photos (enrolment, donations) come from the same crops. For a
missing file, `<ref-image>` draws a placeholder naming it and reveals the photo
as soon as it is dropped into `assets/images/`. The "Quem somos" block on the
home has no image (`feature.html` drops the column when `image` is not given).

The contact page embeds Google Maps for the address in `_config.yml`
(`maps.google.com/maps?q=…&output=embed`, no API key), plus an "Abrir no Google
Maps" link.
The expected file names are listed in
[assets/images/README.md](assets/images/README.md).

## Deploying

`.github/workflows/pages.yml` builds the site with Jekyll and publishes it to
GitHub Pages on every push to `main` (and via manual `workflow_dispatch`).

For the custom domain, add a `CNAME` file containing `refulyer.com.br` and point
the DNS records at GitHub Pages.

URLs are Portuguese (`/sobre/`, `/projetos/`, …) and set via `permalink` in each
page's front matter.

## Content still to confirm with the organization

- **Class schedules and age ranges** for the four activities — not in
  `_data/projects.yml` yet; the cards show `audience` and `schedule` once they
  are added.

Confirmed: address **Rua Afonso Pena, 300 — Parque Santa Eugênia**, phone
**(21) 99718-5197**, e-mail **refulyerong@gmail.com**, CNPJ
**11.369.050/0001-67** (also the Pix key), bank account (Cora, branch 0001,
account 5139289-5), and the about paragraph in `_config.yml`.

Research sources: [Instagram @refulyerong](https://www.instagram.com/refulyerong/),
[Facebook /refulyer](https://www.facebook.com/refulyer/),
[Parque Santa Eugênia blog](http://parquesantaeugenia.blogspot.com/p/servicos-publicos.html),
[Econodata](https://www.econodata.com.br/consulta-empresa/11369050000167-nucleo-social-e-cultural-refulyer).
