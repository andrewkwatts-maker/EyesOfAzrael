/** @jest-environment node */

const { performance } = require('node:perf_hooks');

// A shared clock mock leaks into later benchmark suites on the same Jest worker.
test('Node suites leave the native performance clock intact', () => {
  expect(jest.isMockFunction(performance.now)).toBe(false);
  expect(Number.isFinite(performance.now())).toBe(true);
});
