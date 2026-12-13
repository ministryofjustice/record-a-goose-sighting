# Implementation inventory

This is the inventory produced before implementation. It records what already existed, the gap against the research-playground objective, and what was actually done. It is not a plan for work that has not happened.

## Repository baseline

The repository already contained a mature static accessibility benchmark:

- a preserved Nunjucks exercise built with GOV.UK Frontend 3;
- a Vite-built laboratory with React, Vue and Web Components services, shadow DOM, iframes, dynamic states and preference experiments;
- a Kestrel multi-step booking journey;
- an authoritative generated defect registry with 75 records, stable identifiers, aliases, `a11y/pattern/v1` and `a11y/occurrence/v1` fingerprints;
- a separate generated control registry;
- a 37-case ACT fixture manifest with provenance and review records;
- a filterable defect catalogue, control catalogue and generated answer keys;
- a resource catalogue and documentation quality tooling;
- one Playwright configuration, axe-core, static-build tests and intentional-defect preservation tests;
- a GitHub Pages workflow with a documentation-only fast path.

## Capability inventory

| Capability | Existing implementation | Gap | Action taken |
| :--- | :--- | :--- | :--- |
| Shared navigation | Exercise had no header; laboratory had a 2–3 link local nav | No site-wide shell or authoritative navigation definition | Added `data/site/navigation.json`, `layout_site.html`, primary navigation, skip link and a verified laboratory navigation |
| Journey catalogue | Exercise, Kestrel and framework journeys existed as code and tests | No structured journey assets, stable journey IDs or public instructions | Added `data/journeys/journeys.json`, 6 journeys and 23 steps, generated public pages and a research reference |
| Defect registry | 75 generated defects with fingerprints and locators | No journey, scenario or visualisation relationships | Extended the existing registry with 4 visualisation defects and journey/step references; no second database |
| Conforming controls | 6 curated controls plus derived ACT and comparison controls | No visualisation control | Added 5 curated visualisation controls and kept them out of defect counts |
| Visualisations | No charts or maps | No accessible data service, equivalent tables or map alternative | Added line and bar charts, a schematic map, data tables and downloads from one deterministic dataset |
| Conditional testing | Preference and lab fixtures existed; Playwright covered some states | No scenario manifest or published condition catalogue | Added 15 scenarios, a scenario manifest and coverage/reference pages |
| Search | No site-wide search | Static hosting needs a local index | Added a build-time two-scope JSON index and a JavaScript search page with a static fallback |
| Homepage | Exercise instructions only | Did not introduce the wider playground | Redesigned as a research entry point while preserving the exercise, lab links and attribution |
| Page classification | Boundaries documented in prose | No route-level exemption manifest | Added `data/site/page-classifications.json` and published it as a manifest |
| Open Scans integration | Existing defect, control and ACT manifests; ownership boundary documented | No journey/scenario handover or capability map | Added journey, scenario, evaluation and capability manifests; no scanner or result history was invented |
| AI evaluation | No task format | Public benchmark needs explicit modes and limitations | Added `manifests/ai-tasks.json` and a learning page describing four modes |
| Results reporting | Defect analysis existed; no results section | No read-only independent results presentation | Added a results boundary page that states when no independent run exists |
| Documentation | Strong ADR, boundary and defect guidance | Architecture, journeys, scenarios, visualisation and dataset were undocumented | Added the documents listed at the end of this file |

## Research counts

These are generated from the committed sources, not estimated.

| Measure | Count |
| :--- | ---: |
| Fictional services | 6 |
| Registered journeys | 6 |
| Journey steps | 23 |
| Defect patterns | 79 |
| Defect occurrences | 79 |
| Curated conforming controls | 11 |
| Derived ACT conforming examples | 16 |
| Derived comparison controls | 40 |
| Fixtures | 37 |
| Scenarios | 15 |
| Visualisation types | 4 (line chart, bar chart, schematic map, data table) |
| Technologies represented | 12 |
| Generated site pages before laboratory merge | 69 |
| HTML pages in the published output | 123 |
| Synthetic observations | 265 |

Technologies represented: HTML, CSS, SVG, Nunjucks, GOV.UK Frontend, vanilla JavaScript, React, Vue, Web Components, shadow DOM, iframes, and browser storage APIs. JSON manifests are published for independent consumers.

## Architectural decisions

1. **Keep the exercise styling separate.** The original exercise continues to use `layout_unbranded.html` and `unbranded.css`. The shared shell uses `layout_site.html` and `site.css`. A shell style change cannot silently repair an intentional defect.
2. **Extend the registry, do not replace it.** Journey, scenario and visualisation records reference the generated defect and control registries. Descriptions are not copied.
3. **No new charting or map dependency.** Native SVG, HTML and CSS cover the baseline. Dependency restraint is documented in `VISUALISATION.md`.
4. **Static routes for filters.** Statistics and map filter views are real URLs, not JavaScript-only state. They work without scripting and are shareable.
5. **One deterministic dataset.** Every visualisation and experiment consumes `data/wildlife/dataset.json`. The dataset is checked in and reproducible from a seed.
6. **Two search scopes.** The default scope excludes known answers. The reference scope is explicit and includes identifier lookup.
7. **No fabricated results.** The results section consumes evidence when it exists and states the absence of an imported Open Scans run when it does not.
8. **Page classification is explicit.** `data/site/page-classifications.json` is the exemption manifest; a page is not classified by assumption.
9. **Generated navigation, verified renderers.** Nunjucks pages render the authoritative navigation. Laboratory pages are checked against the same destinations by tests.
10. **Validation belongs in the build.** Journey, scenario, defect and control references fail the build when broken.

## Deliberately unchanged

- The original 19 Goose exercise defects, their routes, markup and page-level behaviour.
- The 37-case ACT fixture manifest and its `act-lab-fixture/2` contract.
- Existing defect IDs, aliases, pattern identities, fingerprints and locator semantics.
- The separate `known-controls/1` registry.
- The laboratory's React, Vue, Web Components, shadow DOM and iframe diversity.
- The Open Scans ownership boundary: this repository does not run a multi-engine scanner.
- The static GitHub Pages deployment model and the `/record-a-goose-sighting/` base path.
- The existing Playwright configuration and axe-core version.

## Additions that are not claimed as complete

- Chart.js, D3, Leaflet, Canvas and Mermaid experiments.
- Interactive zoom, drag, pinch and marker-popup map experiments.
- Automated journey execution for every registered journey.
- Independent Open Scans results and historical trends.
- Verified assistive-technology observations.
- AI model evaluation results.

These are listed in the final implementation report as remaining work, not as completed features.

## Related documents

- [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md)
- [JOURNEYS.md](JOURNEYS.md)
- [SCENARIOS.md](SCENARIOS.md)
- [VISUALISATION.md](VISUALISATION.md)
- [WILDLIFE-DATASET.md](WILDLIFE-DATASET.md)
- [ADDING-AN-EXPERIMENT.md](ADDING-AN-EXPERIMENT.md)
