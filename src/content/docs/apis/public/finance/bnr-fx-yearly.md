---
slug: bnr-fx-yearly
title: BNR FX Rates — Yearly History
category: finance
institution: Banca Națională a României
country: RO
status: active
verified_at: 2026-12-22
links_checked_at: 2026-12-22
auth: none
protocol: REST/XML
openapi_spec: false
sandbox_available: false
contract_required: false
pricing: free
rate_limit: none_documented
official_docs: https://www.bnr.ro/23988-cursurile-pietei-valutare-in-format-xml
api_base_url: https://curs.bnr.ro/files/xml/years/
last_known_version: "current"
mandatory_for_business: false
---

# BNR FX Rates — Yearly History

## Overview

For long-term backfills (audit, year-end reporting, retroactive invoicing), BNR publishes one XML per year containing every working-day rate for that year. Same schema as the daily file, just larger.

## Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `https://curs.bnr.ro/files/xml/years/nbrfxrates{YEAR}.xml` | All rates for `{YEAR}` (e.g. `2024`, `2025`, `2026`) |

## Authentication

None.

## Request example

```bash
curl 'https://curs.bnr.ro/files/xml/years/nbrfxrates2025.xml' -o bnr-2025.xml
```

## Response example

```xml
<DataSet xmlns="http://www.bnr.ro/xsd">
  <Body>
    <Cube date="2025-01-03">...</Cube>
    <!-- one per working day, oldest first -->
    <Cube date="2025-12-31">...</Cube>
  </Body>
</DataSet>
```

Tested 2026-12-22 with 2005, 2020, 2024, 2025 and 2026.

## Existing SDKs / wrappers

Same as `bnr-fx-today`. Most wrappers add a `historical(year)` helper that fetches and caches these yearly files.

For analytical use, also see `gov2-ro/tempo-ins-dump` patterns (DuckDB + Parquet) — applicable here to materialize BNR data into Parquet for analytics.

## Testing approach

- [x] Direct HTTP test — no UA spoof
- [x] Files are static and large (~200-300 KB) — cache forever once the year is closed
- [x] For current year, refresh daily

## Known issues / gotchas

- The first year available is 2005; 2004 answers 502.
- Files up to 2025 use the namespace `http://www.bnr.ro/xsd`, the 2026 file uses `https://www.bnr.ro/xsd`. Match on local names.
- Days are listed oldest first, the opposite of the 10-day feed.
- **The host changed (seen 2026-12-22):** the feed lives on `curs.bnr.ro`. The old `https://www.bnr.ro/files/xml/years/nbrfxrates{YEAR}.xml` answers 302 to the BNR home page, so a client that follows redirects gets **HTTP 200 with HTML**, not an error. Check the content type or the root element (`<DataSet`) before parsing.
- HTTPS only: `http://curs.bnr.ro` did not answer when tested.
- Current year's file is incrementally updated — re-fetch daily
- Older closed years are immutable — safe to cache forever
- Same multiplier=100 quirks as the daily feed
- Some currencies were added/removed over years (e.g. HRK removed after Croatia joined EUR in 2023) — handle missing keys

## Tutorial seeds (for content pipeline)

- "Backfill 5 years of BNR rates into PostgreSQL with one script"
- "Build a year-end reconciliation report from BNR XML in DuckDB"
- "Detect currency additions/removals across BNR yearly files"

## ro-api-hub integration plan

- [ ] REST wrapper: `GET /v1/fx/year/{year}` (JSON conversion)
- [ ] Materialized table in the hub's Supabase (Parquet snapshots)
- [ ] MCP tool: `bnr_fx_historical`
- [ ] Cron job that pulls today's daily into the time-series table

## References

- Landing page: https://www.bnr.ro/23988-cursurile-pietei-valutare-in-format-xml
- Last manual verification: 2026-12-22
