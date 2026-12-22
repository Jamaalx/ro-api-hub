---
slug: nocturntools-apify-ro-supplier-checks
title: Nocturn Tools (Apify) — Romanian Supplier Checks by CUI (ANAF, Balance Sheets, portal.just.ro)
category: aggregator
institution: Nocturn Tools (commercial, Apify Store actors)
country: RO
status: active
verified_at: 2026-12-04
links_checked_at: 2026-12-22
auth: api_key
protocol: REST/JSON
openapi_spec: true
sandbox_available: false
contract_required: false
pricing: pay_as_you_go
rate_limit: "upstream-bound: ANAF v9 batched 100 CUIs/request; ANAF bilant ~1 req/s; portal.just.ro throttled"
official_docs: https://apify.com/nocturntools
api_base_url: https://api.apify.com/v2/acts/
last_known_version: unknown
mandatory_for_business: false
---

# Nocturn Tools — Romanian supplier checks (Apify actors)

## Overview

Four Apify actors that wrap public Romanian sources behind one API (the Apify platform API) and add batching, point-in-time checks and scheduled monitoring with change events. Input is a list of CUIs (or, for the e-Factura actor, invoice files). Each run writes rows to an Apify dataset.

| Actor | Upstream source | What it returns | Price (pay per event) |
|-------|-----------------|-----------------|-----------------------|
| [`nocturntools/ro-supplier-monitor`](https://apify.com/nocturntools/ro-supplier-monitor) | ANAF PlatitorTvaRest v9 | Registration, inactive taxpayer, VAT, cash-accounting VAT, split VAT; check at a past date; monitor mode with change events | $0.005 / company found |
| [`nocturntools/ro-supplier-financial-health`](https://apify.com/nocturntools/ro-supplier-financial-health) | ANAF bilant + ANAF v9 | Multi-year balance-sheet figures, ratios, factual flags (negative equity, losses, revenue drop, missing statement) | $0.02 / company with statements |
| [`nocturntools/ro-supplier-litigation`](https://apify.com/nocturntools/ro-supplier-litigation) | portal.just.ro SOAP + ANAF v9 | Court cases by company name: role, matter, stage, hearing dates, insolvency flags; monitor mode with new/changed cases | $0.05 / company checked |
| [`nocturntools/ro-efactura-supplier-check`](https://apify.com/nocturntools/ro-efactura-supplier-check) | ANAF v9 (date-aware) | Parses SPV e-Factura ZIP/XML (UBL/CIUS-RO) or text PDFs and checks each supplier on the invoice date; one risk row per invoice + audit CSV | $0.005 / invoice |

Prices for the Apify free plan, read from the Apify API on 2026-12-22; paid Apify plans get up to 30% off. Plus a platform start fee of $0.00005 per run. Invalid CUIs, not-found companies and failed checks are not charged.

## Endpoints

Standard Apify actor API (same for all four; replace the actor name):

| Method | URL | Purpose |
|--------|-----|---------|
| POST | `https://api.apify.com/v2/acts/nocturntools~ro-supplier-monitor/run-sync-get-dataset-items` | Run and return dataset items in the response (short runs) |
| POST | `https://api.apify.com/v2/acts/nocturntools~ro-supplier-monitor/runs` | Start an async run |
| GET | `https://api.apify.com/v2/datasets/{datasetId}/items` | Fetch results of an async run |

Also reachable through the Apify MCP server (`https://mcp.apify.com?tools=nocturntools/ro-supplier-monitor,...`) and the official Apify nodes for n8n and Make.

## Authentication

Apify API token (`Authorization: Bearer <token>`), from a free Apify account. No contract.

## Request example

```bash
curl -X POST \
  'https://api.apify.com/v2/acts/nocturntools~ro-supplier-monitor/run-sync-get-dataset-items' \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"cuis": ["RO14399840"], "checkDate": "2026-11-15", "mode": "check"}'
```

`ro-supplier-monitor` input: `cuis` (required, up to 5,000), `checkDate` (YYYY-MM-DD, optional), `mode` (`check` | `monitor`), `monitorId`, `onlyChanges`, `includeAddress`, `references`. Each actor documents its input on its Input tab.

## Response example

Abbreviated; the full field list is on each actor's Output tab.

```json
[
  {
    "cui": "14399840",
    "name": "DEDEMAN SRL",
    "status": "OK",
    "vatRegistered": true,
    "inactive": false,
    "riskFlags": []
  }
]
```

## Existing SDKs / wrappers

| Lang | Package | Status | Notes |
|------|---------|--------|-------|
| JS/TS | `apify-client` (npm) | active | Official Apify client |
| Python | `apify-client` (PyPI) | active | Official Apify client |
| n8n | [nocturntools/romania-supplier-checks](https://github.com/nocturntools/romania-supplier-checks) | active | MIT workflows: monthly due diligence from Google Sheets, Gmail invoice check |

## Testing approach

- [x] Direct HTTP test (curl / fetch) — needs an Apify token
- [ ] Playwright needed
- [ ] Browser UA spoof needed
- [ ] Sandbox available
- [ ] Local simulator

## Known issues / gotchas

- Commercial, single maintainer; source code not public
- Litigation matching is by normalized company name (portal.just.ro has no CUI search), so very common names can match unrelated parties
- Balance-sheet data is what ANAF publishes (annual statements only, amounts in RON)
- Monitor mode keeps state in the caller's Apify key-value store; the first run is a baseline

## Tutorial seeds (for content pipeline)

- "Weekly ANAF inactive-supplier alerts without running your own scheduler"
- "Checking every SPV e-Factura invoice against ANAF on its invoice date"

## ro-api-hub integration plan

- [ ] Catalogue entry on docs site
- [ ] Cross-link from `anaf-vat-v9`, `anaf-bilant` and portal.just.ro entries as a hosted, batched option

## References

- Publisher page: https://apify.com/nocturntools
- n8n workflows (MIT): https://github.com/nocturntools/romania-supplier-checks
- Last manual verification: 2026-12-04
- **Missing data**: SLA
