import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { X, Pause, Play, SkipForward } from 'lucide-react';
import { getWorkoutById } from '../data/workouts';
import { formatTimer } from '../utils/validation';

const EXERCISE_SECONDS = 60;

// Matches ExerciseTimerActivity + activity_exercise_timer.xml
export function ExerciseTimerPage() {
  const { dayId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fallback = getWorkoutById(dayId);

  const workoutTitle = location.state?.workoutTitle || fallback.title;
  const workoutDuration = location.state?.workoutDuration || fallback.duration;
  const exercises = location.state?.exercises || fallback.exercises;
  const initialIndex = location.state?.exerciseIndex ?? 0;
  const currentSet = location.state?.currentSet ?? 1;

  const [exerciseIndex, setExerciseIndex] = useState(initialIndex);
  const [secondsLeft, setSecondsLeft] = useState(EXERCISE_SECONDS);
  const [isRunning, setIsRunning] = useState(true);

  const currentExercise = exercises[exerciseIndex];

  const goToRestTime = () => {
    navigate(`/workouts/${dayId}/rest-timer`, {
      replace: true,
      state: {
        workoutTitle,
        workoutDuration,
        exercises,
        exerciseIndex,
        currentSet,
      },
    });
  };

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, exerciseIndex]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      goToRestTime();
    }
  }, [isRunning, secondsLeft]);

  const handleSkipToNextExercise = () => {
    const nextIdx = exerciseIndex + 1;
    if (nextIdx < exercises.length) {
      setExerciseIndex(nextIdx);
      setSecondsLeft(EXERCISE_SECONDS);
      setIsRunning(true);
    } else {
      navigate(`/workouts/${dayId}/complete`, {
        replace: true,
        state: { workoutTitle, workoutDuration, exercises },
      });
    }
  };

  return (
    <div className="app-shell">
      <div className="top-bar center-title">
        <button
          type="button"
          className="icon-btn icon-btn-back"
          aria-label="Close"
          onClick={() => navigate(`/workouts/${dayId}`)}
        >
          <X size={22} color="#98A2B3" />
        </button>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#98A2B3' }}>
          Exercise {exerciseIndex + 1} of {exercises.length}
        </span>
      </div>

      {/* Red Progress Line */}
      <div
        style={{
          height: 4,
          background: '#FF5252',
          margin: '8px 16px 0',
          borderRadius: 999,
        }}
      />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '32px 24px 40px',
        }}
      >
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#121926', textAlign: 'center' }}>
          {currentExercise?.name || 'Exercise Name'}
        </h1>
        <p style={{ fontSize: 16, color: '#98A2B3', marginTop: 8 }}>Keep it up!</p>

        {/* Active Timer Circle */}
        <div
          style={{
            width: 280,
            height: 280,
            borderRadius: '50%',
            background: 'rgba(255, 82, 82, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 36,
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 700, color: '#FF5252' }}>Active</span>
          <span
            style={{
              fontSize: 76,
              fontWeight: 800,
              color: '#121926',
              lineHeight: 1.05,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatTimer(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            aria-label={isRunning ? 'Pause timer' : 'Resume timer'}
            style={{
              marginTop: 12,
              width: 44,
              height: 44,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#98A2B3',
            }}
          >
            {isRunning ? <Pause size={28} /> : <Play size={28} />}
          </button>
        </div>

        <div
          style={{
            width: '100%',
            marginTop: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <button type="button" className="btn-outlined" onClick={goToRestTime}>
            Skip Rest
          </button>

          <button
            type="button"
            className="btn-link-muted"
            onClick={handleSkipToNextExercise}
          >
            <span>Skip Exercise</span>
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
