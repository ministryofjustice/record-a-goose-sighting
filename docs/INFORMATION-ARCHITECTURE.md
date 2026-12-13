# Information architecture and shared site shell

This document describes the research playground's public structure. It complements the existing defect-registry and testing-boundary documentation; it does not replace it.

## Purpose

The playground should feel like a coherent fictional public service while remaining a research environment. A visitor should be able to move between services, journeys, the laboratory, learning material, results and reference data without guessing where a page belongs.

The homepage introduces the playground. It does not pretend to be an operational government wildlife service.

## Primary sections

| Section | Route | Purpose |
| :--- | :--- | :--- |
| Home | `/` | Orientation, safety notice, entry points and the preserved exercise. |
| Explore | `/explore/` | Fictional wildlife services, species information, statistics, map, observations and discoverable experiments. |
| User journeys | `/journeys/` | Registered objectives, task instructions, expected states, reset strategies and the research reference. |
| Laboratory | `/lab/` | Existing ACT fixtures, framework variants, preference experiments and comparison controls. |
| Learn | `/learn/` | Testing limitations, manual methods, assistive technology, AI-assisted evaluation and training. |
| Test results | `/results/` | The evaluation boundary, capability mapping, methodology and scenario coverage. |
| Reference | `/reference/` | Identifiers, registries, manifests, dataset provenance and methodology. |
| Search | `/search/` | Two-scope static search and identifier lookup. |
| Settings | `/settings/` | Explicit appearance preference and platform-preference guidance. |

Routes were added around the existing exercise. No established exercise, laboratory, service, defect or control URL was renamed or removed. The Goose exercise remains at `/steps/...`; the laboratory remains at `/lab/`; the defect and control catalogues remain at `/defects/` and `/controls/`.

## Shared navigation

`data/site/navigation.json` is the authoritative navigation definition. The Nunjucks layout renders it at build time with `aria-current="page"` on the current section. Navigation is a plain list of links inside a `<nav aria-label="Primary">`; no ARIA `menu` or `menubar` roles are used.

The laboratory index and catalogue are rendered outside Nunjucks. Their header navigation is checked against the same destination list by `tests/site-shell.spec.js`. This is a verified framework-specific renderer, not a second navigation policy.

The footer contains research guidance and links to the known defects, controls, fixture catalogue and dataset. A service-wide disclaimer identifies the site as fictional and as a research environment.

## Shell anatomy

Every infrastructure page uses `app/views/layout_site.html` and provides:

- a skip link to `#main-content`;
- the site identity and a short research description;
- utility links for search and accessibility settings;
- primary navigation;
- breadcrumbs where they add useful context;
- a main landmark that receives focus from the skip link;
- a footer with the disclaimer and research links;
- one small stylesheet, `site.css`, scoped to the shell.

The shell does not load GOV.UK Frontend CSS. The original exercise keeps its own unbranded stylesheet and its original markup, so a shell style change cannot silently repair an intentional defect.

## Page classifications

Every published route belongs to one of three classes. The explicit manifest is `data/site/page-classifications.json`, published at `/manifests/page-classifications.json`.

| Classification | Behaviour | Examples |
| :--- | :--- | :--- |
| Infrastructure | Accessible navigation, documentation, search, settings and research interfaces. WCAG 2.2 AA target. | Home, Explore, Journeys, Learn, Results, Reference, Search, Settings, wildlife statistics. |
| Mixed environment | An accessible shared shell containing declared experimental barriers. | Goose exercise, Kestrel booking, framework variants, visualisation experiments. |
| Isolated fixture | A controlled test environment where shared markup could change test applicability. | ACT fixtures, correlation fixtures, frame fixtures, shadow-root fixtures. |

Isolated fixtures may deliberately omit navigation, headings or other surrounding markup. The exemption is declared in the manifest under `routes[].exemptions`; it is not inferred from a page being hard to test.

## Search

Search is a build-time JSON index, not an external service. It has two explicit scopes:

1. **Explore the website** — pages, services, journeys, species and regions.
2. **Search research references and known answers** — defect and control identifiers, fingerprint display IDs, scenarios, fixtures, ACT rules and journey/step identifiers.

The default scope does not expose defect answers. The static site index in a `<details>` element remains usable without JavaScript.

## Visual identity

The principal design reference is the GOV.UK Design System: [Styles](https://design-system.service.gov.uk/styles/), [Components](https://design-system.service.gov.uk/components/), [Patterns](https://design-system.service.gov.uk/patterns/), [Accessibility](https://design-system.service.gov.uk/accessibility/) and [Get started](https://design-system.service.gov.uk/get-started/). The design system's own accessibility guidance notes that using GOV.UK styles, components and patterns does not by itself make a service accessible; additional research, design, development and testing are still required.

The shell uses strong typography, underlined links, generous spacing, restrained colour, a wildlife-inspired green palette and a prominent focus indicator. It does not use government logos, crowns or restricted brand assets. The coded components are implemented locally with native HTML and CSS; no Crown copyright asset is copied into the site.

Design tokens live in `app/assets/sass/site.scss`. Contrast pairs are documented at the top of that file and were checked for body text, secondary text, links, visited links, action text, borders, error text and focus. Dark appearance is not treated as high contrast; forced colours uses system colours.

## Static deployment

The build normalises `SITE_BASE` and emits root-relative URLs through `siteUrl()`. The published site is verified under `/record-a-goose-sighting/`. No server runtime, external search service, map tile server or analytics request is required.

## Related documents

- [JOURNEYS.md](JOURNEYS.md)
- [SCENARIOS.md](SCENARIOS.md)
- [VISUALISATION.md](VISUALISATION.md)
- [WILDLIFE-DATASET.md](WILDLIFE-DATASET.md)
- [ADDING-AN-EXPERIMENT.md](ADDING-AN-EXPERIMENT.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
