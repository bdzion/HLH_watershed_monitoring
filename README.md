# Healthy Lake Huron watershed monitoring: results website

A plain-language website that explains more than a decade of stream monitoring by five conservation authorities in farm watersheds draining to Lake Huron.

**All rights reserved.** This repository is not open source. Viewing the website is permitted; copying, redistribution and reuse are not. See [LICENSE](LICENSE) and the site's [terms of use](terms.html). Results are preliminary and have not been peer reviewed.

## What is here

| Path | Contents |
|---|---|
| `index.html` | Home: key findings, map of the watersheds, ways into the site |
| `watersheds.html` | One profile per watershed: storms, water quality, what was measured, cautions |
| `compare.html` | Side-by-side comparison, storm shapes, one real storm, sources inside the watershed |
| `change.html` | Trends so far, and a tool showing how long it takes to detect an improvement |
| `data.html` | Who collected what, how the records were prepared, open questions, what each record supports |
| `next.html` | The plan: monitoring, analysis, watershed model, practice options, indicators |
| `glossary.html` | Searchable plain-language glossary |
| `terms.html` | Ownership and permitted use |
| `assets/style.css`, `assets/app.js` | Styles and behaviour; no build step |
| `assets/data/site_data.js` | The numbers behind the site (summaries only) |

## What is deliberately not here

- No raw or cleaned monitoring data, no sample-level or hourly records.
- No landowner names and no positions of field-edge, tile-drain or berm sites. Only the main stream gauges are mapped.
- No results for the Sauble River until Grey Sauble Conservation Authority has agreed to their release.

## How the numbers get here

`assets/data/site_data.js` is written by the analysis package (script `s14_site_data.py`), which reads the same result tables as the technical report, so the site and the report always agree. To refresh the site after the analysis is rerun:

```powershell
python s14_site_data.py <analysis package folder> <this repository folder>
```

Add `--include-sauble` only once Grey Sauble Conservation Authority has given written permission.

## Viewing the site

- **Locally:** open `index.html` in a browser. Charts (Chart.js) and the map (Leaflet, OpenStreetMap tiles) load from public hosts, so an internet connection is needed for those parts.
- **Published:** the site is plain static files and can be served by GitHub Pages from the `main` branch root, or by any web server.

## Visibility: please read before changing repository settings

- While this repository is public, everything in it can be viewed and cloned by anyone, whatever the licence says.
- On a free GitHub account, GitHub Pages works only for public repositories. Making the repository private turns the published site off unless the account is on a paid plan (Pro, Team or Enterprise).
- On paid plans a Pages site published from a private repository is still open to anyone with the address, except on GitHub Enterprise Cloud, which can restrict who may view it.
- Pages carry a `noindex` tag and `robots.txt` asks search engines not to index the site. This discourages indexing; it does not prevent access.
