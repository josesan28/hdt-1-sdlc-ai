const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { resolve } = require('node:path');

const packageJson = require('../../package.json');

test('el proyecto expone un punto de entrada ejecutable', () => {
  assert.equal(packageJson.main, 'src/index.js');
  assert.equal(packageJson.bin, 'src/index.js');
  assert.equal(existsSync(resolve(__dirname, '../../src/index.js')), true);
});

test('el proyecto incluye scripts reproducibles para CI y CD', () => {
  assert.equal(packageJson.scripts.test, 'node --test');
  assert.match(packageJson.scripts['test:coverage'], /c8 --all/);
  assert.match(
    packageJson.scripts['test:coverage'],
    /--include="src\/\*\*\/\*\.js"/,
  );
  assert.match(packageJson.scripts['test:coverage'], /--lines=80/);
  assert.equal(
    packageJson.scripts.build,
    'pkg . --targets node20-linux-x64 --output dist/hdt-1-sdlc-ai',
  );
  assert.match(packageJson.devDependencies['@yao-pkg/pkg'], /^\d+\.\d+\.\d+$/);
  assert.match(packageJson.devDependencies.c8, /^\d+\.\d+\.\d+$/);
});
