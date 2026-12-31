#!/usr/bin/env bash
set -uo pipefail

echo "=== Emulator & Environment ==="
adb devices
adb wait-for-device
adb shell input keyevent 82 || true
echo "NODE=$(node -v) APPIUM=$(appium -v) ANDROID_HOME=${ANDROID_HOME:-unset}"

echo "=== Starting Appium 2 Server ==="
nohup appium --address 127.0.0.1 --port 4723 --log-level warn > /tmp/appium.log 2>&1 &
APPIUM_PID=$!

cleanup() {
  kill "$APPIUM_PID" >/dev/null 2>&1 || true
}
trap cleanup EXIT

READY=0
for i in $(seq 1 60); do
  if curl -sf http://127.0.0.1:4723/status >/dev/null; then
    echo "Appium server ready (${i}s)"
    READY=1
    break
  fi
  sleep 1
done

if [ "$READY" -ne 1 ]; then
  echo "ERROR: Appium server failed to start within 60s"
  cat /tmp/appium.log || true
  exit 1
fi

echo "=== Running 400 Appium Android E2E Tests ==="
node tests/appium/run.js
TEST_EXIT=$?

if [ "$TEST_EXIT" -ne 0 ]; then
  echo "=== Appium exited with code $TEST_EXIT — last 100 log lines ==="
  tail -n 100 /tmp/appium.log || true
fi

exit "$TEST_EXIT"
