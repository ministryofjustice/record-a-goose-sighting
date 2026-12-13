# Open Scans integration

Open Scans and this repository have different jobs. Keeping them separate is what makes a
comparison between engines meaningful.

## Responsibility boundary

| This repository owns | Open Scans owns |
| :--- | :--- |
| Fixtures and fictional services | Multi-engine execution |
| Declared intentional defects | ACT rule execution and mapping |
| Stable defect identifiers | Automated interaction execution |
| Reference expectations (hypotheses) | Observed findings |
| Reproduction procedures | Cross-engine comparison and deduplication |
| Element locators and contexts | Historical scan results |
| Reviewed evidence | Benchmark comparisons |
| Comparison controls | Trend reporting |
| Conforming controls and expected outcomes | Observed false positives and false negatives |
| Control review status | Longitudinal evidence and retest history |

This repository must not grow a second multi-engine scanning stack. Open Scans must not
become a prerequisite for building or using this project.

## Published manifest

`npm run build` publishes:

- `/defects/manifest.json` — `known-defects-published/1`
- `/defects/index.html` — the answer-key catalogue
- `/defects/known-defects.json` — published copy of the canonical registry
- `/defects/known-defects.csv` — spreadsheet export of the same records
- `/defects/known-defects.schema.json` — JSON Schema for the registry
- `/lab/fixtures.json` — the existing ACT manifest, unchanged
- `/lab/provenance.json`, `/lab/reviews/index.json`, `/lab/reviews/records/*.json`
- `/controls/manifest.json` — `known-controls-published/1`, the conforming-control and false-positive handover
- `/controls/index.html` — generated control catalogue
- `/controls/known-controls.json` and `/controls/known-controls.schema.json` — direct downloads
- `/journeys/manifest.json` — `journeys-published/1`, including objectives, steps, reset strategies and reference identifiers
- `/scenarios/manifest.json` — `scenarios-published/1`, including conditions, targets and reference expectations
- `/manifests/evaluation.json` — `evaluation-manifest/1`, with `observedResults: null` when no independent run has been imported
- `/manifests/open-scans-capability.json` — the capability mapping and upstream requirements
- `/manifests/ai-tasks.json` — AI evaluation task descriptions without answers in the default task text
- `/manifests/page-classifications.json` — the explicit infrastructure, mixed-environment and isolated-fixture manifest

The defect manifest is generated from `data/known-defects.json` and carries the registry
version, the site URL, source digests, counts and the full defect list. Each defect includes
an `a11y/occurrence/v1` fingerprint with its full digest, display ID and embedded
`a11y/pattern/v1` fingerprint. The display ID is an alias; use the full digest when
comparing fingerprints.

```json
{
  "schemaVersion": "known-defects-published/1",
  "registryVersion": "known-defects/1",
  "siteUrl": "https://mgifford.github.io/record-a-goose-sighting/",
  "sources": [{ "path": "...", "kind": "...", "sha256": "..." }],
  "counts": { "defects": 60, "byService": { "...": 1 } },
  "defects": [
    {
      "id": "focus-lost-after-item-removal",
      "url": "lab/subtle/focus-removal/",
      "locators": [{ "type": "css", "value": "#remove-a-2", "phase": "before" }],
      "interactionSteps": [{ "action": "focus", "selector": "#remove-a-2" }],
      "reviewStatus": { "lifecycle": "reproduced-automatically", "dimensions": { "...": "..." } }
    }
  ]
}
```

## What a consumer can decide from the manifest

- **Static scan target:** a record with no `interactionSteps`, no `environment` and only
  light-DOM locators.
- **Interaction-dependent target:** `interactionSteps` is non-empty. Execute the steps before
  evaluating.
- **Environmental target:** `environment` sets a viewport, colour scheme, forced colours or
  reduced motion.
- **Manual-only procedure:** `manualTests` is non-empty and `detection.expectedMethods`
  contains only manual or assistive-technology methods.
- **Assistive-technology procedure:** `assistiveTechnologyTests` is non-empty. Status
  `not-run` means no observation exists.
- **Review requirement:** `reviewStatus.dimensions.independentReview` distinguishes reviewed
  from unreviewed expectations.

## Journey and scenario handover

The journey manifest gives a consumer the objective, steps, routes, expected states, reset strategy and defect/control references. It does not prescribe an engine or an execution framework. A consumer must apply the reset strategy and any application-state query parameters.

The scenario manifest gives reproducible conditions. A consumer must record the emulation method, browser version (when available) and the difference between an unsupported scenario and an untested one.

The capability mapping at `data/evaluation/open-scans-capability.json` distinguishes:

- supported now;
- supported with existing configuration;
- requires Open Scans changes;
- requires manual evaluation;
- not yet supported.

It is a hand-reviewed mapping, not a claim that Open Scans currently supports every item. Upstream changes are listed under `upstreamRequirements` and require separate approval. This repository does not modify the Open Scans repository or its issue queue.

## Compatibility rules

- Do not remove or rename a defect identifier. Deprecate it with
  `reviewStatus.lifecycle: "deprecated"`.
- Changing an expected outcome invalidates earlier comparisons. Say so in the record and in
  the release notes.
- A new required field needs a new `schemaVersion`.
- The manifest is deterministic; `sources[].sha256` lets a consumer detect fixture churn.
- Observations belong in Open Scans. The registry's `detection.observed` array is for
  small, dated observations made while developing a fixture (for example an axe-core run);
  it is not a scan archive and must not become one.

## Blind evaluation

The answer key is public. Secrecy cannot come from hiding URLs; it comes from controlling
what an evaluator receives.

A blind runner should be given only:

- target URLs;
- a general task description;
- permitted browser environments and interaction constraints.

It should **not** receive: `data/known-defects.json`, `data/known-defects.csv`,
`docs/KNOWN-DEFECTS.md`, the `/defects/` catalogue, review records, or fixture page source
comments. The comparison step reads the registry separately, after findings are captured.

Comparing results:

1. Run the evaluator without the answer key and capture findings.
2. Resolve each reported element to a locator.
3. Match findings to registry defects by element and context, not by title.
4. Treat unmatched findings as **unexpected**, not automatically false positives. They may
   be undocumented defects or genuine false positives.
5. Do not calculate specificity or false-positive rates without a negative comparison
   population, and do not infer WCAG coverage from fixture counts.

## Controls handover

The control manifest is separate from `known-defects/1`. Adding a conforming control never
changes the defect count or implies that the control is a failure.

### What Open Scans can consume

- `controls[]` — curated conforming controls, context-dependent cases and false-positive
  candidates. Each has a stable id, page, locator, expectations, review status, optional
  interaction steps, optional environment and empty or real observations.
- `actExamples[]` — `passed` and `inapplicable` cases derived from `services/lab/fixtures.json`.
- `comparisonControls[]` — comparison-control relationships derived from the defect registry.

### How to match an observation to a control

1. Resolve the target page and locator from the control record.
2. Apply any interaction or environment state recorded in the control or its evidence.
3. Run the engine rule and capture the actual message, not only the rule id.
4. Match by page, locator and state, not by title.
5. Record the observation in Open Scans. Do not add an observation to this repository unless it
   was made while developing or reviewing the control.
6. A conforming control plus an incorrect failure claim can become a confirmed false positive.
   A conforming control without an observation is not a false positive.

### What requires human review

- A reported failure against a conforming control.
- A finding presented as an advisory where the claim is ambiguous.
- A context-dependent pattern, such as the “More” link.
- A colour-only or contrast-exception case.
- An engine that reports a proposed ACT rule as if it were approved.
- Any upstream issue or external maintainer contact.

### Remaining limitations

- No confirmed false positive is recorded yet; the observation array is empty by design.
- The controls are not independently reviewed.
- Open Scans must not treat an empty observation list as a pass.
- The control manifest does not include engine mappings or historical scan data.
- The repository does not run multi-engine scans and does not rank engines.

## Version history

| Version | Change |
| :--- | :--- |
| `known-defects/1` | Initial generated registry: imported Goose defects, derived ACT failures, curated subtle defects. |
| `known-controls/1` | Initial generated control registry: curated conforming controls, derived ACT passed/inapplicable examples, derived comparison controls and false-positive observation support. |
| `journeys-published/1` | Journey objectives, steps, routes, reset strategies and reference identifiers. |
| `scenarios-published/1` | Reproducible conditions, targets and declared reference expectations. |
| `evaluation-manifest/1` | Capability mapping, scenario counts and an explicit `observedResults: null` when no independent run exists. |
| `page-classifications/1` | Infrastructure, mixed-environment and isolated-fixture routes with documented exemptions. |
