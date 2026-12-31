'use strict';

const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const { REPORTS_DIR } = require('../config/env');

const COLORS = {
  headerBg: '1F2937',
  headerFg: 'FFFFFF',
  accentBg: 'FF8A8A',
  accentFg: '121926',
  subHeaderBg: 'F3F4F6',
  border: 'D1D5DB',
  passBg: 'DCFCE7',
  passFg: '166534',
  warnBg: 'FEF3C7',
  warnFg: '92400E',
  failBg: 'FEE2E2',
  failFg: '991B1B',
  skipBg: 'E5E7EB',
  skipFg: '374151',
  critBg: 'FCA5A5',
  critFg: '7F1D1D',
  highBg: 'FDBA74',
  highFg: '7C2D12',
  medBg: 'FDE68A',
  medFg: '78350F',
  lowBg: 'BFDBFE',
  lowFg: '1E3A8A',
};

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: COLORS.border } },
  left: { style: 'thin', color: { argb: COLORS.border } },
  bottom: { style: 'thin', color: { argb: COLORS.border } },
  right: { style: 'thin', color: { argb: COLORS.border } },
};

function styleHeaderRow(row) {
  row.font = { bold: true, color: { argb: COLORS.headerFg }, size: 11 };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };
  row.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
  row.height = 24;
  row.eachCell((cell) => {
    cell.border = THIN_BORDER;
  });
}

function applyStatusStyle(cell, status) {
  const s = String(status || '').toLowerCase();
  let bg = COLORS.skipBg;
  let fg = COLORS.skipFg;
  if (s === 'passed') { bg = COLORS.passBg; fg = COLORS.passFg; }
  else if (s === 'warning') { bg = COLORS.warnBg; fg = COLORS.warnFg; }
  else if (s === 'failed') { bg = COLORS.failBg; fg = COLORS.failFg; }
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
  cell.font = { bold: true, color: { argb: fg }, size: 10 };
  cell.alignment = { vertical: 'middle', horizontal: 'center' };
}

function applySeverityStyle(cell, severity) {
  const s = String(severity || '').toLowerCase();
  if (!s) return;
  let bg = COLORS.lowBg;
  let fg = COLORS.lowFg;
  if (s === 'critical') { bg = COLORS.critBg; fg = COLORS.critFg; }
  else if (s === 'high') { bg = COLORS.highBg; fg = COLORS.highFg; }
  else if (s === 'medium') { bg = COLORS.medBg; fg = COLORS.medFg; }
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
  cell.font = { bold: true, color: { argb: fg }, size: 10 };
  cell.alignment = { vertical: 'middle', horizontal: 'center' };
}

function buildSummarySheet(wb, master) {
  const ws = wb.addWorksheet('Summary', { views: [{ showGridLines: true }] });
  ws.columns = [
    { width: 28 },
    { width: 16 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 14 },
    { width: 14 },
  ];

  // Title banner
  ws.mergeCells('A1:I1');
  const title = ws.getCell('A1');
  title.value = 'MuscleHub Full QA Report — 1,600 Automated Test Cases';
  title.font = { bold: true, size: 16, color: { argb: 'FFFFFF' } };
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };
  title.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 34;

  ws.mergeCells('A2:I2');
  const sub = ws.getCell('A2');
  sub.value = `Generated: ${master.generatedAt}   |   Suites: Selenium (Web), Appium (Android), Load (Perf), Security (DAST + SAST)`;
  sub.font = { italic: true, size: 10, color: { argb: '374151' } };
  sub.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.subHeaderBg } };
  sub.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(2).height = 20;

  // Overall KPI table
  ws.addRow([]);
  const kpiHeader = ws.addRow([
    'Overall Metric',
    'Total Cases',
    'Passed',
    'Warnings',
    'Failed',
    'Skipped',
    'Pass Rate %',
    'Duration (s)',
    'Findings',
  ]);
  styleHeaderRow(kpiHeader);

  const t = master.totals;
  const kpiRow = ws.addRow([
    'All Suites Combined',
    t.total,
    t.passed,
    t.warning,
    t.failed,
    t.skipped,
    t.passRate,
    Number(((t.durationMs || 0) / 1000).toFixed(1)),
    (master.securityFindings || []).length,
  ]);
  kpiRow.height = 26;
  kpiRow.font = { bold: true, size: 11 };
  kpiRow.eachCell((cell, col) => {
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'left' : 'center' };
  });
  kpiRow.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.passBg } };
  kpiRow.getCell(3).font = { bold: true, color: { argb: COLORS.passFg } };
  kpiRow.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.warnBg } };
  kpiRow.getCell(4).font = { bold: true, color: { argb: COLORS.warnFg } };
  kpiRow.getCell(5).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: t.failed > 0 ? COLORS.failBg : COLORS.passBg } };
  kpiRow.getCell(5).font = { bold: true, color: { argb: t.failed > 0 ? COLORS.failFg : COLORS.passFg } };

  // Suite breakdown
  ws.addRow([]);
  const suiteTitle = ws.addRow(['Suite Breakdown']);
  suiteTitle.font = { bold: true, size: 12 };
  const sh = ws.addRow(['Suite', 'Status', 'Total', 'Passed', 'Warnings', 'Failed', 'Skipped', 'Pass Rate %', 'Duration (s)']);
  styleHeaderRow(sh);

  for (const s of master.suites) {
    const statusLabel = s.missing
      ? 'MISSING'
      : s.failed > 0
        ? 'FAILED'
        : s.warning > 0
          ? 'PASS W/ WARN'
          : 'PASSED';
    const r = ws.addRow([
      s.label,
      statusLabel,
      s.total,
      s.passed,
      s.warning,
      s.failed,
      s.skipped,
      s.passRate,
      Number(((s.durationMs || 0) / 1000).toFixed(1)),
    ]);
    r.height = 21;
    r.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'left' : 'center' };
    });
    const stKey = s.missing ? 'skipped' : s.failed > 0 ? 'failed' : s.warning > 0 ? 'warning' : 'passed';
    applyStatusStyle(r.getCell(2), stKey);
  }

  // Category breakdown across all suites
  ws.addRow([]);
  const catTitle = ws.addRow(['Breakdown by Suite & Category']);
  catTitle.font = { bold: true, size: 12 };
  const ch = ws.addRow(['Suite', 'Category', 'Total', 'Passed', 'Warnings', 'Failed', 'Skipped', 'Pass Rate %', 'Avg ms']);
  styleHeaderRow(ch);

  const catMap = new Map();
  for (const item of master.allResults || []) {
    const key = `${item.suite}||${item.category || 'General'}`;
    if (!catMap.has(key)) {
      catMap.set(key, {
        suite: item.suite.toUpperCase(),
        category: item.category || 'General',
        total: 0, passed: 0, warning: 0, failed: 0, skipped: 0, durSum: 0,
      });
    }
    const g = catMap.get(key);
    g.total += 1;
    g.durSum += item.durationMs || 0;
    if (item.status === 'passed') g.passed += 1;
    else if (item.status === 'warning') g.warning += 1;
    else if (item.status === 'failed') g.failed += 1;
    else g.skipped += 1;
  }

  for (const g of catMap.values()) {
    const executed = g.total - g.skipped;
    const rate = executed > 0 ? Number((((g.passed + g.warning) / executed) * 100).toFixed(1)) : 0;
    const avgMs = g.total > 0 ? Number((g.durSum / g.total).toFixed(1)) : 0;
    const row = ws.addRow([g.suite, g.category, g.total, g.passed, g.warning, g.failed, g.skipped, rate, avgMs]);
    row.height = 19;
    row.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: 'middle', horizontal: col <= 2 ? 'left' : 'center' };
    });
  }
}

function buildCasesSheet(wb, name, items, includeMetrics = false) {
  const ws = wb.addWorksheet(name, {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const cols = [
    { header: '#', key: 'idx', width: 7 },
    { header: 'Suite', key: 'suite', width: 12 },
    { header: 'Test ID', key: 'id', width: 12 },
    { header: 'Category', key: 'category', width: 22 },
    { header: 'Test Case', key: 'name', width: 48 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Severity', key: 'severity', width: 11 },
    { header: 'Duration (ms)', key: 'durationMs', width: 14 },
  ];
  if (includeMetrics) {
    cols.push(
      { header: 'p50 (ms)', key: 'p50', width: 10 },
      { header: 'p95 (ms)', key: 'p95', width: 10 },
      { header: 'p99 (ms)', key: 'p99', width: 10 },
      { header: 'RPS', key: 'rps', width: 9 },
      { header: 'Errors', key: 'errors', width: 10 }
    );
  }
  cols.push(
    { header: 'Message', key: 'message', width: 52 },
    { header: 'Details', key: 'details', width: 40 }
  );

  ws.columns = cols;
  styleHeaderRow(ws.getRow(1));

  items.forEach((r, i) => {
    const rowObj = {
      idx: i + 1,
      suite: String(r.suite || '').toUpperCase(),
      id: r.id,
      category: r.category || '',
      name: r.name || '',
      status: String(r.status || '').toUpperCase(),
      severity: r.severity ? String(r.severity).toUpperCase() : '',
      durationMs: Number((r.durationMs || 0).toFixed(2)),
      message: r.message || '',
      details: r.details || '',
    };
    if (includeMetrics) {
      const m = r.metrics || {};
      rowObj.p50 = m.p50Ms ?? '';
      rowObj.p95 = m.p95Ms ?? '';
      rowObj.p99 = m.p99Ms ?? '';
      rowObj.rps = m.rps ?? '';
      rowObj.errors = m.errors !== undefined ? `${m.errors}/${m.total}` : '';
    }
    const row = ws.addRow(rowObj);
    row.height = 19;
    row.eachCell((cell) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: 'middle', wrapText: false };
    });
    applyStatusStyle(row.getCell('status'), r.status);
    if (r.severity) {
      applySeverityStyle(row.getCell('severity'), r.severity);
    }
    row.getCell('idx').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('suite').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('durationMs').alignment = { vertical: 'middle', horizontal: 'right' };
  });

  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, items.length + 1), column: cols.length },
  };
}

function buildFindingsSheet(wb, findings) {
  const rank = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
  const sorted = [...findings].sort(
    (a, b) => (rank[String(a.severity || 'medium').toLowerCase()] ?? 9) - (rank[String(b.severity || 'medium').toLowerCase()] ?? 9)
  );

  const ws = wb.addWorksheet('Security Findings', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  ws.columns = [
    { header: '#', key: 'idx', width: 6 },
    { header: 'Test ID', key: 'id', width: 12 },
    { header: 'Severity', key: 'severity', width: 12 },
    { header: 'Category', key: 'category', width: 22 },
    { header: 'Check', key: 'name', width: 46 },
    { header: 'Finding / Recommendation', key: 'message', width: 70 },
  ];
  styleHeaderRow(ws.getRow(1));

  sorted.forEach((f, i) => {
    const row = ws.addRow({
      idx: i + 1,
      id: f.id,
      severity: String(f.severity || 'medium').toUpperCase(),
      category: f.category || '',
      name: f.name || '',
      message: f.message || '',
    });
    row.height = 20;
    row.eachCell((cell) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: 'middle', wrapText: true };
    });
    applySeverityStyle(row.getCell('severity'), f.severity || 'medium');
    row.getCell('idx').alignment = { vertical: 'middle', horizontal: 'center' };
  });

  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, sorted.length + 1), column: 6 },
  };
}

async function generateExcelReport(master, outFile) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'MuscleHub Automated QA';
  wb.created = new Date();
  wb.subject = 'MuscleHub 1,600 Test Case QA Report';

  const all = master.allResults || [];
  buildSummarySheet(wb, master);
  buildCasesSheet(wb, `All Cases (${all.length})`, all, false);
  buildCasesSheet(wb, 'Selenium (400)', all.filter((r) => r.suite === 'selenium'), false);
  buildCasesSheet(wb, 'Appium (400)', all.filter((r) => r.suite === 'appium'), false);
  buildCasesSheet(wb, 'Load (400)', all.filter((r) => r.suite === 'load'), true);
  buildCasesSheet(wb, 'Security (400)', all.filter((r) => r.suite === 'security'), false);
  buildFindingsSheet(wb, master.securityFindings || []);

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  await wb.xlsx.writeFile(outFile);
  return outFile;
}

module.exports = { generateExcelReport };

if (require.main === module) {
  const masterJson = path.resolve(process.argv[2] || path.join(REPORTS_DIR, 'master', 'master-qa-report.json'));
  const outXlsx = path.resolve(process.argv[3] || path.join(REPORTS_DIR, 'master', 'master-qa-report.xlsx'));
  if (!fs.existsSync(masterJson)) {
    console.error(`[EXCEL] Missing master JSON at ${masterJson}`);
    process.exit(1);
  }
  const master = JSON.parse(fs.readFileSync(masterJson, 'utf8'));
  generateExcelReport(master, outXlsx)
    .then((file) => {
      const kb = (fs.statSync(file).size / 1024).toFixed(1);
      console.log(`[EXCEL] Generated ${file} (${kb} KB, ${(master.allResults || []).length} rows)`);
    })
    .catch((err) => {
      console.error('[EXCEL] Fatal error:', err);
      process.exit(1);
    });
}
