'use strict';

const http = require('http');
const { WEB_BASE_URL, API_BASE_URL, REPORTS_DIR, QA_USER } = require('../config/env');
const { runCases } = require('../lib/case-runner');
const { writeSuiteReport } = require('../lib/reporter');
const { buildLoadCases } = require('./suite-cases');

async function probe(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function main() {
  const startedAt = Date.now();
  const webUp = await probe(WEB_BASE_URL);
  const apiUp = await probe(`${API_BASE_URL}/login.php`);
  console.log(`[LOAD] Web up: ${webUp} (${WEB_BASE_URL}) | API up: ${apiUp} (${API_BASE_URL})`);

  const keepAliveAgent = new http.Agent({ keepAlive: true, maxSockets: 64 });
  const ctx = {
    webBaseUrl: WEB_BASE_URL,
    apiBaseUrl: API_BASE_URL,
    webUp,
    apiUp,
    qaUser: QA_USER,
    keepAliveAgent,
  };

  let results = [];
  try {
    const cases = buildLoadCases();
    console.log(`[LOAD] Executing ${cases.length} load & performance test cases...`);
    results = await runCases(cases, ctx, { label: 'LOAD', progressEvery: 50 });
  } finally {
    keepAliveAgent.destroy();
  }

  const finishedAt = Date.now();
  const { report, outDir } = writeSuiteReport(
    REPORTS_DIR,
    'load',
    'Load & Performance Suite (400 Tests)',
    startedAt,
    finishedAt,
    results,
    { webBaseUrl: WEB_BASE_URL, apiBaseUrl: API_BASE_URL, webUp, apiUp }
  );

  console.log(`[LOAD] Done -> ${outDir}`);
  console.log(`[LOAD] Summary: ${JSON.stringify(report.summary)}`);
  if (report.summary.failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[LOAD] Fatal error:', err);
  process.exit(1);
});
