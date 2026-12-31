'use strict';

const { WEB_BASE_URL, API_BASE_URL, REPORTS_DIR, SECURITY_STRICT } = require('../config/env');
const { runCases } = require('../lib/case-runner');
const { writeSuiteReport } = require('../lib/reporter');
const { buildSecurityCases } = require('./suite-cases');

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
  console.log(`[SECURITY] Web up: ${webUp} (${WEB_BASE_URL}) | API up: ${apiUp} (${API_BASE_URL}) | Strict: ${SECURITY_STRICT}`);

  const ctx = {
    webBaseUrl: WEB_BASE_URL,
    apiBaseUrl: API_BASE_URL,
    webUp,
    apiUp,
  };

  const cases = buildSecurityCases();
  console.log(`[SECURITY] Executing ${cases.length} security test cases (DAST + SAST)...`);
  const results = await runCases(cases, ctx, { label: 'SECURITY', progressEvery: 50 });

  const finishedAt = Date.now();
  const { report, outDir } = writeSuiteReport(
    REPORTS_DIR,
    'security',
    'Security QA Suite — DAST & SAST (400 Tests)',
    startedAt,
    finishedAt,
    results,
    { webBaseUrl: WEB_BASE_URL, apiBaseUrl: API_BASE_URL, webUp, apiUp, strictMode: SECURITY_STRICT }
  );

  console.log(`[SECURITY] Done -> ${outDir}`);
  console.log(`[SECURITY] Summary: ${JSON.stringify(report.summary)}`);
  if (report.summary.failed > 0 || (SECURITY_STRICT && report.summary.warning > 0)) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[SECURITY] Fatal error:', err);
  process.exit(1);
});
