# Healthy Lake Huron watershed monitoring: results website

A website that explains more than a decade of stream monitoring by conservation authorities in farm watersheds draining to Lake Huron.

**Live site: https://bdzion.github.io/HLH_watershed_monitoring/**

**All rights reserved.** This repository is not open source. Viewing the website is permitted; copying, redistribution and reuse are not. See [LICENSE](LICENSE) and the site's [terms of use](terms.html). Results are preliminary and have not been peer reviewed.

## What is here

| Path | Contents |
|---|---|
| `index.html` | Home: policy setting, two audience routes, five findings with the process behind each, map of the watersheds |
| `watersheds.html` | One profile per watershed: hydrological signature, storms, water quality and its spread, detectability on three bases, coverage, cautions |
| `compare.html` | The comparison explorer: sortable signature matrix, side-by-side profiles, ranking on any measure, concentration distributions, seasonality, storm response, one real storm, sources inside the watershed |
| `pathways.html` | How water, soil, phosphorus and nitrate move from a field to the lake, and which practice acts on which route |
| `change.html` | **Trends and patterns.** Trends so far, how long an improvement would take to detect, and how the answer changes with the reporting basis. The file name is unchanged so existing links still work |
| `knowledge.html` | What the monitoring has made possible: the papers, theses and partner reports built on the record, and findings from them |
| `next.html` | The plan: monitoring, analysis, watershed model, practice options, primary and secondary indicators, reporting needs |
| `data.html` | Who collected what, how the records were prepared, open questions, what each record supports |
| `glossary.html` | Searchable glossary (generated terms plus the hand-maintained additions) |
| `references.html` | The published sources behind the watershed science used on the site, with DOIs |
| `terms.html` | Ownership and permitted use |
| `assets/style.css` | Styles; no build step |
| `assets/app.js` | Core behaviour: layout, map, watershed profiles, charts, glossary tooltips |
| `assets/explore.js` | The comparison explorer, the pathways page, and the signature, distribution and detectability panels |
| `assets/data/site_data.js` | **Generated.** The numbers behind the site (summaries only) |
| `assets/data/context.js` | **Hand-maintained.** Watershed and management context, terminology, policy framing, glossary additions, references. No numbers |

## Two data files, and why

`site_data.js` is written by the analysis package and is overwritten every time the analysis
is rerun. `context.js` is written by hand and is never overwritten. The split keeps the
interpretation — pathways, policy context, terminology, references, claim-status labels —
out of the generated file, so refreshing the results cannot silently drop the framing, and
editing the framing cannot silently change a number.

Rules of thumb when editing:

- A number, a date, a count, a watershed statistic → it belongs in the analysis package, not here.
- A definition, a caveat, a reference, a policy statement, a glossary entry, a publication → `context.js`.
- A generated glossary definition that needs rewording → `glossary_overrides` in `context.js`, never an edit to `site_data.js`.
- Every statement in `context.js` carries a `status` of `measured`, `established`, `inference`
  or `open`, which the site renders as a visible label. Keep that honest when adding to it.
- `context.js` records DOIs only where they have been confirmed. Where one is unknown, set
  `doi: null` and say so in `doi_note` rather than guessing.

## What is deliberately not here

- No raw or cleaned monitoring data, no sample-level or hourly records.
- No landowner names and no positions of field-edge, tile-drain or berm sites. Only the main stream gauges are mapped.
- No results for the Sauble River or the Bayfield River tributary. Both are present in the generated data and are filtered out of every page: the Sauble until Grey Sauble Conservation Authority has agreed to their release, the Bayfield tributary because it has no flow record and too few samples to analyse. The filter is `shownWs()` in `assets/app.js`.

## How the numbers get here

`assets/data/site_data.js` is written by the analysis package (script `s14_site_data.py`), which reads the same result tables as the technical report, so the site and the report always agree. To refresh the site after the analysis is rerun:

```powershell
python s14_site_data.py <analysis package folder> <this repository folder>
```

Add `--include-sauble` only once Grey Sauble Conservation Authority has given written permission.

On 3 December 2026 the watershed reports package (`HLH_Watershed_Reports_Dec2026`) reanalysed the five small watersheds. Its script
`t07_site_update.py` revises `site_data.js` in place for those five: signatures, flow-weighted mean concentrations, load timing,
exceedance frequencies, concentration–discharge slopes, graded annual loads, the analysis years (`periods`), and the flow-adjusted
trends, each with its grab-sample check and a class (`detected`, `tentative`, `unconfirmed`, `none`). It adds nothing for the Sauble River.

```powershell
python t07_site_update.py <this repository folder>
```

Run it after `s14_site_data.py` whenever that script is rerun, or the December figures are overwritten by the November ones.

The refresh rewrites `site_data.js` only. `context.js`, which holds the watershed and
management context, is left untouched, so the framing survives a reanalysis. After a
refresh, check that nothing in `context.js` quotes a figure that has moved: it is written to
avoid hard-coded numbers, and anything illustrative is read from `site_data.js` at run time.

## Viewing the site

- **Locally:** open `index.html` in a browser. Charts (Chart.js) and the map (Leaflet, OpenStreetMap tiles) load from public hosts, so an internet connection is needed for those parts.
- **Published:** <https://bdzion.github.io/HLH_watershed_monitoring/>, served by GitHub Pages from the `main` branch root. The site is plain static files, so any web server will do. Note that the address is case-sensitive: the repository was renamed, and the lower-case form redirects on GitHub but not on Pages.

## Visibility: please read before changing repository settings

- While this repository is public, everything in it can be viewed and cloned by anyone, whatever the licence says.
- On a free GitHub account, GitHub Pages works only for public repositories. Making the repository private turns the published site off unless the account is on a paid plan (Pro, Team or Enterprise).
- On paid plans a Pages site published from a private repository is still open to anyone with the address, except on GitHub Enterprise Cloud, which can restrict who may view it.
- Pages carry a `noindex` tag and `robots.txt` asks search engines not to index the site. This discourages indexing; it does not prevent access.


## Terminology

The site leads with the established hydrological term and follows it with a plain
explanation, rather than substituting an invented plain-language phrase. Partners meet
these words in the technical reports and the literature, so the site should not make them
translate twice.

| Use | Not |
|---|---|
| flow-weighted mean concentration (FWMC) | strength of the water, average strength |
| annual load | amount carried |
| 10th percentile, median, 90th percentile | lowest tenth, middle, highest tenth |
| yield (load per hectare) | amount leaving each hectare |
| contributing drainage area | land draining to the gauge |
| baseflow index | slow-flow share |
| non-growing-season runoff | water leaving November to April |
| exceedance frequency | samples above the objective |
| total suspended solids (TSS) | sediment, soil in the water |
| soluble reactive phosphorus (SRP) | dissolved phosphorus |
| fully supported / supported with qualifications / exploratory only / not supported | solid / usable with care / first look only / not possible yet |

Every term carries a dotted underline linking it to a glossary entry written in plain
words. The test suite fails if a dotted term has no glossary entry, or if any of the
retired phrases reappears.
