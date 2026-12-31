# MuscleHub Automated QA Suite (1,600 Test Cases)

Complete Node.js end-to-end, load, and security testing framework covering the **React Web App** (`website/`), **Android App** (`frontend/`), and **PHP/MySQL Backend** (`backend/`).

## Test Breakdown

| Suite | Tool | Cases | Output Artifact |
| :--- | :--- | ---: | :--- |
| `selenium/` | Selenium WebDriver (Chrome) | **400** | `selenium-report` (HTML, JSON, JUnit XML, MD) |
| `appium/` | Appium 2 + UiAutomator2 + WebdriverIO | **400** | `appium-report` + `musclehub-debug-apk` |
| `load/` | Node HTTP concurrent load/latency engine | **400** | `load-report` |
| `security/` | Live DAST + Source SAST scanner | **400** | `security-report` |
| **Master** | `scripts/generate-master-report.js` | **1,600** | `master-qa-report` (Interactive HTML dashboard) |

## Running Locally

### 1. Install Test Dependencies
```bash
cd tests
npm install
```

### 2. Start Web & PHP Backend (for Selenium, Load, Security)
- Start your XAMPP Apache + MySQL (or `php -S 127.0.0.1:8000` with `backend/` linked at `/musclehub`).
- Start the React app:
```bash
cd ../website
npm install
npm run dev
```

### 3. Run Individual Suites
```bash
cd tests
npm run test:selenium   # 400 Web E2E tests (set HEADLESS=false to watch Chrome)
npm run test:load       # 400 Load & Performance tests
npm run test:security   # 400 Security tests (DAST + SAST)
npm run test:appium     # 400 Android E2E tests (requires Appium 2 + Emulator/Device + built APK)
npm run report          # Consolidates all suite reports into reports/master/master-qa-report.html
```

Or run everything together:
```bash
npm run test:all
# Or skip Appium when no emulator is running locally:
node run-all.js --skip-appium
```

### 4. Environment Overrides
| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `WEB_BASE_URL` | `http://127.0.0.1:5173` | React web app URL |
| `API_BASE_URL` | `http://127.0.0.1:8000/musclehub` | PHP backend base URL |
| `HEADLESS` | `true` | Set `false` to see Chrome during Selenium runs |
| `SECURITY_STRICT` | `false` | Set `true` to fail on security advisory warnings |
| `APPIUM_HOST` / `APPIUM_PORT` | `127.0.0.1` / `4723` | Appium 2 server |
| `ANDROID_APP_PATH` | `frontend/app/build/outputs/apk/debug/app-debug.apk` | Path to APK |

## Running in GitHub Actions (Virtually)
Open **Actions → Full Regression & Master QA Report (1600 Tests) → Run workflow**.
All 4 suites run in parallel, followed by `consolidate`, which posts the Markdown summary directly on the run page and uploads downloadable artifacts:
- `musclehub-qa-report-xlsx` (multi-sheet Excel workbook: `Summary`, `All Cases (1600)`, `Selenium (400)`, `Appium (400)`, `Load (400)`, `Security (400)`, `Security Findings`)
- `master-qa-report` (interactive HTML dashboard, Excel `.xlsx`, JSON, Markdown, JUnit XML)
- `selenium-report`
- `appium-report`
- `musclehub-debug-apk`
- `load-report`
- `security-report`
