# Adding an experiment

Use this checklist before adding a service, journey, scenario, visualisation or controlled barrier. An experiment should answer a research question; it should not exist only to increase a count.

## Checklist

1. **State the research question.** Write one sentence that names the barrier, condition or testing method under investigation.
2. **Check for an existing pattern or fixture.** Search `data/known-defects.json`, `data/known-controls.json`, `services/lab/fixtures.json` and `data/scenarios/scenarios.json`. Extend an existing pattern or add a comparison control rather than duplicating the same experiment.
3. **Choose the page classification.** Add the route to `data/site/page-classifications.json` as infrastructure, mixed environment or isolated fixture. Do not invent a category.
4. **Establish a conforming baseline.** The baseline should meet its documented requirements before the controlled difference is introduced.
5. **Introduce one controlled difference at a time.** If two differences are unavoidable, say so in the record and explain why.
6. **Register the defect or control.** Add an authoritative record under `data/defects/` or `data/controls/`; do not edit generated registries. Preserve every existing identifier.
7. **Document activation conditions.** State the application state, interaction, preference, viewport or environment. Barriers must be deterministic, not random.
8. **Link journeys and scenarios.** Reference step IDs and scenario IDs. Do not copy defect text into them.
9. **Add reproducibility tests.** Preserve the declared condition and the comparison control. A test that merely asserts that the page loads is not enough.
10. **Review the classification.** Decide whether the case is a confirmed accessibility defect, a candidate, a context-dependent barrier, a best-practice concern, a conforming control or an exploratory case. Map to WCAG and ACT only where justified.
11. **Verify unrelated infrastructure.** Run the shell, search, journey and visualisation checks that the change could affect. Re-run `npm run defects:check-sync` and `npm run controls:check-sync`.

## Commands

```bash
npm run defects:validate
npm run controls:validate
npm run build
npm run defects:check-sync
npm run controls:check-sync
npx playwright test tests/<relevant-spec>.spec.js
```

For a registry, fingerprint or published-contract change, run the full suite. For a documentation-only change, use `npm run quality:check` and do not run the full browser suite.

## What not to do

- Do not repair an intentional defect to make a test pass.
- Do not add page-wide axe exclusions because a page contains one declared target.
- Do not classify an unreviewed hypothesis as a confirmed WCAG failure.
- Do not record an assistive-technology observation that was not performed.
- Do not use uncontrolled randomness to trigger a barrier.
- Do not introduce flashing content or a dangerous effect without an explicit warning and a safe exit.
- Do not add a framework or chart library without a documented research reason, licence check and bundle measurement.
- Do not claim that a clean automated scan establishes conformance.

## Where to record evidence

| Evidence | Location |
| :--- | :--- |
| Defect identity, locators, expected and actual behaviour | `data/defects/<id>.json` |
| Conforming control | `data/controls/<id>.json` |
| Journey objective and steps | `data/journeys/journeys.json` |
| Reproducible conditions | `data/scenarios/scenarios.json` |
| Fixture case and expected outcome | `services/lab/fixtures.json` |
| Automated preservation | `tests/` |
| Manual or assistive-technology result | The relevant record's `manualTests` or `assistiveTechnologyTests`, with evidence |

An unexecuted procedure remains `not-run`.
