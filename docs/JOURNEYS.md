# User journey model

A journey is a user objective, not a sequence of URLs. One objective may span several routes, application states, technologies and browser conditions.

The authoritative catalogue is `data/journeys/journeys.json`, schema `journeys/1`. The build validates identifiers and references and publishes `journeys/manifest.json` as `journeys-published/1`.

## Registered journeys

| ID | Journey | Entry point | Steps | Technologies |
| :--- | :--- | :--- | ---: | :--- |
| `JRN-001` | Report a goose sighting | `steps/start/` | 6 | Nunjucks, HTML, GOV.UK Frontend, sessionStorage |
| `JRN-002` | Book a wildlife observation session | `kestrel/index.html?path=alpha` | 4 | HTML, JavaScript, sessionStorage |
| `JRN-003` | Report a sighting in a component framework | `hedgehog/` | 4 | React, Vue, Web Components, shadow DOM |
| `JRN-004` | Explore wildlife statistics | `explore/statistics/` | 4 | Nunjucks, SVG, CSS |
| `JRN-005` | Find a service or reference | `search/` | 2 | Nunjucks, JavaScript, JSON |
| `JRN-006` | Change accessibility preferences | `settings/` | 3 | Nunjucks, JavaScript, localStorage |

The catalogue contains 6 journeys and 23 steps. These identifiers were introduced for this catalogue; no earlier journey identifier existed. They are now stable and must not be renumbered. Renaming a slug breaks published links and requires a compatibility route.

## What a step records

Each step has:

- a stable step ID derived from the journey ID (`JRN-001-S01`);
- a plain-language instruction;
- the expected observable state;
- a route, which may include a query string or application state;
- defect references and control references.

The step does not copy defect descriptions. It references the generated registries. This keeps the defect registry authoritative and prevents journey documentation from drifting.

## Public instructions and the research reference

The public journey pages (`/journeys/`) show the task, starting point, required fictional information, expected states, success conditions, reset strategy, safety warnings and optional hints. They do **not** list known defects.

The research reference (`/journeys/reference/`) lists step identifiers, defect references, control references and scenarios. It is the answer key.

Hiding answers from the default page does not create a blind benchmark. The defect registry, catalogue and generated Markdown are public. A blind runner must be given controlled inputs, as described in `OPEN-SCANS-INTEGRATION.md`.

## Evaluation model

A journey can be completed while remaining inaccessible. Record these outcomes separately:

- functional completion;
- accessibility observations;
- known barriers encountered;
- interaction methods evaluated;
- application states reached;
- evidence completeness.

Do not collapse them into one pass or fail score. A page-level scan cannot establish that a multi-step objective is achievable.

A journey-level defect may span several steps. The defect registry already supports this through `preconditions`, `interactionSteps`, `environment`, `evidence` and `reviewStatus`; the journey step adds the objective-level relationship.

## Determinism and resets

- Every journey has a reset strategy. It names storage keys or a fresh-context requirement where relevant.
- Test data is fictional and deterministic.
- Application states are encoded in stable query parameters where the service supports them.
- A journey whose state cannot be reset safely must not be added to an automated evaluation without an explicit isolation strategy.

## Adding a journey

1. Check that an existing journey does not already express the objective.
2. Add a `JRN-###` record and a stable slug.
3. Add steps with unique IDs and expected states.
4. Reference existing defect and control identifiers; do not copy descriptions.
5. Add or reference scenarios in `data/scenarios/scenarios.json`.
6. Add the reset strategy and safety warnings.
7. Run `npm run build`; the build validates references and routes.
8. Add a Playwright assertion for a public instruction page and the manifest.
9. If the journey is completed in testing, record functional completion separately from accessibility observations.
10. Update this document and `README.md` if the journey changes the public catalogue.

## Limitations

- Only `JRN-001` has an existing automation helper that completes the journey.
- Journey-level accessibility evaluation is currently manual for most journeys.
- Open Scans does not currently receive a journey execution contract from this repository; see `OPEN-SCANS-INTEGRATION.md`.
