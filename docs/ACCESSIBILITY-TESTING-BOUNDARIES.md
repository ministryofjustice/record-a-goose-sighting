# Accessibility testing boundaries

This page defines what ordinary accessibility regression tests should protect
in a repository that deliberately contains accessibility failures. It does not
list defects; the authoritative list is
[`data/known-defects.json`](../data/known-defects.json), generated from the
sources described in [ADR-0001](ADR-0001-unified-defect-registry.md).

The central rule is simple: **an intentional defect is not a regression, and a
clean scan is not proof that the surrounding interface is accessible.**

Every published route is classified in
[`data/site/page-classifications.json`](../data/site/page-classifications.json)
and published at `/manifests/page-classifications.json`. The classification is
explicit, including the reasons an isolated fixture may omit shared markup. It
is not a page-wide exemption for accidental defects.

## Three categories

| Category | What it contains | What to test | What counts as a failure |
| :--- | :--- | :--- | :--- |
| **A. Intentional defective targets** | Declared, reproducible barriers in the exercise, laboratory fixtures, and fictional services. Examples: an unnamed button, a deliberate heading-order break, a stale ARIA state. | That the declared condition still exists, with the declared preconditions, interaction, environment, and locator. The comparison control should still be correct. | The declared condition has disappeared, become unreproducible, or the control has acquired the defect. An axe finding on the target is expected, not a regression. |
| **B. Surrounding application** | Navigation, documentation, catalogue and filter controls, instructions, exercise controls, service chrome, and non-defective comparison components. | WCAG 2.2 AA, with AAA improvements where practical; keyboard operation; focus visibility; reflow; accessible names and states. | A new automated or manual barrier in these regions. |
| **C. Unverified or exploratory findings** | Suspected defects, incomplete tests, disputed WCAG classifications, closed shadow roots, and features the available tools cannot fully evaluate. | That the uncertainty is visible and that no confirmed status is claimed without evidence. | A hypothesis presented as a confirmed WCAG failure, or an untested target described as passing. |

Category A targets are declared in the registry. Category B is everything else
that is intended to work. Category C is not a third kind of element; it is a
statement about the quality of the evidence for a finding.

Conforming controls and false-positive candidates are recorded separately from
defects in the `known-controls/1` registry. They are described in
[CONTROLS.md](CONTROLS.md) and [FALSE-POSITIVES.md](FALSE-POSITIVES.md). A
conforming control does not become a defect merely because an engine reports it,
and it does not become a false positive until an evaluator makes an incorrect
failure claim.

## Applying the boundaries

### Target scope, not route scope

Suppress or exclude only the declared target, rule, and context. Never suppress
every violation on a route merely because the route contains one intentional
defect. A page-level exclusion hides unrelated regressions.

The existing exercise baseline in [`tests/baseline/axe.json`](../tests/baseline/axe.json)
records the expected automated findings per page. The regression test fails for
both a new finding and a recorded finding that has disappeared. That is a
page-level observation, not permission to ignore new rules.

For a page that combines a defective target with a working interface, a
target-scoped scan is stronger:

```js
const result = await axe.run(
  { exclude: [['#delete-a']] },
  { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }
)
```

The exclusion must be justified by a declared record. It must be tested by
injecting a known failure elsewhere in the same region and confirming that the
scan still reports it.

### Comparison controls

A control is a correctly implemented counterpart that makes the defect
meaningful. It should satisfy its documented behavioural and accessibility
requirements and should be visually close to the defective target. Test both
halves:

- the defective target preserves its declared condition;
- the control has the expected accessible name, state, keyboard behaviour, or
  presentation.

A control that silently acquires the defect invalidates later comparisons.

### Exercise and laboratory pages

The original exercise pages have page-level baselines because the defects are
part of the exercise and are not individually isolated in the DOM. The
laboratory fixtures usually isolate one target, so target-scoped checks are
preferred there.

The catalogue, laboratory index, interpretation page, blind-spots page,
answers page, worksheet, and defect catalogue are Category B. They should have
no WCAG 2.2 AA automated violations in their default state. This does not prove
they are accessible; it is one layer of evidence.

### Unreachable or untested targets

- A route that returns 404 is not an evaluated page. Do not record it as a pass.
- A shadow root the engine cannot enter is "not evaluated", not "passed".
- A preference state that was never triggered is not evidence about that
  state.
- An interaction that was not performed is not evidence about the
  post-interaction result.

### Documentation and generated pages

Hand-authored Markdown is checked for spelling, structure, and links. The
generated defect catalogue and download pages are checked through their
generator, synchronization tests, download-contract tests, and targeted axe
scans. Do not hand-edit generated documentation to fix a structural problem;
repair the generator or template.

If a diagram is added, it needs an accessible title and description, a visible
equivalent for complex relationships, colour-independent meaning, and a check
of the published representation. A table or short explanation is often a
better choice.

## Evidence requirements

Accessibility claims should carry enough information for another person to
reproduce the observation.

| Field | What to record |
| :--- | :--- |
| **Tool and version** | For example `axe-core 4.14.1`, `NVDA 2026.1`, or `manual review`. |
| **Browser and version** | For example `Chromium 141` or `Safari 18.2`. |
| **Date** | ISO date of the observation. |
| **Target** | URL, registry id, and locator or page region. |
| **Preconditions** | Viewport, colour scheme, reduced motion, stored preference, authentication, or other state. |
| **Interaction steps** | The exact actions that create the state being observed. |
| **Environment** | Operating system, assistive technology, zoom, forced colours, or other relevant settings. |
| **Observed result** | What happened, including the exact announcement where available. |
| **Expected result** | What the declared behaviour requires. |
| **Classification** | Intentional defect, surrounding-UI regression, candidate WCAG failure, best practice, usability concern, or exploratory. |
| **Limitations** | What the method did not cover, and what remains unverified. |

The registry's `detection.observed` entries are for small, dated observations
made while developing a fixture. They are not a scan archive. Open Scans owns
multi-engine execution and historical comparisons.

### Assistive-technology evidence

Do not fabricate screen-reader, switch, voice-control, or magnification output.
An unexecuted procedure stays `not-run` or `unavailable`. A procedure becomes
`verified` only when a person performed it and recorded the evidence. See
[AT-TESTING.md](AT-TESTING.md).

A Playwright assertion about `aria-expanded`, an ARIA snapshot, or an emulated
preference is evidence about the DOM and the browser. It is not evidence about
what a screen reader says or what a person experiences.

## Automated test policy

- Use the existing Playwright configuration and the pinned `axe-core` version.
- Run the WCAG 2.0, 2.1, and 2.2 A/AA tags for surrounding-UI checks. Add
  best-practice tags only where the result is reviewed as best practice.
- Keep detection observations version-sensitive. A dependency upgrade that
  changes a finding requires investigation, not an automatic expectation
  update.
- Do not add a second accessibility testing framework or a second Playwright
  configuration.
- Do not require every intentional fixture to produce zero violations.
- Do not treat the absence of a violation as a pass for a rule that was not
  applicable or not evaluated.

### When an axe result changes

Distinguish these causes before changing an expectation:

| Cause | Evidence to check |
| :--- | :--- |
| The fixture changed. | Source diff, registry record, locator, and preservation test. |
| The tool changed. | `axe-core` version, rule documentation, and a dated observation. |
| The test setup changed. | Tags, viewport, preconditions, interaction, or exclusion scope. |
| The environment changed. | Browser version, platform, colour scheme, or forced colours. |
| The classification changed. | A recorded review decision, not a convenience edit. |
| The result cannot be reproduced. | Keep the earlier observation and record the discrepancy. |

A formerly undetected intentional defect may become detectable after an engine
upgrade. That is a change in detection, not necessarily a change in the
fixture. Conversely, a previously detected issue may stop being detected
because of a tool regression.

## Review checklist

- [ ] The change is classified as documentation-only, ordinary application,
      intentional defect, or schema/interoperability.
- [ ] Intentional defects remain reproducible under their declared conditions.
- [ ] Comparison controls still meet their documented requirements.
- [ ] Surrounding-UI pages have no new WCAG 2.2 AA automated violations.
- [ ] Any exclusion is target-scoped and has a test that proves it does not
      hide an unrelated failure.
- [ ] Unverified findings remain labelled uncertain.
- [ ] No assistive-technology result is claimed without recorded evidence.
- [ ] Generated data and documentation are synchronized.
- [ ] Limitations and outstanding manual reviews are stated.

## Related documents

- [DEVELOPMENT-PRACTICE.md](DEVELOPMENT-PRACTICE.md)
- [QUALITY-TOOLING.md](QUALITY-TOOLING.md)
- [FIXTURE-CONTRACT.md](FIXTURE-CONTRACT.md)
- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md)
- [AT-TESTING.md](AT-TESTING.md)
- [DETECTION-MATRIX.md](DETECTION-MATRIX.md)
