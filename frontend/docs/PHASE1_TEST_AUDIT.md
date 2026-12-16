# Frontend Phase 1: test audit, remaining coverage, and incremental delivery

Reviewed 15 November 2026. This is an analysis and implementation proposal; the test runner, hooks, application code, and CI configuration have not been changed by this audit.

## 1. What the repository currently proves

The frontend is Angular 21 with standalone components, Vitest through Angular's `@angular/build:unit-test` builder, jsdom, Angular Testing Library, user-event, and Transloco. The installed test run used Vitest 4.1.12 and Node 24.20.0.

Running root `npm test` completed successfully: **42 files, 236 passing tests**, with reported coverage of **97.24% statements, 94.23% branches, 95.23% functions, and 97.09% lines**. The first sandboxed attempt failed during temporary-file handling, before tests ran; the successful rerun outside that sandbox is the baseline used here.

Those coverage percentages describe the code measured by the current run. They do not measure how much of the Phase 1 product has been implemented.

| Area                       | Evidence                                                                                                                                                    | Meaning                                                                                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing behavior tests    | Theme/language services, guards, error state/handler, system screens, shared UI, customer and manager layouts                                               | Preserve these as active regression tests.                                                                                                                        |
| Scaffold-only coverage     | 16 files contain only one creation assertion                                                                                                                | These prove construction, not the planned acceptance behavior.                                                                                                    |
| Feature screens            | Menu, cart, checkout, tracking, worker board, dashboard, menu manager, inventory, reports, staff, and Role Picker are placeholders with creation-only specs | Their Phase 1 behavior coverage remains to be written.                                                                                                            |
| Other scaffold specs       | Auth screen, profile, settings, order history, and AuthService                                                                                              | Some are later-phase surfaces; their existence does not make their full functionality a Phase 1 requirement. AuthService still needs its present behavior tested. |
| Frontend domain/data layer | No CartService, typed entity clients, core entity models, mock API handlers, query client, polling service, or ledger/reconciliation implementation found   | Most Steps 4–5 and their dependent feature tests are future work.                                                                                                 |
| Integration coverage       | Layout specs combine real theme/language services and small test routes                                                                                     | Useful existing integration coverage, but not the actual application route graph or business flows.                                                               |
| Frontend E2E               | No Playwright/Cypress dependency, config, browser specs, npm script, or Angular E2E target                                                                  | Browser E2E infrastructure and Phase 1 journeys are still missing. `frontend/README.md`'s generic `ng e2e` instructions are not a configured test command.        |
| Test utilities             | Tests assemble translations, providers, and route fixtures separately                                                                                       | TABLZ-601–603 are not yet established as shared conventions.                                                                                                      |

The 16 creation-only specs are: AuthService; Role Picker, Auth, Profile; customer Menu, Cart, Checkout, OrdersPage, OrderHistoryPage; worker OrdersBoard; manager Dashboard, MenuManager, Inventory, Reports, Staff, Settings.

### Present checks and gaps

- `.husky/pre-commit` runs lint-staged and then root `npm test`, which means the **entire frontend suite with coverage on every commit**, even for backend-only or documentation-only work. Backend unit tests are added when staged paths include `backend/`.
- `.github/workflows/ci.yml` runs frontend lint, formatting, coverage tests, and a production build. It also runs separate backend unit and real-Postgres integration jobs when backend-related files change. Its aggregate required job is `ci-ok` in the checked-in workflow; actual GitHub branch protection was not inspected.
- **The frontend coverage threshold is not connected.** `frontend/vitest.config.ts` declares 70% thresholds, but the Angular test target has neither `runnerConfig` nor `coverageThresholds`. The installed builder's schema defaults `runnerConfig` to `false`, so this external file is not loaded by the current command. Generating coverage is not the same as enforcing a floor.
- `.lintstagedrc.json` invokes Stylelint on staged SCSS, but neither the frontend nor root package declares Stylelint or its referenced SCSS config package. Neither local `node_modules/stylelint` exists. This is a separate likely commit blocker for SCSS changes; resolve the tooling explicitly rather than allowing `npm exec` to fetch an unpinned tool.
- Husky's generated launcher invokes the hook with `sh -e`. The lack of `set -e` in the handwritten hook is **not** evidence that its failing commands are ignored.
- `tasks/tablz-phase1-roadmap.md` is available locally but `tasks` is ignored and this roadmap is not tracked. A durable acceptance-test inventory should live in a tracked frontend documentation/testing directory.

Key inspected files: `PRD.md`; `tasks/tablz-phase1-roadmap.md`; `.husky/pre-commit`; `.lintstagedrc.json`; root/frontend `package.json`; `frontend/angular.json`; `frontend/vitest.config.ts`; `frontend/tsconfig.spec.json`; `.github/workflows/ci.yml`; frontend source/spec files; backend architecture and relevant ADRs.

## 2. The project's testing philosophy

The frontend roadmap specifies more than a percentage:

1. **Full tests first, then red → green → refactor.** Agree the future public contracts and write complete test bodies before feature implementation. Keep unstarted suites outside compilation. When starting a small behavior, select its already-written test, observe the intended failure, and implement until it passes. Dormant tests are written specifications; they are not passing evidence.
2. **Test visible behavior.** Prefer role/name/label queries and user-event. Do not use component construction or private signal inspection as the acceptance test for a user flow.
3. **Test calculations directly.** Cart totals, stock expansion, reconciliation, KPIs, chart series, and anomaly detection should be provable without rendering a screen when the frontend/mock implementation owns those calculations.
4. **Exercise the joins.** The roadmap explicitly requests menu → cart, checkout → persisted order → tracking, worker → inventory, archive → customer menu, recipe creation → delivery deduction, and waste → reconciliation tests.
5. **Read workflow flags and position.** Rename/reorder a fixture's stages to prove behavior does not depend on labels such as `Delivered` or exactly four stages.
6. **Use real browser checks for real layout.** jsdom and mocked BreakpointObserver tests cannot prove visual mirroring, overflow, touch behavior, drag-and-drop, sticky controls, focus visibility, or lazy network loading.
7. **Keep the implementation proportionate.** Pure type declarations and CSS token values do not need ceremonial unit tests. Use type checking, browser/visual review, and accessibility checks where they provide the relevant evidence. Coverage is a floor, not acceptance completion.

Existing tests already follow much of this style. The next step is to extend it to product behavior, not replace the working shared-component suite.

## 3. Resolve ownership before writing duplicate business tests

The frontend roadmap expects a fully usable mock/local application through Phase 1 and assigns business behavior to a frontend/mock service layer. Meanwhile this repository already contains a NestJS/Postgres backend, an OpenAPI contract, backend business tests, and ADRs that settle several ambiguous product rules.

Use a documented adapter seam and keep the frontend runnable with a deterministic mock. Align that mock with `backend/openapi.json` if the existing API is the intended contract. A live backend must not become a requirement for local frontend unit tests or normal commits.

| Concern                | If owned by the frontend/mock implementation                                                                  | If using the existing backend                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inventory calculations | Direct unit tests for expansion, deltas, snapshots, reconciliation, and costs that the mock actually computes | Test request payloads, success/error handling, cache invalidation, and resulting visible stock. Database atomicity/concurrency remains in backend tests.             |
| Reports                | Direct tests for frontend/mock KPI and series calculations                                                    | Test range/context serialization, decimal formatting, chart mapping, and empty/error/unchecked states. Do not independently recalculate API totals in the UI.        |
| Guest orders           | Persist a real mock order and stable guest tracking credential                                                | Preserve `trackingToken` from create response and use token-based guest tracking/cancellation; do not substitute an order id.                                        |
| Stage names            | Build UI from stage config and test renamed/reordered fixtures                                                | Backend defaults use `pending`, `in-preparation`, `ready`, `delivered`; adapt once at the contract boundary if needed.                                               |
| MIXED stock            | Follow an explicitly chosen mock rule                                                                         | ADR 0002 makes MIXED stock derived from one-level RAW/READY components; no own stock/ledger row. Do not implement contradictory prepared-item stock accounting.      |
| Numeric values         | Choose a precise, documented money/quantity representation                                                    | ADR 0013 serializes decimals as strings. Preserve precision in inputs, formatting, and cart arithmetic; do not casually convert all wire decimals to floating point. |

The roadmap and PRD disagree in places, including stocked versus derived prepared items, guest routing/auth scaffolding, and some responsive shell details. Record the intended frontend behavior before activating tests that encode one interpretation. Existing backend ADRs are concrete contract evidence, not a reason to silently expand Phase 1.

**Excluded from the Phase 1 acceptance gate:** JWT/login/reset-password flows, real Paymob charges, customer account history, pickup codes, detailed permissions, offers, reservations, combo editing, tenant onboarding, workflow editing, offline replay/PWA, and ledger compaction. The roadmap asks for a combo-shaped seed record while postponing combo configuration; a fixture requirement is not a combo editor requirement. Minimal local guest-order references needed for tracking can remain in Phase 1 without implementing account history.

## 4. Remaining test catalog

Each row is an acceptance scenario or a small parameterized family, not a prescribed number of test functions. Expand table-driven cases where indicated. Names/paths for unbuilt services are proposals, not requirements to adopt those APIs.

Legend:

- **R**: directly required by roadmap/PRD acceptance or the usable Phase 1 flow.
- **H**: recommended failure/boundary regression test supporting that behavior; not an extra product feature.
- **C**: conditional on the selected frontend/mock versus backend ownership described above.
- **Now**: relevant to existing code; keep current passing tests and add these gaps incrementally.
- **Later**: leave planned until the corresponding small behavior is started.

### 4.1 Unit and isolated component behavior: existing code

These are missing extensions, not a request to rewrite already-covered scenarios.

| ID    | Requirement / assertion                                                                                                                                                                                                                                           | Class | Timing / ticket       |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------- |
| U-001 | AuthService authentication reflects a null versus non-null user; selecting/switching a demo role updates the single source consumed by guards when that API exists.                                                                                               | R     | Now / 302, 701        |
| U-002 | Theme initialization rejects invalid saved values, honors saved light over a dark OS preference, and handles absent matchMedia; explicit setting persists and updates the root attribute.                                                                         | H     | Now / 203             |
| U-003 | Language initialization falls back to an Arabic LOCALE_ID when appropriate; saved language wins; initialization and changes call Transloco with the chosen language.                                                                                              | R/H   | Now / 204             |
| U-004 | TranslocoHttpLoader requests `/i18n/en.json` and `/i18n/ar.json`, returns the response, and exposes a recoverable load failure.                                                                                                                                   | R/H   | Now / 204, 403        |
| U-005 | Route-active logic distinguishes segment boundaries, query/hash text, and nested routes; `/orders` must not activate merely because an unrelated URL contains that substring.                                                                                     | H     | Now / 303             |
| U-006 | Error recovery asserts the promised browser action: Try Again actually reloads and Go Home navigates home, as well as clearing error state. Current tests assert only clearing.                                                                                   | R     | Now / 304             |
| U-007 | Shared system layout selects the correct logo for language/theme combinations and exposes its main content landmark.                                                                                                                                              | R     | Now / 304             |
| U-008 | Search suppresses duplicate emissions, cancels its pending timer on destruction, invokes the optional callback, restores focus after clear, and offers translated status/clear text. Preserve the existing debounce/clear-race tests.                             | H/R   | Now / 205, 801, 1702  |
| U-009 | Stepper handles blank/invalid blur without corrupting the last valid value and supports its labelledby contract; host two-way binding receives quantity changes. Existing bounds/decimal tests remain.                                                            | H     | Now / 205, 901, 1301  |
| U-010 | Input-label directive connects hint/error ids through aria-describedby, preserves pre-existing descriptions, reflects aria-invalid, keeps ids unique across instances, and cleans up on destruction. Existing visual-class tests do not prove these associations. | R/H   | Now / 205, 1703       |
| U-011 | Dropdown is usable from keyboard: opening transfers focus appropriately, arrows traverse enabled items, Escape closes and restores trigger focus, and disabled items cannot activate. Check Home/End only if that menu interaction model is adopted.              | R/H   | Now / 205, 1703       |
| U-012 | Toggle-group selection updates host binding and emits the selected value once; accessible selected state changes and keyboard activation works for the chosen button-group semantics. Do not force radio semantics unless the component adopts them.              | H/R   | Now / 205             |
| U-013 | Header cart count handles zero and display-cap boundaries; cart action opens the real cart; role-switch action works through desktop and mobile menus once connected.                                                                                             | R     | Later / 303, 701, 802 |
| U-014 | Status badge uses real translated labels and a readable unknown-stage fallback in Arabic as well as English. Preserve its existing 25 default/alias/fallback/accessibility tests.                                                                                 | R     | Later / 206, 1702     |

Storage-access exceptions are an optional resilience decision, not an automatic Phase 1 requirement. Do not invent a fallback policy merely to add tests.

### 4.2 Unit behavior: data, state, and business logic

| ID    | Requirement / assertion                                                                                                                                                                                                                | Class | Activate with   |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------- |
| U-020 | Each typed API operation uses the agreed method, URL, context, body/query fields, and response mapping; table-drive the entity clients instead of copying large test suites. Verify no unexpected requests remain.                     | R     | 401–403         |
| U-021 | Transport/server errors become the shared recoverable error shape; unexpected response shapes are rejected only where runtime validation is part of the chosen adapter.                                                                | R/H   | 403, 504        |
| U-022 | Decimal strings survive response mapping and are formatted correctly; money totals and quantities obey the selected rounding/unit rules, including a 0.10 + 0.20 example.                                                              | R/C   | 401, 403, 502   |
| U-023 | Initial workflow, tenant/restaurant context, branch context where applicable, and guest actor fields are preserved by model-to-request mapping. Compile types instead of testing interfaces at runtime.                                | R     | 401, 1001       |
| U-024 | Query-key construction includes every relevant tenant/branch/entity/filter/id parameter; different scopes cannot share a cache entry.                                                                                                  | R     | 501             |
| U-025 | Query state distinguishes loading, success, empty, and error; retry produces a successful state. Use a fresh QueryClient per test and disable incidental retries.                                                                      | R     | 501, 504        |
| U-026 | Mutation invalidation targets the documented orders/menu/inventory/report keys and never another context; canceled/failed mutations do not publish fictional success.                                                                  | R/H   | 503             |
| U-030 | Empty cart has zero lines, quantity count, and total.                                                                                                                                                                                  | R     | 502             |
| U-031 | Add one item; adding it again follows the chosen line-identity rule; a different item remains a separate line.                                                                                                                         | R     | 502             |
| U-032 | Quantity adjustments recompute total and quantity count immediately, including several distinct item prices/quantities. Document whether badge count means units or lines.                                                             | R     | 502             |
| U-033 | Remove a line and clear the cart; removing an unknown line has the documented harmless behavior.                                                                                                                                       | R/H   | 502             |
| U-034 | Reject invalid cart quantities through the public API; define whether zero removes a line or is rejected and test that choice.                                                                                                         | R/H   | 502             |
| U-035 | Serialize and restore a nonempty cart across a service/browser-session recreation; malformed or obsolete persisted data follows a documented fallback.                                                                                 | R/H   | 502             |
| U-036 | Removal undo restores the correct line, quantity, and total without duplicating it; consecutive removals follow the chosen snackbar policy.                                                                                            | R/H   | 901             |
| U-037 | A successful checkout clears cart persistence; a failed checkout leaves cart contents available for retry.                                                                                                                             | R/H   | 1001            |
| U-040 | Workflow helpers select initial/next/terminal stages by config position; renamed and differently sized stage lists still work.                                                                                                         | R     | 401, 1102, 1201 |
| U-041 | Cancel eligibility reads cancellable; deduction eligibility reads deductsInventory; misleading names do not change behavior. Canceled orders are terminal.                                                                             | R     | 401, 1102, 1203 |
| U-042 | Board grouping/counts derive from configured active stages, excluding canceled and terminal orders as agreed.                                                                                                                          | R     | 1201            |
| U-043 | Polling refreshes on the configured interval and stops on route destruction and hidden-tab state; resuming does not create duplicate timers.                                                                                           | R/H   | 1101            |
| U-044 | A failed poll preserves a usable recoverable state; switching order/context cannot apply an older response to the new selection. ETag/304 preserves data if that API is used.                                                          | H/C   | 1101            |
| U-045 | Checkout request includes line quantities, initial-workflow/guest semantics owned by the adapter, and selected simulated payment method only as permitted by the contract.                                                             | R     | 1001            |
| U-046 | Checkout retains the returned order reference/tracking credential and does not clear the cart until order creation succeeds.                                                                                                           | R     | 1001, 1102      |
| U-050 | Simple recipe consumption multiplies each ingredient amount by ordered quantity and converts compatible units correctly.                                                                                                               | R/C   | 1203            |
| U-051 | Multiple lines using the same ingredient aggregate consistently; fractional consumption retains the required precision.                                                                                                                | H/C   | 1203            |
| U-052 | MIXED recipe expansion consumes the correct component quantities, with resulting rows conforming to the chosen derived-stock contract.                                                                                                 | R/C   | 1203            |
| U-053 | Delivery deductions produce matching CONSUMPTION deltas, order references, and cached stock; stages without the deduction flag and canceled orders produce none.                                                                       | R/C   | 1203            |
| U-054 | Repeating delivery cannot double-deduct; an unsuccessful multi-item operation does not report a partial operation as successful. Use backend integration tests for actual DB atomicity.                                                | H/C   | 1203            |
| U-055 | Simple and MIXED waste use the shared expansion/writer and generate WASTE deltas, with correct item/actor/context linkage.                                                                                                             | R/C   | 1301            |
| U-056 | Invalid or incompatible quantities/units are rejected without a successful stock mutation. If the existing API is used, surface its negative-stock result/flag rather than inventing a stock-floor rule.                               | H/C   | 1203, 1301      |
| U-057 | Restock is addition to a nonzero balance and creates a PURCHASE delta; validate quantity/cost inputs and unit conversion at the boundary that owns it.                                                                                 | R/C   | 1502            |
| U-058 | Low-stock ordering/status uses the documented threshold boundaries, including zero and negative stock when the contract permits it; MIXED display uses derived availability.                                                           | R/C   | 1501            |
| U-060 | Expected stock equals latest snapshot plus subsequent deltas; use the documented initial baseline when there is no snapshot.                                                                                                           | R/C   | 1503            |
| U-061 | Logged waste and delivered consumption are already accounted for, so matching physical stock produces zero unexplained gap.                                                                                                            | R/C   | 1503            |
| U-062 | An additional unexplained loss flags exactly that loss; physical surplus follows the documented adjustment policy.                                                                                                                     | R/H/C | 1503            |
| U-063 | Reconciliation writes the physical-count snapshot; the next cycle uses it and excludes older transactions. Test the contract's timestamp/sequence boundary so a transaction is not counted twice.                                      | R/H/C | 1503            |
| U-064 | Multiple included items keep independent snapshots/context; invalid or failed submission cannot claim a completed reconciliation.                                                                                                      | H/C   | 1503            |
| U-070 | Dashboard revenue, placed-order count, waste cost, and low-stock count match constructed fixtures, not hardcoded display numbers.                                                                                                      | R/C   | 1401            |
| U-071 | Report series aggregate the right date range, fill/represent empty days consistently, and handle local-day boundaries. If matching ADR 0026, revenue is recognized at the first deducting transition and canceled orders are excluded. | R/C   | 1601            |
| U-072 | Waste costs use the chosen recorded cost basis; API-backed charts display uncosted-row metadata correctly instead of silently presenting it as zero cost.                                                                              | R/C   | 1401, 1601      |
| U-073 | Anomaly detection flags a constructed incorrect deduction and leaves a correct one clear; reasoning includes the actual quantities/ratio.                                                                                              | R/C   | 1602            |
| U-074 | API-backed anomalies distinguish checked, flagged, and unchecked recipe-change cases; local mock calculations follow an explicitly documented comparable rule if implemented.                                                          | C     | 1602            |

For an API-backed frontend, rows marked C move to adapter/UI assertions where appropriate, rather than creating a second ledger or reporting engine. Existing backend tests remain required in their own pipeline.

### 4.3 Unit / isolated render behavior: future screens and dialogs

Mock only external collaborators for these tests. The integration catalog below supplies the tests that deliberately combine real collaborators.

| ID    | Requirement / assertion                                                                                                                                                                       | Class | Ticket    |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------- |
| U-080 | Role Picker exposes four named selectable roles; each sets the selected role and requests its correct destination; theme/language controls function.                                          | R     | 701       |
| U-081 | Menu renders image/name/price and the shared loading, error/retry, empty, and no-search-results states.                                                                                       | R     | 801       |
| U-082 | Menu search and category filters narrow results, work together, and clear correctly; a debounced search does not apply stale results.                                                         | R/H   | 801       |
| U-083 | Out-of-stock items are labeled and cannot be added; available item details/quick-add use the selected quantity.                                                                               | R     | 801–802   |
| U-084 | Cart renders line quantities/prices and computed subtotal; quantity changes, removal, undo, and empty Browse Menu action are usable.                                                          | R     | 901       |
| U-085 | Empty-cart checkout cannot submit; the selected method enables confirmation; processing prevents duplicate clicks; error/retry and success states are distinct.                               | R/H   | 1001      |
| U-086 | Tracking renders one step per configured stage, correct current/completed/future semantics, order details, and canceled terminal state.                                                       | R     | 1102      |
| U-087 | Tracking offers cancel only while eligible; rejection after a concurrent stage change displays a useful message and refreshed status.                                                         | R/H   | 1102      |
| U-088 | Board renders configured stage groups/counts, empty/loading/error states, and a new-order highlight; supported status controls are accessible.                                                | R     | 1201      |
| U-089 | Order details renders quantities/instructions, next-stage action, eligible cancel, and terminal-state action behavior.                                                                        | R     | 1202      |
| U-090 | Waste form requires item and positive quantity, supplies reason selection, prevents duplicate submission, and closes with a toast only after success; failure preserves correction/retry.     | R/H   | 1301      |
| U-091 | Dashboard renders returned/computed KPIs, conditionally shows a low-stock alert, navigates correctly, and refreshes its age/status display.                                                   | R     | 1401      |
| U-092 | Menu manager searches active/archived records, supports create/edit/archive, and keeps archived history referenceable.                                                                        | R     | 1402      |
| U-093 | Item form validates required fields, price, existing ingredient references, nonnegative consumption and compatible units; it adds one blank ingredient row when the last valid row is filled. | R/H   | 1403      |
| U-094 | Item form distinguishes create/edit payloads, preserves edited values on failure, and does not submit a trailing blank ingredient as a real ingredient.                                       | H     | 1403      |
| U-095 | Inventory shows stock/type/threshold state, low stock first, and expanded MIXED components; loading/error/empty states remain usable.                                                         | R     | 1501      |
| U-096 | Restock dialog and inline action validate quantity/cost, show pending/failure/success, and describe an additive restock instead of replacing the balance.                                     | R/H   | 1502      |
| U-097 | Reconciliation entry displays expected/physical/unexplained values and recorded-waste context, validates counts, and confirms completion only after a successful save.                        | R/H   | 1503      |
| U-098 | Reports date-range controls update chart input data; invalid/empty/error ranges and anomaly expansion/empty state are understandable.                                                         | R     | 1601–1602 |
| U-099 | Staff list/create/simple-role/deactivate interactions work; form validation and failure states are usable; inactive staff remain visible with correct state.                                  | R     | 1603      |

Every data screen should demonstrate its shared loading/error/empty behavior when that screen activates. Do not create dozens of tests for a shared spinner's markup; prove the shared behavior once and that each screen connects it correctly.

### 4.4 Integration tests: real frontend collaborators

Use Testing Library and actual routes/services/state/query client together. Fake the **network boundary**, not CartService plus every query plus every child component. Use HttpTestingController for focused HTTP client tests, or shared MSW handlers for broader HTTP flows if that mock approach is selected. Add dependencies only when implementing this proposal.

| ID    | Flow and required assertion                                                                                                                                                                                            | Class | Dependency / ticket |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------- |
| I-001 | Actual application routes permit each demo role's intended destinations, reject disallowed role combinations, honor inherited parent role data, and land on a real recovery route.                                     | R     | 301–302, 701        |
| I-002 | Role selection → shared role state → actual guard → role landing page; switching roles updates access without a fabricated manager user.                                                                               | R     | 701                 |
| I-003 | Unknown URL and unauthorized entry render the appropriate screen through actual route config; global ErrorHandler registration produces the error UI and recovery.                                                     | R     | 304                 |
| I-004 | Shell language toggle changes real translation content, root lang/dir, logo/action names, and persisted state; theme toggle also survives recreation.                                                                  | R     | 203–204, 303        |
| I-005 | Header/floating cart reads actual CartService count and opens the cart; checkout hides customer bottom tabs and other route-specific chrome as specified.                                                              | R     | 303, 502, 802       |
| I-006 | Query proof-of-concept uses real client + network handler + shared loading/error/empty/retry UI and does not leak cache between tests.                                                                                 | R     | 501, 504, 601       |
| I-007 | Real menu fetch + filters + add-to-cart updates shared badge/panel count and total immediately.                                                                                                                        | R     | 801–802             |
| I-008 | Menu and cart consume the same cart state; adjust/remove/undo from cart updates all consumers and persisted state.                                                                                                     | R     | 901                 |
| I-009 | Checkout creates a persisted mock order with guest attribution, clears cart only on success, and tracking reads that same order/reference.                                                                             | R     | 1001, 1102          |
| I-010 | Checkout failure preserves cart; retry creates one order, and rapid confirmation cannot create duplicate records.                                                                                                      | H     | 1001                |
| I-011 | Tracking polls a changed network/mock record within one interval; navigation/hidden state stops requests and returning resumes correctly.                                                                              | R     | 1101                |
| I-012 | Tracking cancellation mutates the actual mock record and changes displayed state; a concurrent noncancellable stage response refreshes instead of showing false success.                                               | R/H   | 1102                |
| I-013 | Worker advances an order through the real mutation/query path; customer tracking observes the same change.                                                                                                             | R     | 1201–1202           |
| I-014 | Delivery reaches the flagged stage and invokes the shared deduction boundary; inventory view and related cached summaries update with the result. No deduction for other stages/cancellation.                          | R     | 1203, 1501          |
| I-015 | Waste dialog calls that same deduction boundary for simple and MIXED inputs; resulting waste and stock become visible without manual reload. Reuse expansion unit cases.                                               | R     | 1301, 1501          |
| I-016 | Manager creates/edits an item against existing inventory references; customer menu sees the updated record after the documented invalidation.                                                                          | R     | 1403, 503           |
| I-017 | Manager archives an item; customer menu loses it without manual reload, while historical orders retain their item snapshot/reference.                                                                                  | R     | 1402                |
| I-018 | Create a recipe → order that item → deliver it → inspect the expected stock/ledger result through the chosen adapter.                                                                                                  | R     | 1403, 1203          |
| I-019 | Restock a nonzero item → PURCHASE result → live inventory/availability/low-stock refresh; failed restock does not display a fictional increase.                                                                        | R/H   | 1502, 503           |
| I-020 | Logged waste + deliveries → matching physical count → zero unexplained loss; a genuine extra loss flags exactly its own amount.                                                                                        | R/C   | 1503                |
| I-021 | Submit reconciliation → write checkpoint → add later transaction → next expected count starts from the new checkpoint.                                                                                                 | R/C   | 1503                |
| I-022 | Dashboard/report range changes fetch or compute the correct numbers; worker mutations invalidate the intended manager data.                                                                                            | R     | 1401, 1601, 503     |
| I-023 | Anomaly list shows a known bad case with correct expandable reasoning, a normal empty result, and any contract-supported unchecked cases.                                                                              | R/C   | 1602                |
| I-024 | Create staff → assign simple role → deactivate → remove from active selection; historical worker references remain readable.                                                                                           | R     | 1603                |
| I-025 | Changing tenant/branch context scopes client requests and cache keys; no previous-context records remain visible. Test with a second fixture scope without building Phase 2 onboarding.                                | R/H   | 401, 501            |
| I-026 | Two independently rendered screens/clients demonstrate the intended refresh strategy: local invalidation updates one QueryClient only; another context sees changes through polling/refetch, not magical shared cache. | H     | 503, 1101           |

Immediate evidence for I-001/I-002 is especially valuable: AuthService currently starts as a dummy manager, roleGuard redirects unauthenticated users to `/login` while no explicit `/login` route exists, and current guard specs use mocked routing. Customer checkout/tracking are guarded as `customer`, despite the product's guest-order contract. Agree the demo/guest access policy and test actual navigation before treating these paths as complete.

### 4.5 Browser end-to-end tests

Recommended runner: Playwright. Start with deterministic mock-backed browser tests so neither Postgres nor the real backend blocks frontend work. When real API integration becomes a goal, add a small separately configured local/test-environment contract journey, rather than making every frontend E2E case depend on it.

| ID    | Browser scenario and observable result                                                                                                                                                               | Class | Activate after                    |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------- |
| E-001 | Visit app, select each demo role, reach its real landing page; direct forbidden URLs recover predictably; Switch Role works.                                                                         | R     | Role Picker + routing             |
| E-002 | Customer searches/filters, adds items, edits cart, selects simulated payment, confirms, and reaches the newly created order; refreshing preserves the correct order reference and leaves cart empty. | R     | Menu + cart + checkout + tracking |
| E-003 | Customer reloads a nonempty cart; quantities and exact total persist; remove/undo and empty-state Browse Menu work.                                                                                  | R     | Cart                              |
| E-004 | Worker sees an incoming order, opens details, advances with an accessible non-drag action, and customer tracking observes its progress.                                                              | R     | Board + polling                   |
| E-005 | Final flagged transition updates manager inventory once; canceled orders do not deduct. Use seeded state to verify the observed final result.                                                        | R     | Delivery + inventory              |
| E-006 | Customer cancels while eligible; later-stage cancellation is unavailable, including a race where another session advances first.                                                                     | R/H   | Tracking + worker mutations       |
| E-007 | Worker logs waste; brief confirmation returns to the board and manager stock updates; invalid form cannot submit.                                                                                    | R     | Waste + inventory                 |
| E-008 | Manager creates/edits a recipe-backed item, sees it on customer menu, archives it, and sees it removed while history remains readable.                                                               | R     | Menu manager + customer menu      |
| E-009 | Manager restocks a nonzero item, sees additive stock/low-stock change, and reconciles after known logged waste without a false discrepancy; next reconciliation uses the saved baseline.             | R     | Inventory + reconciliation        |
| E-010 | Manager changes report date range and inspects real KPIs/anomaly reasoning; verify numeric labels/data, not the exact pixels of a chart library.                                                     | R     | Reports                           |
| E-011 | Manager creates/deactivates a worker and sees active selection/history behavior.                                                                                                                     | R     | Staff                             |
| E-012 | Real language/theme toggles survive browser reload; Arabic produces real translated content and layout mirroring across representative role flows.                                                   | R     | Shells; extend with each screen   |
| E-013 | Responsive screen matrix at mobile/tablet/desktop validates intended structural changes and no horizontal overflow. Check widths on each side of agreed breakpoint boundaries.                       | R     | Each implemented screen           |
| E-014 | Cart full-screen/slide-over/permanent panel, checkout pinned action/two-column presentation, and checkout bottom-nav hiding work in actual browser layout.                                           | R     | Cart + checkout                   |
| E-015 | Worker tabs/columns and supported button/swipe/drag inputs update the same order; non-drag keyboard path remains available.                                                                          | R     | Board                             |
| E-016 | Dialog/sheet opening traps focus appropriately, Escape/close policy works, focus returns to trigger, and validation is keyboard/screen-reader reachable.                                             | R     | Each implemented dialog           |
| E-017 | Network delay/failure and retry leave usable screens; no blank page, false checkout success, or lost cart. Unknown URLs and a test-triggered global error offer working recovery.                    | R/H   | Error handling + relevant screens |
| E-018 | Automated accessibility scan on every active Phase 1 screen, important dialog, and conditional error/empty state has no unresolved critical/serious findings. Pair with keyboard flow checks.        | R     | Each screen / 1703                |
| E-019 | Initial customer navigation does not download worker/manager feature code; role entry loads the corresponding lazy chunks. Verify with build stats/network evidence.                                 | R     | Routing / 301, 1802               |
| E-020 | Production-build SPA deep links and reloads work; rehearse customer → worker → manager demo story on the deployed app with known demo data.                                                          | R     | Release candidate / 1902–1903     |

Use separate browser contexts for customer/worker/manager where simultaneous sessions matter. A route interceptor that returns a canned success once is not enough to prove that another session sees a saved mutation; share a deterministic stateful mock server or explicitly coordinate the mock state.

Avoid a full Cartesian product of every test × language × theme × browser × viewport. Run the main flows in one primary browser on PRs; parameterize the responsive/RTL checks and add critical-flow Firefox/WebKit coverage before sign-off. Record a real touch-device pass as well.

### 4.6 Infrastructure and final verification

| ID    | Evidence still required                                                                                                                                                                                               | Ticket         |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| T-001 | Shared render helper provides overridable real router, test QueryClient when adopted, theme/language/translation providers, and user-event. At least one real behavior test adopts it.                                | 601            |
| T-002 | Valid deterministic model factories/fixtures with overrides replace duplicated entity literals; scenario seeds cover workflow stages, all inventory types, low stock, canceled orders, waste, and a snapshot.         | 404, 602       |
| T-003 | Shared setup cleans storage, DOM attributes, fake timers, listeners, mocks, network handlers, and query cache; tests do not depend on execution order.                                                                | 601–602        |
| T-004 | Tracked test-writing guide documents query priority, AAA, boundary mocking, async/fake-clock usage, commands, and a real reference spec; README links it.                                                             | 603            |
| T-005 | Connect coverage enforcement and prove a below-floor fixture/check really fails. Keep a documented source inclusion policy.                                                                                           | 105, 604       |
| T-006 | Install/configure Playwright when implementing E2E; deterministic seed/reset and isolated workers; app/mock startup, useful traces/screenshots on failure, and a documented command.                                  | 17–19 support  |
| T-007 | English/Arabic translation keys and interpolation placeholders match; real-resource smoke tests cover conditional error/empty/toast content and shared widgets. Key parity alone is not proof of translation quality. | 1702           |
| T-008 | Architecture/type/build checks enforce typed contracts, components using the client seam, and workflow behavior reading flags/position. Do not ban legitimate display-color mappings keyed by status.                 | 401–403        |
| T-009 | Commit/CI routing is proven: selected active failures block commits; future TODOs do not; full active regressions/coverage block PRs; focused/skipped active tests cannot hide.                                       | 103, 106, 604  |
| T-010 | Final completion command rejects required planned cases, skipped active cases, missing results, and missing required browser/manual evidence.                                                                         | 1903           |
| Q-001 | Every implemented screen reviewed in RTL for panels/sidebar placement, icons, alignment and asymmetric spacing; fixed issues recorded.                                                                                | 1701           |
| Q-002 | Keyboard-only complete flow per role, screen-reader labels/status announcements, visible focus, and text contrast in both themes. Automated axe is complementary evidence.                                            | 1703           |
| Q-003 | Design-token/style-guide review covers light/dark, typography/font loading, status colors, and base component states. No unit tests for individual CSS variable values.                                               | 201–207        |
| Q-004 | Recorded browser/device matrix includes a real mobile device, tablet, major desktop browsers, and one complete flow per role.                                                                                         | 1801           |
| Q-005 | Deployed Lighthouse/performance audit meets a target documented before measurement; production build budgets/lazy chunks remain valid.                                                                                | 1802           |
| Q-006 | Fresh clone following only README reaches the app/mock and passing test commands; no undocumented install/config steps.                                                                                               | 1803           |
| Q-007 | Structured cross-feature bug bash covers empty checkout, stale/canceled/terminal orders, nonexistent restock targets, and failed mutations; findings resolved or explicitly deferred.                                 | 1901           |
| Q-008 | Preview/production deployment, SPA hosting rewrites, required CI status, branch protection, rehearsed demo and release tag verified deliberately.                                                                     | 107, 1902–1903 |

These Q rows are acceptance evidence, not assertions to fabricate in a unit test. Ordinary commits must not wait for final release QA.

## 5. Corrected recommendation: complete tests upfront, selected before compilation

The requested workflow is **write every Phase 1 test body before implementing the remaining frontend**, then automatically run the relevant tests as each production capability appears. TODO names do not meet that request. The catalog above describes coverage; it is not itself the implementation of those tests.

### 5.1 Store complete tests outside the normal application/test program

Proposed layout:

```text
frontend/
  src/                              # production + existing active specs
  tests/
    phase1/
      unit/cart.add.spec.ts         # full imports, setup, actions, assertions
      unit/cart.quantity.spec.ts
      unit/cart.persistence.spec.ts
      integration/checkout.spec.ts
      e2e/customer-order.spec.ts
    support/                        # real factories, fixtures, helpers
    activation.json                 # dependency / public-contract rules
    activated.json                  # tracked activation history
  .test-generated/                  # ignored generated test configs
scripts/
  run-phase1-tests.mjs
```

The whole `frontend/tests/phase1/` tree remains outside ordinary app/unit TypeScript inclusion and ordinary test discovery. It must not be imported by an always-active barrel or setup file. The wrapper includes only eligible suites in generated configs. Existing active specs continue running normally.

This is **file selection before compilation**, rather than a runtime skip. A dormant file can contain a static import of a future service without breaking the commit build, because that file never enters the compiled program. Dormant tests can still receive syntax/format/lint checks that do not require resolving the unimplemented API. Their production types and runtime behavior can only be validated when the needed contracts exist; the report must distinguish written, dormant, compiled, and passing.

Both selection layers matter: Angular test discovery **and** TypeScript inclusion. Merely adding `test.skip` or a Vitest test-name filter does not prevent missing-import/type errors. Also, the current `tsconfig.app.json` includes `src/**/*.ts`; placing an arbitrary dormant `.ts` file inside `src` can break the production build. A separate directory avoids that trap.

Angular's installed builder supports selecting test entry files and a test tsconfig. Its [testing configuration documentation](https://angular.dev/guide/testing) describes the supported selection options. Keep Angular responsible for compiling Angular tests; do not switch to raw Vitest just to obtain conditional selection.

### 5.2 Define the future public contracts before writing the suite

Full upfront tests need agreed public imports, method/input/output names, entity shapes, response formats, and expected observable behavior. Specify them first, using the existing OpenAPI/ADRs for the network contract where appropriate. This does not require production implementations or fake services that make the assertions pass.

For example, the cart-add suite can already contain a complete test of the agreed API:

```ts
// Illustrative future contract, not a claim about an existing CartService API.
import { TestBed } from '@angular/core/testing';
import { beforeEach, expect, it } from 'vitest';
import { CartService } from '../../../src/app/core/services/cart/cart.service';
import { makeMenuItem } from '../../support/factories/menu-item';

beforeEach(() => {
  localStorage.clear();
  TestBed.configureTestingModule({});
});

it('[U-031] adding two items updates the exact total', () => {
  const cart = TestBed.inject(CartService);
  const item = makeMenuItem({ unitPrice: '10.00' });

  cart.add(item, 2);

  expect(cart.total()).toBe('20.00');
  expect(cart.quantityCount()).toBe(2);
});
```

The file is fully written now. The factory/helper is also written upfront. Production code is later implemented against that agreed public contract. Cart persistence, quantity changes, and undo live in separate complete suites so one missing future operation does not prevent cart-add tests from compiling.

Tests remain independent specifications: do not create mock CartService implementations that reproduce the desired answer, weaken assertions to match incomplete code, or replace test bodies with TODOs. Mock only appropriate external boundaries.

### 5.3 Automatic activation from public capabilities

Use TypeScript AST inspection of source files, without importing/executing the production module, to check an explicit public contract. For example:

```json
{
  "capabilities": {
    "cart.add": {
      "source": "src/app/core/services/cart/cart.service.ts",
      "export": "CartService",
      "publicMembers": ["add", "total", "quantityCount"]
    },
    "cart.quantity": {
      "source": "src/app/core/services/cart/cart.service.ts",
      "export": "CartService",
      "publicMembers": ["setQuantity", "total", "quantityCount"]
    }
  },
  "suites": [
    {
      "file": "tests/phase1/unit/cart.add.spec.ts",
      "requires": ["cart.add"]
    },
    {
      "file": "tests/phase1/unit/cart.quantity.spec.ts",
      "requires": ["cart.quantity"]
    },
    {
      "file": "tests/phase1/integration/checkout.spec.ts",
      "requires": ["cart.read", "cart.clear", "orders.create", "checkout.submit"]
    }
  ]
}
```

These names are proposed contracts. The final manifest must describe every production symbol needed to compile each suite, including fixtures/helpers that import production models. Split suites when one feature needs methods that another feature does not yet have.

Behavior:

1. No CartService or no required members: the add suite remains dormant and is not compiled.
2. `add`, `total`, and `quantityCount` appear: the wrapper automatically includes the already-written add suite.
3. Incomplete/wrong method bodies: its real assertions fail and block the commit, exactly as intended for work being delivered.
4. Missing `setQuantity`: quantity-adjustment tests remain dormant; adding cart items can still be finished and committed independently.
5. Integration/E2E suites activate when all of their registered prerequisite capabilities appear.

Member detection determines **when testing starts**, not whether implementation is correct. Correctness comes from the assertions. The runner must never run all tests, catch failures, and classify failures as 'not implemented'.

### 5.4 Existing components need a more precise readiness signal

Checking only file/class/selector existence is unsuitable here: most screen files/classes already exist as blank placeholders. For services, methods and public read APIs often provide a useful automatic trigger. For UI-only behavior, there may be no new TypeScript symbol at all.

Use either a meaningful agreed UI contract or a small explicit per-behavior source marker:

```ts
// @phase1-start menu.search
```

The marker means 'include the already-written menu-search tests from now on'. It does not mean they pass. It activates only this behavior, not every menu-screen requirement. Nothing in the test body is commented/uncommented, and the wrapper handles all dependent suite selection.

This is the honest limit of automation: a tool cannot reliably infer that arbitrary template code now implements a specific product requirement. A hybrid of automatic public-contract detection and explicit UI-behavior markers is more dependable than detecting nonempty method bodies or searching for placeholder text.

If maximum simplicity is preferred, use only these capability markers or a small central capability manifest. The activation decision then takes one deliberate line, while compilation exclusion, dependency selection, reporting, and regression enforcement remain automatic.

### 5.5 Activation must be permanent

Once a suite activates, add it to a tracked activation lock automatically. A later removal/rename of a required symbol must produce a regression failure, not quietly return its tests to dormancy.

The proposed pre-commit wrapper can update and stage only this known generated lock file along with the source/test changes. For a read-only/local run, show newly eligible suites without staging. CI verifies that eligible suites are recorded and that the tracked lock has not been reduced against its base revision. Any deliberate deactivation requires an explicit scope change in review.

Run all previously activated relevant suites, not merely suites whose source was first discovered during the current command. Keep existing passing specs active from day one.

## 6. Daily workflow and required gates

### 6.1 Commands the wrapper should provide

These are proposed commands to implement, not commands that currently exist:

```powershell
# Lists full written suites as dormant, eligible, active, passed, or failed.
npm run phase1:status

# Force one dormant suite into a generated test program for the red step.
npm run phase1:test -- --slice cart.add

# Commit path: existing tests plus automatically activated suites.
npm run test:commit

# CI path: all activated suites, coverage, active browser journeys.
npm run test:ci

# Final milestone: reject any in-scope dormant or failing requirement.
npm run phase1:verify
```

If the target module does not exist, a forced run can fail at import/type resolution; once its agreed public shell exists, run again to observe the meaningful behavioral failure. Forcing a local suite does not permanently activate it; delivery/activation records control the commit gate.

### 6.2 Expected behavior for gradual work

| Current work                                                   | Pre-commit result                                                                   |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| All Phase 1 tests are written; most production features absent | Dormant files remain uncompiled; existing active tests still run.                   |
| Implement only cart add/read totals                            | Add suite activates automatically; persistence/undo/checkout remain dormant.        |
| Add implementation has a total-calculation bug                 | Active add assertions fail and block the commit.                                    |
| Correct the total implementation                               | Add suite passes; commit can proceed without finishing the cart feature.            |
| Implement checkout plus its prerequisites                      | Complete checkout integration suite automatically joins the active set.             |
| Delete a previously delivered method                           | Activation lock keeps its suite active; compile/test failure blocks the regression. |
| Claim Phase 1 finished with dormant required suites            | Milestone command fails, even though ordinary incremental commits were allowed.     |

The TDD loop is: write every test now; later select one existing suite, see it fail, implement that small capability, and commit when its newly active tests and all relevant existing regressions pass.

### 6.3 Hook, CI, coverage, and E2E

- Preserve staged lint/format and existing backend checks.
- Replace the frontend hook's direct all-source coverage command with the wrapper. At this repository's size, first run the full **active** fast suite on frontend-affecting commits, without coverage; add conservative staged selection only if needed later.
- Generate Angular test entry lists and a matching TypeScript program containing existing specs plus activated upfront specs. Keep unrelated dormant specs outside both.
- Normal CI checks every activated suite and coverage for activated production scope. Full upfront tests outside compilation must not require all future source to exist or be covered.
- Connect the existing disconnected coverage floor, and verify active source cannot disappear from the report. New code within an active capability must still be measured.
- Keep complete Playwright journeys in the upfront suite. Select active test files from the same manifest in the Playwright config before loading them; use a separate E2E tsconfig and deterministic mock-backed app startup. Do not require Postgres for ordinary frontend commits.
- An integration/E2E suite activates only after all its dependencies are available. Add a release gate so these dependencies cannot stay dormant forever while Phase 1 is called finished.
- If staged-file targeting is added, shared code/routes/translations/configuration or uncertain impact falls back to the full active suite. Deletions and renamed symbols must not suppress locked suites.
- Prove the mechanism itself: a dormant spec with a missing production import does not break normal tests/build; activating it makes it enter compilation; a failed assertion propagates failure; removing its target after activation does not deactivate it.

## 7. Implementation order matching the clarified request

1. Resolve the contract/ownership choices in section 3 and specify the future public APIs and expected user-visible behavior.
2. Write the shared fixtures, network handlers, test helpers, and the activation wrapper with its compiler-exclusion/regression checks.
3. Write **all remaining Phase 1 unit, component, integration, and browser test bodies upfront**, grouped into small independently activatable behavior suites. Use the catalog to check completeness. Mark manual QA requirements as manual evidence, not executable tests.
4. Validate test syntax, fixture integrity, discovery/activation metadata, and any portions that can compile against existing contracts; report unresolved production dependencies as dormant. Full dormant suites cannot yet be claimed runtime-verified.
5. Wire hook/CI commands to run existing and activated suites. Keep the complete future suites stored in version control.
6. Begin production implementation a small capability at a time. Its tests are already written; the wrapper selects them when their public contract/marker appears.
7. At final Phase 1 sign-off, require every in-scope suite activated and passing, plus the manual/browser/deployment evidence from the catalog.

This audit documents the corrected architecture; it does not claim that the full upfront test files or activation runner have already been implemented.
