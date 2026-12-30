/** @jest-environment node */

const { execFileSync } = require('node:child_process');
const path = require('node:path');

// Use Node's native loader for the direct jsdom dependency and its ESM imports.
function integrate(html) {
  const source = `
    const GridSubmissionIntegrator = require('./scripts/add-submission-cards-to-grids');
    const grid = new GridSubmissionIntegrator();
    process.stdout.write(grid.addSubmissionCard(process.argv[1], 'greek', 'deities'));
  `;
  return execFileSync(process.execPath, ['-e', source, html], {
    cwd: path.resolve(__dirname, '../..'),
    encoding: 'utf8',
    timeout: 30000
  });
}

// Check that the serialized page initializes the card once on the intended grid.
function expectInitialization(html, gridId) {
  expect(html.match(/window\.renderAddEntityCard\(\{/g)).toHaveLength(1);
  expect(html).toContain("document.addEventListener('DOMContentLoaded'");
  expect(html).toContain("containerId: '" + gridId + "'");
  expect(html).toContain("entityType: 'deity'");
  expect(html).toContain("mythology: 'greek'");
}

test('adds the grid ID, stylesheet, deferred script and card initialization', () => {
  const html = integrate('<!doctype html><section class="deities-grid">' +
    '<article>Zeus &amp; Hera</article></section>');

  expect(html).toContain('<section class="deities-grid" id="deities-grid">');
  expect(html).toContain('<article>Zeus &amp; Hera</article>');
  expect(html).toContain('<link rel="stylesheet" href="../../../css/add-entity-card.css">');
  expect(html).toContain('<script defer="" src="../../../js/components/add-entity-card.js"></script>');
  expectInitialization(html, 'deities-grid');
});

test('keeps an existing grid ID and reuses both assets without duplicates', () => {
  const html = integrate('<link rel="stylesheet" href="/css/add-entity-card.css">' +
    '<section id="greek-pantheon" class="deities-grid"></section>' +
    '<script defer src="/js/components/add-entity-card.js"></script>');

  expect(html).toContain('<section id="greek-pantheon" class="deities-grid">');
  expect(html).toContain('href="/css/add-entity-card.css"');
  expect(html).toContain('src="/js/components/add-entity-card.js"');
  expect(html.match(/add-entity-card\.css/g)).toHaveLength(1);
  expect(html.match(/add-entity-card\.js/g)).toHaveLength(1);
  expectInitialization(html, 'greek-pantheon');
});
