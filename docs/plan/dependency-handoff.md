Next step: Review the status of dependency PRs #30 through #37 against main
before closing any that remain open. This upgrade left the PRs untouched.

## Firebase Admin upgraded on main · #31

- Before upgrading, both 12.7.0 and 13.8.0 passed the same Auth and Firestore
  emulator check. Run `npm run test:admin` with the Firebase CLI and Java on
  PATH (tested with CLI 15.0.0 and JDK 21). The script requires the demo
  project and local emulator hosts. It checks password sign-in, custom claims,
  token verification, a batched Admin write with a server timestamp, an owner
  read, a denied anonymous read and rejection of a disabled account's token.
  The installed 13.8.0 passed again. No live Firebase calls or browser E2E.
- The lock uses @firebase/database-types 1.0.22 and @firebase/util 1.15.3
  with no permanent override. Recheck engine ranges on lock refresh as
  described below. LEGAL.txt matches all 269 production versions, with the
  BSD option for node-forge. npm warned that node-domexception 1.0.0 is
  deprecated.
- On Node 22.18.0 and npm 11.5.2, the offline install and a clean npm ci
  passed with strict engines and lifecycle scripts disabled. All locked
  engine ranges accept Node 20.19.0 by metadata. CI passed 4,407 tests in
  123 suites with unchanged coverage. CSS verification, targeted ESLint
  and checks for missing or nonlocal emulator settings passed.

## Jest and its environment upgraded together · #30

- 860e1f1c3 made page reloads injectable in UserDashboard and EditEntityModal.
  Successful sign-in reloads once, rejected sign-in stays on the page and the
  edit modal waits one second after saving. Browser tests keep the real Location
  and use history.replaceState for query parameters and resets. On Jest 29.7.0,
  523 tests passed across eight focused suites including the three below.
- Jest and jest-environment-jsdom are both locked to 30.3.0. npm ls verified
  that the environment uses jsdom 26.1.0 and direct jsdom stays at 29.1.1.
  The first run passed but logged 60 navigation errors from Object.assign in
  entity-card-quick-view.test.js. Removing its redundant Location assignment
  eliminated all 60. The remaining jsdom diagnostics concern canvas getContext
  (twice) and pseudo-element getComputedStyle (once).
- On Node 22.18.0 and npm 11.5.2, strict npm install and offline npm ci
  --dry-run passed with lifecycle scripts disabled. All locked engine ranges
  accept Node 20.19.0. npm run test:ci passed 4,407 tests in 123 suites with
  unchanged thresholds (59.35% statements, 48.37% branches, 58.95% functions,
  60.77% lines). CSS bundle verification and targeted ESLint checks passed.
  No browser E2E or emulator runs. No dependency PRs closed.
- LEGAL.txt still covers all 254 production versions. Added dev versions use
  permissive licenses. npm warned that glob 10.5.0 is deprecated. Jest's
  reporters, config and runtime each request ^10.5.0. No override was added.

## Direct jsdom upgrade on main · #33

- Updated the direct dev dependency to ^29.1.1 and locked 29.1.1. Verified with
  npm ls that jest-environment-jsdom 29.7.0 still uses jsdom 20.0.3. No production
  package versions changed. LEGAL.txt still covers all 254 versions.
- __tests__/scripts/grid-submission.test.js runs the real integrator in native
  Node so its ESM imports work independently of Jest 29. It checks serialized
  markup for a new grid and one with an ID and existing card assets.
- The first CI run exposed a shared clock mock. Node suites overwrote
  perf_hooks.performance.now, leaving 11 benchmark timings as NaN. d409969ca
  limits that mock to browser tests. The Node regression test failed before the
  fix and passed alongside the benchmarks, grid tests and lock checks afterward.
- On Node 22.18.0 and npm 11.5.2, offline npm ci --dry-run --engine-strict
  and npm install --engine-strict passed with lifecycle scripts disabled.
  npm run test:ci passed 4,406 tests in 123 suites with coverage thresholds.
  CSS bundle verification passed. ESLint 10 passed both new tests with explicit
  rules and found 388 warnings, no errors in unchanged js/ sources.
  Browser E2E was not run. No dependency PRs were closed.

## Major version review on 216c15323

Reviewed each PR separately with npm 11.5.2 and Node 22.18.0. All three PRs
change only package.json. Each needs a fresh lockfile against main before npm ci.
Candidate installs used temporary copies of the manifests and disabled lifecycle
scripts. No dependency changes landed in this review. The three affected Jest
suites plus the lock and notice checks passed on main (221 tests).

### #33 · Direct jsdom 27.4.0 to 29.1.1 · Pre-upgrade checks

- The candidate passed an offline `npm ci --dry-run --engine-strict`. The
  supported Node range is `^20.19.0 || ^22.13.0 || >=24.0.0`. The manual
  workflows request Node 20. Use at least 20.19 on that line.
- Compared both versions on the union of tracked HTML in mythos/celtic,
  FIREBASE/mythos/celtic and mythos/*/deities/index.html. The Celtic audit
  selectors returned identical links, styles, scripts and theme picker results
  across 43 pages. TemplateValidator.validateTemplate returned identical
  diagnostics across 61 pages. GridSubmissionIntegrator.addSubmissionCard
  produced byte-identical output across 19 indexes (18 transformed, one
  unchanged because it lacked a grid). No HTML was written.
- [jsdom 29 changes](https://github.com/jsdom/jsdom/releases/tag/29.0.0)

### #30 · Jest environment 29.7.0 to 30.3.0 · Pre-upgrade findings

The PR's environment with Jest 29.7.0 and a matching Jest 30.3.0 pair each
passed 118 of 121 suites. One assertion failed and two suites could not load.
Both candidates use jsdom 26.1.0. Changing the direct jsdom version cannot
fix these failures. [Jest 30 migration guide](https://jestjs.io/docs/upgrading-to-jest30)

The original blockers were __tests__/components/user-dashboard.test.js,
__tests__/components/edit-entity-modal.test.js and
__tests__/corpus-search/corpus-explorer-url-params.test.js. All three now pass.

### #31 · Firebase Admin 12.7.0 to 13.8.0 · Pre-upgrade findings

- A fresh 13.8.0 resolution selected @firebase/database-types 1.0.23, which
  requires @firebase/util 1.15.4. That package requires Node >=24.12.0.
  Strict installs fail on the local runtime and the workflows' Node 20.
- Reproduced a compatible tree starting from the main lock. Temporarily set
  `overrides.firebase-admin` to `{"@firebase/database-types":"1.0.22"}` before
  resolving `firebase-admin@13.8.0` with npm install --package-lock-only.
  Remove the temporary override and keep the resulting lock. A clean
  `npm ci --engine-strict --ignore-scripts` then passed on Node 22.18.0.
  The selected util 1.15.3 also supports Node 20.19 by engine metadata.
  Recheck on any lock refresh. Update LEGAL.txt for 269 production versions
  in this trial (32 added, 17 removed). Retain the BSD option for node-forge.
- Both SDKs passed offline checks for credential construction with a generated
  test key, application default credentials construction, app lifecycle, Auth
  access, Firestore references, batch staging and server timestamps. No live
  token exchange, reads or writes. No removed messaging calls found.
  The authenticated emulator checks are recorded above.
  [Admin SDK release notes](https://firebase.google.com/support/release-notes/admin/node)

## Other PRs

- #32 and #34 are covered on main by @sentry/browser 10.51.0 and cheerio 1.2.0.
  The manifest and npm lockfile move together. LEGAL.txt covers the 254 distinct
  production npm package versions. The lockfile test checks both dependency lists
  and the production notice inventory.
- #35, #36 and #37 already have their workflow updates in fa7b8001a,
  7e88c174e and 09e79cacb. Verified all uses of the three actions are v7.
  These five PRs are redundant and can be closed. All eight were still open
  at review time. No GitHub state was changed by the review.
- All 64 failed jobs on #30 through #37 stopped at setup-node before tests.
  The PR runs predate the tracked lockfile (67ddbbe68). Workflows remain manual.

## Previous checks on Node 22.18.0 at 216c15323

npm ci --dry-run validated the lockfile. After npm install --ignore-scripts,
npm run test:ci passed 4,403 tests in 121 suites. The CSS bundle check passed.
ESLint 10 found 388 warnings and no errors in unchanged js/ sources. The new
test passed an explicit lint check. Cheerio parsed links and decoded entities.
The Sentry smoke check covered SDK exports only. Browser E2E was not run.

## Follow-up

- Both Sentry 10.32.1 and 10.51.0 lack Replay, routingInstrumentation and
  startTransaction. Review js/error-monitoring.js and js/utils/performance-monitoring.js
  before enabling that monitoring path. No SDK migration was attempted here.
- Existing dev dependencies include LGPL libvips, MPL axe-core and GPL pngquant-bin.
  These are outside the production inventory and unchanged by these upgrades.
