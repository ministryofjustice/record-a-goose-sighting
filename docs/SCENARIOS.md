# Evaluation scenarios

A scenario records reproducible conditions. It does not record an observed engine result. The authoritative catalogue is `data/scenarios/scenarios.json`, schema `scenarios/1`; the build publishes `scenarios/manifest.json` as `scenarios-published/1`.

## Why a scenario manifest

Page-level scans evaluate a default state. Many barriers appear only after an interaction, a preference change or an application transition. A scenario makes those conditions explicit so that a result can be reproduced and compared.

Scenarios are not a Cartesian product of every possible condition. The catalogue uses:

- one stable baseline;
- targeted scenarios for a research question;
- a small rotating set for coverage.

## Current composition

The catalogue contains 15 scenarios:

- 1 stable Chromium baseline at 1280 × 800 in light appearance;
- rotating appearance, forced-colours, reduced-motion, text-spacing, narrow, landscape, print and JavaScript-disabled scenarios;
- journey-specific keyboard and interrupted-session scenarios;
- 4 visualisation scenarios that compare a defective variant with a control.

The baseline is pinned to a browser family and viewport, not a browser release. The evaluator must record the actual version when available. Do not print a placeholder when a version is unavailable.

## Conditions that can be reproduced

| Category | Conditions recorded |
| :--- | :--- |
| Appearance | Light, dark, system appearance |
| Contrast | Forced colours (emulated) |
| Motion | Reduced motion, default motion |
| Viewport | 1280 × 800, 320 × 640, 844 × 390 |
| Orientation | Portrait, landscape |
| Typography | WCAG text-spacing overrides |
| Runtime | JavaScript enabled or disabled |
| Media | Screen, print |
| Input | Keyboard-only, touch-and-keyboard, pointer-and-keyboard |
| Session | Interrupted and resumed |
| Application | Default, empty, filtered and experiment states |

## Conditions that are not claimed

- Real screen-reader, speech-input or switch-access behaviour.
- Every Windows high-contrast configuration.
- Every browser and operating-system release.
- Network conditions controlled by a third party.
- A real assistive-technology announcement inferred from the DOM.

An untested condition is not a pass. An unsupported test is not a false negative.

## Reference expectations

Each scenario may list `expectedDefectRefs` and `expectedControlRefs`. These resolve against the generated defect and control registries. They describe what the repository expects, not what an engine observed.

The build fails if a reference does not resolve, if a journey reference is unknown, or if a declared target does not resolve to a source or generated route.

## Adding a scenario

1. State the research question.
2. Choose the smallest set of conditions that isolates it.
3. Reference existing journeys, targets, defects and controls.
4. Record whether it is baseline, rotating or targeted.
5. Record the review status and limitations.
6. Add a Playwright check if the condition can be reproduced in this repository.
7. Run `npm run build`; the build validates the references.
8. Publish the updated manifest with the next build.
9. If the result is an observed engine result, keep it in Open Scans, not here.

## Related documents

- [JOURNEYS.md](JOURNEYS.md)
- [VISUALISATION.md](VISUALISATION.md)
- [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
