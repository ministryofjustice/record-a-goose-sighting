# Record a Goose Sighting

An intentionally inaccessible fictional government service and testing playground for exploring accessibility barriers, false positives, false negatives, and the limitations of automated accessibility testing.

This project is a fork of the original [Record a Goose Sighting](https://github.com/ministryofjustice/record-a-goose-sighting) exercise created by the UK Ministry of Justice. It builds on that work by introducing additional test cases, modern web technologies, and opportunities to compare human and automated accessibility testing.

**[Explore the live playground](https://mgifford.github.io/record-a-goose-sighting/)**

> **Important:** This project deliberately contains accessibility problems. They are maintained for educational and research purposes. Do not copy the defective implementations into production or fix intentional defects without reviewing the [contribution guidance](docs/CONTRIBUTING-EXERCISE.md).

## Explore the playground

Everything can be explored directly in your browser, without installing anything.

- **[Record a Goose Sighting](https://mgifford.github.io/record-a-goose-sighting/)**: Find accessibility barriers in a fictional government service.
- **[Accessibility testing laboratory](https://mgifford.github.io/record-a-goose-sighting/lab/)**: Explore controlled test cases involving HTML, React, Vue, Web Components, ARIA, dynamic content, and different DOM contexts.
- **[Automated testing blind spots](https://mgifford.github.io/record-a-goose-sighting/blind-spots/)**: Investigate problems automated tools miss and those requiring human judgment.
- **[Accessibility learning resources](https://mgifford.github.io/record-a-goose-sighting/resources/)**: Explore other educational projects, tool audits and formal accessibility rules.
- **[Explore wildlife data](https://mgifford.github.io/record-a-goose-sighting/explore/)**: Species information, synthetic statistics, charts, tables and a schematic map with a textual alternative.
- **[User journeys](https://mgifford.github.io/record-a-goose-sighting/journeys/)**: Task instructions, expected states, reset strategies and a separate research reference.
- **[Learn about accessibility testing](https://mgifford.github.io/record-a-goose-sighting/learn/)**: Testing limitations, manual methods, assistive technology, AI-assisted evaluation and training exercises.
- **[Test results](https://mgifford.github.io/record-a-goose-sighting/results/)**: The independent evaluation boundary, capability mapping and scenario coverage. No results are invented when evidence is absent.
- **[Reference](https://mgifford.github.io/record-a-goose-sighting/reference/)**: Identifiers, registries, manifests, dataset provenance and methodology.
- **[Search](https://mgifford.github.io/record-a-goose-sighting/search/)**: Search the website, or switch to the explicit reference scope for identifier lookup.
- **[Testing worksheet](https://mgifford.github.io/record-a-goose-sighting/steps/worksheet/)**: Record your observations before consulting the [answer key](https://mgifford.github.io/record-a-goose-sighting/steps/answers/).

The original exercise takes approximately 20 minutes. The laboratory supports more detailed experimentation and research.

## Research structure

The site is organised around seven primary sections: Home, Explore, User journeys, Laboratory, Learn, Test results and Reference. Search and accessibility settings are consistently positioned site tools. The structure, shared shell and page classifications are described in [INFORMATION-ARCHITECTURE.md](docs/INFORMATION-ARCHITECTURE.md).

The shared shell targets WCAG 2.2 AA. The exercise, framework services and controlled visualisation experiments contain declared barriers and are classified separately. The explicit classification and exemption manifest is [page-classifications.json](data/site/page-classifications.json), published at `/manifests/page-classifications.json`.

## User journeys and scenarios

Six user journeys are registered in [journeys.json](data/journeys/journeys.json), with stable journey and step identifiers, expected states, reset strategies and references to known defects and controls. The build validates the references and publishes `/journeys/manifest.json`.

Reproducible conditions are registered in [scenarios.json](data/scenarios/scenarios.json) and published at `/scenarios/manifest.json`. Scenarios record reference expectations only. Observed results remain the responsibility of Open Scans. See [JOURNEYS.md](docs/JOURNEYS.md) and [SCENARIOS.md](docs/SCENARIOS.md).

## Synthetic wildlife data

The Explore section is driven by one deterministic dataset generated from a fixed seed. It supports line and bar charts, an equivalent data table, a schematic map with a regional table and observation list, static filter views and downloads. All observations are fictional. See [WILDLIFE-DATASET.md](docs/WILDLIFE-DATASET.md) and [VISUALISATION.md](docs/VISUALISATION.md).

## Defect registry and answer key

Every intentional defect is declared in one generated registry, with a stable identifier,
a computed `A11Y-OCC-…` fingerprint under the published `a11y/occurrence/v1` profile,
element locators, expected and actual behaviour, affected capabilities, detection limits and
review status.

- **[Known defect catalogue](https://mgifford.github.io/record-a-goose-sighting/defects/)**:
  filter every declared defect by service, category, WCAG criterion, ACT rule, capability
  and review status.
- **[Download the JSON registry](https://mgifford.github.io/record-a-goose-sighting/defects/known-defects.json)**
  ([source](data/known-defects.json)): the complete machine-readable registry.
- **[Download the CSV spreadsheet](https://mgifford.github.io/record-a-goose-sighting/defects/known-defects.csv)**
  ([source](data/known-defects.csv)): one header row and one row per defect.
- [`docs/DEFECT-DATA.md`](docs/DEFECT-DATA.md): JSON structure, CSV columns and direct download URLs.
- [`docs/KNOWN-DEFECTS.md`](docs/KNOWN-DEFECTS.md) and
  [`docs/DEFECT-COVERAGE.md`](docs/DEFECT-COVERAGE.md): generated human-readable forms.

The registry is generated from authoritative source records; Markdown, the CSV, the catalogue
and the manifest are never maintained by hand. Journeys and scenarios reference the generated
identifiers rather than copying descriptions. `npm run defects:check-sync` fails when they
drift, and
`npm run defects:verify` resolves every declared locator in Chromium and reports unresolved,
ambiguous or hidden targets. See
[CONTRIBUTING-DEFECTS.md](docs/CONTRIBUTING-DEFECTS.md) before adding a defect.

The project also publishes a separate **conforming controls** collection: patterns that are
expected to conform, context-dependent candidates and comparison controls. They are not counted
as defects. See the [control data guide](docs/CONTROLS.md) and the
[false-positive guidance](docs/FALSE-POSITIVES.md).

The catalogue is the answer key. Do not give it to an evaluator during a blind comparison;
see [OPEN-SCANS-INTEGRATION.md](docs/OPEN-SCANS-INTEGRATION.md).

## What are we testing?

Automated accessibility tools are valuable, but their findings require interpretation.

This project provides reproducible examples for investigating:

- **True positives:** Genuine accessibility failures correctly identified by automated tools.
- **False positives:** Findings reported as failures that do not actually violate the applicable rule or requirement.
- **False negatives:** Accessibility failures that automated tools fail to identify.
- **Inapplicable tests:** Rules that do not apply to a particular element or page.
- **Human judgment:** Issues involving meaning, context, usability, or interpretation that automation cannot reliably resolve.
- **Testing complexity:** Dynamic content, component frameworks, shadow DOM, iframes, user preferences, and interaction states.
- **Journey-level barriers:** Focus management, redundant entry, error recovery, state persistence, back navigation, status announcements and interruption. Complete each journey outcome separately from accessibility observations.
- **Visualisation barriers:** Colour-only series, missing chart names, hover-only values and misleading axes, each with a reviewed baseline or comparison control where one exists.

Not every reported issue is a WCAG failure, and not every clean automated scan indicates an accessible experience.

The playground is designed for both human testers and automated testing engines. It encourages investigation, disagreement, and evidence-based conclusions rather than treating any single tool as authoritative.

Test cases include documented expected outcomes and review status. Unreviewed expectations are hypotheses, not verified conclusions.

## Other accessibility exercises and test collections

These independently maintained projects also publish intentional accessibility errors for people, scripts and bots to investigate. They are not part of this exercise, and inclusion is not an endorsement, partnership or ranking.

- [Selfthinker's collection of intentionally inaccessible websites](https://gist.github.com/selfthinker/4cd7ed16ac2f0fedfc31b8032a1a1d71)
- [W3C Before and After Demonstration](https://www.w3.org/WAI/demos/bad/Overview.html)
- [Accessible University](https://projects.accesscomputing.uw.edu/au/)
- [Atomic Accessibility basic inaccessible webpage](https://www.atomica11y.com/demos/basic-inaccessible-webpage/)
- [Record a Ghost Sighting](https://ghost-sighting.lorithomson.co.uk/)

The [accessibility learning resources catalogue](https://mgifford.github.io/record-a-goose-sighting/resources/) includes more exercises, tool audits, formal rules and related project infrastructure. Its source and verification notes are in [docs/RESOURCES.md](docs/RESOURCES.md).

## Human and automated testing

The project supports complementary approaches.

**Human testers** can explore user journeys, keyboard interactions, assistive technology behaviour, visual presentation, and the context of reported issues.

**Automated tools** can evaluate reproducible test cases, compare results against expected outcomes, and help identify differences between testing engines.

[Open Scans](https://github.com/mgifford/open-scans) complements this work:

- **Record a Goose Sighting** maintains test cases, intentional defects, expected outcomes, and manual testing evidence.
- **Open Scans** manages scanner execution, ACT mappings, duplicate detection, cross-engine comparisons, and historical reporting.

Together, these projects provide a foundation for investigating the strengths and weaknesses of automated accessibility testing.

Neither project should be interpreted as providing a definitive ranking of accessibility tools or establishing WCAG conformance.

## Get involved

**Contributions are welcome from developers, accessibility specialists, researchers, designers, content authors, and people interested in improving accessibility testing.**

You can help by:

- Identifying and documenting suspected false positives or false negatives.
- Reviewing test cases and validating their expected outcomes.
- Providing manual testing evidence, including keyboard and assistive technology observations.
- Suggesting realistic accessibility edge cases or more complex testing scenarios.
- Improving the clarity and accessibility of the playground itself.
- Testing different tools and reporting unexpected results.
- Improving documentation, exercises, and workshop materials.
- Suggesting external accessibility resources or new conforming controls.
- Reporting suspected false positives with the evaluator's actual claim and evidence.

[Report a problem or suggest an improvement](https://github.com/mgifford/record-a-goose-sighting/issues)

[Review the contribution guidelines](docs/CONTRIBUTING-EXERCISE.md)

Intentional accessibility defects must remain reproducible and documented. Changes should preserve consistency between test cases, expected outcomes, documentation, and automated regression tests.

## Getting started locally

**You do not need to run this project locally to use the playground.** The [GitHub Pages site](https://mgifford.github.io/record-a-goose-sighting/) provides direct access to the exercises and laboratory.

Local development is intended for people who want to modify the examples, experiment with new scenarios, or contribute code.

You need Node.js 22 or a compatible newer version and npm.

```bash
git clone https://github.com/mgifford/record-a-goose-sighting.git
cd record-a-goose-sighting
npm ci
npm run build
npm run preview
```

Open `http://127.0.0.1:4173/record-a-goose-sighting/` in your browser.

To run the automated tests:

```bash
npx playwright install chromium
npm test
```

Playwright tests help preserve intentional defects, validate laboratory fixtures, and detect unintended regressions.

For documentation changes, run the lightweight documentation checks before the browser suite:

```bash
npm run quality:check
```

The checks cover spelling, Markdown structure, links, and the quality scripts themselves. See
[QUALITY-TOOLING.md](docs/QUALITY-TOOLING.md) for scope and limitations.

AI-assisted contributions should start with [AGENTS.md](AGENTS.md), [ACCESSIBILITY.md](ACCESSIBILITY.md) and the
[development practice](docs/DEVELOPMENT-PRACTICE.md).

See the [documentation](docs/README.md) for detailed development and testing guidance.

## Project status and limitations

This is an experimental educational and research project, not a production government service.

The original Ministry of Justice exercise remains the foundation. This fork adds a static GitHub Pages implementation, additional fictional services, an external resource catalogue, and an expanding laboratory of accessibility testing scenarios.

Record a Goose Sighting provides educational accessibility examples and reproducible opportunities to investigate testing behaviour. It is **not** a representative sample of production websites, a certification mechanism or a competitive benchmark.

Public test collections can be susceptible to overfitting. A testing tool may perform well against familiar examples without demonstrating equivalent improvements across unfamiliar websites. Reporting more findings does not necessarily indicate better accessibility testing. False positives, false negatives, incomplete coverage and misleading remediation can all undermine accessibility outcomes. The objective is to improve collective understanding of accessibility, support investigation of W3C ACT rules and encourage collaboration between accessibility practitioners, developers, researchers and tool maintainers.

Test fixtures and automated checks can establish reproducible technical conditions, but they cannot independently establish every accessibility outcome. Human review and supporting evidence remain essential.

Accessibility issues in the exercise and declared laboratory targets are intentional. Unexpected accessibility barriers in the surrounding playground are not and should be reported.

## AI use

Generative AI is used to assist with the creation and ongoing maintenance of this repository, including code, documentation, testing, and development activities.

AI-generated content may contain errors or omissions. Maintainers remain responsible for accepting changes, and AI-generated conclusions are not substitutes for independent verification.

Accessibility findings and expected outcomes should be supported by reproducible evidence. Community review, corrections, and contributions are encouraged.

## Documentation

The [documentation index](docs/README.md) provides more detailed information, including:

- [Facilitator guide](docs/FACILITATOR-GUIDE.md)
- [Manual testing scripts](docs/MANUAL-TEST-SCRIPTS.md)
- [ACT fixture guidance](docs/ACT-MANIFEST-GUIDE.md)
- [Detection matrix](docs/DETECTION-MATRIX.md)
- [Fixture coverage and limitations](docs/COVERAGE-MATRIX.md)
- [Information architecture](docs/INFORMATION-ARCHITECTURE.md)
- [User journey model](docs/JOURNEYS.md)
- [Evaluation scenarios](docs/SCENARIOS.md)
- [Visualisation architecture](docs/VISUALISATION.md)
- [Synthetic wildlife dataset](docs/WILDLIFE-DATASET.md)
- [Implementation inventory](docs/IMPLEMENTATION-INVENTORY.md)
- [Adding an experiment](docs/ADDING-AN-EXPERIMENT.md)
- [Performance and sustainability](docs/SUSTAINABILITY.md)
- [Accessibility testing boundaries](docs/ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [Development practice](docs/DEVELOPMENT-PRACTICE.md)
- [Documentation quality tooling](docs/QUALITY-TOOLING.md)
- [External accessibility resources](docs/RESOURCES.md)
- [Conforming controls](docs/CONTROLS.md)
- [False positives and false assurance](docs/FALSE-POSITIVES.md)
- [Original exercise and preservation history](docs/original-goose-baseline.md)

## License and attribution

This project is available under the [MIT License](LICENCE.txt).

It is a fork of [Record a Goose Sighting](https://github.com/ministryofjustice/record-a-goose-sighting), originally developed by the UK Ministry of Justice using the GOV.UK Design System.

The original exercise demonstrates how accessibility barriers can be introduced even when teams use established design systems.

This fork preserves that educational foundation while extending it into a broader playground for human and automated accessibility testing, including the investigation of false positives, false negatives, and ambiguous results.

Contributions and improvements are welcome.
