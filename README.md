# irvinlemusdiaz.com · irvin.lab

Portfolio, blog ("lab notes") and Intel Arc Pro B70 benchmark site, built with [Astro](https://astro.build) and
deployed to GitHub Pages by GitHub Actions.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4321 (drafts are visible here)
npm run build    # production build into dist/ (drafts left out)
```

Keep the `npm run dev` window open while you preview. After pulling changes, stop it (Ctrl + C), `git pull`, and run
it again. If the browser shows an old icon or style, open a private window: browsers cache hard.

## Branches and deploying

| Branch | What happens on push |
|---|---|
| `main` | Builds **and deploys** to irvinlemusdiaz.com (about 2 minutes) |
| `astro-blog` | Builds only, to check big changes safely. Merge into `main` with a pull request to go live. |

Watch the runs in the **Actions** tab ("Build and deploy site"). The workflow is `.github/workflows/deploy.yml`;
GitHub Pages must be set to **Settings → Pages → Source: GitHub Actions**. The custom domain comes from the `CNAME`
file. To roll back, revert the merge commit on `main`.

## Where things live

| What | Where |
|---|---|
| Blog posts | `src/content/blog/*.md` (file name = URL: `my-post.md` → `/blog/my-post/`) |
| Project pages | `src/content/projects/*.md` |
| Post series and their order | `src/data/series.json` |
| Benchmark data | `src/data/benchmarks.json` |
| Frontmatter rules | `src/content.config.ts` |
| Screenshots and images | `public/images/` (use as `/images/name.png`) |
| Godot web builds | `public/games/<name>/index.html` |
| Header, footer, light/dark toggle, `<head>` tags | `src/layouts/Base.astro` |
| The whole design system (colours, type, components) | `src/styles/site.css` |
| Shared helpers (posts, series, dates) | `src/lib/site.ts` |
| Components | `src/components/` (BarChart, ProjectCard, GodotEmbed) |
| Pages | `src/pages/` (one file per URL, see below) |
| RSS feeds | `src/pages/rss.xml.js`, `src/pages/series/[series].xml.js` |

`css/styles.css` at the repo root is left over from the first version of the site and isn't used.

### Pages

| URL | File | Layout |
|---|---|---|
| `/` | `pages/index.astro` | Landing: hero + Rune spec card, latest posts, "Start here" series, projects, services |
| `/blog/` | `pages/blog/index.astro` | Lab notes: RSS box, series cards, all posts with topic filters |
| `/blog/<id>/` | `pages/blog/[id].astro` | Reading layout: series banner, "On this page", prev/next by part, RSS box |
| `/benchmarks/` | `pages/benchmarks.astro` | Dashboard: stat tiles, latest experiment with chart tabs, the rig, experiment log, full details |
| `/projects/` | `pages/projects/index.astro` | Mosaic: first project is the big feature tile |
| `/projects/<id>/` | `pages/projects/[id].astro` | Case study + "Lab notes about" posts tagged with the project's id |
| `/hire/` | `pages/hire.astro` | Work with me: contact form (opens the email app), services, process, FAQ |
| `/rss.xml`, `/series/<id>.xml` | | Feeds for all posts and for each series |

## Design system in one paragraph

One palette everywhere; each page's layout fits its content. Warm charcoal background (`#1a1714`), cream text
(`#ece6dc`), and **amber (`#f0a646`) only on things you can click** (or the winning bar in a chart). Sage means
good, clay means bad. Inter for interface, Source Serif 4 for reading, JetBrains Mono for labels and numbers.
Light mode follows the visitor's device, with a toggle in the nav; every colour is a CSS variable in `site.css`,
so pages never hard-code hex values. Full details are in the Obsidian vault note *irvin.lab Website - 02 - Design
System*.

## Add a blog post

Create `src/content/blog/my-post.md`:

```markdown
---
title: "My post"
description: "One sentence. Shown under the title, in lists, search results and RSS."
date: 2026-12-20
tags: [homelab, rune-ai, beginners]
draft: true   # change to false to publish
---

Write in Markdown here. Use ## headings: they become the "On this page" list.
```

- **Tags:** `homelab`, `godot` and `beginners` drive the filters on `/blog/`. Add the project's file name
  (`rune-ai`, `freecalc`, `loki`...) to list the post on that project's page.
- **Series:** add the post's file name to the end of that series' `posts` list in `src/data/series.json`
  (part numbers follow the list order). Or set `series:` and `part:` in the post's frontmatter. A new key in
  `series.json` is a new series, with its own feed at `/series/<key>.xml`.
- **Images:** put them in `public/images/` and write `![What it shows](/images/name.png)`.

## Add a benchmark run

Add an object to the **top** of `experiments` in `src/data/benchmarks.json` (the first one is the "Latest" card).
Each chart is a list of bars: `"highlight": true` on the option you kept and `"muted": true` on baselines or
rejected options. Use `"higherIsBetter": false` for times. Start every `verdict` with `<b>Adopted…</b>`,
`<b>Not adopted…</b>`, `<b>Retired…</b>`, `<b>Parked…</b>` and so on: the bold words pick the verdict's label and
colour. Update `updated` and, if a top number changed, `headline` (its first four entries also feed the home page).

## Add screenshots or a playable Godot build to a project

In the project's frontmatter:

```yaml
screenshots:
  - { src: /images/freecalc-graph.png, alt: "FreeCalc graphing three functions", caption: "Trace and tangent" }
godotEmbed: freecalc   # loads public/games/freecalc/index.html
```

The first screenshot is also used on the project's tile on `/projects/`. `order: 1` makes a project the big feature
tile. For a web build, export from Godot with **Web** as the platform and **Thread Support turned off** (GitHub
Pages can't send the headers the threaded build needs), and name the HTML file `index.html`. Keep single files
under 100 MB.
