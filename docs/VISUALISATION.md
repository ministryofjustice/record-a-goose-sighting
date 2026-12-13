# Visualisation architecture

The visualisation service is part of the accessible infrastructure. The controlled experiments are mixed environments: they use the same data and shell but contain a declared difference.

## Shared data

Every chart, table, map and experiment consumes `data/wildlife/dataset.json`. The dataset is generated from a fixed seed, checked in and never regenerated during a build. See [WILDLIFE-DATASET.md](WILDLIFE-DATASET.md).

The build reads the dataset once and produces static HTML. There is no chart-rendering API, tile server or external data request.

## Implemented visualisation types

| Type | Where | Accessible baseline |
| :--- | :--- | :--- |
| Line chart | `/explore/statistics/` and filter views | Title, description, text summary, non-colour series cues, equivalent table, download |
| Horizontal bar chart | `/explore/statistics/` regional totals | Title, description, direct value labels, equivalent table |
| Schematic SVG map | `/explore/map/` and region views | Title, description, numeric marker labels, regional table, observation list |
| Data table | Statistics, map, observations, journeys and reference | Caption, column and row headers, scrollable-region label |

The build-time renderers live in `scripts/lib/visualisations.mjs`. They return static markup, not a client-side chart library.

## Accessible baseline requirements

A reviewed baseline must provide:

- a meaningful title and description;
- a short statement of purpose;
- a text summary of important trends;
- an equivalent data table that is not merely present but supports the task;
- a download link for the underlying data;
- keyboard-operable controls, with visible focus;
- non-colour distinctions (line pattern, marker shape, direct labels);
- contrast that meets the non-text and text requirements;
- reflow at narrow widths and with text-spacing overrides;
- a status or empty-state message that does not rely on colour;
- print and forced-colours survival where practical.

A data table is not automatically equivalent to every chart. Equivalence is evaluated against the task. The statistics page uses the same task for the chart, the summary and the table: identify the monthly pattern and compare species.

## Controlled experiments

| Page | Research question | Defect | Comparison control |
| :--- | :--- | :--- | :--- |
| `/explore/experiments/colour-only/` | Can series be identified without colour perception? | `visualisation-colour-only-series` | `visualisation-colour-comparison-control` |
| `/explore/experiments/missing-name/` | Does the chart expose a name and description? | `visualisation-chart-name-missing` | `visualisation-name-comparison-control` |
| `/explore/experiments/hover-only/` | Are values available without pointer hover? | `visualisation-hover-only-values` | `visualisation-hover-comparison-control` |
| `/explore/experiments/misleading-axis/` | Does the axis communicate the scale honestly? | `visualisation-axis-misleading` | `visualisation-axis-comparison-control` |

The fourth experiment is classified as a usability and data-integrity concern, not a WCAG failure. It is included to keep accessibility, usability and data accuracy separate.

The experiment pages do not state which variant is defective. The answer is in the defect catalogue. This is discoverability, not a security boundary.

## Technology choices

The current implementation uses native HTML, CSS and SVG plus a small progressive-enhancement script for the shared shell and search. No charting, mapping or component library was added.

Reasons:

- no new runtime dependency or lockfile change;
- no external tile or rendering service;
- deterministic static output that works without JavaScript;
- full control over accessible names, table structure and non-colour cues;
- small page weight relative to a charting bundle.

Chart.js, D3, Leaflet, Canvas and Mermaid remain candidates for future experiments where they create a distinct research opportunity. They should not be installed merely to increase technology count. A new dependency requires a documented research purpose, licence check, bundle measurement and an offline/static-hosting check.

## Limitations

- The map is deliberately non-interactive. It has no drag, pinch, zoom or marker popup. Interactive map experiments are future work.
- The line and bar charts are static; there are no dynamic tooltips or coordinated filters that update in place. The filter views are separate static routes.
- There is no network graph, heatmap, scatter plot, pie chart, stacked bar chart or flow diagram yet.
- Print styling is best-effort and not a conformance claim.
- A passing automated scan of a chart does not prove that its description conveys the important trend.
