# Muscle Hub — Vite + React Web App

Web port of the **MuscleHub** Android app (`E:\MUSCLEHUB og final\MUSCLEHUB6`), matching its exact theme, colors, screens, flows, validation rules, and PHP backend (`C:\xampp new\htdocs\musclehub`).

## Features & Screens (21 / 21 Android Activities)

- **Splash** (`/`) — 2-second splash screen with pulsing coral dots → auto-navigates to Login
- **Member Login** (`/login`) — `@gmail.com` validation, password visibility toggle, connects to `login.php`
- **Member Sign Up** (`/signup`) — exact Android/PHP password rules (min 6 chars, starts with a letter, alphanumeric only), connects to `signup.php`
- **Forgot Password** (`/forgot-password`) — connects to `reset_password.php`
- **Dashboard** (`/dashboard`) — user profile card (tap card → Profile, tap chevron → Logout), BMI hero card, "Build don't quit.", Ask Equipment AI card (checks `is_premium`), and 4-tab bottom navigation
- **Profile** (`/profile`) — loads from `get_profile_api.php`, saves name/email & optional avatar image via `profile_api.php`
- **Subscription** (`/subscription`) — ₹10 Premium paywall unlocking Equipment AI (`is_premium` flag saved locally)
- **Equipment AI** (`/equipment-ai`) — image picker & preview, dark result card, TFLite inference setup for the exact 4 labels (`Dumbbells`, `Elliptical Machine`, `Home Machine`, `Recumbent Bike`)
- **BMI Calculator** (`/bmi`) — height (cm) & weight (kg), color-coded status badge, fitness advice, reset
- **My Workouts** (`/workouts`) — 7-day plan with Start / Completed status synced to `localStorage` + custom workouts from Workout Creator
- **Workout Overview** (`/workouts/:dayId`) — coral curved header, exercise breakdown (1–4)
- **Workout View** (`/workouts/:dayId/session`) — reps circle, progress bar, Start Exercise / Skip Exercise
- **Exercise Timer** (`/workouts/:dayId/exercise-timer`) — 1:00 active countdown with pause/resume
- **Rest Timer** (`/workouts/:dayId/rest-timer`) — 0:30 green circular progress ring tracking 3 sets per exercise
- **Workout Complete** (`/workouts/:dayId/complete`) — marks workout and all 4 exercises done
- **Workout Creator** (`/workout-creator`) — create and save custom workouts locally
- **History Workouts** (`/history`) — summary stats (Workouts, Points = workouts × 10, Completion %), interactive checkable exercise rows, per-day Reset, and Reset All
- **Beginner Guide** (`/beginner-guide`) — Step X of 3 progress tracker
- **Beginner Confidence** (`/beginner-guide/confidence`) — 4 interactive bottom sheets (*First Day at the Gym*, *Where to Start*, *How to Use Machines Confidently*, *Gym Etiquette for Introverts*)
- **Beginner Warm-Up** (`/beginner-guide/warmup`) — 5:00 countdown timer
- **Beginner Diet Basics** (`/beginner-guide/diet`) — Pre-Workout, Post-Workout, Hydration, and tip banner

## Running Locally

### 1. Start XAMPP
Start **Apache** and **MySQL** in XAMPP so your backend is available at:
`http://localhost/musclehub/`

### 2. Run the Vite React App
Make sure **Node.js (LTS)** is installed (`https://nodejs.org/`), then inside `musclehub-web`:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Requests to `/musclehub/*` are automatically proxied to `http://localhost/musclehub/*` via [vite.config.js](./vite.config.js) to avoid CORS issues.

### 3. Enable Live In-Browser Equipment AI (TFLite)
Copy your trained Android model into `public/models/`:

```powershell
mkdir public\models -Force
copy "E:\MUSCLEHUB og final\MUSCLEHUB6\app\src\main\assets\gym_equipment_classifier.tflite" "public\models\gym_equipment_classifier.tflite"
```

Then install the optional TensorFlow.js TFLite packages if they were skipped:

```bash
npm install @tensorflow/tfjs @tensorflow/tfjs-tflite
```

### 4. Production Build & XAMPP Deployment
To change the API base URL for production builds, set `VITE_API_BASE_URL` (defaults to `/musclehub`):

```bash
npm run build
```
