---
title: Catalog complet (master index)
description: Toate serviciile API românești din catalog, pe categorii — status, note și linkuri către fișa fiecăruia.
sidebar:
  order: 0
---

One page per service. The status and the test date of each one are in its frontmatter and in `catalog.json`.

## Legend
- ✅ active + current
- ⚠️ stale but reachable
- 🔒 gated (contract / login / cert / WAF / paywall)
- ❌ broken / non-existent (no public API)
- 🚨 critical (suspended / archived / 404)
- ⭐ notable

---

## PUBLIC SECTOR

### Fiscal — `apis/public/fiscal/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [anaf-vat-v9](/anaf-vat-v9/) | Current ANAF VAT/CUI verification |
| ✅ | [anaf-bilant](/anaf-bilant/) | Annual financial statements per CUI, keyless; indicator codes differ by form |
| ❌ | [anaf-vat-v8-async](/anaf-vat-v8-async/) | Gone — use v9 |
| ✅ | [anaf-efactura-prod](/anaf-efactura-prod/) | Mandatory B2B; OAuth2 + qualified cert |
| ✅ | [anaf-efactura-test](/anaf-efactura-test/) | Sandbox |
| ✅ | [anaf-etransport](/anaf-etransport/) | Mandatory; 2025 guide moved to `/AsistentaContribuabili_r/` (2026-09-24) |
| ✅ | [anaf-oauth2](/anaf-oauth2/) | Token service for all ANAF APIs |
| ✅ | [anaf-spv](/anaf-spv/) | Mailbox: messages between taxpayer and ANAF |
| ✅ | [anaf-saf-t](/anaf-saf-t/) | Schema v249, last update 2026-02-19 |
| ✅ | [anaf-etva](/anaf-etva/) | Pre-filled VAT returns (new) |
| 🔒 | [anaf-cazier-fiscal](/anaf-cazier-fiscal/) | Inter-institutional only |

### Finance — `apis/public/finance/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [bnr-fx-today](/bnr-fx-today/) | Daily XML, 46 currencies |
| ✅ | [bnr-fx-10days](/bnr-fx-10days/) | |
| ✅ | [bnr-fx-yearly](/bnr-fx-yearly/) | Yearly history per year |
| ⚠️ | [bnr-interactive-db](/bnr-interactive-db/) | Host fix: bnro.ro → bnr.ro |
| ⚠️ | [bnr-robor](/bnr-robor/) | Scrape-only, WAF on PDF |
| ❌ | [asf-registers](/asf-registers/) | **/en/a/1544/ returns 404** — needs new URL |
| 🔒 | [bvb-arena-datafeed](/bvb-arena-datafeed/) | Paywall (contract) |
| 🔒 | [bvb-arenaxt](/bvb-arenaxt/) | Paywall; protocol PDF v3.1.3 (2019) |

### Registry — `apis/public/registry/`
| Status | File | Notes |
|--------|------|-------|
| 🔒 | [onrc-recom](/onrc-recom/) | Paid bulk access; portal moved to myportal.onrc.ro |
| ⚠️ | [onrc-opendata](/onrc-opendata/) | Datasets stale on data.gov.ro |

### Statistics — `apis/public/stats/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [insse-tempo](/insse-tempo/) | TEMPO-Online; community dump `gov2-ro/tempo-ins-dump` very active |
| ✅ | [insse-esop](/insse-esop/) | Login required |

### Geo — `apis/public/geo/`
| Status | File | Notes |
|--------|------|-------|
| 🚨 | [ancpi-geoportal](/ancpi-geoportal/) | Offline since the July 2026 ANCPI ransomware attack; staged restart pending |
| 🚨 | [ancpi-inspire-wfs](/ancpi-inspire-wfs/) | INSPIRE cadastral parcels, offline since July 2026 |
| ⚠️ | [ancpi-eterra](/ancpi-eterra/) | 301 → MyEterra |
| 🔒 | [ancpi-myeterra](/ancpi-myeterra/) | Land register portal, back online after the July 2026 attack; sign-in only |
| ✅ | [anm-weather-xml](/anm-weather-xml/) | 5 XML feeds documented; reuse needs contract |
| ✅ | [anm-inspire](/anm-inspire/) | WMS 1.3 + WFS, INSPIRE conformant |
| ✅ | [anar-gis-portal](/anar-gis-portal/) | TLS cert mismatch |
| 🔒 | [inhga-hydrology](/inhga-hydrology/) | Bulletins; Cloudflare challenge for scripts |
| ✅ | [geo-spatial-org](/geo-spatial-org/) | OSGeo-RO chapter; active 2026-01-22 |

### Health — `apis/public/health/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [cnas-pias-siui](/cnas-pias-siui/) | SOAP WSDL; WAF 403 + cert; mandatory for providers |
| ✅ | [cnas-sipe](/cnas-sipe/) | E-prescriptions, same gating |
| ✅ | [cnas-ecard](/cnas-ecard/) | Windows DLL SDK (not HTTP) |
| ✅ | [cnas-asigurat-status](/cnas-asigurat-status/) | CNP+name web form (no API) |

### Transport — `apis/public/transport/`
| Status | File | Notes |
|--------|------|-------|
| ❌ | [cnair-rovinieta](/cnair-rovinieta/) | Just redirects to erovinieta |
| 🔒 | [erovinieta](/erovinieta/) | Distributor contract; WAF 403 |
| 🚨 | [rar-auto-pass](/rar-auto-pass/) | **SUSPENDED** ("aplicația Istoric Vehicul este suspendat") |
| ✅ | [drpciv](/drpciv/) | JS-rendered, needs Playwright |
| ✅ | [cfr-mersultrenurilor](/cfr-mersultrenurilor/) | Internal JSON, undocumented; 1900+ trains |
| ✅ | [arr](/arr/) | Active 2026, sub-apps testare/licente/etc |

### Justice — `apis/public/justice/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [portal-just-ecris](/portal-just-ecris/) | SOAP at portalquery.just.ro |
| ✅ | [monitorul-oficial](/monitorul-oficial/) | Part IV search by CUI and PDFs free for 10 days; archive 2 lei/pagină |

### Identity — `apis/public/identity/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [roeid](/roeid/) | National SSO; OIDC + SAML 2.0; eIDAS-notified |
| ✅ | [sts-ca](/sts-ca/) | Qualified certs CA |
| 🔒 | [depabd](/depabd/) | Inter-institutional only |

### Gov — `apis/public/gov/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [ghiseul-snep](/ghiseul-snep/) | Institution enrollment; 8.5M tx/2024 |
| 🚨 | [e-guvernare](/e-guvernare/) | Replaced by ROePAS (roepas.ro, March 2026) |
| ❌ | [catalog-servicii-publice](/catalog-servicii-publice/) | 2900+ services, as web pages only |
| 🚨 | [guvernanta-gov-ro](/guvernanta-gov-ro/) | Boards, pay and mandates of central state-owned companies, one static JSON |

### Open Data — `apis/public/opendata/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [data-gov-ro-ckan](/data-gov-ro-ckan/) | CKAN API verified, 2000+ packages |
| ⚠️ | [govro-github](/govro-github/) | Last activity 2017 |

### Procurement — `apis/public/procurement/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [seap-sicap](/seap-sicap/) | JS-rendered |
| ✅ | [ocds-ro0046](/ocds-ro0046/) | OCDS pilot |

### Elections — `apis/public/elections/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [aep-prezenta](/aep-prezenta/) | Static JSON dumps per cycle |

### Regulators / civic — `apis/public/regulators/`
| Status | File | Notes |
|--------|------|-------|
| ❌ | [anre](/anre/) | TLS cert error; no API |
| ✅ | [ancom-netograf](/ancom-netograf/) | JS-rendered; no public API |
| ✅ | [anspdcp](/anspdcp/) | Active 2026 |
| ✅ | [posta-romana-track](/posta-romana-track/) | B2B contract for bulk |
| 🚨 | [code4ro-civichq](/code4ro-civichq/) | API host gone; continues as Centru Civic (no public API) |
| ⚠️ | [code4ro-monitorizare-vot](/code4ro-monitorizare-vot/) | **ARCHIVED 2025-05-26** |
| ✅ | [peviitor-orase](/peviitor-orase/) | NGO, very active |

---

## PRIVATE SECTOR

### Banks PSD2 — `apis/private/banks/`
All: ✅ active sandbox, contract for prod, OAuth2 + eIDAS QWAC, Berlin Group spec.
> Finqware benchmark: 3 of 16 RO PSD2 APIs broken in prod.

| File | Notes |
|------|-------|
| [bcr-erste-psd2](/bcr-erste-psd2/) | 8+ APIs |
| [bt-psd2](/bt-psd2/) | Largest RO bank |
| [brd-psd2](/brd-psd2/) | Retail + corporate |
| [ing-ro-psd2](/ing-ro-psd2/) | Best docs |
| [raiffeisen-ro-psd2](/raiffeisen-ro-psd2/) | Only RO w/ PIISP at launch — developer portal host gone (2026-09-24) |
| [cec-bank-psd2](/cec-bank-psd2/) | State-owned |
| [otp-ro-psd2](/otp-ro-psd2/) | Bank absorbed by BT on 2025-02-28 — use bt-psd2 |
| [alpha-bank-ro-psd2](/alpha-bank-ro-psd2/) | Bank absorbed by UniCredit (Aug 2025) — use developer.unicredit.eu |
| [libra-bank-psd2](/libra-bank-psd2/) | + premium API Banking; portal now `/devportal/` |
| [garanti-bbva-ro-psd2](/garanti-bbva-ro-psd2/) | Layer7 portal |

### Payments — `apis/private/payments/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [netopia-mobilpay](/netopia-mobilpay/) | Full official SDKs `github.com/mobilpay` |
| ✅ | [euplatesc](/euplatesc/) | Community wrappers |
| ✅ | [twispay-xmoney](/twispay-xmoney/) | Rebranded |
| ✅ | [plationline](/plationline/) | Docs on request |
| ✅ | [smart2pay-nuvei](/smart2pay-nuvei/) | 200+ APMs |
| ✅ | [stripe-ro](/stripe-ro/) | Klarna 4.99% + 1.50 RON |

### Couriers — `apis/private/couriers/`
All ✅ active (contract for prod).
| File | Notes |
|------|-------|
| [sameday](/sameday/) | + easybox locker SDK |
| [fan-courier](/fan-courier/) | Repo docs on GitHub |
| [cargus](/cargus/) | Azure APIM, new portal urgentcargus.developer.azure-api.net |
| [dpd-ro](/dpd-ro/) | Swagger at api.dpd.ro |
| [gls-ro](/gls-ro/) | Account-only docs |
| [innoship](/innoship/) | Multi-courier aggregator, Swagger live |

### Telecom — `apis/private/telecom/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [orange-ro-camara](/orange-ro-camara/) | CAMARA APIs; 5G Lab sandbox |
| ❌ | [vodafone-ro](/vodafone-ro/) | No public dev portal |
| ❌ | [digi-rcs-rds](/digi-rcs-rds/) | No public dev portal |
| ❌ | [telekom-ro](/telekom-ro/) | **DEFUNCT 2025** |

### Marketplaces — `apis/private/marketplaces/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [emag-marketplace](/emag-marketplace/) | Basic auth, ~3 req/s |
| ✅ | [olx-storia-re](/olx-storia-re/) | OAuth2, Swagger |
| ❌ | [olx-ro-classifieds](/olx-ro-classifieds/) | No public classifieds API |

### SMS — `apis/private/sms/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [smso-ro](/smso-ro/) | 100 free SMS on signup |

### Invoicing — `apis/private/invoicing/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [smartbill-cloud](/smartbill-cloud/) | 3 req/s |
| ✅ | [oblio](/oblio/) | Cheaper alternative |
| ✅ | [fgo](/fgo/) | Enterprise plan only |
| ✅ | [facturis-online](/facturis-online/) | Docs on request |
| ❌ | [saga-soft](/saga-soft/) | Desktop only, use Oblio/FGO sync |
| ✅ | [nexus-erp](/nexus-erp/) | Per-app key |

### Maps — `apis/private/maps/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [geo-spatial-org-datasets](/geo-spatial-org-datasets/) | CC/Free |
| ✅ | [osm-ro-geofabrik](/osm-ro-geofabrik/) | ODbL |

### Jobs — `apis/private/jobs/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [peviitor-jobs](/peviitor-jobs/) | Open-source NGO; 1661 commits |
| ❌ | [ejobs-ro](/ejobs-ro/) | No public API |
| ❌ | [bestjobs-ro](/bestjobs-ro/) | No public API |

### Energy — `apis/private/energy/`
All ❌ broken (no public API). Tutorials → Playwright/Camoufox scraping.
| File |
|------|
| [ppc-enel](/ppc-enel/) |
| [anre-tariffs](/anre-tariffs/) |
| [hidroelectrica](/hidroelectrica/) |

### Insurance — `apis/private/insurance/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [troco-rca](/troco-rca/) | B2B contract |
| ⚠️ | [pago-iasigurare](/pago-iasigurare/) | Partner only |

---

## AGGREGATORS — `apis/aggregators/`
| Status | File | Notes |
|--------|------|-------|
| ✅ | [openapi-ro](/openapi-ro/) | Free 100 req/mo; CIF/CNP/IBAN |
| 🔒 | [listafirme-eu](/listafirme-eu/) | Credit-based; API now under listafirme.ro/api/ |
| ✅ | [registru-horecaos](/registru-horecaos/) | Free key, 1,000 req/day; CUI lookup + search + form widget |
| ✅ | [leadgen](/leadgen/) | Free key 50/day; name, director and CAEN search; CAEN Rev.3 equivalents; OpenAPI 3.1 |
| 🔒 | [alertacui-ro](/alertacui-ro/) | Subscription monitoring |
| ⭐ | [incorpo-ro-mcp](/incorpo-ro-mcp/) | MCP server: companies, court cases, legislation |
| ❌ | [everifica-ro](/everifica-ro/) | Website only, no API |
| ⭐ | [demoanaf-ro](/demoanaf-ro/) | ANAF wrapper; paid since 2026-08-21 |
| ✅ | [aperta-sync-anaf-simulator](/aperta-sync-anaf-simulator/) | Local dev simulator |
| ✅ | [eranova-datacore](/eranova-datacore/) | REST cache proxy |
| ✅ | [nocturntools-apify-ro-supplier-checks](/nocturntools-apify-ro-supplier-checks/) | Pay per event; ANAF v9 + bilant + portal.just.ro, monitor mode |

## COMMUNITY — `apis/community/`
| Status | File | Notes |
|--------|------|-------|
| ⭐ | [florin-szilagyi-efactura-sdk](/florin-szilagyi-efactura-sdk/) | Bundles an MCP server |
| ✅ | [printesoi-efactura-go](/printesoi-efactura-go/) | Go SDK |
| ✅ | [andalisolutions-anaf-php](/andalisolutions-anaf-php/) | PHP 8.2+ |
| ✅ | [itrack-anaf-packagist](/itrack-anaf-packagist/) | Legacy PHP |
| ⚠️ | [mfpanaf-clientspv](/mfpanaf-clientspv/) | Official sample, abandoned |
| ⚠️ | [sibies-just-net](/sibies-just-net/) | Stale 2021 |
| ✅ | [gov2-ro-tempo-dump](/gov2-ro-tempo-dump/) | FastAPI + DuckDB + Parquet |
| ⚠️ | [gov2-ro-prezenta-dump](/gov2-ro-prezenta-dump/) | Stale 2024 |
| ⚠️ | [mihai3332001-oauth2-anaf](/mihai3332001-oauth2-anaf/) | Stale 2023 |
| ✅ | [companiidestat-ro](/companiidestat-ro/) | State-owned companies: financials 2019–2025, AMEPIP sheets, pay; static JSON + OpenAPI |

---

## Status totals

<!-- generated:status-table -->
| Status | Count |
|--------|-------|
| active | 84 |
| stale | 12 |
| gated | 10 |
| broken / no public API | 16 |
| suspended | 8 |
| **total** | **130** |
<!-- /generated -->

## No public API today

Services people often ask for that have no public API. The pages explain what is available instead: [CNAIR rovinietă](/cnair-rovinieta/), [ANRE tariffs](/anre-tariffs/), [OLX](/olx-ro-classifieds/), [eJobs](/ejobs-ro/), [BestJobs](/bestjobs-ro/), [PPC / Enel](/ppc-enel/). For [CFR timetables](/cfr-mersultrenurilor/), [DRPCIV](/drpciv/) and [ANCOM Netograf](/ancom-netograf/) only undocumented or browser-only interfaces exist.

If you work at one of these organisations and an API exists, please open an issue.
