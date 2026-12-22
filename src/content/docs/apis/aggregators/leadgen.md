---
slug: leadgen
title: Leadgen — Romanian Company Registry API (ONRC open data)
category: aggregator
institution: Leadgen (commercial)
country: RO
status: active
verified_at: 2026-12-22
links_checked_at: 2026-12-22
auth: api_key
protocol: REST/JSON
openapi_spec: true
sandbox_available: false
contract_required: false
pricing: freemium
rate_limit: "5 lookups/day per IP without a key; 50/day with a free key; reset 00:00 Europe/Bucharest"
official_docs: https://leadgen-api.adrianhomelab.com/en/docs
api_base_url: https://leadgen-api.adrianhomelab.com/
last_known_version: "2.12.0"
mandatory_for_business: false
---

# Leadgen

## Overview

Read-only REST/JSON API and MCP server over the ONRC open-data snapshot of the trade register (about 4.2M companies, from data.gov.ro), joined with Ministry of Finance annual filings and ANAF taxpayer flags (VAT payer, e-Factura, inactive). Lookups by CUI or by company name (diacritic-insensitive, ranked), by director / legal representative name, by CAEN code and county, and by website domain. Since 2.8.0 every registered CAEN code carries its CAEN Rev.3 equivalent(s) from the INS correspondence table (September 2026 edition). For a plain CUI → VAT status / address check, ANAF's keyless [anaf-vat-v9](/anaf-vat-v9/) remains the primary source; this API adds name search, directors, CAEN Rev.2 ↔ Rev.3 and filings. Disclosure: this entry was added by the service's author.

## Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `https://leadgen-api.adrianhomelab.com/lookup_business?query={name or CUI}` | Search by name (ranked candidates with `score` and `match`) or exact CUI |
| GET | `https://leadgen-api.adrianhomelab.com/lookup_companies?cuis={cui,cui,...}` | Up to 100 CUIs per call (also `POST` with a JSON body); one lookup per row |
| POST | `https://leadgen-api.adrianhomelab.com/match_companies` | Match up to 500 rows (name + county, domain or CUI) to companies |
| GET | `https://leadgen-api.adrianhomelab.com/lookup_director?name={name}` | Companies by director / legal representative name |
| GET | `https://leadgen-api.adrianhomelab.com/lookup_by_category?category={CAEN code(s) or topic}&county={county}` | Companies by CAEN code or topic, newest first; up to 25 rows on the free plan |
| GET | `https://leadgen-api.adrianhomelab.com/find_company_by_domain?domain={domain}` | Company behind a website domain |
| GET | `https://leadgen-api.adrianhomelab.com/record/{CUI}?format=json` | Dated, sourced company record with a SHA-256 `integrity.hash` |
| GET | `https://leadgen-api.adrianhomelab.com/check_vat?cui={CUI}` | EU VIES validity, compared with the registry name |
| GET | `https://leadgen-api.adrianhomelab.com/company_history?cui={CUI}` | Registry changes week by week (name, address, legal form, status) |
| GET | `https://leadgen-api.adrianhomelab.com/financials/{CUI}` | Annual filings; needs a key (402 without one) |
| GET | `https://leadgen-api.adrianhomelab.com/usage` | Remaining allowance; not counted |
| POST | `https://leadgen-api.adrianhomelab.com/register` | Free key for an e-mail address (`{"email": "..."}`) |
| MCP | `https://leadgen-mcp.adrianhomelab.com/mcp` | Same data as MCP tools (Streamable HTTP); 30 lookups/day per IP without a key |

## Authentication

- Optional `X-API-Key` header (the MCP server also accepts `Authorization: Bearer`). Without a key: 5 lookups/day per IP address (IPv6 counted per /64).
- Free key, e-mail only: form at https://leadgen-api.adrianhomelab.com/en/start or `POST /register`. 50 lookups/day.
- Calls from a web page on another origin without a key get `403 cross_origin_requires_key`: call it server-side with a key.
- Lookup answers carry `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` (seconds to the reset at 00:00 Europe/Bucharest). Over the limit: `429`.
- Paid plans: Pro (€9/month, 500 lookups/day), Business (€29/month, 5,000/day).

## Request example

```bash
# By CUI, selected fields
curl -H "X-API-Key: YOUR_KEY" \
  "https://leadgen-api.adrianhomelab.com/lookup_business?query=2816464&fields=companyName,cui,registrationCode,legalForm,county,caenActivities,status,latestFinancials,anaf.vatPayer,anaf.inactive"

# By name: ranked candidates, short rows
curl -H "X-API-Key: YOUR_KEY" \
  "https://leadgen-api.adrianhomelab.com/lookup_business?query=dedeman&max_results=3&compact=true"
```

## Response example

First request above, tested 2026-12-01; `caenActivities` trimmed to three entries.

```json
{
  "query": "2816464",
  "total": 1,
  "returned": 1,
  "results": [
    {
      "companyName": "DEDEMAN SRL",
      "cui": "2816464",
      "registrationCode": "J1992002621040",
      "legalForm": "SRL",
      "county": "Bacău",
      "caenActivities": [
        {
          "code": "4752",
          "activityEn": "Retail sale of hardware, paints and glass in specialised stores",
          "main": true,
          "rev3": { "group": "already_rev3", "successors": [{ "code": "4752" }] }
        },
        {
          "code": "1610",
          "activityEn": "Sawmilling and planing of wood",
          "rev3": { "group": "choice", "successors": [{ "code": "1611" }, { "code": "1612" }] }
        },
        {
          "code": "1621",
          "activityEn": "Manufacture of veneer sheets and wood-based panels",
          "rev3": {
            "group": "same_code",
            "successors": [{ "code": "1621" }, { "code": "1627" }],
            "note": "The code stays in Rev.3; part of its Rev.2 scope moved to 1627."
          }
        }
      ],
      "status": [{ "code": "1048", "name": "funcțiune" }],
      "latestFinancials": { "year": 2025, "revenue": 13157835535, "netResult": 1635337205, "employees": 12702, "caen": "4752", "currency": "RON", "source": "mfp" },
      "anaf": { "vatPayer": true, "inactive": false }
    }
  ],
  "source": "onrc",
  "attribution": "Source: ONRC and Ministry of Finance (data.gov.ro, CC BY 4.0; financial statements 2008–2010 under OGL-ROU-1.0) and ANAF, via Leadgen (leadgen.adrianhomelab.com)",
  "asOf": { "registry": "2026-11-04", "financialYear": 2025, "anaf": "2026-11-30", "snapshot": "firme-04-11-2026", "published": "2026-11-06", "source": "ONRC open data (data.gov.ro)" }
}
```

The live answer also carries Romanian activity names (`activity`) and Rev.3 class names (`successors[].name`).

## Existing SDKs / wrappers

| Lang | Package | Status | Notes |
|------|---------|--------|-------|
| MCP | `https://leadgen-mcp.adrianhomelab.com/mcp` | active 2026 | Official MCP server, same data |
| n8n | workflow file linked from the docs | active 2026 | Official template: CSV / Google Sheet → `lookup_companies` / `match_companies` |
| Python / JS | `caen-romania` (PyPI, npm) | active 2026 | Offline CAEN Rev.2 ↔ Rev.3 crosswalk from the same INS table, same author; not an API client |

## Testing approach

- [x] Direct HTTP test (curl / fetch); works without a key within 5 lookups/day
- [ ] Playwright needed
- [ ] Browser UA spoof needed
- [ ] Sandbox available — none; `GET /usage` and `GET /health` are not counted
- [ ] Local simulator

## Known issues / gotchas

- The registry is a dated ONRC snapshot (the one served on 2026-12-01 is dated 2026-11-04): later filings are not visible until the next snapshot. `asOf` gives the date per source.
- Not covered: insolvency bulletin (BPI), ANAF tax debts, court cases, shareholders. Each `risk` block lists them in `notChecked`.
- Filings: every company row carries `latestFinancials` (latest filed year). `/financials/{CUI}` needs a key; per the docs the 2008–2025 history is on paid plans.
- A name query returns candidates, not one firm: check `match` / `score` and the CUI. In this answer `total` equals `returned`, not the number of matching firms.
- CAEN Rev.3: `caenActivities[].rev3.group` is `already_rev3`, `same_code`, `direct`, `choice` (one Rev.2 code split into several Rev.3 codes; the INS table does not say which applies to a firm) or `meaning_changed` (same number, different activity in Rev.3, e.g. 4932).
- Batch endpoints count one lookup per row; a batch larger than what is left today answers the rows that fit (`partial: true`).
- The free tier is not meant for re-publishing the dataset (per the docs). Requested attribution line: the `attribution` field above.
- No published SLA; breaking changes are announced 14 days ahead in the changelog (per the docs).

## Tutorial seeds (for content pipeline)

- "Name → CUI in a back office: ranked candidates first, then the ANAF v9 check"
- "Listing a client's CAEN codes with their Rev.3 equivalents"
- "Matching a CRM export to CUIs with match_companies"

## ro-api-hub integration plan

- [x] Catalogue entry on docs site
- [ ] Code samples (Node/Python/PHP/Go)

## References

- API docs (EN): https://leadgen-api.adrianhomelab.com/en/docs
- OpenAPI 3.1: https://leadgen-api.adrianhomelab.com/openapi.json
- Free key: https://leadgen-api.adrianhomelab.com/en/start (RO: https://leadgen-api.adrianhomelab.com/start)
- CAEN Rev.3 check by CUI (web): https://leadgen.adrianhomelab.com/verificare-caen-rev3
- INS correspondence table CAEN Rev.2 – Rev.3, September 2026: https://insse.ro/cms/files/CAEN/Tabel-Corespondenta-CAEN-Rev.2-CAEN-Rev.3_septembrie-2026.xlsx
- Last manual verification: 2026-12-22 (`/usage`, `/health`, `/lookup_business` by CUI, `/financials` without a key)
