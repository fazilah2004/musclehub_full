'use strict';

const { spawnSync } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const requested = args.filter((a) => !a.startsWith('--'));
const skipAppium = args.includes('--skip-appium');
const suites = requested.length > 0 ? requested : ['selenium', 'appium', 'load', 'security'].filter((s) => !(skipAppium && s === 'appium'));

console.log(`[RUN-ALL] Running suites: ${suites.join(', ')}`);
let anyFailed = false;

for (const s of suites) {
  const script = path.join(__dirname, s, 'run.js');
  console.log(`\n========== ${s.toUpperCase()} ==========`);
  const res = spawnSync(process.execPath, [script], { stdio: 'inherit', env: process.env });
  if (res.status !== 0) {
    console.warn(`[RUN-ALL] Suite "${s}" exited with code ${res.status}`);
    anyFailed = true;
  }
}

console.log('\n========== GENERATING MASTER REPORT ==========');
spawnSync(process.execPath, [path.join(__dirname, 'scripts', 'generate-master-report.js')], {
  stdio: 'inherit',
  env: process.env,
});

if (anyFailed) {
  process.exitCode = 1;
}
