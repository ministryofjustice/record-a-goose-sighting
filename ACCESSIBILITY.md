# Accessibility

Record a Goose Sighting is an accessibility research and training playground. It contains two different kinds of page:

1. **Accessible infrastructure and surrounding application.** Navigation, documentation, search, the wildlife data service, the journey catalogue, results and reference pages. These target WCAG 2.2 Level AA, with Level AAA improvements where practical.
2. **Declared experimental content.** The preserved Goose exercise, the framework services, the Kestrel journey and controlled visualisation experiments. These contain intentional barriers, registered in `data/known-defects.json` with reproduction conditions and evidence.

The presence of intentional barriers is **not** a blanket exemption. An accidental barrier in the shared shell, a catalogue, a filter, a comparison control or an infrastructure page is a regression.

## Conformance target

- WCAG 2.2 Level AA for infrastructure and surrounding application.
- WCAG 2.2 Level AAA where practical, without claiming conformance.
- JSON, HTML and Markdown research artefacts remain usable without JavaScript where practical.
- No tracking, advertising, external analytics or unnecessary third-party requests.
- Static GitHub Pages hosting under `/record-a-goose-sighting/`.

Automated testing does not establish WCAG conformance. This project does not claim conformance for any page or for the site as a whole.

## How the boundary is declared

| Category | Authority | What to test |
| :--- | :--- | :--- |
| Intentional defective targets | `data/known-defects.json` and source records | That the declared condition remains reproducible and the comparison control still behaves correctly. |
| Conforming controls | `data/known-controls.json` and `data/controls/` | That the control still meets its documented expectations. A control is never counted as a defect. |
| Infrastructure | `data/site/page-classifications.json` | WCAG 2.2 AA smoke checks, keyboard operation, reflow, forced colours, reduced motion, search, and route availability. |
| Isolated fixtures | `data/site/page-classifications.json` | Fixture integrity and declared applicability. Shared navigation may be intentionally absent. |

Page classification is published at `/manifests/page-classifications.json` and explained in `docs/INFORMATION-ARCHITECTURE.md`.

## Automated guardrails

The project uses the existing toolchain. Do not add a second accessibility scanning framework.

| Check | Command |
| :--- | :--- |
| Defect registry validity and generated-file sync | `npm run defects:validate` and `npm run defects:check-sync` |
| Control registry validity and sync | `npm run controls:validate` and `npm run controls:check-sync` |
| Locator resolution in a browser | `npm run defects:verify` |
| Documentation spelling, Markdown and links | `npm run quality:check` |
| Browser and accessibility regression suite | `npm test` |
| Cross-browser suite | `npm run test:all` |

The build validates journey, scenario and route references and fails on a broken reference. The Playwright suite uses the pinned `axe-core` version and target-scoped checks; page-level baselines on the original exercise remain intentional.

## Assistive technology coverage

**No assistive technology result is claimed as verified.** The registry can record screen-reader, speech, switch and magnification procedures, but a procedure remains `not-run` or `unavailable` until a person performs it and records evidence.

- Simulated forced colours is not equivalent to every Windows high-contrast configuration.
- A browser accessibility tree is not a screen reader announcement.
- A screenshot is not a keyboard test.
- A Playwright assertion about `aria-expanded` or an accessible name is not an assistive-technology observation.

## Known gaps and open work

- No independent Open Scans run has been imported. The results pages state this rather than presenting fictional history.
- The wildlife map is deliberately non-interactive. Interactive map and zoom experiments are not implemented yet.
- Canvas, Chart.js, D3 and Leaflet are not used. The current visualisation dependency decision is documented in `docs/VISUALISATION.md`.
- The framework variants and Kestrel journey have automated reproduction, not independently reviewed accessibility outcomes.
- AI-assisted evaluation tasks are published, but no model evaluation results are included.
- The `paca` closed shadow root remains exploratory: an engine that cannot enter it has not evaluated the target.

## Definition of done for an accessibility change

- [ ] The change is classified as documentation-only, ordinary application, intentional defect, or schema/interoperability.
- [ ] Infrastructure has no new WCAG 2.2 A or AA automated findings.
- [ ] Keyboard operation and visible focus are checked for interactive infrastructure.
- [ ] Reflow at 320 CSS pixels, forced colours, dark appearance and reduced motion are checked where relevant.
- [ ] Intentional defects remain reproducible and comparison controls keep their expected behaviour.
- [ ] Journey and scenario references still resolve.
- [ ] Generated defect and control artefacts are in sync.
- [ ] Documentation states what was tested and what remains unverified.
- [ ] No assistive technology result is claimed without recorded evidence.

## AI disclosure

Generative AI is used to assist with code, documentation, testing and maintenance. AI-generated content may contain errors. Maintainers remain responsible for accepting changes. AI-generated conclusions are not substitutes for independent verification or human review. See the repository `README.md` for the project-level disclosure.
