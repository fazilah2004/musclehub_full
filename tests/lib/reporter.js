'use strict';

const fs = require('fs');
const path = require('path');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function computeSummary(results) {
  const summary = {
    total: results.length,
    passed: 0,
    failed: 0,
    warning: 0,
    skipped: 0,
    durationMs: 0,
    passRate: 0,
    categories: {},
  };

  for (const r of results) {
    summary.durationMs += r.durationMs || 0;
    if (r.status === 'passed') summary.passed += 1;
    else if (r.status === 'failed') summary.failed += 1;
    else if (r.status === 'warning') summary.warning += 1;
    else summary.skipped += 1;

    const cat = r.category || 'General';
    if (!summary.categories[cat]) {
      summary.categories[cat] = { total: 0, passed: 0, failed: 0, warning: 0, skipped: 0 };
    }
    summary.categories[cat].total += 1;
    if (r.status === 'passed') summary.categories[cat].passed += 1;
    else if (r.status === 'failed') summary.categories[cat].failed += 1;
    else if (r.status === 'warning') summary.categories[cat].warning += 1;
    else summary.categories[cat].skipped += 1;
  }

  const executed = summary.total - summary.skipped;
  summary.passRate = executed > 0 ? Number((((summary.passed + summary.warning) / executed) * 100).toFixed(2)) : 0;
  return summary;
}

function buildJunitXml(suiteName, results) {
  const summary = computeSummary(results);
  const timeSec = (summary.durationMs / 1000).toFixed(3);
  const cases = results
    .map((r) => {
      const dur = ((r.durationMs || 0) / 1000).toFixed(3);
      const attrs = `classname="${escapeXml(suiteName + '.' + (r.category || 'General'))}" name="${escapeXml(r.id + ' ' + r.name)}" time="${dur}"`;
      if (r.status === 'failed') {
        return `    <testcase ${attrs}>\n      <failure message="${escapeXml(r.message || 'Test failed')}">${escapeXml(r.details || r.message || '')}</failure>\n    </testcase>`;
      }
      if (r.status === 'skipped') {
        return `    <testcase ${attrs}>\n      <skipped message="${escapeXml(r.message || 'Skipped')}" />\n    </testcase>`;
      }
      if (r.status === 'warning') {
        return `    <testcase ${attrs}>\n      <system-out>${escapeXml('[WARNING] ' + (r.message || '') + (r.details ? ' | ' + r.details : ''))}</system-out>\n    </testcase>`;
      }
      return `    <testcase ${attrs} />`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites name="${escapeXml(suiteName)}" tests="${summary.total}" failures="${summary.failed}" skipped="${summary.skipped}" time="${timeSec}">\n  <testsuite name="${escapeXml(suiteName)}" tests="${summary.total}" failures="${summary.failed}" skipped="${summary.skipped}" time="${timeSec}">\n${cases}\n  </testsuite>\n</testsuites>\n`;
}

function buildSuiteHtml(report) {
  const { suite, title, startedAt, finishedAt, summary, results, metadata } = report;
  const rows = results
    .map((r) => {
      const badgeClass =
        r.status === 'passed'
          ? 'badge-pass'
          : r.status === 'failed'
            ? 'badge-fail'
            : r.status === 'warning'
              ? 'badge-warn'
              : 'badge-skip';
      const sev = r.severity ? `<span class="sev sev-${escapeHtml(r.severity)}">${escapeHtml(r.severity)}</span>` : '';
      return `<tr data-status="${escapeHtml(r.status)}" data-cat="${escapeHtml(r.category || '')}">
        <td class="mono">${escapeHtml(r.id)}</td>
        <td>${escapeHtml(r.category || '')}</td>
        <td>${escapeHtml(r.name)} ${sev}</td>
        <td><span class="badge ${badgeClass}">${escapeHtml(r.status.toUpperCase())}</span></td>
        <td class="mono right">${escapeHtml((r.durationMs || 0).toFixed(1))} ms</td>
        <td class="msg">${escapeHtml(r.message || '')}${r.details ? `<div class="details">${escapeHtml(r.details)}</div>` : ''}</td>
      </tr>`;
    })
    .join('\n');

  const catCards = Object.entries(summary.categories)
    .map(([cat, s]) => {
      const pct = s.total > 0 ? Math.round(((s.passed + s.warning) / s.total) * 100) : 0;
      return `<div class="cat-card">
        <div class="cat-title">${escapeHtml(cat)}</div>
        <div class="cat-nums">${s.passed} pass · ${s.warning} warn · ${s.failed} fail (${s.total})</div>
        <div class="bar"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join('\n');

  const metaHtml = metadata
    ? Object.entries(metadata)
        .map(([k, v]) => `<span><strong>${escapeHtml(k)}:</strong> ${escapeHtml(typeof v === 'object' ? JSON.stringify(v) : v)}</span>`)
        .join(' · ')
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>MuscleHub QA Report — ${escapeHtml(title)}</title>
<style>
  :root { --bg:#0d1117; --card:#161b22; --border:#30363d; --text:#e6edf3; --muted:#8b949e; --pass:#2ea043; --fail:#f85149; --warn:#d29922; --skip:#6e7681; --accent:#ff8a8a; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background:var(--bg); color:var(--text); }
  .wrap { max-width: 1400px; margin: 0 auto; padding: 24px; }
  header { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; border-bottom:1px solid var(--border); padding-bottom:16px; margin-bottom:20px; }
  h1 { margin:0; font-size:24px; }
  h1 span { color:var(--accent); }
  .sub { color:var(--muted); font-size:13px; margin-top:6px; }
  .kpis { display:grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap:12px; margin-bottom:20px; }
  .kpi { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:14px 16px; }
  .kpi .lbl { font-size:12px; color:var(--muted); text-transform:uppercase; }
  .kpi .val { font-size:26px; font-weight:700; margin-top:4px; }
  .kpi.pass .val { color:#3fb950; } .kpi.fail .val { color:var(--fail); } .kpi.warn .val { color:#e3b341; }
  .cats { display:grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:10px; margin-bottom:20px; }
  .cat-card { background:var(--card); border:1px solid var(--border); border-radius:8px; padding:10px 12px; }
  .cat-title { font-weight:600; font-size:13px; }
  .cat-nums { font-size:12px; color:var(--muted); margin:4px 0 6px; }
  .bar { height:6px; background:#21262d; border-radius:999px; overflow:hidden; }
  .bar-fill { height:100%; background:var(--pass); }
  .controls { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:12px; }
  input, select { background:var(--card); color:var(--text); border:1px solid var(--border); border-radius:6px; padding:8px 10px; font-size:13px; }
  input { flex:1; min-width:220px; }
  table { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--border); border-radius:8px; overflow:hidden; font-size:13px; }
  th, td { padding:9px 10px; border-bottom:1px solid var(--border); text-align:left; vertical-align:top; }
  th { background:#1f242c; color:var(--muted); font-weight:600; position:sticky; top:0; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:12px; white-space:nowrap; }
  .right { text-align:right; }
  .badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
  .badge-pass { background:rgba(46,160,67,0.2); color:#3fb950; }
  .badge-fail { background:rgba(248,81,73,0.2); color:#f85149; }
  .badge-warn { background:rgba(210,153,34,0.2); color:#e3b341; }
  .badge-skip { background:rgba(110,118,129,0.2); color:#8b949e; }
  .sev { margin-left:6px; padding:1px 6px; border-radius:4px; font-size:10px; text-transform:uppercase; font-weight:700; }
  .sev-high, .sev-critical { background:#f8514933; color:#ff7b72; }
  .sev-medium { background:#d2992233; color:#e3b341; }
  .sev-low, .sev-info { background:#58a6ff33; color:#79c0ff; }
  .msg { color:var(--text); }
  .details { font-size:11px; color:var(--muted); margin-top:4px; word-break:break-word; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1><span>MuscleHub</span> — ${escapeHtml(title)}</h1>
      <div class="sub">Suite: ${escapeHtml(suite)} · Started: ${escapeHtml(startedAt)} · Finished: ${escapeHtml(finishedAt)}</div>
      ${metaHtml ? `<div class="sub">${metaHtml}</div>` : ''}
    </div>
  </header>
  <div class="kpis">
    <div class="kpi"><div class="lbl">Total Cases</div><div class="val">${summary.total}</div></div>
    <div class="kpi pass"><div class="lbl">Passed</div><div class="val">${summary.passed}</div></div>
    <div class="kpi warn"><div class="lbl">Warnings</div><div class="val">${summary.warning}</div></div>
    <div class="kpi fail"><div class="lbl">Failed</div><div class="val">${summary.failed}</div></div>
    <div class="kpi"><div class="lbl">Skipped</div><div class="val">${summary.skipped}</div></div>
    <div class="kpi"><div class="lbl">Pass Rate</div><div class="val">${summary.passRate}%</div></div>
    <div class="kpi"><div class="lbl">Duration</div><div class="val">${(summary.durationMs / 1000).toFixed(1)}s</div></div>
  </div>
  <div class="cats">${catCards}</div>
  <div class="controls">
    <input id="search" placeholder="Search test ID, name, category, or message..." />
    <select id="statusFilter">
      <option value="">All statuses</option>
      <option value="passed">Passed</option>
      <option value="warning">Warning</option>
      <option value="failed">Failed</option>
      <option value="skipped">Skipped</option>
    </select>
    <select id="catFilter">
      <option value="">All categories</option>
      ${Object.keys(summary.categories).map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
    </select>
  </div>
  <table>
    <thead><tr><th>ID</th><th>Category</th><th>Test Case</th><th>Status</th><th class="right">Duration</th><th>Details</th></tr></thead>
    <tbody id="tbody">${rows}</tbody>
  </table>
</div>
<script>
const s=document.getElementById('search'), st=document.getElementById('statusFilter'), ct=document.getElementById('catFilter'), trs=[...document.querySelectorAll('#tbody tr')];
function apply(){
  const q=s.value.toLowerCase(), sv=st.value, cv=ct.value;
  for(const tr of trs){
    const okS=!sv||tr.dataset.status===sv;
    const okC=!cv||tr.dataset.cat===cv;
    const okQ=!q||tr.textContent.toLowerCase().includes(q);
    tr.style.display=(okS&&okC&&okQ)?'':'none';
  }
}
s.addEventListener('input',apply); st.addEventListener('change',apply); ct.addEventListener('change',apply);
</script>
</body>
</html>`;
}

function writeSuiteReport(reportsDir, suite, title, startedAt, finishedAt, results, metadata = {}) {
  const outDir = path.join(reportsDir, suite);
  ensureDir(outDir);
  const summary = computeSummary(results);
  const report = {
    suite,
    title,
    startedAt: new Date(startedAt).toISOString(),
    finishedAt: new Date(finishedAt).toISOString(),
    wallDurationMs: finishedAt - startedAt,
    metadata,
    summary,
    results,
  };

  fs.writeFileSync(path.join(outDir, `${suite}-report.json`), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, `${suite}-report.html`), buildSuiteHtml(report), 'utf8');
  fs.writeFileSync(path.join(outDir, `${suite}-junit.xml`), buildJunitXml(suite, results), 'utf8');

  const md = [
    `## ${title}`,
    '',
    `| Total | Passed | Warnings | Failed | Skipped | Pass Rate | Duration |`,
    `| ---: | ---: | ---: | ---: | ---: | ---: | ---: |`,
    `| ${summary.total} | ${summary.passed} | ${summary.warning} | ${summary.failed} | ${summary.skipped} | ${summary.passRate}% | ${((finishedAt - startedAt) / 1000).toFixed(1)}s |`,
    '',
    '### Breakdown by Category',
    '',
    '| Category | Total | Passed | Warnings | Failed | Skipped |',
    '| :--- | ---: | ---: | ---: | ---: | ---: |',
    ...Object.entries(summary.categories).map(
      ([c, s]) => `| ${c} | ${s.total} | ${s.passed} | ${s.warning} | ${s.failed} | ${s.skipped} |`
    ),
    '',
  ].join('\n');

  fs.writeFileSync(path.join(outDir, `${suite}-summary.md`), md, 'utf8');
  return { outDir, report };
}

module.exports = {
  escapeHtml,
  escapeXml,
  ensureDir,
  computeSummary,
  buildJunitXml,
  writeSuiteReport,
};
