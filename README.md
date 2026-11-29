# Phoenix Vanz — Forge redesign on the existing stack

The new UI from the approved pitch, built **inside the owner's own Nuxt 4 frontend**, talking to his **Django 5.2 backend unchanged**.
Rules for anyone touching this: [`CLAUDE.md`](CLAUDE.md).

## What's here

| Path | What |
|---|---|
| `phoenix-main/` | His Django backend. **Code identical to the original** (only local `.env`, `.venv/`, `db.sqlite3`, `media/` added, all gitignored). |
| `phoenix-frontend/` | His Nuxt frontend with the redesigned UI. Server routes, composables, utils, tests: untouched. |
| `REDESIGN.patch` | The whole frontend change as one diff against `../their-source-code/phoenix-frontend-master`. This is what goes to the owner. |
| `tools/seed_local.py` | Fills a local SQLite DB with the live catalogue (7 categories, 12 products, 65 photos, 84 options, 3 slides) through his own models. Refuses to run on Postgres. |
| `tools/splice_template.py` | How templates were swapped while keeping each `<script setup>` byte-identical. |

## Run it locally (Windows, PowerShell)

Needs Python 3.12+ and Node 22 (his `engines`; Node 24 also worked here).

```powershell
cd phoenix-main
python -m venv .venv; .venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python ..\tools\seed_local.py
.venv\Scripts\python manage.py runserver 127.0.0.1:8000
```

```powershell
cd phoenix-frontend
npm ci
npm run dev        # http://localhost:3000
```

Both `.env` files are local-only, with freshly generated dev secrets (cart credential shared by both sides, contact proxy secret shared by both sides). Copy from each repo's `.env.example` if you start fresh. Email goes to the Django console.

## Checks (all passed 29 Nov 2026)

| Check | Result |
|---|---|
| `python manage.py check` / `makemigrations --check --dry-run` | no issues / no changes |
| Backend vs original (`diff -r`, local files excluded) | identical |
| `npm run build` | pass |
| `npm run test:cart-access` (needs a build first: one test boots `.output/`) | 88 pass, 0 fail |
| Whitespace (`git diff --no-index --check`) | clean |
| `git apply REDESIGN.patch` on the original | applies, result identical |
| Browser: all pages, options price, start basket, add to cart, basket, contact enquiry, 390px phone, mobile menu | working |
| Console on fresh loads of home, about, product | no errors, no hydration warnings |

**Not measured:** Lighthouse. Built to protect it (self-hosted fonts with preload and metric fallbacks, no new JS deps, first slide `fetchpriority="high"`, everything else lazy, SSR unchanged), but run it on a production build before claiming a score.

## What changed in the UI

- Forge design system: tokens + components in `assets/css/forge.css` (Chakra Petch / Hanken Grotesk / JetBrains Mono, carbon + molten orange). The file opens with a numbered contents list saying which page/component each section styles; colours, fonts and radii are all in section 2.
- Home: full-bleed slide hero (his Django slides, his autoplay/pause/a11y logic), facts strip (`components/HomeFacts.vue`: edit the `facts` list at the top; centred cards on phones, pills on tablets, one row on desktop), range index of his categories, animated van blueprint, process timeline, Elfsight reviews kept, FAQ, workshop card.
- Category: photo header + product tiles. Product: gallery with arrows/count + his Swiper thumbs + lightbox, option cards, live estimate box, terms, add to basket.
- Basket / checkout / orders / confirmation / contact / about: restyled; all tested copy and states kept.
- Logo mark as SVG (`PhoenixMark.vue`) because `logo.png` is black-on-white and disappears on dark.

## For the owner to decide

- Copy is only his or owner-confirmed (no review counts, warranty or hours were added from the pitch).
- `about.vue` uses `info@phoenixvanz.com`, contact uses `sales@` — left as he wrote it.
- `/about` and `/services` have no `useHead` title (pre-existing). `/about` is now linked in the nav; `/services` still isn't.
- Footer links to Instagram (`@phoenix_vanz`) — confirm he wants it.
