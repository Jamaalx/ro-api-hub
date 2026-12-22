---
slug: peviitor-jobs
title: peviitor.ro Open Jobs API
category: jobs
institution: Asociația peViitor (NGO)
country: RO
status: active
verified_at: 2026-12-22
links_checked_at: 2026-12-22
auth: none
protocol: REST/JSON
openapi_spec: partial
sandbox_available: true
contract_required: false
pricing: free
rate_limit: none_documented
official_docs: https://api.peviitor.ro/v1/swagger.json
api_base_url: https://api.peviitor.ro/v1/
last_known_version: unknown
mandatory_for_business: false
---

# peviitor.ro Open Jobs API

## Overview

peViitor.ro is a Romanian NGO that aggregates jobs scraped from 1000+ company career sites and partner portals, normalises them, and offers them through a **free, open-source REST API**. Backend uses Solr; data is searchable by keyword, city, judet, company, contract type. Codebase is open at github.com/peviitor-ro. Companion repo `ui.orase` also offers an OpenAPI for RO cities.

## Endpoints

Base: `https://api.peviitor.ro/v1/`

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `/search/?q={text}&city={city}&page={n}` | Search jobs (`city` and `page` work but are missing from the OpenAPI file) |
| GET | `/total/` | Number of jobs and companies |
| GET | `/companies/` | Companies, name and id (CUI) |
| GET | `/logo/` | Companies and logo URLs |
| GET | `/swagger.json` | OpenAPI 3.0 description, incomplete |

The specification also lists write and delete operations meant for the project's own scrapers. Do not call them.

## Authentication

None — public read.

## Request example

```bash
curl 'https://api.peviitor.ro/v1/search/?q=developer&city=Cluj-Napoca&page=1'
```

## Response example

Tested 2026-12-22, shortened:

```json
{
  "response": {
    "docs": [
      {
        "title": "Murex Ctrl M Developer – Specialist- Energy &amp; Commodities",
        "company": "TREMEND SOFTWARE CONSULTING SRL",
        "city": ["Cluj-Napoca"],
        "url": "https://tremend.com/career/...",
        "salary": null,
        "cif": "18089451",
        "date": "..."
      }
    ]
  }
}
```

## Existing SDKs / wrappers

| Lang | Package | Status | Notes |
|------|---------|--------|-------|
| Python | scrapers in `peviitor-ro` org | active | 1000+ company scrapers |
| Web | peviitor.ro front-end | active | Open-source React |

## Testing approach

- [x] Direct HTTP test (curl / fetch)
- [ ] Playwright needed
- [ ] Browser UA spoof needed
- [x] Sandbox available (live API is open)
- [x] Local simulator: docker-compose from repo

## Known issues / gotchas

- The paths without `/v1` listed here before (`/jobs`, `/cities`, `/stats`) answer 404 (2026-12-22).
- Titles contain HTML entities (`&amp;`): decode them.
- `/suggest/` answered 503 (search core unavailable) when tested.
- `servers` in the OpenAPI file points to a test host and to localhost, not to production.
- Volunteer-run; uptime not SLA-backed.
- Scraper coverage varies — some sites broken at any time.
- Schema evolves with the project; pin to a date if you build on top.

## Tutorial seeds (for content pipeline)

- "Building a Cluj-only jobs board on top of peviitor.ro API"
- "Self-hosting peviitor for a private talent CRM"
- "Contributing a new company scraper to peviitor-ro"

## ro-api-hub integration plan

- [ ] Catalogue entry on docs site
- [ ] OpenAPI 3.1 spec (PR upstream)
- [ ] Thin REST wrapper (cached facade)
- [ ] MCP tool exposed via FastMCP
- [ ] Code samples (Node/Python)

## References

- Repo: https://github.com/peviitor-ro/api
- Site: https://www.peviitor.ro
- Cities UI: https://peviitor-ro.github.io/ui.orase
- Last manual verification: 2026-12-22
