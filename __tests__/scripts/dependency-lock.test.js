/** @jest-environment node */

const fs = require('node:fs');
const path = require('node:path');
const manifest = require('../../package.json');
const lock = require('../../package-lock.json');

// setup-node reads the root lockfile before npm ci can install dependencies.
test('the root lockfile follows both dependency lists', () => {
  const root = lock.packages[''];
  expect(root.dependencies).toEqual(manifest.dependencies);
  expect(root.devDependencies).toEqual(manifest.devDependencies);
});

// A transitive upgrade can change the notices even when package.json is unchanged.
test('production dependency versions have entries in LEGAL.txt', () => {
  const notices = fs.readFileSync(path.resolve(__dirname, '../../LEGAL.txt'), 'utf8');
  const lines = new Set(notices.split(/\r?\n/));
  const missing = new Set();

  for (const [location, pkg] of Object.entries(lock.packages)) {
    if (!location || pkg.dev) continue;
    const name = pkg.name || location.split('node_modules/').pop();
    const entry = name + '@' + pkg.version;
    if (!lines.has(entry)) missing.add(entry);
  }

  expect([...missing]).toEqual([]);
});
