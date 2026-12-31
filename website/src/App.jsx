import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';

import { SplashPage } from './pages/SplashPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { BmiPage } from './pages/BmiPage';
import { EquipmentAiPage } from './pages/EquipmentAiPage';
import { WorkoutsPage } from './pages/WorkoutsPage';
import { WorkoutOverviewPage } from './pages/WorkoutOverviewPage';
import { WorkoutViewPage } from './pages/WorkoutViewPage';
import { ExerciseTimerPage } from './pages/ExerciseTimerPage';
import { RestTimerPage } from './pages/RestTimerPage';
import { WorkoutCompletePage } from './pages/WorkoutCompletePage';
import { WorkoutCreatorPage } from './pages/WorkoutCreatorPage';
import { HistoryPage } from './pages/HistoryPage';
import { BeginnerGuidePage } from './pages/BeginnerGuidePage';
import { BeginnerConfidencePage } from './pages/BeginnerConfidencePage';
import { BeginnerWarmupPage } from './pages/BeginnerWarmupPage';
import { BeginnerDietPage } from './pages/BeginnerDietPage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="app-outer">
          <Routes>
            {/* Entry & Auth */}
            <Route path="/" element={<SplashPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Core Hub */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/subscription" element={<SubscriptionPage />} />
            <Route path="/bmi" element={<BmiPage />} />
            <Route path="/equipment-ai" element={<EquipmentAiPage />} />

            {/* Workouts & Timers */}
            <Route path="/workouts" element={<WorkoutsPage />} />
            <Route path="/workout-creator" element={<WorkoutCreatorPage />} />
            <Route path="/workouts/:dayId" element={<WorkoutOverviewPage />} />
            <Route path="/workouts/:dayId/overview" element={<WorkoutOverviewPage />} />
            <Route path="/workouts/:dayId/session" element={<WorkoutViewPage />} />
            <Route path="/workouts/:dayId/exercise-timer" element={<ExerciseTimerPage />} />
            <Route path="/workouts/:dayId/rest-timer" element={<RestTimerPage />} />
            <Route path="/workouts/:dayId/complete" element={<WorkoutCompletePage />} />

            {/* History */}
            <Route path="/history" element={<HistoryPage />} />

            {/* Beginner Guides */}
            <Route path="/beginner-guide" element={<BeginnerGuidePage />} />
            <Route path="/beginner-guide/confidence" element={<BeginnerConfidencePage />} />
            <Route path="/beginner-guide/warmup" element={<BeginnerWarmupPage />} />
            <Route path="/beginner-guide/diet" element={<BeginnerDietPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}
