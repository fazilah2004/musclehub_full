// LocalStorage wrappers mirroring Android SharedPreferences:
// - app_prefs
// - WORKOUT_PREFS
// - BeginnerGuide
// - CUSTOM_WORKOUTS

const APP_PREFS_KEY = 'musclehub_app_prefs';
const WORKOUT_PREFS_KEY = 'musclehub_workout_prefs';
const BEGINNER_PREFS_KEY = 'musclehub_beginner_prefs';
const CUSTOM_WORKOUTS_KEY = 'musclehub_custom_workouts';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

// app_prefs
export function getAppPrefs() {
  return readJson(APP_PREFS_KEY, {});
}

export function setAppPrefs(partial) {
  const next = { ...getAppPrefs(), ...partial };
  writeJson(APP_PREFS_KEY, next);
  return next;
}

export function clearUserSession() {
  const current = getAppPrefs();
  const next = { ...current };
  delete next.user_id;
  delete next.user_email;
  delete next.user_name;
  delete next.profile_image;
  writeJson(APP_PREFS_KEY, next);
}

export function isPremiumUser() {
  return Boolean(getAppPrefs().is_premium);
}

export function activatePremium() {
  return setAppPrefs({
    is_premium: true,
    subscription_time: Date.now(),
  });
}

// WORKOUT_PREFS
export function getWorkoutPrefs() {
  return readJson(WORKOUT_PREFS_KEY, {});
}

export function isWorkoutCompleted(title) {
  return Boolean(getWorkoutPrefs()[`COMPLETED_${title}`]);
}

export function isExerciseDone(title, exerciseName) {
  return Boolean(getWorkoutPrefs()[`EX_DONE_${title}_${exerciseName}`]);
}

export function markWorkoutCompleted(title, exerciseNames = []) {
  const prefs = { ...getWorkoutPrefs() };
  prefs[`COMPLETED_${title}`] = true;
  exerciseNames.forEach((name) => {
    prefs[`EX_DONE_${title}_${name}`] = true;
  });
  writeJson(WORKOUT_PREFS_KEY, prefs);
}

export function toggleExerciseDone(title, exerciseName, allExerciseNames) {
  const prefs = { ...getWorkoutPrefs() };
  const key = `EX_DONE_${title}_${exerciseName}`;
  prefs[key] = !prefs[key];
  const allDone = allExerciseNames.every((name) => Boolean(prefs[`EX_DONE_${title}_${name}`]));
  prefs[`COMPLETED_${title}`] = allDone;
  writeJson(WORKOUT_PREFS_KEY, prefs);
  return prefs;
}

export function resetWorkoutDay(title, exerciseNames) {
  const prefs = { ...getWorkoutPrefs() };
  exerciseNames.forEach((name) => {
    delete prefs[`EX_DONE_${title}_${name}`];
  });
  delete prefs[`COMPLETED_${title}`];
  writeJson(WORKOUT_PREFS_KEY, prefs);
  return prefs;
}

export function resetAllWorkoutHistory() {
  writeJson(WORKOUT_PREFS_KEY, {});
}

// BeginnerGuide
export function getBeginnerStep() {
  const prefs = readJson(BEGINNER_PREFS_KEY, { step: 1 });
  return prefs.step || 1;
}

export function setBeginnerStep(step) {
  writeJson(BEGINNER_PREFS_KEY, { step });
}

// Custom Workouts (from WorkoutCreatorActivity)
export function getCustomWorkouts() {
  return readJson(CUSTOM_WORKOUTS_KEY, []);
}

export function saveCustomWorkout(workout) {
  const list = getCustomWorkouts();
  const next = [{ ...workout, id: `custom_${Date.now()}` }, ...list];
  writeJson(CUSTOM_WORKOUTS_KEY, next);
  return next;
}

export function deleteCustomWorkout(id) {
  const next = getCustomWorkouts().filter((w) => w.id !== id);
  writeJson(CUSTOM_WORKOUTS_KEY, next);
  return next;
}
