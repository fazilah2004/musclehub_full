'use strict';

const http = require('http');
const https = require('https');
const { performance } = require('perf_hooks');
const { assert } = require('../lib/case-runner');

const SPA_ROUTES = [
  '/', '/login', '/signup', '/forgot-password', '/dashboard',
  '/profile', '/subscription', '/bmi', '/equipment-ai', '/workouts',
  '/workout-creator', '/workouts/day1', '/workouts/day2/overview',
  '/workouts/day3/session', '/workouts/day4/exercise-timer',
  '/workouts/day5/rest-timer', '/workouts/day6/complete',
  '/history', '/beginner-guide', '/beginner-guide/confidence',
];

function singleRequest(urlStr, opts = {}) {
  return new Promise((resolve) => {
    const u = new URL(urlStr);
    const mod = u.protocol === 'https:' ? https : http;
    const t0 = performance.now();
    const req = mod.request(
      {
        hostname: u.hostname,
        port: u.port || (u.protocol === 'https:' ? 443 : 80),
        path: u.pathname + u.search,
        method: opts.method || 'GET',
        headers: opts.headers || {},
        agent: opts.agent,
        timeout: opts.timeout || 8000,
      },
      (res) => {
        let bytes = 0;
        let body = '';
        res.on('data', (chunk) => {
          bytes += chunk.length;
          if (body.length < 2048) body += chunk.toString('utf8');
        });
        res.on('end', () => {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 500,
            status: res.statusCode,
            ms: performance.now() - t0,
            bytes,
            body,
            error: null,
          });
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Request timeout'));
    });
    req.on('error', (err) => {
      resolve({
        ok: false,
        status: 0,
        ms: performance.now() - t0,
        bytes: 0,
        body: '',
        error: err.message,
      });
    });
    if (opts.body !== undefined) {
      req.write(opts.body);
    }
    req.end();
  });
}

function pct(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function runWave(urlStr, concurrency, totalRequests, opts = {}) {
  let completed = 0;
  let nextIdx = 0;
  const results = [];
  const t0 = performance.now();

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= totalRequests) return;
      const r = await singleRequest(urlStr, opts);
      results.push(r);
      completed += 1;
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, totalRequests) }, () => worker());
  await Promise.all(workers);
  const wallMs = performance.now() - t0;

  const times = results.map((r) => r.ms).sort((a, b) => a - b);
  const errors = results.filter((r) => !r.ok || r.status >= 500 || r.status === 0);
  const avg = times.reduce((a, b) => a + b, 0) / (times.length || 1);
  const rps = wallMs > 0 ? (completed / (wallMs / 1000)) : 0;

  return {
    total: totalRequests,
    errors: errors.length,
    avgMs: Number(avg.toFixed(1)),
    p50Ms: Number(pct(times, 50).toFixed(1)),
    p95Ms: Number(pct(times, 95).toFixed(1)),
    p99Ms: Number(pct(times, 99).toFixed(1)),
    maxMs: Number((times[times.length - 1] || 0).toFixed(1)),
    rps: Number(rps.toFixed(1)),
    statuses: results.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {}),
  };
}

function formatMetrics(m) {
  return `p50=${m.p50Ms}ms p95=${m.p95Ms}ms max=${m.maxMs}ms rps=${m.rps} err=${m.errors}/${m.total}`;
}

function buildLoadCases() {
  const cases = [];
  let seq = 0;
  const add = (category, name, fn) => {
    seq += 1;
    cases.push({
      id: `LOAD-${String(seq).padStart(3, '0')}`,
      category,
      name,
      fn,
    });
  };

  // =========================================================================
  // 1. Web SPA Route Latency (100 cases: 20 routes x 5 concurrency tiers)
  // =========================================================================
  const spaTiers = [
    [1, 1, 1500],
    [5, 5, 2000],
    [10, 10, 2500],
    [20, 20, 3500],
    [30, 30, 4500],
  ];
  for (const route of SPA_ROUTES) {
    for (const [conc, total, slaMs] of spaTiers) {
      add('SPA Load', `GET ${route} (c=${conc}, n=${total}) p95 < ${slaMs}ms`, async (ctx) => {
        if (!ctx.webUp) {
          return { status: 'skipped', message: `Web server unavailable at ${ctx.webBaseUrl}` };
        }
        const m = await runWave(`${ctx.webBaseUrl}${route}`, conc, total, { agent: ctx.keepAliveAgent });
        assert(m.errors === 0, `Errors ${m.errors}/${m.total} statuses=${JSON.stringify(m.statuses)}`);
        assert(m.p95Ms < slaMs, `SLA breach: p95=${m.p95Ms}ms >= ${slaMs}ms`);
        return { status: 'passed', message: formatMetrics(m), metrics: m };
      });
    }
  }

  // =========================================================================
  // 2. PHP Auth & Profile API Concurrency (120 cases)
  // =========================================================================
  const apiScenarios = [
    { label: 'login valid creds', path: 'login.php', method: 'POST', body: (ctx) => ({ email: ctx.qaUser.email, password: ctx.qaUser.password }) },
    { label: 'login wrong password', path: 'login.php', method: 'POST', body: () => ({ email: 'nobody@gmail.com', password: 'WrongPassword1' }) },
    { label: 'login non-gmail reject', path: 'login.php', method: 'POST', body: () => ({ email: 'user@yahoo.com', password: 'Password1' }) },
    { label: 'login empty body', path: 'login.php', method: 'POST', body: () => ({}) },
    { label: 'signup non-gmail reject', path: 'signup.php', method: 'POST', body: () => ({ username: 'loadu', email: 'u@yahoo.com', password: 'Password1' }) },
    { label: 'signup weak password', path: 'signup.php', method: 'POST', body: () => ({ username: 'loadu', email: 'u@gmail.com', password: '123' }) },
    { label: 'signup empty fields', path: 'signup.php', method: 'POST', body: () => ({}) },
    { label: 'signup duplicate check', path: 'signup.php', method: 'POST', body: (ctx) => ({ username: ctx.qaUser.username, email: ctx.qaUser.email, password: 'Password1' }) },
    { label: 'reset non-gmail reject', path: 'reset_password.php', method: 'POST', body: () => ({ email: 'x@yahoo.com', new_password: 'Password1', confirm_password: 'Password1' }) },
    { label: 'reset password mismatch', path: 'reset_password.php', method: 'POST', body: () => ({ email: 'x@gmail.com', new_password: 'Password1', confirm_password: 'Password2' }) },
    { label: 'reset empty body', path: 'reset_password.php', method: 'POST', body: () => ({}) },
    { label: 'reset unknown email', path: 'reset_password.php', method: 'POST', body: () => ({ email: 'missing.load@gmail.com', new_password: 'Password1', confirm_password: 'Password1' }) },
    { label: 'get_profile by id=1', path: 'get_profile_api.php', method: 'POST', body: () => ({ id: '1' }) },
    { label: 'get_profile missing id', path: 'get_profile_api.php', method: 'POST', body: () => ({}) },
    { label: 'get_profile unknown id', path: 'get_profile_api.php', method: 'POST', body: () => ({ id: '999999' }) },
    { label: 'profile_api missing fields', path: 'profile_api.php', method: 'POST', body: () => ({}) },
    { label: 'profile_api unknown user', path: 'profile_api.php', method: 'POST', body: () => ({ id: '999999', full_name: 'Nobody', email: 'nobody@gmail.com' }) },
    { label: 'fetch_profile by id=1', path: 'fetch_profile_api.php?id=1', method: 'GET', body: null },
    { label: 'fetch_profile by username', path: 'fetch_profile_api.php?username=john_anderson', method: 'GET', body: null },
    { label: 'fetch_profile missing param', path: 'fetch_profile_api.php', method: 'GET', body: null },
  ];
  const apiTiers = [
    [1, 1, 2000],
    [2, 4, 2500],
    [5, 10, 3500],
    [10, 15, 4500],
    [15, 20, 5500],
    [20, 20, 6000],
  ];
  // 20 scenarios x 6 tiers = 120 EXACT
  for (const sc of apiScenarios) {
    for (const [conc, total, slaMs] of apiTiers) {
      add('API Load', `${sc.label} (c=${conc}, n=${total}) p95 < ${slaMs}ms`, async (ctx) => {
        if (!ctx.apiUp) {
          return { status: 'skipped', message: `Backend API unavailable at ${ctx.apiBaseUrl}` };
        }
        const headers = sc.method === 'POST' ? { 'Content-Type': 'application/json' } : {};
        const body = sc.body ? JSON.stringify(sc.body(ctx)) : undefined;
        const m = await runWave(`${ctx.apiBaseUrl}/${sc.path}`, conc, total, {
          method: sc.method,
          headers,
          body,
          agent: ctx.keepAliveAgent,
        });
        assert(m.errors === 0, `Errors ${m.errors}/${m.total} statuses=${JSON.stringify(m.statuses)}`);
        assert(m.p95Ms < slaMs, `SLA breach: p95=${m.p95Ms}ms >= ${slaMs}ms`);
        return { status: 'passed', message: formatMetrics(m), metrics: m };
      });
    }
  }

  // =========================================================================
  // 3. Burst, Spike & Sustained Throughput (80 cases)
  // =========================================================================
  for (let i = 1; i <= 40; i++) {
    const route = SPA_ROUTES[(i - 1) % SPA_ROUTES.length];
    const conc = 5 + (i % 6) * 5;
    const total = conc * 2;
    add('Burst & Spike', `Web burst wave #${i} on ${route} (c=${conc}, n=${total})`, async (ctx) => {
      if (!ctx.webUp) return { status: 'skipped', message: 'Web server unavailable' };
      const m = await runWave(`${ctx.webBaseUrl}${route}`, conc, total, { agent: ctx.keepAliveAgent });
      assert(m.errors === 0, `Burst errors: ${m.errors}/${m.total}`);
      return { status: 'passed', message: formatMetrics(m), metrics: m };
    });
  }
  const burstEndpoints = [
    ['login.php', 'POST', '{"email":"x@yahoo.com","password":"p"}'],
    ['signup.php', 'POST', '{"username":"b","email":"x@yahoo.com","password":"p"}'],
    ['reset_password.php', 'POST', '{"email":"x@yahoo.com","new_password":"p","confirm_password":"p"}'],
    ['get_profile_api.php', 'POST', '{"id":"999999"}'],
    ['profile_api.php', 'POST', '{}'],
    ['fetch_profile_api.php?id=999999', 'GET', undefined],
    ['login.php', 'GET', undefined],
    ['signup.php', 'GET', undefined],
  ];
  for (let i = 1; i <= 40; i++) {
    const [ep, method, body] = burstEndpoints[(i - 1) % burstEndpoints.length];
    const conc = 4 + (i % 5) * 4;
    const total = conc;
    add('Burst & Spike', `API spike #${i} ${method} /${ep} (c=${conc})`, async (ctx) => {
      if (!ctx.apiUp) return { status: 'skipped', message: 'API unavailable' };
      const m = await runWave(`${ctx.apiBaseUrl}/${ep}`, conc, total, {
        method,
        headers: method === 'POST' ? { 'Content-Type': 'application/json' } : {},
        body,
        agent: ctx.keepAliveAgent,
      });
      assert(m.errors === 0, `Spike errors: ${m.errors}/${m.total}`);
      return { status: 'passed', message: formatMetrics(m), metrics: m };
    });
  }

  // =========================================================================
  // 4. Payload Sizing & Boundary Stress (50 cases)
  // =========================================================================
  const payloadSizes = [64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768];
  const payloadEndpoints = ['login.php', 'signup.php', 'reset_password.php', 'get_profile_api.php', 'profile_api.php'];
  // 10 sizes x 5 endpoints = 50 EXACT
  for (const ep of payloadEndpoints) {
    for (const sz of payloadSizes) {
      add('Payload Stress', `POST /${ep} with ${sz}B JSON payload (no 5xx)`, async (ctx) => {
        if (!ctx.apiUp) return { status: 'skipped', message: 'API unavailable' };
        const pad = 'a'.repeat(Math.max(1, sz - 40));
        const body = JSON.stringify({ email: 'pad@yahoo.com', password: 'p', pad });
        const r = await singleRequest(`${ctx.apiBaseUrl}/${ep}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          agent: ctx.keepAliveAgent,
        });
        assert(r.status >= 200 && r.status < 500, `Unexpected status ${r.status} err=${r.error}`);
        return `status=${r.status} ${r.ms.toFixed(1)}ms bytes=${body.length}`;
      });
    }
  }

  // =========================================================================
  // 5. Connection Reuse, Encoding & Protocol Throughput (50 cases)
  // =========================================================================
  for (let i = 1; i <= 25; i++) {
    const route = SPA_ROUTES[(i - 1) % SPA_ROUTES.length];
    add('Connection & Protocol', `Keep-alive sequential batch #${i} on ${route}`, async (ctx) => {
      if (!ctx.webUp) return { status: 'skipped', message: 'Web server unavailable' };
      const m = await runWave(`${ctx.webBaseUrl}${route}`, 1, 5, {
        headers: { Connection: 'keep-alive', 'Accept-Encoding': 'gzip, deflate' },
        agent: ctx.keepAliveAgent,
      });
      assert(m.errors === 0, `Errors: ${m.errors}`);
      return { status: 'passed', message: formatMetrics(m), metrics: m };
    });
  }
  for (let i = 1; i <= 25; i++) {
    const ep = payloadEndpoints[(i - 1) % payloadEndpoints.length];
    const mode = i % 5 === 0 ? 'fresh-conn' : 'keep-alive';
    add('Connection & Protocol', `API ${mode} latency check #${i} on /${ep}`, async (ctx) => {
      if (!ctx.apiUp) return { status: 'skipped', message: 'API unavailable' };
      const r = await singleRequest(`${ctx.apiBaseUrl}/${ep}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Connection: mode === 'keep-alive' ? 'keep-alive' : 'close' },
        body: '{}',
        agent: mode === 'keep-alive' ? ctx.keepAliveAgent : false,
      });
      assert(r.status >= 200 && r.status < 500, `Unexpected status ${r.status}`);
      return `${mode} status=${r.status} ${r.ms.toFixed(1)}ms`;
    });
  }

  assert(cases.length === 400, `Expected exactly 400 Load cases, got ${cases.length}`);
  return cases;
}

module.exports = { buildLoadCases };
