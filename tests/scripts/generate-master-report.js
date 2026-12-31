'use strict';

const fs = require('fs');
const path = require('path');
const { REPORTS_DIR } = require('../config/env');
const { ensureDir, escapeHtml, escapeXml } = require('../lib/reporter');

const SUITE_ORDER = [
  { key: 'selenium', label: 'Selenium Web E2E', icon: '🌐' },
  { key: 'appium', label: 'Appium Android E2E', icon: '📱' },
  { key: 'load', label: 'Load & Performance', icon: '⚡' },
  { key: 'security', label: 'Security (DAST + SAST)', icon: '🛡️' },
];

function findSuiteReport(baseDir, key) {
  const candidates = [
    path.join(baseDir, key, `${key}-report.json`),
    path.join(baseDir, `${key}-report`, `${key}-report.json`),
    path.join(baseDir, `${key}-report`, key, `${key}-report.json`),
    path.join(baseDir, `${key}-report.json`),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
  }
  return null;
}

function buildMasterHtml(master) {
  const suiteCards = master.suites
    .map((s) => {
      const pct = s.total > 0 ? Math.round(((s.passed + s.warning) / Math.max(1, s.total - s.skipped)) * 100) : 0;
      const statusCls = s.missing ? 'missing' : s.failed > 0 ? 'fail' : s.warning > 0 ? 'warn' : 'pass';
      return `<div class="suite-card ${statusCls}">
        <div class="suite-top">
          <span class="suite-name">${escapeHtml(s.icon)} ${escapeHtml(s.label)}</span>
          <span class="badge badge-${statusCls}">${s.missing ? 'MISSING' : s.failed > 0 ? 'FAILED' : s.warning > 0 ? 'PASS w/ WARN' : 'PASSED'}</span>
        </div>
        <div class="suite-big">${s.total} <small>cases</small></div>
        <div class="suite-stats">
          <span class="c-pass">${s.passed} pass</span> ·
          <span class="c-warn">${s.warning} warn</span> ·
          <span class="c-fail">${s.failed} fail</span> ·
          <span class="c-skip">${s.skipped} skip</span>
        </div>
        <div class="bar"><div class="bar-fill ${statusCls}" style="width:${s.missing ? 0 : Math.min(100, pct)}%"></div></div>
        <div class="suite-foot">Pass Rate: ${s.passRate}% · Duration: ${(s.durationMs / 1000).toFixed(1)}s</div>
      </div>`;
    })
    .join('\n');

  const findingsRows = master.securityFindings
    .map(
      (f) => `<tr>
      <td class="mono">${escapeHtml(f.id)}</td>
      <td><span class="sev sev-${escapeHtml(f.severity || 'medium')}">${escapeHtml((f.severity || 'medium').toUpperCase())}</span></td>
      <td>${escapeHtml(f.category)}</td>
      <td>${escapeHtml(f.name)}</td>
      <td>${escapeHtml(f.message)}</td>
    </tr>`
    )
    .join('\n');

  const allRows = master.allResults
    .map((r) => {
      const cls =
        r.status === 'passed' ? 'pass' : r.status === 'failed' ? 'fail' : r.status === 'warning' ? 'warn' : 'skip';
      return `<tr data-suite="${escapeHtml(r.suite)}" data-status="${escapeHtml(r.status)}">
        <td class="mono">${escapeHtml(r.suite.toUpperCase())}</td>
        <td class="mono">${escapeHtml(r.id)}</td>
        <td>${escapeHtml(r.category)}</td>
        <td>${escapeHtml(r.name)}</td>
        <td><span class="badge badge-${cls}">${escapeHtml(r.status.toUpperCase())}</span></td>
        <td class="mono right">${escapeHtml((r.durationMs || 0).toFixed(1))}ms</td>
        <td class="msg">${escapeHtml(r.message || '')}</td>
      </tr>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>MuscleHub — Master QA Report (${master.totals.total} Tests)</title>
<style>
  :root { --bg:#0d1117; --card:#161b22; --border:#30363d; --text:#e6edf3; --muted:#8b949e; --pass:#2ea043; --fail:#f85149; --warn:#d29922; --skip:#6e7681; --accent:#ff8a8a; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); }
  .wrap { max-width:1460px; margin:0 auto; padding:24px; }
  header { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; border-bottom:1px solid var(--border); padding-bottom:16px; margin-bottom:20px; gap:12px; }
  h1 { margin:0; font-size:26px; }
  h1 span { color:var(--accent); }
  h2 { margin:24px 0 12px; font-size:18px; }
  .sub { color:var(--muted); font-size:13px; margin-top:4px; }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; margin-bottom:20px; }
  .kpi { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:14px 16px; }
  .kpi .lbl { font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:0.05em; }
  .kpi .val { font-size:28px; font-weight:800; margin-top:4px; }
  .c-pass, .kpi.pass .val { color:#3fb950; } .c-fail, .kpi.fail .val { color:#f85149; } .c-warn, .kpi.warn .val { color:#e3b341; } .c-skip { color:#8b949e; }
  .suites { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:14px; margin-bottom:20px; }
  .suite-card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:16px; }
  .suite-card.pass { border-left:4px solid var(--pass); }
  .suite-card.warn { border-left:4px solid var(--warn); }
  .suite-card.fail { border-left:4px solid var(--fail); }
  .suite-card.missing { border-left:4px solid var(--skip); opacity:0.8; }
  .suite-top { display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .suite-name { font-weight:700; font-size:15px; }
  .suite-big { font-size:32px; font-weight:800; margin:10px 0 4px; }
  .suite-big small { font-size:13px; font-weight:500; color:var(--muted); }
  .suite-stats { font-size:13px; margin-bottom:10px; }
  .suite-foot { font-size:12px; color:var(--muted); margin-top:8px; }
  .bar { height:7px; background:#21262d; border-radius:999px; overflow:hidden; }
  .bar-fill { height:100%; background:var(--pass); }
  .bar-fill.warn { background:var(--warn); }
  .bar-fill.fail { background:var(--fail); }
  .controls { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:12px; }
  input, select { background:var(--card); color:var(--text); border:1px solid var(--border); border-radius:6px; padding:8px 10px; font-size:13px; }
  input { flex:1; min-width:220px; }
  table { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--border); border-radius:8px; overflow:hidden; font-size:13px; }
  th, td { padding:8px 10px; border-bottom:1px solid var(--border); text-align:left; vertical-align:top; }
  th { background:#1f242c; color:var(--muted); font-weight:600; position:sticky; top:0; }
  .mono { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:12px; white-space:nowrap; }
  .right { text-align:right; }
  .badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:10px; font-weight:700; }
  .badge-pass { background:rgba(46,160,67,0.2); color:#3fb950; }
  .badge-fail { background:rgba(248,81,73,0.2); color:#f85149; }
  .badge-warn { background:rgba(210,153,34,0.2); color:#e3b341; }
  .badge-skip, .badge-missing { background:rgba(110,118,129,0.2); color:#8b949e; }
  .sev { padding:2px 6px; border-radius:4px; font-size:10px; font-weight:700; }
  .sev-critical, .sev-high { background:#f8514933; color:#ff7b72; }
  .sev-medium { background:#d2992233; color:#e3b341; }
  .sev-low, .sev-info { background:#58a6ff33; color:#79c0ff; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1><span>MuscleHub</span> Master QA Report</h1>
      <div class="sub">Generated: ${escapeHtml(master.generatedAt)} · Target: ${master.totals.total} Total Test Cases (Selenium + Appium + Load + Security)</div>
    </div>
  </header>
  <div class="kpis">
    <div class="kpi"><div class="lbl">Total Cases</div><div class="val">${master.totals.total}</div></div>
    <div class="kpi pass"><div class="lbl">Passed</div><div class="val">${master.totals.passed}</div></div>
    <div class="kpi warn"><div class="lbl">Warnings / Findings</div><div class="val">${master.totals.warning}</div></div>
    <div class="kpi fail"><div class="lbl">Failed</div><div class="val">${master.totals.failed}</div></div>
    <div class="kpi"><div class="lbl">Skipped</div><div class="val">${master.totals.skipped}</div></div>
    <div class="kpi"><div class="lbl">Overall Pass Rate</div><div class="val">${master.totals.passRate}%</div></div>
    <div class="kpi"><div class="lbl">Total Duration</div><div class="val">${(master.totals.durationMs / 1000).toFixed(1)}s</div></div>
  </div>
  <div class="suites">${suiteCards}</div>
  ${
    master.securityFindings.length > 0
      ? `<h2>Security Findings &amp; Advisories (${master.securityFindings.length})</h2>
      <table>
        <thead><tr><th>ID</th><th>Severity</th><th>Category</th><th>Check</th><th>Recommendation / Finding</th></tr></thead>
        <tbody>${findingsRows}</tbody>
      </table>`
      : ''
  }
  <h2>All Test Results (${master.allResults.length})</h2>
  <div class="controls">
    <input id="search" placeholder="Search test ID, suite, category, name, or message..." />
    <select id="suiteFilter">
      <option value="">All suites</option>
      ${SUITE_ORDER.map((s) => `<option value="${s.key}">${escapeHtml(s.label)}</option>`).join('')}
    </select>
    <select id="statusFilter">
      <option value="">All statuses</option>
      <option value="passed">Passed</option>
      <option value="warning">Warning</option>
      <option value="failed">Failed</option>
      <option value="skipped">Skipped</option>
    </select>
  </div>
  <table>
    <thead><tr><th>Suite</th><th>ID</th><th>Category</th><th>Test Case</th><th>Status</th><th class="right">Duration</th><th>Message</th></tr></thead>
    <tbody id="tbody">${allRows}</tbody>
  </table>
</div>
<script>
const qEl=document.getElementById('search'), suEl=document.getElementById('suiteFilter'), stEl=document.getElementById('statusFilter');
const rows=[...document.querySelectorAll('#tbody tr')];
function filter(){
  const q=qEl.value.toLowerCase(), su=suEl.value, st=stEl.value;
  for(const r of rows){
    const ok = (!su||r.dataset.suite===su) && (!st||r.dataset.status===st) && (!q||r.textContent.toLowerCase().includes(q));
    r.style.display=ok?'':'none';
  }
}
qEl.addEventListener('input',filter); suEl.addEventListener('change',filter); stEl.addEventListener('change',filter);
</script>
</body>
</html>`;
}

function buildMasterJunit(master) {
  const blocks = [];
  for (const s of SUITE_ORDER) {
    const suiteResults = master.allResults.filter((r) => r.suite === s.key);
    const failed = suiteResults.filter((r) => r.status === 'failed').length;
    const skipped = suiteResults.filter((r) => r.status === 'skipped').length;
    const dur = (suiteResults.reduce((a, b) => a + (b.durationMs || 0), 0) / 1000).toFixed(3);
    const tcXml = suiteResults
      .map((r) => {
        const attrs = `classname="${escapeXml(s.key + '.' + r.category)}" name="${escapeXml(r.id + ' ' + r.name)}" time="${((r.durationMs || 0) / 1000).toFixed(3)}"`;
        if (r.status === 'failed') return `    <testcase ${attrs}><failure message="${escapeXml(r.message)}">${escapeXml(r.details || r.message)}</failure></testcase>`;
        if (r.status === 'skipped') return `    <testcase ${attrs}><skipped message="${escapeXml(r.message)}" /></testcase>`;
        return `    <testcase ${attrs} />`;
      })
      .join('\n');
    blocks.push(`  <testsuite name="${escapeXml(s.label)}" tests="${suiteResults.length}" failures="${failed}" skipped="${skipped}" time="${dur}">\n${tcXml}\n  </testsuite>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites name="MuscleHub Master QA" tests="${master.totals.total}" failures="${master.totals.failed}" skipped="${master.totals.skipped}">\n${blocks.join('\n')}\n</testsuites>\n`;
}

async function main() {
  const inputDir = path.resolve(process.argv[2] || REPORTS_DIR);
  const outDir = path.resolve(process.argv[3] || path.join(REPORTS_DIR, 'master'));
  ensureDir(outDir);

  const suites = [];
  const allResults = [];
  const totals = { total: 0, passed: 0, failed: 0, warning: 0, skipped: 0, durationMs: 0, passRate: 0 };

  for (const meta of SUITE_ORDER) {
    const rep = findSuiteReport(inputDir, meta.key);
    if (!rep) {
      suites.push({
        key: meta.key,
        label: meta.label,
        icon: meta.icon,
        missing: true,
        total: 0,
        passed: 0,
        failed: 0,
        warning: 0,
        skipped: 0,
        passRate: 0,
        durationMs: 0,
      });
      continue;
    }
    const s = rep.summary;
    suites.push({
      key: meta.key,
      label: meta.label,
      icon: meta.icon,
      missing: false,
      total: s.total,
      passed: s.passed,
      failed: s.failed,
      warning: s.warning,
      skipped: s.skipped,
      passRate: s.passRate,
      durationMs: rep.wallDurationMs || s.durationMs || 0,
    });
    totals.total += s.total;
    totals.passed += s.passed;
    totals.failed += s.failed;
    totals.warning += s.warning;
    totals.skipped += s.skipped;
    totals.durationMs += rep.wallDurationMs || s.durationMs || 0;

    for (const r of rep.results || []) {
      allResults.push({ ...r, suite: meta.key });
    }
  }

  const executed = totals.total - totals.skipped;
  totals.passRate = executed > 0 ? Number((((totals.passed + totals.warning) / executed) * 100).toFixed(2)) : 0;

  const securityFindings = allResults.filter((r) => r.suite === 'security' && r.status === 'warning');
  const master = {
    generatedAt: new Date().toISOString(),
    totals,
    suites,
    securityFindings,
    allResults,
  };

  fs.writeFileSync(path.join(outDir, 'master-qa-report.json'), JSON.stringify(master, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, 'master-qa-report.html'), buildMasterHtml(master), 'utf8');
  fs.writeFileSync(path.join(outDir, 'junit-master.xml'), buildMasterJunit(master), 'utf8');

  const md = [
    '# MuscleHub — Master QA Report',
    '',
    `**Total Test Cases:** ${totals.total} &nbsp;|&nbsp; **Passed:** ${totals.passed} &nbsp;|&nbsp; **Warnings:** ${totals.warning} &nbsp;|&nbsp; **Failed:** ${totals.failed} &nbsp;|&nbsp; **Skipped:** ${totals.skipped} &nbsp;|&nbsp; **Pass Rate:** ${totals.passRate}%`,
    '',
    '| Suite | Status | Total | Passed | Warnings | Failed | Skipped | Pass Rate | Duration |',
    '| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...suites.map((s) => {
      const st = s.missing ? '⚪ Missing' : s.failed > 0 ? '❌ Failed' : s.warning > 0 ? '🟡 Pass w/ Warn' : '✅ Passed';
      return `| ${s.icon} ${s.label} | ${st} | ${s.total} | ${s.passed} | ${s.warning} | ${s.failed} | ${s.skipped} | ${s.passRate}% | ${(s.durationMs / 1000).toFixed(1)}s |`;
    }),
    '',
  ];

  if (securityFindings.length > 0) {
    md.push(`### Security Advisories (${securityFindings.length})`);
    md.push('');
    md.push('| ID | Severity | Check | Finding |');
    md.push('| :--- | :--- | :--- | :--- |');
    for (const f of securityFindings.slice(0, 25)) {
      md.push(`| \`${f.id}\` | \`${(f.severity || 'medium').toUpperCase()}\` | ${f.name} | ${f.message} |`);
    }
    if (securityFindings.length > 25) {
      md.push(`| ... | ... | ... | *${securityFindings.length - 25} more in full HTML artifact* |`);
    }
    md.push('');
  }

  const mdText = md.join('\n');
  fs.writeFileSync(path.join(outDir, 'master-qa-report.md'), mdText, 'utf8');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, mdText + '\n', 'utf8');
  }

  console.log(`[MASTER] Generated master QA report in ${outDir}`);
  console.log(`[MASTER] Totals: ${JSON.stringify(totals)}`);

  // Generate Excel workbook (master-qa-report.xlsx) when exceljs is available
  try {
    const { generateExcelReport } = require('./generate-excel-report');
    const xlsxPath = path.join(outDir, 'master-qa-report.xlsx');
    await generateExcelReport(master, xlsxPath);
    const kb = (fs.statSync(xlsxPath).size / 1024).toFixed(1);
    console.log(`[MASTER] Generated Excel report: ${xlsxPath} (${kb} KB, ${allResults.length} cases)`);
  } catch (err) {
    console.warn(`[MASTER] Excel report skipped: ${err.message}`);
  }
}

main().catch((err) => {
  console.error('[MASTER] Fatal error:', err);
  process.exit(1);
});
