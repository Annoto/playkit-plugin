# Coding-agent rules for @annoto/playkit-plugin

Rules live here; every `CLAUDE.md` is a one-line `@AGENTS.md` import. Edit this file, never the
import. A rule that applies to one folder goes in a nested `AGENTS.md` there, with its own
one-line `CLAUDE.md` beside it.

## What this repo is

The Annoto plugin for the Kaltura PlayKit (v7) player: it registers as the `annoto` plugin and service and mounts the Annoto widget into the player. It ships as one script, `plugin.js`, on cdn.annoto.net, for Annoto customers who embed the Kaltura player on their own pages or through Kaltura KMS/KAF.

Releases are automated: release-please reads the Conventional Commit types merged to `main` and opens the release PR, and the GitHub release it publishes deploys the bundle to the CDN. So `CHANGELOG.md`, the `version` in `package.json` and `.release-please-manifest.json` are never edited by hand, and a commit's type decides the next version.

## Layout

| Package / folder        | Role                                                                                                                                                 | Depends on                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/main.ts`           | Bundle entry: registers `PlaykitAnnotoPlugin` with `KalturaPlayer.core.registerPlugin` and starts auto-boot when the page asks for it.               | `src/annoto.tsx`, `src/annoto.service.ts`, `src/autoboot.ts`, `src/constants.ts`                                                |
| `src/annoto.tsx`        | `PlaykitAnnotoPlugin`, the plugin class: loads the widget bootstrap script, boots the widget, and adds the side panel and timeline to the player.    | `src/adaptor.ts`, `src/annoto.service.ts`, `src/components/`, `src/interfaces/`, `src/util.ts`, the `KalturaPlayer` page global |
| `src/annoto.service.ts` | `PlaykitAnnotoService`, the object page code gets from `player.getService('annoto')`.                                                                | `src/annoto.tsx`, `src/interfaces/`                                                                                             |
| `src/adaptor.ts`        | `PlaykitPlayerAdaptor`: implements the widget's `IPlayerAdaptorApi` on top of the Kaltura player.                                                    | `src/interfaces/`, `@annoto/widget-api` (types only)                                                                            |
| `src/autoboot.ts`       | Configures and loads the plugin from the script URL's query parameters and the `NN_PLAYKIT_*` globals.                                               | `src/interfaces/`, `src/constants.ts`                                                                                           |
| `src/components/`       | Preact components the plugin adds to the player UI.                                                                                                  | `preact` (not bundled: webpack maps it to `KalturaPlayer.ui.preact`), `src/interfaces/`                                         |
| `src/interfaces/`       | Types: the plugin config, the Kaltura player shapes this code relies on, and the event names.                                                        | `@annoto/widget-api`, `kaltura-player-js`, `preact` (types only)                                                                |
| `webpack.*.js`          | Build config: `webpack.common.js` plus one file per `envName` (`prod`, `staging`, `dev`, `dev_proxy`), which sets the widget bootstrap URL.          | —                                                                                                                               |
| `vitest.config.mts`     | Test runner config: tests are the files matching `src/**/*.test.{ts,tsx}`, run in a happy-dom environment, which gives them `window` and `document`. | —                                                                                                                               |
| `dist/`                 | Build output, gitignored. Never edited.                                                                                                              | —                                                                                                                               |

What may import what:

-   The bundle has no runtime dependencies. `preact` and `kaltura-player-js` resolve to the page's `KalturaPlayer` global through `externals` in `webpack.common.js`, and `@annoto/widget-api` is imported for its types only: the widget itself is loaded from its bootstrap URL at run time. Never import a value from `@annoto/widget-api`. Nothing is listed under `dependencies` in `package.json`; a package added there lands in every customer's page, so it is the user's call.
-   `src/interfaces/`, `src/constants.ts` and `src/util.ts` import nothing from the rest of `src/`.
-   `src/components/` import only `preact` and `src/interfaces/`; what a component needs arrives as props.
-   `src/adaptor.ts` reaches the player and the plugin through the types in `src/interfaces/` (`IPlaykitPlayer`, `IAnnotoPlaykitPlugin`), never by importing `src/annoto.tsx`.
-   `src/annoto.tsx` is where the parts are wired together. `src/main.ts` is the entry: it alone registers the plugin, and nothing imports it.
-   A shared pure helper goes in `src/util.ts`, a shared constant in `src/constants.ts`, and a shared type in `src/interfaces/`, exported through `src/interfaces/index.ts`.
-   A test file imports `vitest` and the code it tests; nothing outside a test file imports `vitest` or a test file. Tests run without a player: `src/annoto.tsx` and `src/main.ts` read the `KalturaPlayer` global when they load, so a test stubs that global before importing either.

## Public contracts

-   The plugin name `annoto` (`pluginName` in `src/constants.ts`): the key under `plugins` in the player config, and the name of the player service.
-   The plugin config, `IAnnotoPlaykitPluginConfig` in `src/interfaces/plugin.interfaces.ts`: `bootstrapUrl`, `manualBoot` and their defaults, on top of the widget's `IConfig`.
-   The `annoto` service, `PlaykitAnnotoService` in `src/annoto.service.ts`: `config`, `getApi()`, `boot()`, `onSetup()`.
-   The player events in `AnnotoPluginEventType` (`src/interfaces/playkit-events.ts`): `annotoserviceready`, `annotoinitdone`, `annotowidgetboot`.
-   The auto-boot inputs: the script URL query parameters `auto_boot`, `api_key`, `region`, `theme`, and the page globals `NN_PLAYKIT_AUTO_BOOT`, `NN_PLAYKIT_API_KEY`, `NN_PLAYKIT_REGION`, `NN_PLAYKIT_THEME` (`IGlobal` in `src/interfaces/global.ts`).
-   The bundle's file name, `plugin.js` (`output.filename` in `webpack.common.js`), and its CDN paths `playkit-plugin/<version>/plugin.js` and `playkit-plugin/latest/plugin.js`: customers' script tags point at them.

Changing any of them is a behavior change, never a refactor. Before changing a shared module, grep its consumers across the repo; a signature change enumerates every call site.

## Docs

| Folder                       | What it holds                                                      |
| ---------------------------- | ------------------------------------------------------------------ |
| [docs/adr/](docs/adr/)       | Architecture decision records, immutable once `Accepted`.          |
| [docs/design/](docs/design/) | Design specs for a feature or subsystem.                           |
| [docs/plans/](docs/plans/)   | Implementation plans, task by task.                                |
| [docs/guides/](docs/guides/) | Guides, indexed by [docs/guides/README.md](docs/guides/README.md). |

Guides and READMEs mirror rules and code for humans: when a change makes one wrong — or a code comment or JSDoc — correct it in the same change.

ADRs, design specs and plans are decision records, not mirrors of the code. They change through the workflow that owns them — a ruling, or a deviation recorded where that workflow says — never just because the code drifted; a stale claim no ruling covers is reported to the doc's owner.

-   **ADR** — a `Proposed` one is a draft, revised in place; an `Accepted` one is not rewritten — a changed decision is a new ADR that supersedes it, and the old one's status becomes `Superseded`. Deviating from any ADR is the user's call.
-   **Design spec** — changes to record a ruling on the design, including an accepted deviation from it.
-   **Plan** — revised in place until building starts; from then on its body stays as written and deviations go in its `## Addendum`.

Rules live in `AGENTS.md` files, never only in a doc: a doc may explain a rule, but no rule depends on reading one.

## Common tasks

| Command                 | Effect                                                                                                                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                | Install dependencies exactly as `package-lock.json` pins them. Needs Node 24 or newer (`engines` in `package.json`).                                                          |
| `npm run build`         | Production bundle into `dist/`, deleting `dist/` first.                                                                                                                       |
| `npm run build:staging` | The same bundle, pointed at the staging widget.                                                                                                                               |
| `npm run dev`           | webpack dev server on port 9001 serving the test page `src/index.ejs`; it loads the widget from `http://localhost:9000`.                                                      |
| `npm run typecheck`     | `tsc --noEmit` over `tsconfig.json`.                                                                                                                                          |
| `npm run eslint`        | Lint the repo with `eslint.config.mjs`. An error fails it; a warning does not.                                                                                                |
| `npm run prettier:fix`  | Format every file in the repo in place. It rewrites each file that is not yet Prettier-clean; to format only your own change, run `npx --no-install prettier --write <file>`. |
| `npm run test`          | Run every test once with Vitest. For one file, run `npx --no-install vitest run <file>`.                                                                                      |
| `npm run verify`        | `npm run typecheck`, `npm run eslint`, `npm run test`, then `npm run build`.                                                                                                  |

`npm run verify` is the aggregate check. Lint passes with warnings left in older code: a change adds none, which `npx --no-install eslint <file>` shows for a file you touched.

It skips one check, run by hand: a run in a real player. Nothing automated loads the bundle into the Kaltura player. For a change to what the plugin does in the page — anything under `src/` beyond types, comments and tests — run `npm run dev`, open `http://localhost:9001`, and exercise the change on the test page `src/index.ejs`, which logs the plugin's events to the browser console. That page needs a widget served on `http://localhost:9000`. When you cannot do this run, say so in the PR: the change is not verified in a player.

---

## Git

-   Never include the Claude Code session link (`Claude-Session:` trailer, `https://claude.ai/code/session_...`) in commit messages, PR bodies, or issue and review comments.
-   The `Co-Authored-By` trailer names `Agent`, never the full model/email.
-   A PR body ends with `Co-Authored-By: Agent`, never with a "Generated with Claude Code" line or any other tool attribution.
-   Issue and PR bodies, comments, and review replies are markdown as the forge renders it — headings, lists, links. Never wrap the whole text in a code fence; fence only code and command output inside it. A file named there is a permalink — its URL on the forge at a commit SHA (`git rev-parse HEAD`), with `#L<n>` for a line: the forge resolves a relative link against the page's own URL, where it leads nowhere, and shows a bare path as plain text.
-   Run a push as a call of its own, with no other command in the same call — not chained, not in a script. A call that names a protected branch elsewhere, such as opening a PR against it, can match the protected-branch deny rows and block the push outright.

### Git Commit Conventions

Commits follow Conventional Commits

```
type(scope): short description
```

| Type       | When to use                                                            |
| ---------- | ---------------------------------------------------------------------- |
| `feat`     | New feature or capability                                              |
| `fix`      | Bug fix                                                                |
| `refactor` | Code change with no functional difference                              |
| `test`     | Adding or fixing tests                                                 |
| `build`    | Build system and packaging — compiler or bundler config, build scripts |
| `ci`       | CI/CD workflows and the scripts they run                               |
| `chore`    | Maintenance, dependency updates, agent config and dev tooling          |
| `docs`     | Documentation only — READMEs, guides, design specs, ADRs, plans        |

Scope identifies the affected package(s) or area.
Scope is optional for changes that span the whole repo or don't map cleanly to a single package.

**Rules**

-   Description is lowercase, no trailing period.
-   Use imperative mood: "add", "fix", "remove" — not "added" or "fixes".
-   If a commit spans more than 2 scopes, omit the scope, keep only the type, and use a multi-line commit for details.

**Multi-line commits**

Prefer multi-line format whenever a commit includes multiple distinct changes — not just for PR squash merges. Use a single-line message only when the commit does exactly one thing.

Add a body listing the individual changes as bullet points. Omit iterative `type(scope)` bullets that only refine or clean up work introduced earlier in the same PR — include only bullets that add distinct value.

**Bullet prefix rule:** if every bullet has the same `type(scope)` as the subject line, omit `type(scope):` from all bullets and write only the description. If any bullet differs, include `type(scope):` on all bullets.

### Git Branch Rules

-   **Protected branches: `main` — commits land there only via PRs or automated tooling, never manually.** Always work on a feature branch and open a PR.
-   Branch naming: `feat/<description>`, `fix/<issue-number>-<description>`, `refactor/<issue-number>-<description>`, `docs/<issue-number>-<description>`. A branch is named for the kind of work, not for where the change lives: a bug fix in infrastructure or CI is still `fix/`.

### Issues

Issues carry the label of their kind: `bug` for a defect or regression, `enhancement` for a feature or behavior change, `refactor` for cleanup with no behavior change, `documentation` for docs-only work. An issue adds `security`, `breaking`, `devops`, etc. when they apply, creating a label the forge lacks. Title: one specific line naming the area and the symptom, capability, or target.

### Pull Requests

-   Label the PR to match the issue it closes, adding `security`, `breaking`, `devops`, etc. when they apply.
-   The PR body closes its issue (`Closes #<n>`).

---

## House rules

### Workflow rules

-   **When the user asks a question, discuss first** — don't jump to implementation or edits as a response.
-   **Be direct and concise** — no pleasantries, no preamble, no filler. Disclaimers and caveats stay short; the response goes to the main answer. Asked to explain something, give the high-level summary unless depth is asked for. Shorthand the reader has to ask about is not concise: the follow-up costs more than the words it saved.
-   **Name the actual thing.** A reply names a thing as the code or the issue does — the key, field, function or file — never by a label coined while working: "`retry_after_ms` (the backoff knob)", not "the backoff knob".
-   **Communicate in plain English.** The simplest everyday words that carry the idea; a technical term you introduce or refer to gets a few words of definition the first time it appears. Tables, lists and headings follow this as much as prose; compressed formats are where coined labels slip in. State each fact once.
-   **Name a file by its path.** In a reply to the user, a file is its path in backticks, relative to the folder the session started in, with `:line` when a line matters — `src/server/routes.ts:42`. The terminal resolves that path against the starting folder, even after the session moves into a worktree, and opens it on click, at the line; it opens no markdown link to a relative path. So a file in a worktree carries the worktree's folder — `.claude/worktrees/<name>/src/server/routes.ts:42`.
-   **Report an edit, don't paste it.** What changed, where (its path), and why — the user reads the file.
-   **Feedback in chunks.** Review findings or suggestions you volunteer in an interactive conversation come in chunks of up to five points, saying how many remain. A skill's prescribed report is presented as that skill says, and an unattended run sends the whole report in one message.
-   **Ask before adding a dependency.** Prefer what the repo already has.
-   **Ask before generating `.md` docs**, unless explicitly instructed otherwise.
-   **A document is as long as its task needs.** Cover the substance; no filler sections, restated summaries, or boilerplate. A skill's or template's required sections are substance — the rule governs what fills them and what is added beyond them.
-   **Search the web for current docs when a task depends on an external fact** — a dependency, framework, API, tool, platform service, or a standard or spec (e.g. OWASP, WCAG). Training data is stale; verify against the installed or adopted version before applying advice.
-   **If a rule conflicts with a task, ask** — don't silently bypass.
-   **TDD is mandatory for features, fixes, and behavior changes** — the `tdd` skill's full cycle (RED, GREEN, PROVE RED, REFACTOR).
-   **`npm run verify` must pass before committing.** Before reporting a PR ready, run it again plus whichever manual checks Common tasks names.

### Technical rules

-   **Design principles: DRY, KISS, YAGNI, SOLID — in that order of frequency.** Don't abstract until the second duplicate. Don't add config knobs, hooks, or generics for a use case that isn't in the diff. An established codebase pattern is not over-engineering: repeating it for new code is expected; flag as YAGNI only abstractions nothing in the codebase uses.
-   **Tests live next to source as `*.test.ts` (`*.test.tsx` for a component), with no `__tests__/` folders.** Every new public function, type, or component ships with tests in the same commit; cover the happy path, the documented edge cases (empty, null, error), and failure paths. Tests exercise real logic.
-   **Document non-obvious logic only.** A short comment explaining _why_ (invariant, workaround, protocol quirk, ADR reference) is welcome. Don't restate _what_ the code does.
-   **Never count what the text lists.** "The three options", "both callbacks", "these five steps" — in a doc, a comment, a docstring, or a commit body — go stale the moment an item is added or removed. Let the list carry its length.
-   **When a code question is really an architecture question, read the ADR before editing.** A boundary or a shape that looks wrong was decided, not overlooked.
-   **Follow existing code patterns.** Different areas may differ in style — adapt. When existing code and these rules disagree, the rules win: legacy code may predate them.

### Checks and evidence

Each of these exists because its absence ships something wrong.

-   **Every claim in a report is audited against a tool result from this session.** Report only work you can point to evidence for, and say explicitly what is not yet verified. Outcomes faithfully: a failing test with its output, a skipped step named, and what is done and verified stated plainly, without hedging.
-   Every guard, gate, or check must be provably able to fail: break what it guards, watch it go red, revert. A check you cannot demonstrate red is not a check.
-   Catches fail closed. A tool error, an empty result, or a skipped step never reads as "no findings".
-   Numbers in commit messages and PR bodies are prose; evidence is the command that ran and its exit status.

## Security

When writing or reviewing code, check for the following. The categories follow the [OWASP Top 10:2025](https://top10.owasp.org/2025/); look an item up there for depth. Severity: **HIGH** = blocker, **MEDIUM** = should fix, **LOW** = consider fixing but always notify the team.

### HIGH — Blockers

-   **Hardcoded credentials or API keys** (A07 Authentication Failures) in source code or committed config files.
-   **Sensitive data exposure** (A01 Broken Access Control; written to logs, A09 Security Logging and Alerting Failures): secrets, tokens, or PII written to logs, included in error output, or returned beyond what the caller needs.
-   **Untrusted input reaching a shell, a query, a parser, or a filesystem path unvalidated** (A05 Injection; path traversal, A01 Broken Access Control) — injection and path traversal. Parameterize queries; sanitize any path built from input.

### MEDIUM — Should fix

-   **Cryptographic failures** (A04 Cryptographic Failures): weak algorithms, hardcoded IVs, home-rolled crypto, insufficient key lengths, missing key management; secrets encrypted at rest and in transit across all layers, including infrastructure.
-   **Unhandled errors** (A10 Mishandling of Exceptional Conditions) — an async error not caught (a floating promise, a missing `await`); an uncaught rejection, panic, or exception that leaks a stack trace or internal state to a caller.
-   **Insecure defaults** (A02 Security Misconfiguration): a shipped default — a config option, a feature toggle, an exposed surface — is the secure choice, and the user opts out. In a published library or SDK, every default is each consumer's production config.

### LOW — Consider

-   **Vulnerable or outdated components** (A03 Software Supply Chain Failures): when adding or upgrading a dependency, verify it has no known CVEs and is actively maintained.

## Code conventions

### General

-   No magic numbers or strings — named constants.
-   No commented-out code. A `TODO` / `FIXME` references a ticket or states a clear action.
-   No debug prints in shipped code — use the project's logger.
-   Prefer early return over nested conditionals; split a function with many branches.
-   When a function takes more than two parameters, two of the same type, or any boolean, take one named argument object (or struct) instead.

### TypeScript

#### Naming

| Symbol kind                   | Convention                                       | Example                     |
| ----------------------------- | ------------------------------------------------ | --------------------------- |
| `class`                       | PascalCase, no prefix                            | `AgentClient`               |
| `interface`                   | `I` prefix                                       | `IOrderOptions`             |
| `type` alias                  | `T` prefix                                       | `TOrderStatus`              |
| Generic type parameter        | `T` prefix                                       | `TProps`, `TKey`            |
| `enum`                        | `E` prefix (rare — prefer string-literal unions) | `ESeverity`                 |
| Functions, methods, variables | camelCase                                        | `createOrder`, `retryCount` |
| Global constants              | `ALL_CAPS_WITH_UNDERSCORES`                      | `MAX_RETRIES`               |

-   Boolean accessors and methods: `is` / `has` / `can` prefix (`isReady`, `hasAuth`, `canRender`).
-   Class getters mirror their backing property — `something`, not `getSomething`; booleans keep the prefix rule above.
-   Error param: `err` (not `error` or `e`). Event param: `ev` (not `event` or `e`).
-   Don't shadow a class, interface, or type name with a variable or parameter in scope.

#### TypeScript discipline

-   No `any`. Use `unknown` only when truly necessary, with an inline comment explaining why.
-   No `@ts-nocheck`. Fix the type error.
-   No `as never`, and no `as unknown as IFoo` — both bypass the type system.
-   Avoid `as` casts in general; reach for generics first.
-   Type every function parameter; type the return of every exported or public function; type variables that inference can't resolve cleanly.
-   Lean on inference — don't restate a type the compiler already knows.
-   A function's argument object gets a named `interface` (`IFooArgs`) when its shape is not trivial.
-   Use optional chaining `?.` for nested optional access instead of `if`-guards; don't repeat `?.` across sibling properties of the same already-checked object.
-   For a library: every public type that wraps caller data is generic (`IProps<TProps, TEvent>`) so callers get end-to-end inference; nothing is `unknown` at the call site if the caller typed their domain.

#### Classes

-   Omit the `public` keyword — it's the default.
-   Public members before protected and private.
-   A `this.x` read more than once in a method is aliased to a local, several of them destructured — unless that would break async semantics.

#### Modules and checks

-   Prefer specific imports over barrel imports where bundle size matters.
-   Before finishing, typecheck and lint every file you touched: `npm run typecheck` and `npx --no-install eslint <file>`. Lint errors are often real bugs — a missing await, an unhandled error, a wrong import. Don't fight the linter — its rules are mechanical; read its config when in doubt.

## Permissions when running unattended

This section applies when you run as a subagent, in a background task, or in a non-interactive session — anywhere a permission prompt has no one to answer it. An interactive session simply asks; a denied call there means the user declined, so adjust the approach rather than retry it.

Unattended, a denied tool call is a silent failure mid-workflow. A call must pass both the tools the session has and the project's permission lists (`.claude/settings.json` for Claude Code — `permissions.allow` is auto-approved, `permissions.deny` is blocked). Read them at the start and plan around them.

-   Each piped variant of a shell command needs its own allow entry: `Bash(git log*)` does not cover `git log | head`.
-   Fetch only allowed domains; call only allowed MCP tools; check the deny list for path restrictions before editing.
-   When a needed tool is missing, try a permitted alternative; if none exists, stop and report — do not retry the denied call.
-   At the end of your work, list any tool you needed but could not use, so the user can extend the settings:

```
MISSING PERMISSIONS:
  - <Tool>(<pattern>): <why needed>
```
