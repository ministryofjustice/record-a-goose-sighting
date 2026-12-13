# Synthetic wildlife dataset

`data/wildlife/dataset.json` is a deterministic, versioned dataset for charts, maps, tables, filters and user journeys. It is not a real wildlife survey.

## Provenance

| Property | Value |
| :--- | :--- |
| Schema version | `wildlife-observations/1` |
| Dataset version | `2026.1` |
| Seed | `20260415` |
| Generator | `scripts/wildlife-data.mjs` |
| Licence | MIT, as part of this repository |
| Records | 265 observations |
| Years | 2024, 2025, 2026 |
| Species | Canada goose, snow goose, barnacle goose, greylag goose |
| Regions | 5 fictional regions |

No real personal information is present. The locations are fictional points inside fictional region bounds.

## Determinism

The dataset is generated from a fixed seed and committed. Each build consumes the committed file. The generator supports:

```bash
node scripts/wildlife-data.mjs --check
```

The check fails if the committed file differs from a fresh deterministic run. This prevents a build from silently changing research data.

## Fields

| Field | Meaning |
| :--- | :--- |
| `id` | Stable synthetic record identifier (`SIGHTING-0001`). |
| `species` | Common species name. |
| `speciesSlug` | Stable species key used by routes. |
| `date` | Fictional observation date, ISO format. |
| `year`, `month`, `monthName` | Derived date parts used for aggregation. |
| `count` | Integer count, zero, or null for a missing count. |
| `region` | Fictional region name, including one long label. |
| `regionSlug` | Stable region key used by routes. |
| `habitat` | Wetland, river, estuary, lake or grassland. |
| `location` | Fictional latitude and longitude. |
| `verificationStatus` | Confirmed, pending or uncertain synthetic label. |
| `surveyMethod` | Fictional method label. |

## Controlled edge cases

The dataset deliberately includes:

- seasonal patterns with a spring peak and a summer low;
- a deterministic empty combination: Greylag goose has no observations in 2024;
- missing counts represented as null, never as zero;
- recorded zeros;
- one large outlier;
- uncertain and pending verification states;
- long region labels;
- multiple categories and numeric values that need formatting.

These cases support meaningful empty states, table-header tests and label-length tests. They are not a claim that every real dataset has the same shape.

## Aggregation rules

- Null counts are excluded from totals and are never treated as zero.
- Regional totals include records and missing counts separately.
- The same data supports the line chart, bar chart, map markers, tables and experiment variants.
- The monthly series are aggregated by species and month; the map markers aggregate by region.
- The empty Greylag 2024 view is a real empty result, not a failed load.

## Published files

- `/explore/data/observations.json` — the complete dataset.
- `/explore/data/observations.csv` — the same observations in CSV.
- `/explore/sightings/` — a complete HTML table.
- `/reference/dataset/` — human-readable provenance and field definitions.

## Validation

The build publishes the dataset only from this committed source. `npm test` checks that the CSV is available, that the JSON schema version is present, that counts are either null or integers, and that the HTML table contains the same values as the JSON for a selected view.

## Changing the dataset

1. State the research reason for the change.
2. Update `scripts/wildlife-data.mjs`, not the committed JSON by hand.
3. Regenerate the dataset.
4. Run `node scripts/wildlife-data.mjs --check`.
5. Run the visualisation, map and site-shell tests.
6. Update the dataset version if a consumer could observe a change in field meaning or coverage.
7. Do not use the change to make a failing accessibility test pass.
