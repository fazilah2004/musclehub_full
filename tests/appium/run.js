'use strict';

const fs = require('fs');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { remote } = require('webdriverio');
const {
  APPIUM_HOST,
  APPIUM_PORT,
  APPIUM_PATH,
  ANDROID_APP_PATH,
  ANDROID_PACKAGE,
  ANDROID_ACTIVITY,
  ANDROID_DEVICE_NAME,
  ANDROID_PLATFORM_VERSION,
  REPORTS_DIR,
} = require('../config/env');
const { runCases } = require('../lib/case-runner');
const { writeSuiteReport } = require('../lib/reporter');
const { buildAppiumCases } = require('./suite-cases');

const execFileAsync = promisify(execFile);

async function adbExec(argsString) {
  const args = argsString.trim().split(/\s+/);
  const { stdout } = await execFileAsync('adb', args, { timeout: 15000, maxBuffer: 10 * 1024 * 1024 });
  return stdout;
}

async function main() {
  const startedAt = Date.now();
  if (!fs.existsSync(ANDROID_APP_PATH)) {
    throw new Error(
      `Android APK not found at ${ANDROID_APP_PATH}. Build it with "./gradlew assembleDebug" in frontend/ or set ANDROID_APP_PATH.`
    );
  }

  const capabilities = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': ANDROID_DEVICE_NAME,
    'appium:app': ANDROID_APP_PATH,
    'appium:appPackage': ANDROID_PACKAGE,
    'appium:appActivity': ANDROID_ACTIVITY,
    'appium:autoGrantPermissions': true,
    'appium:noReset': false,
    'appium:disableWindowAnimation': true,
    'appium:ignoreHiddenApiPolicyError': true,
    'appium:skipDeviceInitialization': false,
    'appium:newCommandTimeout': 180,
    'appium:uiautomator2ServerInstallTimeout': 120000,
    'appium:adbExecTimeout': 60000,
    // Dramatically speeds up UiAutomator2 on emulators (avoids 10s waitForIdle stalls per action)
    'appium:settings[waitForIdleTimeout]': 0,
    'appium:settings[waitForSelectorTimeout]': 2000,
    'appium:settings[actionAcknowledgmentTimeout]': 250,
    'appium:settings[scrollAcknowledgmentTimeout]': 200,
    'appium:settings[ignoreUnimportantViews]': false,
    'appium:settings[shouldUseCompactResponses]': true,
    'appium:settings[enableMultiWindows]': false,
  };
  if (ANDROID_PLATFORM_VERSION) {
    capabilities['appium:platformVersion'] = ANDROID_PLATFORM_VERSION;
  }

  console.log(`[APPIUM] Connecting to Appium at http://${APPIUM_HOST}:${APPIUM_PORT}${APPIUM_PATH}`);
  console.log(`[APPIUM] Installing APK: ${ANDROID_APP_PATH}`);

  const driver = await remote({
    hostname: APPIUM_HOST,
    port: APPIUM_PORT,
    path: APPIUM_PATH,
    logLevel: 'error',
    connectionRetryTimeout: 120000,
    connectionRetryCount: 2,
    capabilities,
  });

  // Reinforce fast idle settings after session creation
  await driver.updateSettings({
    waitForIdleTimeout: 0,
    waitForSelectorTimeout: 2000,
    actionAcknowledgmentTimeout: 250,
    ignoreUnimportantViews: false,
    shouldUseCompactResponses: true,
  }).catch(() => {});

  let results = [];
  try {
    const ctx = {
      driver,
      appPath: ANDROID_APP_PATH,
      adb: adbExec,
      cachedSource: '',
      packageDump: '',
      logcatCache: '',
      elCache: {},
      curScreen: '',
    };

    const cases = buildAppiumCases();
    console.log(`[APPIUM] Executing ${cases.length} fast Appium Android E2E test cases...`);
    results = await runCases(cases, ctx, { label: 'APPIUM', progressEvery: 40 });
  } finally {
    await driver.deleteSession().catch(() => {});
  }

  const finishedAt = Date.now();
  const { report, outDir } = writeSuiteReport(
    REPORTS_DIR,
    'appium',
    'Appium Android E2E Suite (400 Tests)',
    startedAt,
    finishedAt,
    results,
    {
      appiumServer: `http://${APPIUM_HOST}:${APPIUM_PORT}${APPIUM_PATH}`,
      package: ANDROID_PACKAGE,
      deviceName: ANDROID_DEVICE_NAME,
      apkPath: ANDROID_APP_PATH,
      mode: 'fast-settings (waitForIdleTimeout=0)',
    }
  );

  console.log(`[APPIUM] Done -> ${outDir}`);
  console.log(`[APPIUM] Summary: ${JSON.stringify(report.summary)}`);
  const failed = results.filter((r) => r.status === 'failed');
  if (failed.length > 0) {
    console.log(`[APPIUM] Failed cases (${failed.length}):`);
    for (const f of failed) {
      console.log(`  - ${f.id} [${f.category}] ${f.name} => ${f.message}`);
    }
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[APPIUM] Fatal error:', err);
  process.exit(1);
});
