---
slug: anm-weather-xml
title: Meteo Romania (ANM) XML feeds
category: geo
institution: Administrația Națională de Meteorologie (ANM)
country: RO
status: active
verified_at: 2026-12-22
links_checked_at: 2026-12-22
auth: none
protocol: REST/XML
openapi_spec: false
sandbox_available: false
contract_required: true
pricing: free
rate_limit: unknown
official_docs: https://www.meteoromania.ro/servicii/
api_base_url: https://www.meteoromania.ro/
last_known_version: unknown
mandatory_for_business: false
---

# Meteo Romania (ANM) XML feeds

## Overview

The Romanian National Meteorological Administration (ANM) publishes a set of XML feeds covering current weather, city forecasts, severe-weather warnings, nowcasting alerts, and RSS news. The feeds are technically reachable without authentication for viewing, but ANM's terms require a written reuse contract for any commercial or systematic redistribution.



## Endpoints

| Method | URL | Format | Purpose |
|--------|-----|--------|---------|
| GET | `https://www.meteoromania.ro/wp-json/meteoapi/v2/starea-vremii` | JSON (GeoJSON-like) | Current observations per station |
| GET | `https://www.meteoromania.ro/anm/prognoza-orase-xml.php` | XML | City forecast |
| GET | `https://www.meteoromania.ro/avertizari-xml.php` | XML | General weather warnings |
| GET | `https://www.meteoromania.ro/avertizari-nowcasting-xml.php` | XML | Nowcasting (immediate) warnings |
| GET | `https://www.meteoromania.ro/avertizari-nowcasting-xml-gis.php` | not tested | Nowcasting for GIS |
| GET | `https://www.meteoromania.ro/avertizari-rss.php` | not tested | Warnings as RSS |
| GET | `https://www.meteoromania.ro/servicii/` | HTML | Page that lists the feeds |

## Authentication

None for the public XML, but **reuse requires a contract with ANM** per their terms of service.

## Request example

```bash
curl 'https://www.meteoromania.ro/wp-json/meteoapi/v2/starea-vremii'
curl 'https://www.meteoromania.ro/anm/prognoza-orase-xml.php'
```

## Response example

Current observations (tested 2026-12-22, one station, shortened):

```json
{
  "success": true,
  "type": "FeatureCollection",
  "date": "2026-12-22T20:00:00+02:00",
  "features": [
    {
      "type": "feature",
      "geometry": { "type": "Point", "coordinates": ["3113115.070000", "5479112.020000"], "zoom": 0 },
      "properties": { "nume": "ADAMCLISI", "umezeala": 83, "presiunetext": "994.3 mb, variabila", "zapada": "indisponibil" }
    }
  ]
}
```

City forecast: `<Prognoza_AdmNatMeteorologie_Romania><tara nume="Romania"><localitate nume="Arad"><DataPrognozei>...`

## Existing SDKs / wrappers

None known to be actively maintained.

## Testing approach

- [x] Direct HTTP test (curl / fetch)
- [x] Browser UA spoof recommended (default fetcher UA may be challenged)
- [ ] Playwright needed
- [ ] Sandbox available
- [ ] Local simulator

## Known issues / gotchas

- `avertizari-xml.php` answers an empty `<avertizari/>` when no warning is in force. That is not an error.
- Coordinates in the JSON feed are strings in projected metres, not degrees, so it is not valid GeoJSON. Missing values are the text `"indisponibil"`.
- **Reuse forbidden without contract** — public viewing is free, but redistribution / commercial use needs a written agreement with ANM
- Feed URLs are not all listed in one stable index; the `servicii` page is the canonical discovery point
- XML schemas are inconsistent across feeds (no shared XSD)

## Tutorial seeds (for content pipeline)

- "Parsing ANM severe-weather warnings into a Slack alert bot (personal use)"
- "Why you cannot redistribute Meteo Romania data without a contract"

## ro-api-hub integration plan

- [ ] Catalogue entry with explicit reuse warning
- [ ] No public wrapper (legal risk) until contract is in place
- [ ] OpenAPI describing XML schemas (for internal use)

## References

- Service catalogue: https://www.meteoromania.ro/servicii/
- ANM: https://www.meteoromania.ro/
- Last manual verification: 2026-12-22
