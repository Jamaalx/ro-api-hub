---
slug: anar-gis-portal
title: Apele Române (ANAR) GIS Portal
category: geo
institution: Administrația Națională "Apele Române" (ANAR)
country: RO
status: active
verified_at: 2026-12-22
links_checked_at: 2026-12-22
auth: none
protocol: ArcGIS_REST
openapi_spec: false
sandbox_available: false
contract_required: false
pricing: free
rate_limit: none_documented
official_docs: https://portal-gis.rowater.ro/
api_base_url: https://portal-gis.rowater.ro/server/rest/services/
last_known_version: unknown
mandatory_for_business: false
---

# Apele Române (ANAR) GIS Portal

## Overview

ArcGIS-based GIS portal of the Romanian National Water Administration (ANAR / Apele Române). Publishes water-related layers: river basins, hydrographic network, flood-risk maps, water bodies, monitoring stations. ArcGIS REST endpoints back the portal and can be consumed programmatically.

## Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `https://portal-gis.rowater.ro/` | Portal landing (ArcGIS Enterprise) |
| GET | `https://portal-gis.rowater.ro/server/rest/services/` | ArcGIS REST catalogue |

## Authentication

None for public services.

## Request example

```bash
curl 'https://portal-gis.rowater.ro/server/rest/services/?f=json'
```

## Response example

```json
{ "currentVersion": 11.4, "folders": ["ABAArgesVedea", "ABABanat", "ABABuzauIalomita", "..."] }
```

Tested 2026-12-22. Append a folder name to the path to list its services.

## Existing SDKs / wrappers

| Lang | Package | Status | Notes |
|------|---------|--------|-------|
| JS | `@esri/arcgis-rest-request` | active | Generic |
| Python | `arcgis` (Esri) | active | Generic |

## Testing approach

- [x] Direct HTTP test (curl / fetch)
- [ ] Playwright needed for portal UI
- [ ] Browser UA spoof needed
- [ ] Sandbox available
- [ ] Local simulator

## Known issues / gotchas

- The certificate problem seen on 2026-05-27 is fixed: verification passes without `-k` (2026-12-22). Remove any bypass you still have.
- No published rate limit; throttle bulk crawls voluntarily

## Tutorial seeds (for content pipeline)

- "Mapping Romanian river basins from the ANAR GIS portal"
- "Handling TLS certificate mismatches when consuming Romanian gov APIs"

## ro-api-hub integration plan

- [x] Catalogue entry
- [ ] MCP tool exposing layer discovery

## References

- Portal: https://portal-gis.rowater.ro/
- ANAR: https://rowater.ro/
- Last manual verification: 2026-12-22
