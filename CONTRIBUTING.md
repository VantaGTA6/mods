# Contributing

Use **Issues → Submit a mod** or send a reviewed pull request. Include an author-controlled project URL. No credentials, game files, unofficial mirrors, executable attachments, protection bypasses or multiplayer cheats. Only link media with clear provenance. A release announcement does not establish runtime compatibility.

1. Search existing authors, repository aliases and names, including alternate hosts. Record mirrors as sources, never as new projects. A common name alone is not a duplicate.
2. Add one JSON record under `data/mods/<id>.json`. Use a permanent lower-case slug. Copy field names from an existing entry and check `schema/mod.json`. Use original English descriptions. Record publisher accounts when individual credits are unavailable. Use an existing category or extend the category list.
3. Set missing metadata to `unknown` or null according to the schema. Use only an explicit license for the documented revision. Check bundled dependencies independently before reuse. Include primary sources and the editorial review date. Mark a demo or prototype explicitly. No in-game validation label is enabled in this edition.
4. Add version observations to `data/versions.json` with the current curated observation first per ID, a source already listed in the entry and a date only when evidenced. Keep prior entries for history. Release dates reflect the upstream display. A version in a README alone is not a release date.
5. Run `npm run build`, `npm run check`, `npm test` and `npm run ui`. Include the generated data file. Review any new source host before extending the allowlist. Link related projects by ID.
6. Describe what changed, how you checked it and what remains uncertain. A maintainer reviews evidence before merging. No automated imports.

## Daily review

Read the scheduled artifact and investigate unresolved links, service throttling and moved projects. Do not delete a record based on one failed request. Compare GitHub release notes with tracked versions, including pre-releases. Group forks, mirrors and demos with the underlying project.

Manually check [GTA HUB](https://git.gtahub.st/), [GitLab](https://gitlab.com/explore/projects), [aVIary](https://aviary.at/mods/), [ViceMods](https://vicemods.net/), community posts on Reddit and YouTube, and [official announcements](https://www.rockstargames.com/newswire). Treat listings and videos as leads. Link back to the creator and summarize the evidence in a PR. No automatic posting to social channels.

Record each new ID in `data/added.json` with its first Vanta publication date (YYYY-MM-DD, America/Sao_Paulo). Verify against the successful Pages deployment, especially around midnight. Preserve this date on future reviews.
