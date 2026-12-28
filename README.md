# Vanta Mods

An English-language, source-linked catalog of GTA VI community projects. Browse [Vanta Mods](https://vantagta6.github.io/mods/), [Vanta Natives](https://vantagta6.github.io/natives/) or the [Vanta community](https://discord.gg/kn4qXazS9N).

## Browsing

- Search by title, author or tags. Press `/` to focus search. Choose a category in the sidebar or open **Categories** on small screens. Counts respond to the query and current filters.
- Open **Filters** to narrow results. Choose any of several options within one group. Different groups must all match. Check the preview count before applying your selection. Use the chips to remove individual constraints.
- Switch between illustrated cards and a compact list. **Featured** starts with an editorial selection and sorts the rest alphabetically. **Latest release** uses documented release dates.
- Open a project for its evidence, upstream links and related projects. Use arrow keys to browse and Escape to close. The address bar preserves the active search, filters, sort and project.
- Bookmarks and the layout preference stay in this browser. The **Saved** tab depends on this device's bookmarks. No sign-in or external tracking is required.

## Scope

The first editorial review on 27 December 2026 covers 39 mods, three frameworks, two tools and one multiplayer platform. The goal is 100 distinct mods. Every entry has a publisher-controlled project page. We link to project pages and do not distribute mods, game files, media or installers. No game execution or security review is implied.

| Category | Entries | Category | Entries |
| --- | ---: | --- | ---: |
| Roleplay & Life | 7 | Zombies & Survival | 7 |
| Gameplay | 5 | Trainers & Menus | 5 |
| Superpowers | 3 | Vehicles | 3 |
| Music & Radio | 2 | Animations | 2 |
| Multiplayer | 2 | Police & Emergency | 2 |
| SDKs & Libraries | 2 | Tools & Utilities | 2 |
| Characters & Clothing | 1 | Graphics & Environment | 1 |
| Maps & Interiors | 1 | Total | 45 |

Evidence labels describe the main source of each entry. This snapshot has 28 author descriptions, 15 dated release records, one demo and one prototype. No entries were tested in game by Vanta. A documented version may exist without a known release date. Source availability and licensing are separate. A license label refers to the documented project or version only. Follow upstream terms.

## Run locally

Open `docs/index.html` directly. No server, account or mod installation is required. For development use Node.js 22 and Chrome, setting `CHROME_PATH` to the executable if needed.

```sh
npm install --ignore-scripts
npm run build
npm run check
npm test
npm run ui
```

Edit records under `data/mods` and observations under `data/versions.json`. The build validates both schemas, canonical identities, allowed URLs, related IDs, categories and release evidence before generating `docs/data.js`. The UI has no network dependencies. Source files use LF line endings.

## Publication and monitoring

Choose **Settings → Pages → GitHub Actions**. The Catalog workflow checks pull requests and deploys only the validated `docs` directory on main. Run Catalog manually after changing Pages settings if necessary. Verify the deployment URL and a direct link such as [Dead City](https://vantagta6.github.io/mods/#dead-city).

Daily review is configured for 12:17 UTC. It checks source and author links, lists GitHub release candidates and searches two GitHub topics for new repositories. It only produces a JSON artifact. Run `npm run monitor` for a local report in `reports/review.json`. HEAD failures, redirects and release candidates need human review. Check the first scheduled run separately from a manual run.

Read [contribution guidelines](CONTRIBUTING.md) and the [review queue](REVIEW.md). Vanta Mods is an independent community project, unaffiliated with Rockstar Games or Take-Two Interactive.
