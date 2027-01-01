# Reviewing a public directory snapshot

This is a manual maintenance command, separate from Pages and the daily monitor. Use Python 3.10 or later from the repository root. Keep all inputs, cache and reports outside docs. Do not commit downloaded HTML or publish reports. The tool never inserts or deletes catalog records.

Supply a UTF-8 CSV under reports with one listing per row. Use headers Fonte (directory), Titulo (title), Autor (optional publisher) and Pagina (canonical URL). For the January census use diretorios.csv from the original census and add --pending to the first two commands to filter Triagem labels starting with "sem correspond". To refresh, use a new cache folder for each snapshot. Re-running with the same cache fills missing pages in batches. Use a new report name for each run.

    python -B tools/census_fetch.py reports/input.csv reports/html --limit 50
    python -B tools/census.py reports/input.csv reports/html reports/review.csv
    python -B tools/census_repos.py reports/review.csv reports/html reports/repos.csv --fetch 20
    python -B tests/census_test.py

Only use public listing URLs where allowed. The optional fetcher accepts individual LibertyCity, GTAVIKI and ViceMods pages. Requests are sequential and limited. Stop on access restrictions. A missing page or ambiguous response needs investigation. The repository step defaults to offline and only checks GitHub HTML for external_lead rows. It compares numeric identities within the batch and against any cached Vanta repository pages. Compare GitLab and other hosts separately. No executable or release archive is needed.

## Review rules

* likely_existing requires a catalog repository link plus matching title or author. possible_overlap includes titles or references alone. Either can be a dependency. Inspect the source context.
* external_lead means one plausible repository reference. Multiple listings may describe one mod. One repository can contain several mods. Count neither as one-to-one without reviewing the release and author.
* multiple_refs and no_repo_link need source research. The regex deliberately ignores common dependencies. Lossy Latin name matching can miss translated names.
* Check ownership, redirects, forks, archives, release tag, attached files and reported use for a specific build. Do not turn a successful HTTP response, tag or developer vote into a runtime test claim.
* Review artwork separately. Pin the author's file at a commit, verify decoding, license and exclusions, preserve notices and use the existing fallback otherwise.
* Before deployment refresh the branch against the current catalog. Confirm the date in data/added.json on publication in São Paulo. Run npm run build, npm run check, npm test, npm run pages and npm run ui.
