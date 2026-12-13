# Learnings and next steps

A record of what this build taught us, written at the end of the first three tranches
(2026-11-26), extended after the preference tranche (2026-12-09), after the defect-data
and fingerprint tranche (2026-12-09), and after the documentation-practice tranche
(2026-12-11). It complements [BACKLOG.md](BACKLOG.md), which lists the remaining defect
families, and [BASELINE-AUDIT.md](BASELINE-AUDIT.md), which records the starting point.

## After the research-playground tranche (2026-12-13)

The playground now has a shared accessible shell, a journey catalogue, a scenario
catalogue, a deterministic wildlife dataset, accessible charts and a map, four
controlled visualisation experiments, two-scope static search, a read-only
results boundary and a page-classification manifest.

| Measure | Value |
| :--- | ---: |
| Declared defects | 79 |
| Defect patterns | 79 |
| Curated conforming controls | 11 |
| Derived comparison controls | 40 |
| Registered journeys / steps | 6 / 23 |
| Registered scenarios | 15 |
| Synthetic observations | 265 |
| Visualisation types | 4 (line, bar, map, table) |
| Assistive-technology procedures executed | 0 |
| Independent Open Scans runs imported | 0 |

Lessons:

1. Keeping the exercise stylesheet and the shell stylesheet separate was the
   cheapest way to add a shared identity without touching intentional defects.
2. A static filter view is more robust than a JavaScript-only chart filter. It
   works without scripting, it is shareable and it is easy to test.
3. The same data must drive every variant. Generating charts from a separate
   fixture copy would have made the comparisons meaningless.
4. The first chart test caught a real bug: the line chart's minimum was forced to
   zero, so the "misleading axis" variant did not differ from its control.
5. Search needed a separate reference scope. Journey and step identifiers were
   site content, but they also had to resolve in the reference scope; a single
   scope would have exposed answers by default or hidden legitimate identifiers.
6. The results section is stronger because it says what is missing. A fabricated
   trend would have undermined the rest of the evidence model.
7. Page classification had to become data. A prose exemption would have drifted
   as soon as a new route was added.

## Where the benchmark stands

| Measure | Value |
| :--- | ---: |
| Declared defects | 65 |
| Preserved original defects | 19 |
| ACT fixture defects | 21 |
| New journey, table, widget, responsive, SPA and language defects | 25 |
| Defects with a comparison control | 35 |
| Interaction- or environment-dependent defects | 19 |
| Playwright tests | 351 (chromium locally) |
| Locators verified in a browser | 64 resolved, 1 documented closed-shadow limitation |
| Recorded axe-core observations | 25 (1 detected, 24 not detected) |
| Assistive-technology procedures executed | 0 (24 recorded as `not-run`) |
| Independently reviewed expectations | 0 |

### After the preference tranche (2026-12-09)

| Measure | Value |
| :--- | ---: |
| Declared defects | 72 |
| New preference and theme defects | 7 |
| Defects with a comparison control | 36 |
| Interaction- or environment-dependent defects | 26 |
| Playwright tests | 374 (chromium locally) |
| Locators resolved in a browser | 71, with 1 documented closed-shadow limitation |
| Recorded axe-core observations | 34 (4 detected, 30 not detected) |
| Assistive-technology procedures executed | 0 (32 recorded as `not-run`) |
| Independently reviewed expectations | 0 |

### After the defect-data and fingerprint tranche (2026-12-09)

| Measure | Value |
| :--- | ---: |
| Declared defects | 72 |
| Occurrence fingerprints | 72, all unique |
| Pattern identities declared | 72 (68 distinct pattern fingerprints) |
| CSV columns | 34 |
| Answer-key entries showing a fingerprint | 19 |
| Playwright tests | 386 (chromium locally) |
| Independently reviewed expectations | 0 |

### After the resources and controls tranche (2026-12-11)

| Measure | Value |
| :--- | ---: |
| Declared defects | 75 |
| New non-ACT defects | 3 |
| Curated conforming controls | 6 |
| Derived ACT conforming examples | 16 |
| Comparison controls derived from defect records | 36 |
| Confirmed false positives | 0 |
| External resources catalogued | 22, including the featured collection, plus 3 related projects |
| Unverified external resources | 1 (Norwich Cat Zoo, TLS failure) |
| Corrected external URL | 1 (Matuzo article; supplied URL returned 404) |
| Playwright tests (Chromium) | 442 |
| Locator verification | 74 resolved, 1 documented closed-shadow limitation |
| Hand-authored Markdown checked | 37 |
| Quality tooling tests | 36 |
| Local cross-browser coverage | 162 targeted tests passed across Firefox and WebKit (81 each) |
| Final CI run (#28) | 1,326 passed (442 each) in 7.1m; quality job 18 s; build/test 8m52s |
| Final deployment verified | Homepage, `/resources/` and `/lab/catalogue/` confirmed live on 2026-12-11 |

### After the documentation-practice tranche (2026-12-11)

| Measure | Before | After |
| :--- | ---: | ---: |
| Playwright tests (Chromium) | 386 | 399 |
| Local Chromium suite | 30.3 s | about 32–37 s |
| Warm static build | 2.9 s | 2.9 s |
| Hand-authored Markdown files checked | 0 (manual review) | 33 (32 Canadian, 1 historical British) |
| Spelling check | none | 33 files, 0 issues |
| Markdown check | none | 33 files, 0 issues, 2 pre-existing issues fixed |
| Link check | ad hoc | 93 unique URLs (about 224 occurrences), 0 failures; transient 403/503 warnings surfaced |
| Quality tooling tests | none | 36 tests, about 4 s |
| Quality check, full local audit | none | about 7 s warm, 3.2 s for the link portion cold |
| GitHub Actions jobs | 2 (build, deploy) | 3 (quality, build, deploy) |
| CI quality job | none | 24 s, then 21 s |
| CI Playwright browser install | none | 6m36s cold, 37 s on the next run |
| CI three-browser test run | none | 1197 passed in 7.1m, then 5.7m |
| CI build job total | none | 13m58s, then 6m34s |
| CI workflow total | none | 14m28s, then about 7m |
| Intentional defect preservation | 72 declared defects | 72 declared defects, unchanged |

The local browser suite is a proxy for CI, not a CI measurement. The quality job
and browser job run on separate runners, so they also pay separate dependency
install costs. PR #25 provided the real CI measurement: the quality job took
24 s on the first run and 21 s on the second; the full three-browser job took
13m58s and then 6m34s. The difference was dominated by Playwright browser
installation, which fell from 6m36s to 37 s between runs. Test execution was
7.1m and then 5.7m for 1197 tests. No browser cache was added because the
second run was already fast; the variance is runner and network behaviour, not
a workflow change.

The first local cross-browser attempt was not usable as a pass: Firefox content
processes crashed at browser-context creation, and two WebKit assertions failed
in existing journey and error-recovery specs. Both were investigated rather than
absorbed:

- The Firefox crash was macOS sandbox initialization
  (`sandbox_init() failed: Operation not permitted`), not a fixture failure.
  `MOZ_DISABLE_CONTENT_SANDBOX=1` allows a local run; CI's Linux runner is not
  affected.
- The two WebKit failures reproduced unchanged on `master`. They asserted that
  clicking a radio or submit button leaves focus on that control, which WebKit
  does not guarantee. The tests now assert the declared defect: focus did not
  move to the revealed question or the error-summary heading.

After those fixes, the full local suites pass in all three projects: Chromium
(399), WebKit (399), and Firefox (399, with the local sandbox workaround). CI
remains the authoritative cross-browser run because it uses its own pinned
browser installation.

The link-check warnings across runs were a `503` from an external manual and a
`403` from an npm package page. Both were classified as warnings rather than
failures, and neither reference was removed. The local quality audit was about
seven seconds; the browser suite remained the dominant cost at about 32–37
seconds across runs.

Local verification for this tranche used 442 Chromium tests and a targeted Firefox/WebKit
run of 162 tests covering the resources page, controls registry, detection observations,
accessibility boundaries, static build and journey changes. Firefox used the local
`MOZ_DISABLE_CONTENT_SANDBOX=1` workaround. CI then completed the full three-browser run:
1,326 passed (442 each) in 7.1m, with the quality job at 18 s and the build/test job at
8m52s. The published homepage, `/resources/` and `/lab/catalogue/` were verified live after
deployment.

## What we learned

### 1. A registry must be generated, not curated twice

The moment the original inventory, the ACT manifest and the new records were joined by
hand, three copies of every fact appeared. Generating `data/known-defects.json` from
authoritative sources, then checking it byte for byte, was the single highest-value
decision. `defects:check-sync` caught drift during development (the Markdown had to be
regenerated after a renderer change) before it could reach a commit.

### 2. Entity extraction needs phases, not just selectors

A locator that is verified after an interaction is not the same as one verified before it.
The focus-removal defect's target is deliberately destroyed by the interaction, and the
status message only appears afterwards. Adding `phase` (`before`, `after`, `either`) and
recording both passes turned "not found" into usable evidence ("resolved before, removed by
interaction") without weakening the rule that an unresolved locator is never a pass.

### 3. Accessible name computation still surprises experienced reviewers

The first version of the hidden-hint fixture assumed that `aria-hidden` on an element
referenced by `aria-describedby` would remove the description. It does not: directly
referenced hidden text still contributes. The fixture was wrong and was rebuilt as an
unassociated hint. This is exactly the kind of false assumption the benchmark is meant to
expose, and it is why the records distinguish the accessible name, the accessibility tree
and what a screen reader actually says.

### 4. Absence is evidence

`aria-hidden` targets produce an empty ARIA snapshot. Treating that as a capture failure
would have made the step indicator unverifiable. The verifier now records
`ariaHidden: true` and the test accepts an empty snapshot only in that case — the absence
itself is the evidence.

### 5. Automated blind spots are measurable, not rhetorical

With axe-core 4.14.1 on the default page state:

| Case | Detected? |
| :--- | :--- |
| Visible label contradicts the accessible name | yes, `label-content-name-mismatch` |
| Focus lost after removing the focused item | no |
| Confirmation shown without a live region | no |
| `aria-busy` never cleared | no |
| Stale `aria-expanded` | no |
| Pointer-only switch | no |
| Stale combobox active descendant | no |
| Stale `aria-sort` | no |
| Stale grid `aria-rowcount` | no |
| Client-side route with a stale title | no |
| French passage without `lang` | no |
| Stacked table loses column headers at 320px | no |

That is one detection out of twenty-five recorded cases. The assertions are
version-sensitive on purpose: if a future axe release starts detecting one of these, the
test fails and a person must decide whether the observation changes.

### 6. Fixtures can carry their own accidental defects

Two mistakes in the surrounding fixture pages were found by running axe on them:

- the service's phase banner sat outside any landmark (`region`);
- two SPA navigation landmarks had the same accessible name (`landmark-unique`).

Both were ordinary accessibility bugs in the *non-defective* part of the fixture. Running
the scanner on fixtures is therefore part of building them, not only part of evaluating
them.

### 7. Shared pages create shared state

Two client-side view switchers on one page cannot both own `document.title` and the URL
hash: the correct variant updated the title during the defective variant's test. The fix was
to scope navigation per variant and not mutate the title on initial render. Comparison
fixtures need explicit isolation of any global state (title, hash, storage, focus).

### 8. Classification discipline is harder than writing the defect

It is tempting to call every difference a WCAG failure. The tabs are the clearest example:
the defective tab set is still operable with Tab and Enter, so missing roving tabindex and
arrow keys are best-practice gaps (with an informational mapping), not 2.1.1 failures.
Similarly, a broken error-summary link is a usability concern when the error is still
identified in text. The registry's `classification` and `wcag[].status` fields exist to make
that judgement visible and reviewable.

### 9. Responsive defects need environment-driven verification

Hiding a table header at 320 CSS pixels is invisible to a default-viewport scan. Recording
`environment.viewport` in the registry lets `defects:verify` reproduce the condition, and
the preservation test sets the same viewport. Viewport emulation is still not the same as
browser zoom or OS magnification; the record says so.

### 10. Environment and tooling notes

- The machine's npm cache was not writable from the sandbox; installing with a
  workspace-local cache (`npm ci --cache .npm-cache`) worked and is already gitignored.
- Chromium was available locally; Firefox and WebKit are exercised only by CI.
- Long-lived preview servers can hold a pipeline's stdout open; background runs should log
  to a file rather than rely on a piped `tail`.

### 11. A preference defect is a precondition, not a page state

Six of the seven preference defects produce no finding in the default state, because the
barrier does not exist until a theme, text preset or reduced-motion setting is applied. That
is not a false negative: it is a statement about a state that was never created. The record
now carries the trigger in `preconditions` and, where the operating system supplies it,
`environment`; the test asserts both the clean default and the failing triggered state.
`defects:verify` applies the declared colour scheme and reduced-motion setting before
resolving locators, so the evidence matches the claim.

The practical rule: a scanner result is only comparable to a preference defect when the
scanner is in the same state. Record which state was tested.

### 12. Shadow DOM is a detection boundary, and "not evaluated" is not "passed"

The new component showed three different engine outcomes inside one open shadow root:

- `preference-control-name-contradicts-label` is detected in the default state, because
  axe-core 4.14.1 traverses open shadow roots;
- `dark-theme-hint-contrast-in-shadow-root` is only detected after the component theme is
  changed — traversal alone is not enough;
- the closed shadow root in the paca journey remains exploratory, with no outcome claimed.

Locators therefore declare `shadowPath`, and a clean result from an engine that does not
enter shadow roots must be recorded as "not evaluated", not as a pass. The same rule applies
to a scan that never applies the preference.

### 13. Review the fixture as a product, not only as a defect

Self-review caught two unintended problems in the new pages before commit:

- the component's hint said preferences were saved, but the component did not persist
  anything;
- the first version of the component themed only its own panel, so choosing Dark produced a
  dark island in a light page.

Neither was a declared defect, and both would have undermined the fixture's credibility.
Fixture construction needs the same judgement as product review: copy must match behaviour,
and the page and its components must agree about which theme is active. This is lesson 6 in
a preference key.

### 14. Measurement, classification and engine output are three claims

The dark-theme link measures 2.84:1, the shadow hint 2.48:1, and the enlarged label has a
scroll width of 436 pixels against 288 visible pixels. Those are measurements. Calling them
1.4.3 or 1.4.4 is a classification decision, and only four of the seven are candidate WCAG
failures: ignoring the system scheme is best practice, a stale system resolution is a
usability concern, and 2.3.3 is Level AAA. Recording all three separately keeps the registry
credible and stops a preference mismatch from being inflated into a conformance failure.

### 15. Emulation is evidence of a response, not of an experience

Playwright can emulate a colour scheme and reduced motion, including a change after load,
which is what made the stale system-preference defect testable. It cannot emulate
`prefers-contrast: custom`, `prefers-reduced-transparency` or `inverted-colors`, so those
remain manual tests. Emulation also says nothing about Windows high contrast, macOS
appearance or a screen reader's behaviour. The guide records the procedure and leaves it
`not-run`; that remains the honest state until someone performs it.

### 16. A download link must serve the data, not the source viewer

The catalogue linked “Canonical registry (JSON)” and “Canonical spreadsheet export (CSV)” to
GitHub blob pages. Saving those pages produced GitHub's HTML interface, not the data, so the
CSV appeared to have no header and the JSON looked like a web page. The fix was not to
explain the interface better; it was to link to the files directly, add `download`, and keep
GitHub source links separately labelled as HTML views.

The broader rule: when a report says “the file is malformed”, check that the file is the
artifact and not a viewer. `<!DOCTYPE html>` in a `.csv`, an unexpected MIME type or a GitHub
page title is enough to stop the analysis.

### 17. A CSV is an interface, not an export afterthought

A useful CSV needs a header row, a stable column order, documented column meanings and a
predictable row count. Adding the fields that actually support reproduction — description,
preconditions, interaction steps, locators, review dimensions and fingerprints — made the
file wider but far more useful. The tests now assert the header, the row count, the unique
IDs and the fingerprint columns, so a renderer change cannot quietly break the format.

### 18. Human slugs and computed fingerprints are different tools

The original kebab-case `id` is readable, maintainable and useful in conversation, tests and
anchors. It is not a fingerprint: it is chosen, not computed from the defect's identity. The
`A11Y-OCC-…` value answers a different question — “is this the same occurrence under the
published profile?” — and must not be presented as a replacement for the slug in every
context. Keep both, label both, and use each for the job it does.

### 19. The published profile still needs a curated pattern identity

Manual findings have no scanner rule to hash. The `a11y/pattern/v1` contract therefore
requires an explicit `rule.namespace` and `rule.id`; for this project that identity is
declared once per defect in `data/defect-patterns.json`. The identity is a judgement, but the
fingerprint is not: target, rule, normalized locator and state are canonicalized, then
hashed. Hashing a title or slug and calling it a fingerprint would produce a stable-looking
value with none of the profile's guarantees.

### 20. Display IDs are aliases; the full digest is authoritative

Twelve hexadecimal characters are 48 bits. They are convenient in a spreadsheet and on a
catalogue card, but they can collide and they are not the identity. Every record keeps the
full 64-character digest, and the published golden vectors (`PV-01`, `OV-01`) are checked in
the test suite. The profile version and the pinned canonicalizer are part of the contract;
upgrading either without re-running the vectors would silently change every ID.

### 21. Generated identity needs recomputation tests

It is not enough to assert that a stored fingerprint is 64 hex characters. The tests recompute
every pattern and occurrence fingerprint from the input recorded in the registry, check that
all 72 occurrence digests are unique, and compare the published baseline vectors. That is what
turns “we added fingerprints” into evidence that the data and the implementation agree.

### 22. Scope counts are part of the answer

“There are more than 19 errors” and “only 9 IDs” were both reasonable readings of an
ambiguous surface. The exercise answer key describes 19 original issues; the registry
describes 72 defects across the exercise and laboratory. The catalogue now labels every card
as an exercise answer-key item or a laboratory/service fixture, the answer page says 19, and
the data guide starts with the registry-wide count. State the scope before stating the count.

### 23. A documentation check must be change-aware

Running every check on every change is simple but wasteful; running none is
worse. The useful middle ground is a small impact classifier with a conservative
fallback. Documentation-only changes skip the browser installation and browser
suite; application, defect, schema, dependency, and CI changes keep the full
path. When git cannot determine a base, the classifier runs everything rather
than skipping.

The classifier is not a safety proof. It is a routing decision. A reviewer still
has to notice when a seemingly documentation-only change affects rendered
behaviour.

### 24. A dictionary validates spelling, not dialect

The `en-CA` dictionary accepts *colour*, *centre*, *behaviour*, *defence*, and
*catalogue*, and it rejects the British `organisation` form. It also accepts
several American variants. Configuring `language: "en-CA"` alone would not
enforce Canadian spelling.

The project therefore keeps a short `flagWords` list for common American
spellings in project prose and a separate `en-GB` configuration for historical
material. The tests check both. This is deliberately partial: a long
American-versus-Canadian word list would create more churn and false positives
than assurance.

### 25. Link failures need a severity model

A single external `503` is not the same as a deleted page. The first full link
run returned one `503` from an external manual while every internal link
resolved. Treating that as a permanent failure would encourage deleting a valid
reference. Treating every failure as a warning would hide a real dead link.

The classifier now fails on broken internal links, confirmed `404`/`410`,
broken anchors, and download links that point at a GitHub HTML view. It warns on
`403`, `429`, `5xx`, timeouts, network errors, and redirects. Warnings stay
visible and can be promoted to failures during maintenance.

Lychee alone is not enough for the download contract: a GitHub `blob` URL
returns `200`. The existing Playwright tests that check MIME type, header row,
and row count remain essential.

### 26. Accessibility boundaries must be target-scoped

The existing axe baseline catches a new or disappeared violation on each
exercise page. That is useful, but a page-level baseline is not a licence to
suppress everything on a page with an intentional defect.

The boundary test excludes only the declared target, confirms the rest of the
page is clean, injects a new unlabelled image elsewhere in the same region, and
confirms the same exclusion still reports it. That is the difference between a
scoped exception and a blanket suppression.

### 27. Historical and generated content need different treatment

Generated Markdown is not hand-authored. Linting it as prose produces churn and
encourages edits to files that will be overwritten. It is excluded from
spelling, Markdown, and link checks and verified through its generator and
synchronization tests.

Imported British material is different again: it is hand-authored but its
wording is part of the record. It gets its own spelling configuration rather
than a repository-wide conversion.

### 28. A shared baseline is not a shared release

AI Home provides useful contributor guidance, but it had no tagged release and
no reusable workflow when this tranche was prepared. Adopting an invented
package name or workflow reference would have been unverifiable. The repository
adopted the baseline's concepts locally, pinned the reviewed commit, and
recorded the migration as deferred.

### 29. Quality tooling needs its own regression fixtures

The spelling, Markdown, link, and change-detection checks are code. They can be
wrong in both directions: accepting a broken document or rejecting a valid one.
Each check therefore has fixtures that prove a pass and a failure. The quality
tests run in about four seconds and do not need a browser.

### 30. Assert the declared barrier, not an incidental focus position

Two WebKit tests failed because they asserted that the control a tester had just
clicked still had focus. Safari and WebKit do not treat a clicked radio or
submit button as focused in the same way as Chromium. The failures reproduced on
`master`, so they were test assumptions, not fixture regressions.

The tests now assert what the defect actually declares: the alpha journey does
not move focus to the revealed question, and variant A does not move focus to
the error-summary heading. That assertion holds in every browser and still fails
if the defect is repaired. Cross-browser testing is most useful when it
distinguishes a browser difference from a behaviour change; an incidental focus
position is usually the former.

### 31. Conforming controls need their own registry

The defect schema is strict for good reasons: every defect has a locator, a user impact and a
fingerprint. A conforming control is a different kind of claim. Coercing one into the defect
schema would change the defect count and blur the project's central distinction.

The control registry is therefore separate (`known-controls/1`). It derives ACT passing and
inapplicable cases and comparison controls from existing sources, so the new collection is not a
second hand-maintained inventory. The defect manifest and its counts are unchanged.

### 32. A conforming pattern is not a false positive

A false positive requires an evaluator to make an incorrect failure claim. A pattern that looks
unusual, an exception that applies, or a best-practice improvement is not a false positive until
someone reports it incorrectly. Conflating the two would let the project claim evidence it does
not have.

The control registry keeps `observations` empty until a real engine or reviewer produces one. An
empty array is not a pass. The documentation says so in every relevant place.

### 33. Resource catalogues need verification and licence honesty

External resource lists decay. A URL may move, a site may disappear, and a licence may never have
been stated. The catalogue records a verification date and an availability status, and leaves the
licence null when it was not verified. It also records two corrections: the supplied Matuzo URL
returned 404, and both Norwich Cat Zoo URLs failed TLS verification. Neither was silently
“fixed” by inventing a description or a licence.

### 34. Do not put the answer in the exercise target

The first draft of the resources page said that its status dots used colour alone and linked to
the conforming-control answer key. That was useful for the maintainer and wrong for the exercise:
it told visitors what to find. The page now says only that an answer key exists after
investigation. The control catalogue is linked from the answer key, not from the target.

### 35. Native patterns reduce the control surface

The resource filter uses a native search input with `aria-labelledby`, the disclosure uses native
`details`/`summary`, and the inactive receipt uses a native `disabled` button. These are not
automatically accessible because they are native, but they avoid author-managed state, keyboard
handlers and focus traps. The tests still check the accessible name, state, keyboard behaviour and
visual exception.

### 36. Public collections invite overfitting

A public test collection can become a target. A tool may look better on familiar examples without
improving on unfamiliar sites. Hiding examples does not fix training-data contamination. The
project therefore states that it is not a representative sample, a certification mechanism or a
competitive benchmark, and it does not rank engines or publish a composite score.

### 37. A draft PR is a workflow state, not a review result

PR #26 was left as a draft after its documentation-only fast path had passed. That was useful
while the fast path was being demonstrated, but it stopped being useful once the evidence was
recorded. A draft PR should be promoted or closed when its demonstration is complete; leaving it
open creates the impression that something is blocked when nothing is.

### 38. A merged PR leaves its branch behind

PR #27 was merged while a follow-up commit was still being prepared. That commit landed on the
already-merged branch and was not part of `master`. The fix was to create a new branch from
updated `master`, cherry-pick the commit and open a small follow-up PR. Always check whether the
PR is still open before pushing a follow-up, and never assume a green branch is still a PR head.

### 39. CI catches platform-specific layout assumptions

The inline target-size test asserted a rendered height below 24 CSS pixels. It passed on macOS
but failed on Linux Chromium, where the inline link wrapped to 46 pixels. The requirement's
inline exception depends on the link being inline in a sentence, not on a fixed line height.
Assert the semantic condition, not the local rendering. This is the same lesson as the WebKit
focus position, applied to geometry.

### 40. Discovery is part of the resource product

The resources page was live and correct, but the homepage only had a small navigation link. A
resource catalogue that visitors cannot find is not yet doing its educational job. The homepage
now has a visible “Other accessibility exercises and test collections” section with direct links,
and the README carries the same list. A catalogue needs a front door.

### 41. The laboratory catalogue needs a relationship statement

The `/lab/catalogue/` page listed isolated ACT fixtures without explaining why they exist next to
the goose exercise. A list of cases is not self-explanatory. The page now states that the goose
exercise tests a journey, each fixture isolates one rule question, failed fixtures are defects,
passed and inapplicable fixtures are conforming examples, and the defect catalogue is the answer
key. The explanation is part of the educational content, not decoration.

### 42. Temporary link exclusions need a removal condition

The unpublished `/resources/` URL was temporarily excluded from Lychee so the PR could pass
before deployment. That was correct only with an explicit removal condition. The exclusion has
now been removed and the live URL is checked normally. Any future temporary exclusion should name
its owner, reason and removal trigger.

### 43. Squash merges preserve content, not ancestry

A squash merge puts the PR's changes on `master` without making the branch commits ancestors. A
local branch can therefore be fully merged by content and still fail a simple `git branch -d`.
Delete branches only after confirming the corresponding PR is merged, and verify the content is on
`master` rather than relying on ancestry alone.

## Next steps, in priority order

1. **Independent review.** All 75 declared defects remain unreviewed. A second person
   reproducing five of them is worth more than twenty more fixtures. Record reviewer,
   method, observation and limitation in the record; do not flip expectations to make a
   test pass.
2. **Assistive-technology evidence.** Run the recorded VoiceOver and NVDA procedures and
   capture actual output. Every procedure is currently `not-run`; that is honest but it
   means no claim about speech has been verified.
3. **Journey depth.** Add a conditional keyboard trap and a correction loop that cannot be
   completed, then test the journey as a process rather than page by page.
4. **Tables and virtualisation.** Grouped headers with `colspan`/`rowspan`, a grid that
   recycles rows, and a layout table exposed as data.
5. **Responsive and zoom.** A dialog whose close button falls outside a 320px viewport,
   sticky overlap, and a measured 200% zoom check kept separate from viewport emulation.
6. **Language and RTL.** Wrong document `lang`, an untranslated accessible name, and a
   right-to-left reading-order case.
7. **JavaScript lifecycle.** Hydration that drops an accessible name, duplicate ids from a
   repeated component, and Back-navigation state mismatch.
8. **Blind runner.** Publish the rule that an evaluator receives URLs and task instructions
   only, then run one external evaluation and compare element-level findings with the
   registry.
9. **Open Scans handshake.** Confirm a consumer can classify static, interaction,
   environmental, manual and assistive-technology targets from `defects/manifest.json`
   without reading the catalogue.
10. **Preference matrix.** Add `prefers-contrast` (more, less and custom), reduced
    transparency, inverted colours and both light and dark forced-colour palettes. Add a
    correctly controlled carousel as the comparison for the motion defect.
11. **Fingerprint consumers.** Add a small consumer fixture that looks up a record by a full
    `A11Y-OCC-…` digest, and decide whether an ACCESSIBILITY.md finding projection is
    needed. A projection may copy the full fingerprint; it must not rehash or rewrite it.
12. **Adopt a reviewed AI Home release.** Replace the local CSpell, markdownlint, Lychee,
    and change-detection configuration only when AI Home publishes a reviewed, versioned
    interface. Keep the local approval gates and intentional-defect boundary.
13. **Watch CI cost.** The final full run measured the quality job at 18 s and the
    three-browser build/test job at 8m52s for 1,326 tests. Revisit browser caching only
    if install time regresses consistently.
14. **Run the controls through Open Scans.** Match observations to control ids and record
    confirmed false positives only when the evaluator's claim is demonstrably incorrect.
    Review the six curated controls and the derived ACT examples first.

## What not to do next

- Do not add fixtures without locators and a reproduction path.
- Do not describe a fixture as a WCAG failure because a scanner flags it.
- Do not record screen-reader output that nobody heard.
- Do not treat a clean axe run as a pass.
- Do not treat a default-state scan as evidence about a preference state that was never
  triggered.
- Do not call a shadow-root result "passed" when the engine never entered the shadow root.
- Do not inflate the count with near-duplicates; strengthen an existing case instead.
- Do not point a data download at a GitHub blob page; link to the file or a direct download.
- Do not hash a title, slug or ad-hoc string and call it a fingerprint. Use the published
  profile and its full input, or do not claim a fingerprint at all.
- Do not treat an `A11Y-OCC-…` or `A11Y-PAT-…` display alias as the authoritative identity;
  confirm the full digest before merging two findings.
- Do not state a defect count without its scope: 19 exercise answer-key issues is not the
  same population as 75 declared defects.
- Do not suppress every axe violation on a route because one declared target is defective.
- Do not hand-edit generated Markdown to satisfy a linter; fix the generator or template.
- Do not convert historical or imported UK wording to Canadian spelling for consistency.
- Do not treat a warning about a transient external link as permission to delete the
  reference.
- Do not add a second link checker, Markdown linter, or accessibility framework to fix a
  gap in the existing one.
- Do not claim WCAG conformance from a clean automated scan.
- Do not put a conforming control in `data/defects/` to fit the defect schema.
- Do not copy third-party resource text, code, illustrations or assets without a licence review.
- Do not label an intentional defect, a control or a false-positive candidate in the target page.
- Do not call a pattern a false positive without an evaluator's actual incorrect failure claim.
- Do not treat an empty observation list as a pass or as confirmed evidence.
