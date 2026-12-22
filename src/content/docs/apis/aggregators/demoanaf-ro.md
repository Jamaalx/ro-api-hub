---
slug: demoanaf-ro
title: demoanaf.ro — Modern REST Wrapper over ANAF (Redis-cached)
category: aggregator
institution: demoanaf.ro (community)
country: RO
status: active
verified_at: 2026-12-22
links_checked_at: 2026-12-22
auth: api_key
protocol: REST/JSON
openapi_spec: partial
sandbox_available: true
contract_required: false
pricing: subscription
rate_limit: "unknown (server-side, cache-friendly)"
official_docs: https://demoanaf.ro/api-docs
api_base_url: https://demoanaf.ro/api/
last_known_version: unknown
mandatory_for_business: false
---

# demoanaf.ro

## Overview

REST/JSON wrapper over ANAF data (company lookup, financials), with documentation at `/api-docs`. **The free REST tier ended on 2026-08-21**: calls now need the key of a Pro subscription or a payment per request (x402). The website stays free in a browser, and an MCP endpoint with OAuth sign-in offers part of the tools on a free account, according to the operator.

## Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `https://demoanaf.ro/api/company/{CUI}` | Company information (paid) |
| MCP | `https://demoanaf.ro/mcp` | MCP server, OAuth sign-in (not tested) |

`/api/balance/{CUI}/{YEAR}`, documented here before, answers 404. For free balance sheets call [`anaf-bilant`](/anaf-bilant/) directly.

## Authentication

`Authorization: Bearer dmn_live_...` or `X-API-Key: dmn_live_...`, generated in an account with an active Pro subscription.

## Request example

```bash
curl -H 'X-API-Key: YOUR_KEY' https://demoanaf.ro/api/company/14399840
```

## Response example

Without a key (tested 2026-12-22, shortened), HTTP 402:

```json
{ "x402Version": 2, "error": "payment_required", "message": "The free API tier has been sunset: programmatic REST access now requires a Pro subscription API key OR a per-request x402 payment. ..." }
```

## Existing SDKs / wrappers

| Lang | Package | Status | Notes |
|------|---------|--------|-------|
| — | None official | — | OpenAPI/Swagger at `/api-docs` makes codegen trivial |

## Testing approach

- [x] Direct HTTP test (curl / fetch)
- [ ] Playwright needed
- [ ] Browser UA spoof needed
- [ ] Sandbox available
- [ ] Local simulator

## Known issues / gotchas

- Operator unknown — single point of failure for production
- Cache TTL not documented — fresh CUI registrations may lag ANAF v9
- No SLA / uptime commitment

## Tutorial seeds (for content pipeline)

- "Company data without a paid wrapper: ANAF v9 plus bilant"

## ro-api-hub integration plan

- [x] Catalogue entry

## References

- Docs: https://demoanaf.ro/api-docs
- Last manual verification: 2026-12-22 (answer without a key)
- **Missing data**: operator identity, license, cache TTL, rate limit, SLA
