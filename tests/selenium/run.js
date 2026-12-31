'use strict';

const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { WEB_BASE_URL, API_BASE_URL, REPORTS_DIR, QA_USER, HEADLESS } = require('../config/env');
const { runCases } = require('../lib/case-runner');
const { writeSuiteReport } = require('../lib/reporter');
const { buildSeleniumCases } = require('./suite-cases');

async function probeUrl(url) {
  try {
    const res = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(4000) });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function probeApi(baseUrl) {
  try {
    const res = await fetch(`${baseUrl}/login.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: QA_USER.email, password: QA_USER.password }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return false;
    const text = await res.text();
    return text.includes('"success":true') || text.includes('"success": true');
  } catch {
    return false;
  }
}

async function main() {
  const startedAt = Date.now();
  const webUp = await probeUrl(WEB_BASE_URL);
  if (!webUp) {
    throw new Error(`Web application is not reachable at ${WEB_BASE_URL}. Start Vite or preview server first.`);
  }

  const apiAvailable = await probeApi(API_BASE_URL);
  console.log(`[SELENIUM] Web URL: ${WEB_BASE_URL} | Backend API auth ready: ${apiAvailable}`);

  const options = new chrome.Options();
  if (HEADLESS) {
    options.addArguments('--headless=new');
  }
  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1280,800',
    '--disable-blink-features=AutomationControlled'
  );
  if (process.env.CHROME_BINARY) {
    options.setChromeBinaryPath(process.env.CHROME_BINARY);
  }

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  let results = [];
  try {
    await driver.manage().setTimeouts({ implicit: 3000, pageLoad: 15000 });
    const ctx = {
      driver,
      baseUrl: WEB_BASE_URL,
      apiBaseUrl: API_BASE_URL,
      apiAvailable,
      qaUser: QA_USER,
      lastRoute: null,
      waitForRoot: async () => {
        await driver.wait(until.elementLocated(By.css('#root')), 10000);
        await new Promise((r) => setTimeout(r, 40));
      },
    };

    const cases = buildSeleniumCases();
    console.log(`[SELENIUM] Executing ${cases.length} real Selenium WebDriver test cases...`);
    results = await runCases(cases, ctx, { label: 'SELENIUM', progressEvery: 40 });
  } finally {
    await driver.quit();
  }

  const finishedAt = Date.now();
  const { report, outDir } = writeSuiteReport(
    REPORTS_DIR,
    'selenium',
    'Selenium Web E2E Suite (400 Tests)',
    startedAt,
    finishedAt,
    results,
    {
      webBaseUrl: WEB_BASE_URL,
      apiBaseUrl: API_BASE_URL,
      apiAvailable,
      headless: HEADLESS,
      browser: 'Chrome (Selenium WebDriver)',
    }
  );

  console.log(`[SELENIUM] Done -> ${outDir}`);
  console.log(`[SELENIUM] Summary: ${JSON.stringify(report.summary)}`);
  if (report.summary.failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[SELENIUM] Fatal error:', err);
  process.exit(1);
});
