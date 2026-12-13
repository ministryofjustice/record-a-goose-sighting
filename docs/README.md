# Documentation

This index groups the existing documentation by the job it does. It uses
[Diátaxis](https://diataxis.fr/) concepts — tutorials, how-to guides, reference,
and explanation — without moving files or changing established links.

Start with the path that matches your role. You do not need to understand the
defect registry to use the exercise, and you do not need to read every
document to contribute.

## Choose a path

| I want to… | Start here |
| :--- | :--- |
| Explore the goose exercise as a learner or facilitator | [README](../README.md) → [FACILITATOR-GUIDE.md](FACILITATOR-GUIDE.md) → [MANUAL-TEST-SCRIPTS.md](MANUAL-TEST-SCRIPTS.md) |
| Investigate a fixture as an accessibility specialist | [FIXTURE-CONTRACT.md](FIXTURE-CONTRACT.md) → [DETECTION-MATRIX.md](DETECTION-MATRIX.md) → [MANUAL-LAB-SCRIPTS.md](MANUAL-LAB-SCRIPTS.md) |
| Add or change a defect or comparison fixture | [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md) → [FIXTURE-CONTRACT.md](FIXTURE-CONTRACT.md) → [DEVELOPMENT-PRACTICE.md](DEVELOPMENT-PRACTICE.md) |
| Compare testing engines or use the benchmark as a researcher | [RESEARCH.md](RESEARCH.md) → [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md) → [LEARNINGS.md](LEARNINGS.md) |
| Find the external resources page or add a resource | [RESOURCES.md](RESOURCES.md) → [data/resources.json](../data/resources.json) → [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md) |
| Maintain the registry, schemas, or published data | [ADR-0001](ADR-0001-unified-defect-registry.md) → [DEFECT-DATA.md](DEFECT-DATA.md) → [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md) |
| Understand the research playground structure | [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md) → [IMPLEMENTATION-INVENTORY.md](IMPLEMENTATION-INVENTORY.md) |
| Add or evaluate a user journey | [JOURNEYS.md](JOURNEYS.md) → [SCENARIOS.md](SCENARIOS.md) → [ADDING-AN-EXPERIMENT.md](ADDING-AN-EXPERIMENT.md) |
| Work on the wildlife data service | [WILDLIFE-DATASET.md](WILDLIFE-DATASET.md) → [VISUALISATION.md](VISUALISATION.md) |
| Work as an AI agent in this repository | [AGENTS.md](../AGENTS.md) → [ACCESSIBILITY.md](../ACCESSIBILITY.md) → [DEVELOPMENT-PRACTICE.md](DEVELOPMENT-PRACTICE.md) → [QUALITY-TOOLING.md](QUALITY-TOOLING.md) |

## Tutorials and orientation

| Document | Purpose |
| :--- | :--- |
| [README.md](../README.md) | What the playground is, how to explore it, and how to run it locally |
| [FACILITATOR-GUIDE.md](FACILITATOR-GUIDE.md) | Running the exercise as a workshop, debrief prompts, and common traps |
| [MANUAL-TEST-SCRIPTS.md](MANUAL-TEST-SCRIPTS.md) | Keyboard, screen reader, zoom, forced-colours, motion, and content scripts |
| [KEYBOARD-PRACTICE.md](KEYBOARD-PRACTICE.md) | Optional keyboard-only practice for focus failures a fast pass does not report |
| [EVIDENCE-LOG-TEMPLATE.md](EVIDENCE-LOG-TEMPLATE.md) | A consistent way to record observations |
| [original-goose-baseline.md](original-goose-baseline.md) | Provenance, artifacts, and method for the pre-migration baseline |

## How-to guides

| Document | Purpose |
| :--- | :--- |
| [CONTRIBUTING-EXERCISE.md](CONTRIBUTING-EXERCISE.md) | Preserving the exercise when changing or adding issues |
| [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md) | Adding a defect or comparison fixture, and the review checklist |
| [ACT-MANIFEST-GUIDE.md](ACT-MANIFEST-GUIDE.md) | When and how to add a case to the ACT fixture manifest |
| [MANUAL-LAB-SCRIPTS.md](MANUAL-LAB-SCRIPTS.md) | Reproduction scripts for correlation, frames, dynamic, shadow, interaction, and interpretation fixtures |
| [AT-TESTING.md](AT-TESTING.md) | Environment matrix, recording rules, and unexecuted procedures |
| [DEVELOPMENT-PRACTICE.md](DEVELOPMENT-PRACTICE.md) | Documentation-driven workflow, change categories, and approval gates |
| [QUALITY-TOOLING.md](QUALITY-TOOLING.md) | Spelling, Markdown, link, and change-aware quality commands |
| [CONTROLS.md](CONTROLS.md) | Conforming controls, false-positive candidates and the control registry |
| [ADDING-AN-EXPERIMENT.md](ADDING-AN-EXPERIMENT.md) | The contributor checklist for a new experiment or controlled barrier |
| [SCENARIOS.md](SCENARIOS.md) | How reproducible conditions are registered and published |
| [FALSE-POSITIVES.md](FALSE-POSITIVES.md) | False positives, false negatives and false assurance |
| [RESOURCES.md](RESOURCES.md) | External resource catalogue, verification and reuse rules |
| [services/lab/reviews/README.md](../services/lab/reviews/README.md) | Review status, evidence requirements, and governance |

## Reference

| Document | Purpose |
| :--- | :--- |
| [ADR-0001-unified-defect-registry.md](ADR-0001-unified-defect-registry.md) | Why the registry is generated, which files are authoritative, and how identifiers work |
| [ADR-0002-documentation-quality-tooling.md](ADR-0002-documentation-quality-tooling.md) | Decisions behind the documentation checks and change-aware CI |
| [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md) | Primary sections, shared shell, navigation and page classifications |
| [JOURNEYS.md](JOURNEYS.md) | The journey model, identifiers, public instructions and evaluation boundary |
| [VISUALISATION.md](VISUALISATION.md) | Accessible visualisation baselines, experiments and technology choices |
| [WILDLIFE-DATASET.md](WILDLIFE-DATASET.md) | Dataset provenance, fields, determinism and edge cases |
| [IMPLEMENTATION-INVENTORY.md](IMPLEMENTATION-INVENTORY.md) | What existed, what changed, actual counts and what remains unchanged |
| [SUSTAINABILITY.md](SUSTAINABILITY.md) | Measured output, dependency restraint and trade-offs |
| [ACT-ALIGNMENT.md](ACT-ALIGNMENT.md) | How the new patterns relate to approved and proposed ACT rules |
| [KNOWN-CONTROLS.md](KNOWN-CONTROLS.md) | Generated answer key for conforming controls and comparison controls |
| [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md) | Intentional defects, surrounding UI, unverified findings, and evidence requirements |
| [KNOWN-DEFECTS.md](KNOWN-DEFECTS.md) | Generated answer key for every declared defect |
| [DEFECT-DATA.md](DEFECT-DATA.md) | JSON structure, CSV columns, and direct download URLs |
| [DEFECT-COVERAGE.md](DEFECT-COVERAGE.md) | Generated WCAG, ACT, capability, detection, and AT coverage matrices |
| [DETECTION-MATRIX.md](DETECTION-MATRIX.md) | How automation coverage is assessed and maintained |
| [COVERAGE-MATRIX.md](COVERAGE-MATRIX.md) | Current rule, outcome, technology, and context coverage |
| [FIXTURE-CONTRACT.md](FIXTURE-CONTRACT.md) | Fixture identity, correlation experiments, provenance, reviews, and the Open Scans boundary |
| [FRAMEWORK-PARITY.md](FRAMEWORK-PARITY.md) | The process contract the React, Vue, and Web Components journeys follow |
| [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md) | Published manifest contract, versioning, blind evaluation, and the Open Scans boundary |
| [PREFERENCE-DEFECTS.md](PREFERENCE-DEFECTS.md) | Preference and theme defects, triggers, detection results, and AT procedures |
| [templates/defect-record.json](templates/defect-record.json) | Registry record template |
| [templates/fixture-page.html](templates/fixture-page.html) | Comparison fixture page template |
| [original-goose-issues.json](original-goose-issues.json) | Machine-readable inventory of the 19 described issues, with detection methods |

## Explanation

| Document | Purpose |
| :--- | :--- |
| [BASELINE-AUDIT.md](BASELINE-AUDIT.md) | What existed before the registry, and which capabilities were missing |
| [LEARNINGS.md](LEARNINGS.md) | What the tranches taught us, including measured blind spots and ordered next steps |
| [RESEARCH.md](RESEARCH.md) | Verified sources and the norms-versus-guidance boundary |
| [BACKLOG.md](BACKLOG.md) | Persistent backlog of the defect families not yet implemented |
| [govuk-frontend-upgrade.md](govuk-frontend-upgrade.md) | Scoped plan for a future GOV.UK Frontend 5 upgrade |

## Published entry points

The published detection matrix is at `/blind-spots/`; the learner-facing answer
key is at `/steps/answers/`; the external resource catalogue is at `/resources/`;
the filterable defect catalogue is at `/defects/`; the conforming-control
catalogue is at `/controls/`. The laboratory index is at `/lab/` and its
generated fixture catalogue is at `/lab/catalogue/`.

The research playground adds `/explore/`, `/journeys/`, `/learn/`, `/results/`,
`/reference/`, `/search/` and `/settings/`. Machine-readable manifests are at
`/journeys/manifest.json`, `/scenarios/manifest.json`,
`/manifests/evaluation.json`, `/manifests/ai-tasks.json`,
`/manifests/page-classifications.json` and `/search-index.json`.
