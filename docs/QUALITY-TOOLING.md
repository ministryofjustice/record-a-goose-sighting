# Documentation quality tooling

This page describes the lightweight checks that protect hand-authored
documentation, how they are scoped, and how they run in CI. The tools support
the workflow in [DEVELOPMENT-PRACTICE.md](DEVELOPMENT-PRACTICE.md); they do not
replace the defect registry, Playwright, axe-core, or manual review.

The checks are intentionally small. They reuse the existing repository
structure and add no second registry, no second browser framework, and no
general-purpose HTTP validation service.

## Commands

| Command | What it checks | Default scope | Typical use |
| :--- | :--- | :--- | :--- |
| `npm run quality:spell` | Spelling against the project's Canadian English configuration. | All hand-authored Markdown. | Documentation change or full audit. |
| `npm run quality:markdown` | Markdown structure and rendering hazards. | All hand-authored Markdown except generated files. | Documentation change or full audit. |
| `npm run quality:links` | Internal links, anchors, external links, and download-link contracts. | All hand-authored Markdown except generated files. | Documentation change or link maintenance. |
| `npm run quality:docs` | Spelling and Markdown together. | Same as above. | Documentation-only pull request. |
| `npm run quality:test` | Regression tests for the quality scripts and fixtures. | `tests/quality/`. | Whenever the quality tooling changes. |
| `npm run quality:check` | Quality tests, spelling, Markdown, and links. | Full local audit. | Before a documentation-heavy pull request. |
| `npm run quality:changed` | Classifies the files changed against a base revision. | Working tree against `origin/master`. | Inspect the impact category locally. |

`quality:spell`, `quality:markdown`, `quality:links`, and `quality:check`
accept `--changed`, `--base <ref>`, `--all`, and `--files <path...>`.
`quality:links` accepts `--offline` for internal-only checking and
`--fail-on-warn` for link maintenance. CI uses `--changed` so a pull request
does not re-audit unrelated historical prose.

The generated files `docs/KNOWN-DEFECTS.md`, `docs/DEFECT-COVERAGE.md` and
`docs/KNOWN-CONTROLS.md` are excluded from spelling, Markdown, and link checks. They are verified by
`npm run defects:check-sync` and by the generator's tests. Do not hand-edit
them.

## Spelling

### Locale and dictionaries

The configuration is [`cspell.json`](../cspell.json).

- Locale: `en-CA`.
- Canadian dictionary: [`@cspell/dict-en-ca`](https://www.npmjs.com/package/@cspell/dict-en-ca),
  pinned in `package-lock.json` and loaded through its `cspell-ext.json`.
- Shared technical dictionaries: `companies`, `softwareTerms`, `html`, `css`,
  `node`, `npm`, `filetypes`, and `fonts`.
- Project vocabulary: [`cspell-project-words.txt`](../cspell-project-words.txt).
- Imported British material: [`cspell-upstream.json`](../cspell-upstream.json)
  uses the MIT-licensed British dictionary for files identified as historical
  or imported. This is a separate configuration, not a conversion of the
  material.

### What the dictionary does and does not enforce

The Canadian dictionary accepts Canadian forms such as *colour*, *centre*,
*behaviour*, *defence*, *catalogue*, *organization*, and *travelled*. It also
accepts some American variants, and it rejects some British `-ise` forms such
as `organisation`. **CSpell is a spell checker, not a dialect linter.**

Two measures make the convention explicit:

1. A small, reviewed `flagWords` list catches common American spellings in
   project prose (`color`, `behavior`, `favor`, `honor`, `labor`, `neighbor`,
   `rumor`, `humor`, `flavor`, `defense`, `traveled`, `catalog`, `center`).
   Code spans and fenced code are ignored, so a CSS `color` property is not a
   spelling error.
2. The regression tests in `tests/quality/` check Canadian forms, a deliberate
   misspelling, the American spellings, and the historical British override.

The `flagWords` list is deliberately short. It is not a complete
Canadian-versus-American dictionary, and it should not grow into a list of
every regional variant. Prefer a documentation review for edge cases.

Existing prose that uses British `-ise` forms is kept for stability; new prose
should use the Canadian `-ize` convention (*organize*, *prioritize*,
*summarize*). Do not convert historical, imported, quoted, or stable public
interface text wholesale.

### Exclusions

`cspell.json` and `cspell-upstream.json` exclude:

- dependencies and build output: `node_modules`, `dist`, `dist-lab`, `.cache`,
  `test-results`, `playwright-report`, `.npm-cache`, `.lycheecache`;
- lockfile: `package-lock.json`;
- generated data and documentation: `data/known-defects.json`,
  `data/known-defects.csv`, `data/defect-coverage.json`,
  `docs/KNOWN-DEFECTS.md`, `docs/DEFECT-COVERAGE.md`, `docs/KNOWN-CONTROLS.md`;
- upstream snapshots that intentionally contain non-dictionary content.

The quality fixtures under `tests/quality/fixtures/` are excluded by the
collector rather than by a global ignore. That keeps the repository-wide
commands clean while allowing the tests to invoke the tools on a deliberately
broken file with `--files`.

### Adding a word

Add a legitimate project term to `cspell-project-words.txt`, one word per
line, with a short comment if the term is not self-explanatory. Do not add a
misspelling. If the word belongs to imported material, check whether the file
should use `cspell-upstream.json` instead.

## Markdown

The configuration is [`.markdownlint-cli2.jsonc`](../.markdownlint-cli2.jsonc).
It enables the default rules, with deliberate exceptions:

- `MD013` (line length) is disabled. The repository does not impose a line
  length on existing prose.
- `MD033` allows the small set of inline HTML elements used in the
  documentation.
- `MD036` is disabled; emphasis is used for emphasis, not as a heading.
- `MD049` and `MD050` are disabled to avoid churn between existing emphasis
  styles.
- `MD060` (table column style) is disabled; the existing compact tables are
  valid.
- `MD040` requires a language on fenced code blocks, `MD046` requires fenced
  code, and `MD048` requires backtick fences.

The priority is heading structure, valid Markdown, accessible navigation,
descriptive links, image alternatives, consistent fences, and predictable
rendering. Two pre-existing violations were corrected when the baseline was
introduced; the current hand-authored documentation passes the selected rules.

Generated Markdown is ignored. If a generated file has a structural problem,
repair the generator or template and regenerate. Do not lint the generated file
as if it were hand-authored.

## Links

The link checker runs before deployment. The six new primary research
routes (`explore`, `journeys`, `learn`, `results`, `reference`, `search`) are
excluded in `lychee.toml` until the first successful deployment, because the
published URLs do not exist when the pull-request check runs. Remove the
exclusion after deployment and verify each route returns 200. Local route
coverage is still tested by the Playwright static and site-shell suites.

The link checker uses [Lychee](https://github.com/lycheeverse/lychee) 0.24.2
through `scripts/quality/cli.mjs`. Lychee performs the HTTP and local-file
resolution; the wrapper classifies the results and adds two checks that Lychee
does not cover: local heading anchors and the downloadable-data contract.

### Failure classification

| Condition | Classification | Effect |
| :--- | :--- | :--- |
| Broken internal link or missing local file | `broken-internal` | Fail. |
| Confirmed external `404` or `410` | `missing-external` | Fail and report the URL. |
| External `403` or `401` | `restricted` | Warn; restricted or unverified. |
| External `429` | `rate-limited` | Warn; do not remove the reference. |
| External `5xx` | `transient` | Warn; rerun later. |
| Timeout or DNS/TLS failure | `unverified` | Warn; do not treat as a permanent failure. |
| Redirect | `review` | Warn; review the destination. |
| Broken local heading anchor | `broken-anchor` | Fail. |
| Download link that points at a GitHub HTML view | `download-contract` | Fail. |

Warnings are printed but do not fail the run by default. `--fail-on-warn`
turns them into failures for a maintenance sweep. This prevents a temporary
`503` or a rate limit from deleting a valid reference while still surfacing it
for review.

A newly added page that has not been deployed yet is a special case. It may be
excluded temporarily, with a dated note and an explicit removal condition; the
local route must still be covered by a test. The `/resources/` exclusion was
removed after that page deployed, and the published URL is now checked normally.

### Caching and load

`lychee.toml` enables the cache for seven days, bounds concurrency to eight,
uses a 20-second timeout, and retries twice. The cache file `.lycheecache` is
ignored by Git. The quality job restores it with an `actions/cache` entry keyed
by the Lychee configuration, so repeated pull requests do not re-request the
same external sources. Repeated URLs within a run are handled by Lychee's
unique-URL handling. Do not add a second HTTP validation tool.

### Downloadable-data contract

The repository previously linked data downloads to GitHub HTML viewer pages.
The existing Playwright tests in `tests/defect-registry.spec.js` check the
published catalogue's direct download URLs, MIME types, header row, and row
count. The quality tests add a static check that documentation does not label a
`github.com/.../blob/...` URL as a data download. Both are needed:

- Lychee confirms that the URL resolves;
- the Playwright test confirms that the response is the data, not a viewer.

Keep both. Do not replace the download-contract tests with a link check.

### Local anchors

The wrapper parses Markdown headings, computes GitHub-style heading slugs, and
checks same-page and cross-file fragments. It ignores fragments on external
URLs. This catches a moved heading that Lychee would otherwise treat as a
successful page request.

## Diagrams

The repository currently has no Mermaid diagrams. No Mermaid tooling is
installed, and none should be added until a diagram is justified.

If a diagram is introduced:

- add an accessible title and description (`accTitle` and `accDescr` for
  Mermaid, or a visible caption plus a text equivalent);
- provide a visible explanation for complex relationships;
- do not rely on colour alone;
- check both light and dark rendering;
- validate the published representation, not only the Markdown source;
- keep a table or short explanation where it communicates the relationship
  more reliably.

Decorative diagrams are not a reason to add tooling.

## Vale

[Vale](https://vale.sh/) is not installed. It is a reasonable future addition
for prose style, but it is not required for the current conventions and would
duplicate part of the spelling and Markdown checks. If it is adopted, pin the
version, keep the rules small and reviewed, and run it on changed prose first.

## Change-aware execution

`scripts/quality/cli.mjs` classifies changed files into impact categories. The
classification is deliberately conservative:

| Changed files | Category | CI effect |
| :--- | :--- | :--- |
| Hand-authored Markdown, `AGENTS.md`, quality configuration | documentation-only | Quality checks; no browser installation or browser tests. |
| Generated Markdown or generated data | generated | Defect and control synchronization and generation checks. |
| `data/defects/**`, annotations, patterns, fixtures, original inventory | defect source | Defect validation, synchronization, fingerprint tests, and browser preservation tests. |
| Fingerprint implementation or golden vectors | fingerprint | Golden-vector and full recomputation tests. |
| Registry renderer, CSV, schema, or manifest generation | published data | Schema, generation, download-contract, and catalogue tests. |
| `data/controls/**`, control schema, or control generator | control | Control schema, generation, synchronization, catalogue, and target tests. |
| `data/resources.json` or the resources page | resource | Build, resource metadata, attribution, navigation, and targeted accessibility tests. |
| Application JavaScript, templates, styles | application | Build, affected interaction tests, axe checks, and browser tests. |
| CI configuration | CI | Workflow validation; conservative build and test by default. |
| Dependencies | dependency | Build, relevant tests, and security review. |
| Unknown or detection failure | conservative | Full build and test path. |

If `git` cannot determine a merge base, or a file does not match a known
category, the wrapper reports `unknown` and the workflow takes the full path.
It never turns an undetectable change into a skip.

## CI integration

The GitHub Pages workflow keeps its existing structure:

1. **Quality** — installs dependencies, runs the quality tests and the
   changed-document checks, and records the impact classification. It runs both
   the defect and control synchronization checks. It does not install Playwright
   browsers.
2. **Build and test** — runs for every non-documentation pull request and for
   every push to `master`. It preserves the existing defect and control sync
   checks, build,
   Chromium/Firefox/WebKit installation, and `npm test` with `BROWSERS=all`.
3. **Deploy** — unchanged; it runs only outside pull requests and needs the
   build job.

A documentation-only pull request skips the browser job. A documentation-only
push to `master` still builds and deploys, because deployment verification is
not traded for a small time saving. The `deploy` job and its permissions are
unchanged.

The workflow uses least-privilege `contents: read` for the quality and build
jobs. The Pages deployment keeps its existing `pages: write` and `id-token:
write`. No secrets are added. New third-party workflow dependencies should be
pinned to reviewed immutable revisions; the current quality job uses the
repository's npm dependencies plus a pinned Lychee binary, not an unpinned
action.

## AI Home integration status

AI Home is being developed separately in a private repository. On 2026-12-10
the available interface was inspected at commit
`713fd38b593a3c6c569b57ad94629fb243af0ad9`:

- It has no tagged release and no reusable quality workflow.
- It provides a contributor baseline: `baseline/AGENTS-section.md`,
  `baseline/VERIFICATION.md`, `baseline/PROVENANCE.md`, and
  `baseline/UNTRUSTED_CONTENT.md`.
- It has no shared CSpell, markdownlint, or Lychee configuration.

This repository therefore uses local configuration. It adopts the baseline's
concepts — verification before completion, provenance disclosure, untrusted
content handling, and a concise agent section — without copying a general
framework or inventing an AI Home package name, workflow reference, or release
version.

Deferred integration:

- adopt an AI Home released CSpell, Markdown, or link-check configuration when
  one is reviewed and versioned;
- replace the local quality job with a shared reusable workflow only after its
  interface is stable;
- keep this repository's approval gates, intentional-defect boundary, and
  published contracts as local authority even after migration.

This repository must continue to build and test independently of AI Home.

## Local prerequisites and troubleshooting

- Node.js 22 is required by the pinned CSpell and markdownlint versions.
- Lychee 0.24.2 is required for `quality:links` and `quality:check`. Install it
  from the [Lychee releases](https://github.com/lycheeverse/lychee/releases) or
  your package manager. CI pins the version and verifies its SHA-256.
- `quality:spell` and `quality:markdown` work without Lychee. `quality:check`
  stops with an instruction if Lychee is missing.
- A `403`, `429`, `5xx`, timeout, or network failure is a warning, not a
  failure. Use `quality:links --fail-on-warn` during a maintenance sweep when
  you want to review every warning as a blocking result.
- If `defects:check-sync` reports a generated file, run
  `npm run defects:generate`, review the diff, and commit the regenerated file.
  Do not hand-edit it.
- On macOS under a restrictive sandbox, Playwright Firefox may exit with
  `sandbox_init() failed: Operation not permitted`. Prefix the local command
  with `MOZ_DISABLE_CONTENT_SANDBOX=1`; this is a local workaround, not a CI
  setting.

### Verifying the documentation-only path

A documentation-only pull request should show:

- a successful **Documentation quality** job;
- a skipped **Build and test** job;
- no Playwright browser installation.

If the build job runs, the classifier found a non-documentation file. Run
`npm run quality:changed` and inspect the reported categories before assuming
the fast path is broken.

## AI-assisted contribution disclosure

For an AI-assisted change, include this in the pull request or commit summary:

- AI-assisted: yes
- Tool used: the agent or model name
- External code copied: no, or name the source and licence
- External sources consulted: documentation, standards, or examples
- Copyright concern: none known, or needs review

Do not copy third-party code or distinctive text unless the licence is
compatible and the source is recorded.

## Baseline and measured overhead

The baseline was recorded on 2026-12-11 before the quality checks were added.
The local measurements were:

| Measure | Before | After |
| :--- | ---: | ---: |
| Playwright tests (Chromium) | 386 | 442 |
| Chromium suite | 30.3 s | about 35 s |
| Warm static build | 2.9 s | 2.9 s |
| Hand-authored Markdown | 33 | 37 |
| Link check (full) | 93 unique | 113 unique |
| Quality tooling tests | none | 36 tests, about 4 s |
| Full quality check (warm) | none | about 7 s |
| Link check (cold) | none | 3.2 s |

The browser suite remains the dominant cost. A documentation-only pull request
skips the browser installation and browser job entirely; the quality job still
installs npm dependencies and the pinned Lychee binary.

PR #25 measured the full path in CI. The quality job took 24 s and then 21 s.
The build job took 13m58s and then 6m34s; Playwright browser installation was
6m36s on the first run and 37 s on the second, while 1197 tests took 7.1m and
then 5.7m. The difference is runner and network variance, not a workflow change.
The documentation-only fast path was covered by the classifier tests but was not
exercised by this PR because the branch also changes scripts and tests.

Details and the after-measurement are in
[LEARNINGS.md](LEARNINGS.md#after-the-documentation-practice-tranche-2026-12-11).

## Maintenance

- Keep the CSpell, markdownlint, and Lychee versions pinned in the lockfile or
  the Lychee install step.
- Review a tool upgrade that changes a finding before updating expected
  results.
- Run `npm run quality:check` after changing the quality configuration.
- Run `npm run defects:check-sync` after changing authoritative defect data.
- Do not add a second registry, a second Playwright configuration, or a second
  accessibility testing framework.

## Related documents

- [DEVELOPMENT-PRACTICE.md](DEVELOPMENT-PRACTICE.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [ADR-0002](ADR-0002-documentation-quality-tooling.md)
- [DEFECT-DATA.md](DEFECT-DATA.md)
- [LEARNINGS.md](LEARNINGS.md)
