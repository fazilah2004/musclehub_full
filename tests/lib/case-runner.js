'use strict';

const { performance } = require('perf_hooks');

/**
 * Executes an array of test case definitions sequentially or with custom batching.
 * Each test case returns either:
 *   - undefined / void  -> passed
 *   - string            -> passed with message
 *   - { status, message, details, severity, metrics }
 */
async function runCases(cases, context, options = {}) {
  const results = [];
  const label = options.label || 'TEST';
  const progressEvery = options.progressEvery || 50;

  for (let i = 0; i < cases.length; i++) {
    const tc = cases[i];
    const t0 = performance.now();
    let entry;

    try {
      const outcome = await tc.fn(context);
      const durationMs = performance.now() - t0;

      if (outcome && typeof outcome === 'object') {
        entry = {
          id: tc.id,
          category: tc.category,
          name: tc.name,
          status: outcome.status || 'passed',
          durationMs,
          message: outcome.message || 'OK',
          details: outcome.details || '',
          severity: outcome.severity || tc.severity || '',
          metrics: outcome.metrics || null,
        };
      } else {
        entry = {
          id: tc.id,
          category: tc.category,
          name: tc.name,
          status: 'passed',
          durationMs,
          message: typeof outcome === 'string' ? outcome : 'OK',
          details: '',
          severity: tc.severity || '',
          metrics: null,
        };
      }
    } catch (err) {
      const durationMs = performance.now() - t0;
      entry = {
        id: tc.id,
        category: tc.category,
        name: tc.name,
        status: 'failed',
        durationMs,
        message: err && err.message ? err.message : String(err),
        details: err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : '',
        severity: tc.severity || '',
        metrics: null,
      };
    }

    results.push(entry);

    if ((i + 1) % progressEvery === 0 || i === cases.length - 1) {
      const pass = results.filter((r) => r.status === 'passed').length;
      const warn = results.filter((r) => r.status === 'warning').length;
      const fail = results.filter((r) => r.status === 'failed').length;
      console.log(`[${label}] ${i + 1}/${cases.length} done (pass=${pass}, warn=${warn}, fail=${fail})`);
    }
  }

  return results;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

module.exports = {
  runCases,
  assert,
};
