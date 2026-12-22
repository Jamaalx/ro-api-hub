---
slug: peviitor-orase
title: peviitor.ro — Orașe + Jobs API
category: community
institution: peviitor.ro (NGO)
country: RO
status: active
verified_at: 2026-05-27
links_checked_at: 2026-12-22
auth: none
protocol: REST/JSON
openapi_spec: false
sandbox_available: false
contract_required: false
pricing: free
rate_limit: unknown
official_docs: http://romania.peviitor.ro/
api_base_url: https://api.peviitor.ro/v1/
last_known_version: "n/a"
mandatory_for_business: false
---

# peviitor.ro — Orașe + Jobs API

## Overview

peviitor.ro is one of the most actively maintained Romanian civic-tech projects (`peviitor-ro/api` had 1661 commits and last activity 2026-05-13 at verification time). It aggregates job postings from across Romania and provides a REST API and a structured catalog of Romanian cities (UAT). The Orașe component is a curated UAT registry useful as a reference dataset for geographic dropdowns and validation. APIs are open and free for civic / non-commercial use.

## Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `http://romania.peviitor.ro/` | Interface of the localities registry (the old `peviitor-ro.github.io/ui.orase/` redirects here) |
| GET | `https://api.peviitor.ro/v1/` | Jobs API, documented in [`peviitor-jobs`](/peviitor-jobs/) |

## Authentication

None.

## Request example

For jobs see [`peviitor-jobs`](/peviitor-jobs/). No data endpoint for the localities registry was verified.

## Response example

n/a

## Existing SDKs / wrappers

| Lang | Package | Status | Notes |
|------|---------|--------|-------|
| — | `peviitor-ro/api` | active 2026 | Backend repo, 1661 commits |
| — | various UI repos | active | Multi-frontend ecosystem |

## Testing approach

- [x] Direct HTTP test (curl / fetch)
- [ ] Playwright needed
- [ ] Browser UA spoof needed
- [ ] Sandbox available
- [ ] Local simulator

## Known issues / gotchas

- `https://peviitor.ro/api/job/search/`, documented here before, does not exist (2026-12-22).
- API surface evolves quickly — pin a commit or watch the repo for breaking changes.
- For commercial use, contact maintainers (project is volunteer-run).
- Job source coverage varies by site cooperation; treat as best-effort.

## Tutorial seeds (for content pipeline)

- "Construiește un job-board agregator folosind peviitor.ro API"
- "UAT-uri România: dataset gratuit pentru dropdown-uri și validare adrese"

## ro-api-hub integration plan

- [x] Catalogue entry (active community project)
- [ ] Link to upstream API
- [ ] MCP tool: `search_jobs_ro(query, location)`
- [ ] Use UAT dataset as canonical city reference in the hub

## References

- Org: https://github.com/peviitor-ro
- Orașe UI: http://romania.peviitor.ro/
- Main site: https://peviitor.ro/
- Last manual verification: 2026-05-27 (last commit 2026-05-13)
