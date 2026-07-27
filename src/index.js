#!/usr/bin/env node

'use strict';

const { runTui } = require('./tui');

async function main() {
  await runTui({ input: process.stdin, output: process.stdout });
}

main().catch((error) => {
  console.error('Ocurrió un error inesperado:', error.message);
  process.exitCode = 1;
});