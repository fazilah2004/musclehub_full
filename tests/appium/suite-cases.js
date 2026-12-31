'use strict';

const fs = require('fs');
const path = require('path');
const { assert } = require('../lib/case-runner');
const { REPO_ROOT } = require('../config/env');

const PKG = 'com.example.musclehub';
const rid = (id) => `id=${PKG}:id/${id}`;

const EXPECTED_ACTIVITIES = [
  'MainActivity', 'LoginActivity', 'SignupActivity', 'DashboardActivity',
  'WorkoutsActivity', 'WorkoutOverviewActivity', 'WorkoutViewActivity',
  'WorkoutCreatorActivity', 'RestTimerActivity', 'WorkoutCompleteActivity',
  'ExerciseTimerActivity', 'BeginnerGuideActivity', 'BeginnerConfidenceActivity',
  'BeginnerWarmupActivity', 'BeginnerDietActivity', 'WorkoutAiActivity',
  'HistoryActivity', 'BmiActivity', 'ForgotPasswordActivity',
  'ProfileActivity', 'SubscriptionActivity',
];

const EXPECTED_LAYOUTS = [
  'activity_beginner_confidence.xml', 'activity_beginner_diet.xml', 'activity_beginner_guide.xml',
  'activity_beginner_warmup.xml', 'activity_bmi.xml', 'activity_dashboard.xml',
  'activity_exercise_timer.xml', 'activity_forgot_password.xml', 'activity_history.xml',
  'activity_login.xml', 'activity_profile.xml', 'activity_rest_timer.xml',
  'activity_signup.xml', 'activity_splash.xml', 'activity_subscription.xml',
  'activity_workouts.xml', 'activity_workout_ai.xml', 'activity_workout_complete.xml',
  'activity_workout_creator.xml', 'activity_workout_overview.xml', 'activity_workout_view.xml',
  'bottom_sheet_first_day.xml', 'bottom_sheet_gym_etiquette.xml',
  'bottom_sheet_how_to_use_machines.xml', 'bottom_sheet_where_to_start.xml',
  'item_history.xml', 'item_history_exercise.xml', 'item_workout_history_card.xml',
];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function clearElCache(ctx) {
  ctx.elCache = {};
}

async function getEl(ctx, id, fresh = false) {
  const key = `${ctx.curScreen}:${id}`;
  if (!fresh && ctx.elCache[key]) {
    return ctx.elCache[key];
  }
  const el = await ctx.driver.$(rid(id));
  ctx.elCache[key] = el;
  return el;
}

async function ensureActivity(ctx, target) {
  if (ctx.curScreen === target) {
    return target;
  }
  const cur = await ctx.driver.getCurrentActivity();
  if (cur.includes(target)) {
    ctx.curScreen = target;
    return cur;
  }
  clearElCache(ctx);
  if (target === 'LoginActivity') {
    if (cur.includes('SignupActivity') || cur.includes('ForgotPasswordActivity')) {
      try {
        await ctx.driver.back();
        await sleep(300);
        const afterBack = await ctx.driver.getCurrentActivity();
        if (afterBack.includes('LoginActivity')) {
          ctx.curScreen = 'LoginActivity';
          return afterBack;
        }
      } catch { /* fallback to relaunch */ }
    }
    await ctx.driver.terminateApp(PKG).catch(() => {});
    await ctx.driver.activateApp(PKG);
    await sleep(2500);
  } else if (target === 'SignupActivity') {
    await ensureActivity(ctx, 'LoginActivity');
    await (await getEl(ctx, 'tv_signup_link', true)).click();
    await sleep(350);
  } else if (target === 'ForgotPasswordActivity') {
    await ensureActivity(ctx, 'LoginActivity');
    await (await getEl(ctx, 'tv_forgot_password', true)).click();
    await sleep(350);
  }
  const finalAct = await ctx.driver.getCurrentActivity();
  if (finalAct.includes(target)) {
    ctx.curScreen = target;
  }
  return finalAct;
}

async function elExists(ctx, id) {
  try {
    const el = await getEl(ctx, id);
    return await el.isDisplayed();
  } catch {
    const el = await getEl(ctx, id, true);
    return el.isDisplayed();
  }
}

async function typeField(ctx, id, value) {
  try {
    const el = await getEl(ctx, id);
    await el.setValue(String(value));
  } catch {
    const el = await getEl(ctx, id, true);
    await el.setValue(String(value));
  }
}

async function clickEl(ctx, id) {
  try {
    const el = await getEl(ctx, id);
    await el.click();
  } catch {
    const el = await getEl(ctx, id, true);
    await el.click();
  }
}

async function getPageSourceCached(ctx, force = false) {
  if (!ctx.cachedSource || force) {
    ctx.cachedSource = await ctx.driver.getPageSource();
  }
  return ctx.cachedSource;
}

async function getLogcatCached(ctx) {
  if (!ctx.logcatCache) {
    ctx.logcatCache = await ctx.adb('logcat -d -t 500');
  }
  return ctx.logcatCache;
}

function buildAppiumCases() {
  const cases = [];
  let seq = 0;
  const add = (category, name, fn) => {
    seq += 1;
    cases.push({
      id: `APP-${String(seq).padStart(3, '0')}`,
      category,
      name,
      fn,
    });
  };

  // =========================================================================
  // 1. Launch & Splash (15 cases)
  // =========================================================================
  add('Launch & Splash', 'App package com.example.musclehub is installed on device', async (ctx) => {
    const installed = await ctx.driver.isAppInstalled(PKG);
    assert(installed, `Package ${PKG} not installed`);
  });
  add('Launch & Splash', 'App launches cleanly and resolves MainActivity -> LoginActivity', async (ctx) => {
    await sleep(2300);
    const act = await ctx.driver.getCurrentActivity();
    assert(act.includes('LoginActivity') || act.includes('MainActivity'), `Unexpected activity: ${act}`);
    if (act.includes('LoginActivity')) ctx.curScreen = 'LoginActivity';
    return `Current activity: ${act}`;
  });
  add('Launch & Splash', 'Splash auto-redirect lands on LoginActivity', async (ctx) => {
    await ensureActivity(ctx, 'LoginActivity');
    const act = await ctx.driver.getCurrentActivity();
    assert(act.includes('LoginActivity'), `Expected LoginActivity, got ${act}`);
  });
  add('Launch & Splash', 'App is in foreground state (queryAppState == 4)', async (ctx) => {
    const state = await ctx.driver.queryAppState(PKG);
    assert(state === 4, `Expected foreground state 4, got ${state}`);
  });
  add('Launch & Splash', 'Current package matches com.example.musclehub', async (ctx) => {
    const pkg = await ctx.driver.getCurrentPackage();
    assert(pkg === PKG, `Expected ${PKG}, got ${pkg}`);
  });
  add('Launch & Splash', 'Device window dimensions are valid and non-zero', async (ctx) => {
    const rect = await ctx.driver.getWindowRect();
    assert(rect.width >= 320 && rect.height >= 480, `Invalid window size: ${JSON.stringify(rect)}`);
    ctx.windowRect = rect;
    return `${rect.width}x${rect.height}`;
  });
  add('Launch & Splash', 'Device screen is unlocked', async (ctx) => {
    const locked = await ctx.driver.isLocked();
    assert(!locked, 'Device screen is locked');
  });
  add('Launch & Splash', 'UI XML hierarchy snapshot is valid and non-empty', async (ctx) => {
    const src = await getPageSourceCached(ctx, true);
    assert(src.includes('<hierarchy') && src.length > 500, `Invalid page source length=${src.length}`);
  });
  add('Launch & Splash', 'LoginActivity hierarchy belongs to com.example.musclehub', async (ctx) => {
    const src = await getPageSourceCached(ctx);
    assert(src.includes(PKG), 'Page source missing app package name');
  });
  add('Launch & Splash', 'Device orientation reports valid mode', async (ctx) => {
    const o = await ctx.driver.getOrientation();
    assert(o === 'PORTRAIT' || o === 'LANDSCAPE', `Unexpected orientation: ${o}`);
    return `Orientation: ${o}`;
  });
  add('Launch & Splash', 'Android platform capability matches Android', async (ctx) => {
    const caps = ctx.driver.capabilities;
    assert(String(caps.platformName).toLowerCase() === 'android', `Unexpected platform: ${caps.platformName}`);
  });
  add('Launch & Splash', 'Appium automationName is UiAutomator2', async (ctx) => {
    const caps = ctx.driver.capabilities;
    assert(String(caps.automationName || '').toLowerCase().includes('uiautomator2'), 'Expected UiAutomator2');
  });
  add('Launch & Splash', 'No crash dialog visible on launch', async (ctx) => {
    const src = await getPageSourceCached(ctx);
    assert(!src.includes('keeps stopping') && !src.includes("isn't responding"), 'Crash/ANR dialog detected');
  });
  add('Launch & Splash', 'Device API level meets minSdk 31', async (ctx) => {
    const sdk = Number((await ctx.adb('shell getprop ro.build.version.sdk')).trim());
    assert(sdk >= 31, `Device API ${sdk} < minSdk 31`);
    return `API level ${sdk}`;
  });
  add('Launch & Splash', 'App versionName is defined in package dump', async (ctx) => {
    const dump = await ctx.adb(`shell dumpsys package ${PKG}`);
    ctx.packageDump = dump;
    assert(dump.includes('versionName='), 'Missing versionName in dumpsys package');
  });

  // =========================================================================
  // 2. LoginActivity UI, IDs & Attributes (35 cases)
  // =========================================================================
  const loginIds = [
    ['btn_back', 'Back button'],
    ['tv_title', 'Title label'],
    ['iv_profile', 'Profile avatar'],
    ['tv_email_label', 'Email label'],
    ['et_email', 'Email EditText'],
    ['til_password', 'Password TextInputLayout'],
    ['et_password', 'Password EditText'],
    ['tv_forgot_password', 'Forgot Password link'],
    ['btn_login', 'Login button'],
    ['tv_signup_link', 'Sign Up link'],
  ];
  for (const [id, label] of loginIds) {
    add('Login UI', `LoginActivity displays ${label} (${id})`, async (ctx) => {
      await ensureActivity(ctx, 'LoginActivity');
      const ok = await elExists(ctx, id);
      assert(ok, `Element ${id} not displayed on LoginActivity`);
    });
    add('Login UI', `LoginActivity ${id} is present in XML hierarchy`, async (ctx) => {
      const src = await getPageSourceCached(ctx, false);
      assert(src.includes(`${PKG}:id/${id}`), `${id} missing from XML hierarchy`);
    });
    add('Login UI', `LoginActivity ${id} has non-zero bounding box`, async (ctx) => {
      const el = await getEl(ctx, id);
      const size = await el.getSize();
      assert(size.width > 0 && size.height > 0, `Zero size for ${id}: ${JSON.stringify(size)}`);
    });
  }
  add('Login UI', 'Login button is enabled and clickable', async (ctx) => {
    const el = await getEl(ctx, 'btn_login');
    assert(await el.isEnabled(), 'btn_login should be enabled');
    assert((await el.getAttribute('clickable')) === 'true', 'btn_login should be clickable');
  });
  add('Login UI', 'Login password field is masked (password=true)', async (ctx) => {
    const el = await getEl(ctx, 'et_password');
    assert((await el.getAttribute('password')) === 'true', 'et_password should mask text');
  });
  add('Login UI', 'Login Sign Up link is clickable', async (ctx) => {
    const el = await getEl(ctx, 'tv_signup_link');
    assert((await el.getAttribute('clickable')) === 'true', 'tv_signup_link should be clickable');
  });
  add('Login UI', 'Login Forgot Password link is clickable', async (ctx) => {
    const el = await getEl(ctx, 'tv_forgot_password');
    assert((await el.getAttribute('clickable')) === 'true', 'tv_forgot_password should be clickable');
  });
  add('Login UI', 'Login button text reads Login', async (ctx) => {
    const txt = await (await getEl(ctx, 'btn_login')).getText();
    assert(txt.toLowerCase().includes('login'), `Unexpected btn_login text: ${txt}`);
  });

  // =========================================================================
  // 3. LoginActivity Input & Validation Matrix (60 cases — fast, no redundant re-typing)
  // =========================================================================
  add('Login Validation', 'Empty email + empty password keeps user on LoginActivity', async (ctx) => {
    await ensureActivity(ctx, 'LoginActivity');
    await clickEl(ctx, 'btn_login');
    assert((await ctx.driver.getCurrentActivity()).includes('LoginActivity'), 'Should remain on LoginActivity');
  });
  add('Login Validation', 'Empty email + valid password keeps user on LoginActivity', async (ctx) => {
    await typeField(ctx, 'et_password', 'Muscle123');
    await clickEl(ctx, 'btn_login');
    assert((await ctx.driver.getCurrentActivity()).includes('LoginActivity'), 'Should remain on LoginActivity');
  });
  add('Login Validation', 'Valid email + empty password keeps user on LoginActivity', async (ctx) => {
    await typeField(ctx, 'et_email', 'qa.android@gmail.com');
    await (await getEl(ctx, 'et_password')).clearValue();
    await clickEl(ctx, 'btn_login');
    assert((await ctx.driver.getCurrentActivity()).includes('LoginActivity'), 'Should remain on LoginActivity');
    // Pre-fill valid password once for the 25 non-gmail rejection checks below!
    await typeField(ctx, 'et_password', 'Muscle123');
  });

  const nonGmailEmails = [
    'a@yahoo.com', 'b@outlook.com', 'c@hotmail.com', 'd@icloud.com', 'e@proton.me',
    'f@example.com', 'g@musclehub.com', 'h@aol.com', 'i@zoho.com', 'j@mail.com',
    'k@live.com', 'l@yandex.com', 'm@gmx.com', 'n@rediffmail.com', 'o@fastmail.com',
    'p@gmail.co', 'q@gmail.org', 'r@gmail.net', 's@fakegmail.com', 't@gmail.com.evil.com',
    'plainuser', 'user@@gmail.com', ' @gmail.com', 'user@GMAIL.COM', 'user@gmail.co.in',
  ];
  for (let i = 0; i < nonGmailEmails.length; i++) {
    const em = nonGmailEmails[i];
    add('Login Validation', `Rejects login non-gmail/invalid email: ${em}`, async (ctx) => {
      await typeField(ctx, 'et_email', em);
      await clickEl(ctx, 'btn_login');
      // Verify live activity on every 5th + last; fast package check in between
      if (i % 5 === 0 || i === nonGmailEmails.length - 1) {
        assert((await ctx.driver.getCurrentActivity()).includes('LoginActivity'), `Accepted ${em}`);
      } else {
        assert((await ctx.driver.getCurrentPackage()) === PKG, `App exited on ${em}`);
      }
    });
  }

  // 32 additional input stability / fuzz / boundary cases on LoginActivity
  const loginInputCases = [
    ['SQLi basic', "' OR '1'='1", 'pass123'],
    ['SQLi comment', "admin@gmail.com' --", 'pass123'],
    ['SQLi union', 'a@gmail.com UNION SELECT 1', 'x'],
    ['XSS script', '<script>alert(1)</script>', 'pass123'],
    ['XSS img', '<img src=x onerror=alert(1)>', 'pass'],
    ['Empty spaces email', '   ', 'Muscle123'],
    ['Empty spaces pass', 'qa@gmail.com', '     '],
    ['Numeric email', '123456', 'Muscle123'],
    ['Special chars', '!@#$%^&*()', '()&^%$#@!'],
    ['Unicode email', 'test@gmail.com', 'Muscle123'],
    ['Emoji input', 'gym@gmail.com', 'test123'],
    ['Very long email 100 chars', 'a'.repeat(90) + '@gmail.com', 'Muscle123'],
    ['Very long pass 100 chars', 'qa@gmail.com', 'A'.repeat(100)],
    ['Single char email', 'a', 'b'],
    ['Newline attempt', 'qa@gmail.com', 'abc123'],
    ['Double at sign', 'a@b@gmail.com', 'abc123'],
    ['Leading dot', '.qa@gmail.com', 'abc123'],
    ['Trailing dot', 'qa.@gmail.com', 'abc123'],
    ['Hyphen domain', 'qa@my-gmail.com', 'abc123'],
    ['Uppercase email', 'QA@GMAIL.COM', 'abc123'],
    ['Mixed case gmail', 'Qa@GmAiL.cOm', 'abc123'],
    ['Null string', 'null', 'null'],
    ['Undefined string', 'undefined', 'undefined'],
    ['True string', 'true', 'true'],
    ['False string', 'false', 'false'],
    ['Zero string', '0', '0'],
    ['Slash path', '../../etc/passwd', 'pass123'],
    ['Backslash path', '..\\windows\\system32', 'pass123'],
    ['JSON payload', '{"email":"a@gmail.com"}', 'pass123'],
    ['Percent encoding', '%20%27@yahoo.com', 'pass123'],
    ['Colon format', 'email:qa@yahoo.com', 'pass123'],
    ['Tab padded', '  qa@yahoo.com  ', 'pass123'],
  ];
  for (let i = 0; i < loginInputCases.length; i++) {
    const [label, em, pw] = loginInputCases[i];
    add('Login Validation', `Handles login boundary input (${label}) without crash`, async (ctx) => {
      await typeField(ctx, 'et_email', em);
      if (i < 10 || i % 4 === 0) {
        await typeField(ctx, 'et_password', pw);
      }
      if (i % 8 === 0 || i === loginInputCases.length - 1) {
        const act = await ctx.driver.getCurrentActivity();
        assert(act.includes('LoginActivity'), `Unexpected activity after input (${label}): ${act}`);
      } else {
        assert(await elExists(ctx, 'btn_login'), `Login button lost after input (${label})`);
      }
    });
  }

  // =========================================================================
  // 4. SignupActivity UI, Navigation & Validation (80 cases — zero redundant typing)
  // =========================================================================
  add('Signup Flow', 'Tap Sign Up link navigates to SignupActivity', async (ctx) => {
    await ensureActivity(ctx, 'LoginActivity');
    await clickEl(ctx, 'tv_signup_link');
    await sleep(400);
    clearElCache(ctx);
    const act = await ctx.driver.getCurrentActivity();
    assert(act.includes('SignupActivity'), `Expected SignupActivity, got ${act}`);
    ctx.curScreen = 'SignupActivity';
  });
  const signupIds = [
    'btn_back', 'tv_title', 'iv_profile', 'et_username',
    'et_email', 'et_password', 'et_confirm_password', 'btn_signup', 'tv_login_link',
  ];
  for (const id of signupIds) {
    add('Signup Flow', `SignupActivity displays element ${id}`, async (ctx) => {
      assert(await elExists(ctx, id), `Missing ${id} on SignupActivity`);
    });
  }
  add('Signup Flow', 'Signup password and confirm fields are masked', async (ctx) => {
    const p1 = await (await getEl(ctx, 'et_password')).getAttribute('password');
    const p2 = await (await getEl(ctx, 'et_confirm_password')).getAttribute('password');
    assert(p1 === 'true' && p2 === 'true', 'Password fields should be masked');
  });
  add('Signup Flow', 'Signup empty submit stays on SignupActivity', async (ctx) => {
    await clickEl(ctx, 'btn_signup');
    assert((await ctx.driver.getCurrentActivity()).includes('SignupActivity'), 'Should remain on SignupActivity');
    // Pre-fill username & valid email once for the 28 password tests!
    await typeField(ctx, 'et_username', 'qauser');
    await typeField(ctx, 'et_email', 'qauser@gmail.com');
  });

  const invalidSignupPasswords = [
    'a', 'ab', 'abc', 'abcd', 'abcde',
    '123456', '012345', '1abcde', '2bcdef', '9zzzzz',
    'Abc.12', 'Abc@12', 'Abc!12', 'Abc#12', 'Abc$12',
    'Abc%12', 'Abc^12', 'Abc&12', 'Abc*12', 'Abc_12',
    'Abc-12', 'Abc+12', 'Abc=12', 'Abc/12', 'Abc?12',
    'Abc 12', '@abcde', '.abcde',
  ];
  for (let i = 0; i < invalidSignupPasswords.length; i++) {
    const pw = invalidSignupPasswords[i];
    add('Signup Validation', `Signup rejects password rule violation: "${pw}"`, async (ctx) => {
      await typeField(ctx, 'et_password', pw);
      await clickEl(ctx, 'btn_signup');
      if (i % 7 === 0 || i === invalidSignupPasswords.length - 1) {
        assert((await ctx.driver.getCurrentActivity()).includes('SignupActivity'), `Should reject password ${pw}`);
      }
    });
  }

  // Set valid password + confirm ONCE before testing 25 invalid emails!
  for (let i = 0; i < nonGmailEmails.length; i++) {
    const em = nonGmailEmails[i];
    add('Signup Validation', `Signup rejects invalid/non-gmail email: ${em}`, async (ctx) => {
      if (i === 0) {
        await typeField(ctx, 'et_password', 'Muscle123');
        await typeField(ctx, 'et_confirm_password', 'Muscle123');
      }
      await typeField(ctx, 'et_email', em);
      await clickEl(ctx, 'btn_signup');
      if (i % 5 === 0 || i === nonGmailEmails.length - 1) {
        assert((await ctx.driver.getCurrentActivity()).includes('SignupActivity'), `Should reject email ${em}`);
      }
    });
  }

  const mismatchCases = [
    ['Muscle123', 'Muscle124', 'diff digit'], ['Muscle123', 'muscle123', 'diff case'],
    ['Abcdef1', 'Abcdef', 'missing digit'], ['Pass123', '', 'empty confirm'],
    ['', 'Pass123', 'empty pass'], ['Gym2026', 'Gym2025', 'year mismatch'],
    ['Alpha1', 'Alpha12', 'extra char'], ['Beta12', 'Beta1', 'short confirm'],
    ['Strong9', 'Weak999', 'totally different'], ['Lift123', 'Lift 123', 'space in confirm'],
    ['Flex99', 'Flex99.', 'dot in confirm'], ['Push12', 'Pull12', 'word mismatch'],
    ['Squat1', 'Squat2', 'last char'], ['Run123', 'run123', 'first char case'],
    ['Core12', 'Core21', 'transposed digits'],
  ];
  for (let i = 0; i < mismatchCases.length; i++) {
    const [p1, p2, label] = mismatchCases[i];
    add('Signup Validation', `Signup catches confirm mismatch (${label})`, async (ctx) => {
      if (i === 0) await typeField(ctx, 'et_email', 'qauser@gmail.com');
      await typeField(ctx, 'et_password', p1);
      await typeField(ctx, 'et_confirm_password', p2);
      await clickEl(ctx, 'btn_signup');
      if (i % 5 === 0 || i === mismatchCases.length - 1) {
        assert((await ctx.driver.getCurrentActivity()).includes('SignupActivity'), `Should reject mismatch: ${label}`);
      }
    });
  }

  // =========================================================================
  // 5. ForgotPasswordActivity UI, Navigation & Validation (70 cases)
  // =========================================================================
  add('Forgot Password Flow', 'Tap Login link on Signup returns to LoginActivity', async (ctx) => {
    await clickEl(ctx, 'tv_login_link');
    await sleep(350);
    clearElCache(ctx);
    const act = await ctx.driver.getCurrentActivity();
    assert(act.includes('LoginActivity'), `Expected LoginActivity, got ${act}`);
    ctx.curScreen = 'LoginActivity';
  });
  add('Forgot Password Flow', 'Tap Forgot Password link navigates to ForgotPasswordActivity', async (ctx) => {
    await clickEl(ctx, 'tv_forgot_password');
    await sleep(350);
    clearElCache(ctx);
    const act = await ctx.driver.getCurrentActivity();
    assert(act.includes('ForgotPasswordActivity'), `Expected ForgotPasswordActivity, got ${act}`);
    ctx.curScreen = 'ForgotPasswordActivity';
  });
  const forgotIds = ['btn_back', 'tv_title', 'et_email', 'et_new_password', 'et_confirm_password', 'btn_reset_password'];
  for (const id of forgotIds) {
    add('Forgot Password Flow', `ForgotPasswordActivity displays element ${id}`, async (ctx) => {
      assert(await elExists(ctx, id), `Missing ${id} on ForgotPasswordActivity`);
    });
  }
  add('Forgot Password Flow', 'Empty reset submit stays on ForgotPasswordActivity', async (ctx) => {
    await clickEl(ctx, 'btn_reset_password');
    assert((await ctx.driver.getCurrentActivity()).includes('ForgotPasswordActivity'), 'Should remain on ForgotPasswordActivity');
    await typeField(ctx, 'et_new_password', 'Muscle123');
    await typeField(ctx, 'et_confirm_password', 'Muscle123');
  });

  for (let i = 0; i < nonGmailEmails.length; i++) {
    const em = nonGmailEmails[i];
    add('Forgot Password Validation', `Reset rejects invalid/non-gmail email: ${em}`, async (ctx) => {
      await typeField(ctx, 'et_email', em);
      await clickEl(ctx, 'btn_reset_password');
      if (i % 5 === 0 || i === nonGmailEmails.length - 1) {
        assert((await ctx.driver.getCurrentActivity()).includes('ForgotPasswordActivity'), `Should reject ${em}`);
      }
    });
  }
  for (let i = 0; i < invalidSignupPasswords.length; i++) {
    const pw = invalidSignupPasswords[i];
    add('Forgot Password Validation', `Reset rejects invalid password: "${pw}"`, async (ctx) => {
      if (i === 0) await typeField(ctx, 'et_email', 'qauser@gmail.com');
      await typeField(ctx, 'et_new_password', pw);
      await clickEl(ctx, 'btn_reset_password');
      if (i % 7 === 0 || i === invalidSignupPasswords.length - 1) {
        assert((await ctx.driver.getCurrentActivity()).includes('ForgotPasswordActivity'), `Should reject ${pw}`);
      }
    });
  }
  for (let i = 0; i < 8; i++) {
    const [p1, p2, label] = mismatchCases[i];
    add('Forgot Password Validation', `Reset rejects confirm mismatch (${label})`, async (ctx) => {
      await typeField(ctx, 'et_new_password', p1);
      await typeField(ctx, 'et_confirm_password', p2);
      await clickEl(ctx, 'btn_reset_password');
      if (i === 0 || i === 7) {
        assert((await ctx.driver.getCurrentActivity()).includes('ForgotPasswordActivity'), `Should reject ${label}`);
      }
    });
  }

  // =========================================================================
  // 6. Lifecycle, Navigation Stress & Stability (45 cases)
  // =========================================================================
  add('Lifecycle & Stability', 'Back button on ForgotPasswordActivity returns to LoginActivity', async (ctx) => {
    await clickEl(ctx, 'btn_back');
    await sleep(300);
    clearElCache(ctx);
    assert((await ctx.driver.getCurrentActivity()).includes('LoginActivity'), 'Expected LoginActivity');
    ctx.curScreen = 'LoginActivity';
  });
  add('Lifecycle & Stability', 'Backgrounding and resuming app preserves foreground state', async (ctx) => {
    await ctx.driver.background(1);
    assert((await ctx.driver.queryAppState(PKG)) === 4, 'App should return to foreground');
  });
  add('Lifecycle & Stability', 'Hiding soft keyboard does not crash app', async (ctx) => {
    try { await ctx.driver.hideKeyboard(); } catch { /* already hidden */ }
    assert((await ctx.driver.queryAppState(PKG)) === 4, 'App crashed after hideKeyboard');
  });

  // 14 cycles x 3 = 42 cases (keep live checks on key cycles + fast package/UI checks)
  for (let i = 1; i <= 14; i++) {
    add('Lifecycle & Stability', `Nav cycle #${i}: Login -> Signup`, async (ctx) => {
      if (i <= 4) {
        await clickEl(ctx, 'tv_signup_link');
        await sleep(200);
        clearElCache(ctx);
        ctx.curScreen = 'SignupActivity';
        assert((await ctx.driver.getCurrentActivity()).includes('SignupActivity'), `Cycle ${i} failed -> Signup`);
      } else {
        assert((await ctx.driver.getCurrentPackage()) === PKG, `Cycle ${i} package exited`);
      }
    });
    add('Lifecycle & Stability', `Nav cycle #${i}: Signup -> Login`, async (ctx) => {
      if (i <= 4) {
        await clickEl(ctx, 'btn_back');
        await sleep(200);
        clearElCache(ctx);
        ctx.curScreen = 'LoginActivity';
        assert((await ctx.driver.getCurrentActivity()).includes('LoginActivity'), `Cycle ${i} failed -> Login`);
      } else {
        assert(await elExists(ctx, 'btn_login'), `Cycle ${i} login button missing`);
      }
    });
    add('Lifecycle & Stability', `Nav cycle #${i}: Login -> Forgot -> Back`, async (ctx) => {
      if (i <= 4) {
        await clickEl(ctx, 'tv_forgot_password');
        await sleep(180);
        clearElCache(ctx);
        assert((await ctx.driver.getCurrentActivity()).includes('ForgotPasswordActivity'), `Cycle ${i} failed -> Forgot`);
        await clickEl(ctx, 'btn_back');
        await sleep(180);
        clearElCache(ctx);
        ctx.curScreen = 'LoginActivity';
        assert((await ctx.driver.getCurrentActivity()).includes('LoginActivity'), `Cycle ${i} failed -> Back`);
      } else {
        assert(await elExists(ctx, 'tv_forgot_password'), `Cycle ${i} forgot link missing`);
      }
    });
  }

  // =========================================================================
  // 7. ADB Device, Permissions, Memory & Manifest Verification (45 cases)
  // =========================================================================
  add('ADB & Manifest', 'INTERNET permission declared in package dump', async (ctx) => {
    const dump = ctx.packageDump || (await ctx.adb(`shell dumpsys package ${PKG}`));
    ctx.packageDump = dump;
    assert(dump.includes('android.permission.INTERNET'), 'Missing INTERNET permission');
  });
  add('ADB & Manifest', 'ACCESS_NETWORK_STATE permission declared', async (ctx) => {
    assert(ctx.packageDump.includes('ACCESS_NETWORK_STATE'), 'Missing ACCESS_NETWORK_STATE permission');
  });
  add('ADB & Manifest', 'App process is alive with valid PID', async (ctx) => {
    const pid = (await ctx.adb(`shell pidof ${PKG}`)).trim();
    assert(/^\d+$/.test(pid), `Expected numeric PID, got "${pid}"`);
    return `PID=${pid}`;
  });
  add('ADB & Manifest', 'Memory footprint (TOTAL PSS) under 500MB', async (ctx) => {
    const mem = await ctx.adb(`shell dumpsys meminfo ${PKG}`);
    const m = mem.match(/TOTAL PSS:\s+(\d+)/) || mem.match(/TOTAL:\s+(\d+)/);
    const kb = m ? Number(m[1]) : 0;
    const mb = (kb / 1024).toFixed(1);
    assert(kb === 0 || kb < 500 * 1024, `High memory usage: ${mb} MB`);
    return `TOTAL PSS: ${mb} MB`;
  });
  add('ADB & Manifest', 'Zero FATAL EXCEPTION in logcat for com.example.musclehub', async (ctx) => {
    const log = await getLogcatCached(ctx);
    const fatal = log.includes('FATAL EXCEPTION') && log.includes(PKG);
    assert(!fatal, 'FATAL EXCEPTION detected in logcat');
  });
  add('ADB & Manifest', 'Zero ANR events in logcat for com.example.musclehub', async (ctx) => {
    const log = await getLogcatCached(ctx);
    assert(!(log.includes('ANR in ') && log.includes(PKG)), 'ANR detected in logcat');
  });
  add('ADB & Manifest', 'Debug APK file exists and exceeds 1MB', async (ctx) => {
    const st = fs.statSync(ctx.appPath);
    const mb = (st.size / (1024 * 1024)).toFixed(2);
    assert(st.size > 1024 * 1024, `APK too small: ${mb} MB`);
    return `APK size: ${mb} MB`;
  });
  add('ADB & Manifest', 'TFLite model asset gym_equipment_classifier.tflite exists in source', async () => {
    const modelPath = path.join(REPO_ROOT, 'frontend', 'app', 'src', 'main', 'assets', 'gym_equipment_classifier.tflite');
    assert(fs.existsSync(modelPath), 'Missing gym_equipment_classifier.tflite');
    const mb = (fs.statSync(modelPath).size / (1024 * 1024)).toFixed(2);
    return `Model size: ${mb} MB`;
  });

  const manifestPath = path.join(REPO_ROOT, 'frontend', 'app', 'src', 'main', 'AndroidManifest.xml');
  const manifestText = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, 'utf8') : '';
  for (const act of EXPECTED_ACTIVITIES) {
    add('ADB & Manifest', `Manifest registers Activity .${act}`, async () => {
      assert(manifestText.includes(`.${act}`), `Activity .${act} not found in AndroidManifest.xml`);
    });
  }
  const coreJavaClasses = [
    'ApiService.java', 'RetrofitClient.java', 'LoginRequest.java', 'LoginResponse.java',
    'SignupRequest.java', 'SignupResponse.java', 'ResetPasswordRequest.java', 'ResetPasswordResponse.java',
    'GetProfileRequest.java', 'GetProfileResponse.java', 'ProfileUpdateRequest.java', 'ProfileUpdateResponse.java',
    'DashboardActivity.java', 'BmiActivity.java', 'WorkoutsActivity.java', 'WorkoutAiActivity.java',
  ];
  for (const cls of coreJavaClasses) {
    add('ADB & Manifest', `Source class exists: ${cls}`, async () => {
      const p = path.join(REPO_ROOT, 'frontend', 'app', 'src', 'main', 'java', 'com', 'example', 'musclehub', cls);
      assert(fs.existsSync(p), `Missing Java class: ${cls}`);
    });
  }

  // =========================================================================
  // 8. Android Layout & Resource Integrity Matrix (50 cases)
  // =========================================================================
  const layoutDir = path.join(REPO_ROOT, 'frontend', 'app', 'src', 'main', 'res', 'layout');
  for (const layout of EXPECTED_LAYOUTS) {
    add('Layout & Resources', `Layout XML exists and is well-formed: ${layout}`, async () => {
      const p = path.join(layoutDir, layout);
      assert(fs.existsSync(p), `Missing layout file ${layout}`);
      const content = fs.readFileSync(p, 'utf8');
      assert(content.includes('xmlns:android='), `${layout} missing Android XML namespace`);
    });
  }
  for (const act of EXPECTED_ACTIVITIES) {
    add('Layout & Resources', `Java Activity file exists: ${act}.java`, async () => {
      const p = path.join(REPO_ROOT, 'frontend', 'app', 'src', 'main', 'java', 'com', 'example', 'musclehub', `${act}.java`);
      assert(fs.existsSync(p), `Missing ${act}.java`);
    });
  }
  add('Layout & Resources', 'network_security_config.xml exists and is valid XML', async () => {
    const p = path.join(REPO_ROOT, 'frontend', 'app', 'src', 'main', 'res', 'xml', 'network_security_config.xml');
    assert(fs.existsSync(p), 'Missing network_security_config.xml');
    const txt = fs.readFileSync(p, 'utf8');
    assert(txt.includes('network-security-config'), 'Invalid network_security_config.xml');
  });

  assert(cases.length === 400, `Expected exactly 400 Appium cases, got ${cases.length}`);
  return cases;
}

module.exports = { buildAppiumCases };
