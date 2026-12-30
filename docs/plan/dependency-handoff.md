Next step: Upgrade the direct dev dependency jsdom to ^29.1.1 on main with its lockfile and a regression test for grid serialization. Keep Jest's environment separate.

## Major version review on 216c15323

Reviewed each PR separately with npm 11.5.2 and Node 22.18.0. All three PRs
change only package.json. Each needs a fresh lockfile against main before npm ci.
Candidate installs used temporary copies of the manifests and disabled lifecycle
scripts. No dependency changes landed in this review. The three affected Jest
suites plus the lock and notice checks passed on main (221 tests).

### #33 · Direct jsdom 27.4.0 to 29.1.1 · Ready to upgrade separately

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
- Jest 29 still uses its own jsdom 20.0.3. Test the scripts directly in a Node
  test environment. Check the generated grid ID, CSS link, deferred script and
  initialization, including a page with existing assets. Run the full CI suite,
  check production notices (254 versions unchanged in the trial), then commit
  and push just this upgrade. [jsdom 29 changes](https://github.com/jsdom/jsdom/releases/tag/29.0.0)

### #30 · Jest environment 29.7.0 to 30.3.0 · Blocked by Location mocks

The PR's environment with Jest 29.7.0 and a matching Jest 30.3.0 pair each
passed 118 of 121 suites. One assertion failed and two suites could not load.
Both candidates use jsdom 26.1.0. Changing the direct jsdom version cannot
fix these failures. [Jest 30 migration guide](https://jestjs.io/docs/upgrading-to-jest30)

- __tests__/components/user-dashboard.test.js:1377 replaces window.location.
  The reload assertion at line 1381 receives the real function.
- __tests__/components/edit-entity-modal.test.js:755 spies on read-only reload.
  Test both components through a mockable reload function, retaining assertions
  that successful actions trigger it. The calls are at js/components/user-dashboard.js:1079
  and js/components/edit-entity-modal.js:566.
- __tests__/corpus-search/corpus-explorer-url-params.test.js:30 redefines
  location. Use history.replaceState with same-origin paths to set and clear
  queries. Review __tests__/setup.js:140 and 206–208 for the same assumption.
- Run those suites on 29 first, then upgrade Jest and its environment together
  and run npm run test:ci with the existing coverage thresholds.

### #31 · Firebase Admin 12.7.0 to 13.8.0 · Use a compatible lock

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
  Check authenticated behavior in an emulator before landing the change.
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
