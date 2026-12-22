---
slug: insse-tempo
title: INS TEMPO-Online
category: stats
institution: Institutul Național de Statistică (INS / INSSE)
country: RO
status: active
verified_at: 2026-12-22
links_checked_at: 2026-12-22
auth: none
protocol: REST/JSON
openapi_spec: false
sandbox_available: false
contract_required: false
pricing: free
rate_limit: unknown
official_docs: http://statistici.insse.ro/tempoins/?lang=en
api_base_url: http://statistici.insse.ro:8077/tempo-ins/
last_known_version: unknown
mandatory_for_business: false
---

# INS TEMPO-Online

## Overview

TEMPO-Online is the Romanian National Statistics Institute's public statistical database, exposing thousands of multidimensional matrices (population, economy, labor, prices, etc.). The web UI is at `statistici.insse.ro/tempoins`; under the hood it speaks an undocumented but stable JSON REST API on port 8077 used by community wrappers (`gov2-ro/tempo-ins-dump`, R package `tempo`). Both the website and `gov2-ro/tempo-ins-dump` (last commit 2026-05-07) confirm active operation.

## Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `http://statistici.insse.ro:8077/tempo-ins/context/` | Whole tree of domains and chapters |
| GET | `http://statistici.insse.ro:8077/tempo-ins/matrix/{CODE}` | Metadata of one matrix: dimensions, option ids, definitions, last update |
| POST | `http://statistici.insse.ro:8077/tempo-ins/pivot` | Data for a selection of options, as CSV |

The base is `tempo-ins/`. `tempo-online/` is only the web interface and answers HTML. The API is not officially documented; see also `gov2-ro/tempo-ins-dump`.

## Authentication

None.

## Request example

```bash
# 1. dimensions and option ids of a matrix (resident population on 1 January)
curl 'http://statistici.insse.ro:8077/tempo-ins/matrix/POP105A'

# 2. one value: total population, Romania, 2026
curl -X POST 'http://statistici.insse.ro:8077/tempo-ins/pivot' \
  -H 'Content-Type: application/json' \
  -d '{"encQuery":"1:105:108:112:4931:9685","language":"ro","matCode":"POP105A","matMaxDim":6,"matRegJ":4,"matUMSpec":0}'
```

`encQuery` has one group per dimension, in the order of `dimensionsMap`, separated by `:`. Each group is a comma-separated list of `nomItemId`. `matMaxDim`, `matRegJ` and `matUMSpec` are copied from `details` in the matrix metadata.

## Response example

Answer to request 2 (tested 2026-12-22):

```text
Varste si grupe de varsta, Sexe, Medii de rezidenta, Macroregiuni  regiuni de dezvoltare si judete, Ani, UM: Numar persoane, Valoare
Total, Total, Total, TOTAL, Anul 2026, Numar persoane, 19041322
```

## Existing SDKs / wrappers

| Lang | Package | Status | Notes |
|------|---------|--------|-------|
| Python | `gov2-ro/tempo-ins-dump` | active 2026-05-07 | FastAPI + DuckDB + Parquet normalizer |
| R | `tempo` | community | R wrapper |

## Testing approach

- [x] Direct HTTP test (port 8077)
- [ ] Playwright needed (for UI scraping only)
- [ ] Browser UA spoof needed
- [ ] Sandbox available
- [ ] Local simulator (gov2-ro/tempo-ins-dump can run locally on dumped Parquet)

## Known issues / gotchas

- `pivot` answers CSV text although the content type says `application/vnd.ms-excel`. Commas inside labels are replaced by spaces.
- Option ids belong to the matrix and grow when a year is added. Read them from the metadata, do not hardcode them.
- Some labels end in a space or contain HTML links: trim and strip them.
- Endpoint uses plain **HTTP** (not HTTPS) on port 8077 — mixed-content issues in browsers; proxy via HTTPS if embedding
- API is semi-official / undocumented; matrix codes and dimension orders can change without notice
- Large matrices can be slow — prefer the normalized Parquet dumps from `gov2-ro/tempo-ins-dump` for batch use

## Tutorial seeds (for content pipeline)

- "Querying Romanian census data with the TEMPO-Online JSON API"
- "Caching INS TEMPO matrices as Parquet for analytics"

## ro-api-hub integration plan

- [ ] Catalogue entry
- [ ] OpenAPI 3.1 spec authored from observed traffic
- [ ] HTTPS-terminating proxy
- [ ] MCP tool: `tempo.query(matrix, filters)`

## References

- Web UI: http://statistici.insse.ro/tempoins/?lang=en
- Normalizer: https://github.com/gov2-ro/tempo-ins-dump
- INS: https://insse.ro/
- Last manual verification: 2026-12-22
