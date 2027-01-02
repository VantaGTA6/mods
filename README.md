# Vanta Mods

An English-language, source-linked catalog of GTA VI community projects. Browse [Vanta Mods](https://vantagta6.github.io/mods/), [Vanta Natives](https://vantagta6.github.io/natives/) or the [Vanta community](https://discord.gg/kn4qXazS9N).

## Browsing

- Search by title, author or tags. Press `/` to focus search. Choose a category in the sidebar or open **Categories** on small screens. Counts respond to the query and current filters.
- Open **Filters** to narrow results. Choose any of several options within one group. Different groups must all match. Check the preview count before applying your selection. Use the chips to remove individual constraints.
- Switch between illustrated cards and a compact list. **Featured** starts with an editorial selection and sorts the rest alphabetically. **Latest release** uses documented release dates.
- Open a project for its evidence, upstream links and related projects. Use arrow keys to browse and Escape to close. The address bar preserves the active search, filters, sort and project.
- Bookmarks and the layout preference stay in this browser. The **Saved** tab depends on this device's bookmarks. No sign-in or external tracking is required.

## Multiplayer directory

The Servers view reads the [public PortWatch feed](https://portwatch-vi.xyz/api/servers/live) while the tab is visible. The timestamp comes from the source. Counts are self-reported. Hide restricted excludes explicitly gated servers. Server logos come from each record's icon field. Only PortWatch icon paths, raw GitHub and i.imgur.com raster image URLs are allowed. Images load on demand without a referrer. Missing or failed icons leave the server initials visible. The browser never executes join instructions. A deployment snapshot is used when the live request fails. Run `node tools/servers.cjs` to refresh it locally. Open Platforms & projects for the curated directory.

Open `docs/index.html?tab=multiplayer` through a local server or use the Multiplayer tab. Edit `docs/multiplayer.js` after reviewing the project links. Active means recent development or release activity. Experimental marks early builds. Announced requires a public statement of intent. Unconfirmed means the available material does not establish the current release status. These records are independent of catalog counts.

## Scope

The 2 January 2027 catalog includes 1,596 projects across 15 categories. It covers 1385 mods, 165 tools, 45 frameworks and one multiplayer platform. Entries link to a project page or a reviewed creator demonstration labeled as a prototype. We do not distribute game files or installers.

The catalog links to 528 upstream previews. The other 1068 cards use labeled SVG illustrations in the Vanta palette. Add an explicit slug and subject in `docs/covers.js` for new artwork. Only visible cards and their immediate neighbors request media. An upstream preview always takes priority over an illustration. Vanta Explorer and Vanta World Editor are separate Windows applications in [one toolkit](https://github.com/VantaGTA6/Vanta). The third review added 180 projects and 114 dated release observations. See [review decisions](REVIEW.md) and [preview credits](docs/preview-credits.txt).

We checked that newly listed repositories were public, nonempty and accessible under the expected project identity. A working link does not establish compatibility, download availability or security. The language refers to the primary repository language where reported by GitHub. Version observations without release dates are undated tags. Check the upstream license and third-party notices before reusing code.

## Run locally

Open `docs/index.html` directly. No server, account or mod installation is required. For development use Node.js 22.12+ and Chrome, setting `CHROME_PATH` to the executable if needed.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm test
npm run ui
npm run pages
npm run quality
npm run scale
```

Edit records under `data/mods` and observations under `data/versions.json`. The build validates both schemas, canonical identities, allowed URLs, related IDs, categories and release evidence before generating `docs/data.js`. The catalog works offline. Optional previews load on demand from raw.githubusercontent.com with no referrer. Each URL in docs/previews.js must point to a visually reviewed image from the project README pinned to a commit in that same repository. Missing images fall back to a category icon. Source files use LF line endings.

## Publication and monitoring

Choose **Settings → Pages → GitHub Actions**. Catalog builds and tests a fresh `_site/` from validated sources, then uploads that directory on main. Only the deployment step adds an optional server snapshot. Check [the catalog](https://vantagta6.github.io/mods/), an [old hash](https://vantagta6.github.io/mods/#dead-city) and the [permanent page](https://vantagta6.github.io/mods/project/dead-city/). Use a clean checkout for publication. Never put reports, engineering notes or raw audits into the published folder.

Run `npm run build` after data or interface changes, then commit the input records, tracked data and updated asset references together. Generated route directories are ignored. `npm run pages` validates sources and builds the minified artifact separately. Use `SITE_ROOT=_site` for the full UI suite against it. A failed build should never be published. Preserve IDs across renames. See [routes](engineering/static.md), [media](engineering/media.md) and [search](engineering/search.md).

Daily review is configured for 12:17 UTC. It checks source and author links, lists GitHub release candidates and searches two GitHub topics for new repositories. It only produces a JSON artifact. Run `npm run monitor` for a local report in `reports/review.json`. HEAD failures, redirects and release candidates need human review. Check the first scheduled run separately from a manual run.

Read [contribution guidelines](CONTRIBUTING.md) and the [review queue](REVIEW.md). Vanta Mods is an independent community project, unaffiliated with Rockstar Games or Take-Two Interactive.

## Catalog dates and performance

**Added to Vanta** is the first successful Pages publication in America/Sao_Paulo. The original batches were checked against the Actions runs for 8a10c6d (27 Dec), 7222645, e40ee78, 5a57b6f and af738a4 (28 Dec), and b468d32 (29 Dec 2026). **Recently added** uses this date. **Latest release** uses the tracked version's upstream date where available. Neither field uses the last source review date.

Search, filters and keyboard navigation use the full catalog. Cards mount in batches of 36 while scrolling or via Show more projects. The header and favicon use a 96px derivative of the original 512px Vanta icon.
