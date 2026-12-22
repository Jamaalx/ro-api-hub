---
slug: bnr-robor
title: BNR ROBOR / ROBID Reference Rates
category: finance
institution: Banca Națională a României
country: RO
status: stale
verified_at: 2026-05-27
links_checked_at: 2026-12-22
auth: none
protocol: static_files
openapi_spec: false
sandbox_available: false
contract_required: false
pricing: free
rate_limit: none_documented
official_docs: https://www.bnr.ro/1074-baza-de-date-interactiva
api_base_url: unknown
last_known_version: unknown
mandatory_for_business: false
---

# BNR ROBOR / ROBID Reference Rates

## Overview

ROBOR (Romanian Interbank Offered Rate) and ROBID (Bid) are the daily reference interest rates used historically for variable-rate RON loans. Published by BNR each working day for tenors ON, 1W, 1M, 3M, 6M, 9M, 12M. Note: for consumer credits ROBOR has been largely replaced by IRCC since 2019; ROBOR remains relevant for legacy contracts and corporate lending.

There is no dedicated REST API — the rates are published via the daily bulletin page and downloadable CSV.

## Endpoints

BNR rebuilt its site in 2026 and every address previously listed here (`Quotations-of-the-BNR-12.aspx`, `Cotatii-de-piata--BNR-1738.aspx`, the rules PDF) now redirects to the home page. No direct machine-readable address for ROBOR was found on the new site. Start from the interactive database:

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `https://www.bnr.ro/1074-baza-de-date-interactiva` | Interactive statistics database (HTML) |

## Authentication

None.

## Request example

None verified on the new site. If you know a stable address for the daily fixing, please open a pull request.

## Response example

HTML table with the day's ROBID/ROBOR per tenor.

## Existing SDKs / wrappers

| Lang | Tool | Status | Notes |
|------|------|--------|-------|
| Community | Various scrapers | mixed | No widely adopted package |
| Aggregator | `openapi.ro` | active | Has some BNR-derived series |

## Testing approach

- [x] Direct HTTP — set a browser UA
- [x] Cache: rates change once per working day
- [x] On weekends/holidays the page still serves last working day's values
- [ ] No sandbox

## Known issues / gotchas

- **Documented pages are gone (2026-12-22).** They answer 302 to `https://www.bnr.ro/`, so naive checks see HTTP 200.
- ROBOR is being phased out for consumer products — confirm relevance for the use-case
- Page structure may change — implement defensive HTML parsing or rely on CSV downloads
- No machine-readable RSS / webhook — schedule a poller after BNR's typical 11:00 EET publication
- Differences between ROBOR (offer) and ROBID (bid) — pick the right side for the contract

## Tutorial seeds (for content pipeline)

- "Track ROBOR daily and update legacy variable-rate loans automatically"
- "ROBOR vs IRCC: how to migrate consumer loans (legal + tech)"
- "Building a ROBOR time-series API on Cloudflare Workers"

## ro-api-hub integration plan

- [ ] Scraper + parser materialized into Supabase
- [ ] REST endpoint: `GET /v1/robor/today`, `GET /v1/robor/history?tenor=3M`
- [ ] MCP tool: `bnr_robor_today`, `bnr_robor_history`
- [ ] Sister entry for IRCC (Index de Referință pentru Creditele Consumatorilor)

## References

- BNR interactive database: https://www.bnr.ro/1074-baza-de-date-interactiva
- Last manual verification: 2026-05-27
