'use strict';

const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TESTS_ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.resolve(process.env.REPORTS_DIR || path.join(TESTS_ROOT, 'reports'));

const WEB_BASE_URL = (process.env.WEB_BASE_URL || 'http://127.0.0.1:5173').replace(/\/+$/, '');
const API_BASE_URL = (process.env.API_BASE_URL || 'http://127.0.0.1:8000/musclehub').replace(/\/+$/, '');

// Appium / Android configuration
const APPIUM_HOST = process.env.APPIUM_HOST || '127.0.0.1';
const APPIUM_PORT = Number(process.env.APPIUM_PORT || 4723);
const APPIUM_PATH = process.env.APPIUM_PATH || '/';
const ANDROID_APP_PATH =
  process.env.ANDROID_APP_PATH ||
  path.join(REPO_ROOT, 'frontend', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const ANDROID_PACKAGE = process.env.ANDROID_PACKAGE || 'com.example.musclehub';
const ANDROID_ACTIVITY = process.env.ANDROID_ACTIVITY || '.MainActivity';
const ANDROID_DEVICE_NAME = process.env.ANDROID_DEVICE_NAME || 'Android Emulator';
const ANDROID_PLATFORM_VERSION = process.env.ANDROID_PLATFORM_VERSION || '';

// Seeded QA credentials (also seeded in CI right after importing create_users_table.sql)
const QA_USER = {
  username: process.env.QA_USERNAME || 'qa_tester',
  email: process.env.QA_EMAIL || 'qa.tester@gmail.com',
  password: process.env.QA_PASSWORD || 'Muscle123',
};

const SECURITY_STRICT = String(process.env.SECURITY_STRICT || 'false').toLowerCase() === 'true';
const HEADLESS = String(process.env.HEADLESS || 'true').toLowerCase() !== 'false';

module.exports = {
  REPO_ROOT,
  TESTS_ROOT,
  REPORTS_DIR,
  WEB_BASE_URL,
  API_BASE_URL,
  APPIUM_HOST,
  APPIUM_PORT,
  APPIUM_PATH,
  ANDROID_APP_PATH,
  ANDROID_PACKAGE,
  ANDROID_ACTIVITY,
  ANDROID_DEVICE_NAME,
  ANDROID_PLATFORM_VERSION,
  QA_USER,
  SECURITY_STRICT,
  HEADLESS,
};
