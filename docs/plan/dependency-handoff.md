Next step: Review EyesOfAzrael #30, #31 and #33 separately before upgrading major versions.

## Dependency review

- #32 and #34 are covered on main by @sentry/browser 10.51.0 and cheerio 1.2.0.
  The manifest and npm lockfile move together. LEGAL.txt covers the 254 distinct
  production npm package versions. The lockfile test checks both dependency lists
  and the production notice inventory.
- #35, #36 and #37 already have their workflow updates in fa7b8001a,
  7e88c174e and 09e79cacb. Review these and #32 and #34 for closure.
- All 64 failed jobs on #30 through #37 stopped at setup-node before tests.
  The PR runs predate the tracked lockfile (67ddbbe68). Workflows remain manual.

## Checks on Node 22.18.0

npm ci --dry-run validated the lockfile. After npm install --ignore-scripts,
npm run test:ci passed 4,403 tests in 121 suites. The CSS bundle check passed.
ESLint 10 found 388 warnings and no errors in unchanged js/ sources. The new
test passed an explicit lint check. Cheerio parsed links and decoded entities.
The Sentry smoke check covered SDK exports only. Browser E2E was not run.

## Follow-up

- #30 pairs Jest environment 30 with Jest 29. Plan a matching Jest upgrade.
- #31 needs a Firebase Admin compatibility check before the 12 to 13 upgrade.
- #33 requires Node ^20.19.0, ^22.13.0 or >=24. Check DOM behavior separately.
- Both Sentry 10.32.1 and 10.51.0 lack Replay, routingInstrumentation and
  startTransaction. Review js/error-monitoring.js and js/utils/performance-monitoring.js
  before enabling that monitoring path. No SDK migration was attempted here.
- Existing dev dependencies include LGPL libvips, MPL axe-core and GPL pngquant-bin.
  These are outside the production inventory and unchanged by these upgrades.
