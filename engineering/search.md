# Catalog search verification

Baseline 4c1ffcc. Run `node tests/search.test.cjs --bench` from the repository root. Local Node 24.24.0, Linux x64. Values in ms, median / nearest-rank p95, 30 samples following 5 warmups. Plain search times exclude rendering, DOM and UI sort. The 900 entries are real. Larger arrays repeat real records with synthetic IDs in memory only. CPU and GC noise can affect individual runs.

| Rows | Previous eager index | First ranked query incl. lazy index | Previous substring | Ranked query | Previous facets | One-pass facets |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 900 | 1.12 / 2.22 | 2.31 / 3.63 | 0.12 / 0.18 | 0.38 / 0.95 | 4.74 / 7.88 | 0.28 / 0.53 |
| 1,000 | 1.22 / 1.52 | 2.45 / 2.94 | 0.09 / 0.15 | 0.21 / 0.49 | 5.50 / 7.78 | 0.31 / 0.53 |
| 2,000 | 2.64 / 3.74 | 7.42 / 13.11 | 0.21 / 1.97 | 0.38 / 0.81 | 10.05 / 12.51 | 0.61 / 0.66 |
| 5,000 | 6.44 / 7.38 | 13.21 / 22.90 | 0.45 / 0.66 | 0.77 / 1.93 | 26.16 / 39.58 | 1.95 / 4.97 |
| 10,000 | 14.22 / 16.17 | 29.18 / 40.25 | 0.96 / 1.40 | 1.87 / 3.92 | 56.40 / 84.22 | 2.57 / 6.32 |

The first two columns describe different work. The previous page normalized all entries on startup. The new engine defers that work until the first nonempty query (here “Vanta Explorer”). The next pair cycles 12 queries, exceeding the eight-entry result cache. The previous search only tested for substrings. Ranking, extra fields, aliases, typo fallback and category counts add CPU time. Repeated exact lookup measured below 0.01 ms median at all scales. The largest improvement is updating nine filter groups. The reference recomputes each group excluding itself plus the total, with VISE or ViceHook, Mod and MIT active. Tests compare counts against that reference, including saved IDs, a selected category and real text results.

The cache stores only references to matched rows, never the state of favorites or filters. An exact name wins before partial matches and bilingual expansion. Spelling correction is deliberately conservative. It only applies to title words after the entire catalog yields zero literal or synonym results, for alphabetic terms of five to forty letters and a single edit. Explicit sort modes override relevance. Reconsider a separate worker if cold search on a representative mobile device consistently exceeds the interaction budget. The local benchmark alone does not measure field INP.
