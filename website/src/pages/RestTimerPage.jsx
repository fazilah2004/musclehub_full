import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { X, Pause, Play, SkipForward } from 'lucide-react';
import { getWorkoutById } from '../data/workouts';
import { formatTimer } from '../utils/validation';

const REST_DURATION_MS = 30000;
const TOTAL_SETS = 3;

// Matches RestTimerActivity + activity_rest_timer.xml with green SVG circular progress indicator
export function RestTimerPage() {
  const { dayId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fallback = getWorkoutById(dayId);

  const workoutTitle = location.state?.workoutTitle || fallback.title;
  const workoutDuration = location.state?.workoutDuration || fallback.duration;
  const exercises = location.state?.exercises || fallback.exercises;
  const exerciseIndex = location.state?.exerciseIndex ?? 0;
  const currentSet = location.state?.currentSet ?? 1;

  const [millisLeft, setMillisLeft] = useState(REST_DURATION_MS);
  const [isRunning, setIsRunning] = useState(true);

  const goNextSetOrExercise = () => {
    if (currentSet < TOTAL_SETS) {
      navigate(`/workouts/${dayId}/exercise-timer`, {
        replace: true,
        state: {
          workoutTitle,
          workoutDuration,
          exercises,
          exerciseIndex,
          currentSet: currentSet + 1,
        },
      });
    } else {
      skipExercise();
    }
  };

  const skipExercise = () => {
    const nextIdx = exerciseIndex + 1;
    if (nextIdx < exercises.length) {
      navigate(`/workouts/${dayId}/exercise-timer`, {
        replace: true,
        state: {
          workoutTitle,
          workoutDuration,
          exercises,
          exerciseIndex: nextIdx,
          currentSet: 1,
        },
      });
    } else {
      navigate(`/workouts/${dayId}/complete`, {
        replace: true,
        state: { workoutTitle, workoutDuration, exercises },
      });
    }
  };

  useEffect(() => {
    if (!isRunning) return;
    const step = 50;
    const id = window.setInterval(() => {
      setMillisLeft((prev) => Math.max(0, prev - step));
    }, step);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && millisLeft === 0) {
      goNextSetOrExercise();
    }
  }, [isRunning, millisLeft]);

  // SVG circular progress ring geometry
  const size = 264;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.max(0, Math.min(1, millisLeft / REST_DURATION_MS));
  const strokeDashoffset = circumference * (1 - ratio);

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
        <span style={{ fontSize: 14, fontWeight: 700, color: '#98A2B3' }}>Break Time</span>
      </div>

      {/* Red Line */}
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
          padding: '36px 32px 40px',
        }}
      >
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#121926' }}>Rest Time</h1>
        <p style={{ fontSize: 16, color: '#98A2B3', marginTop: 8 }}>Preparing for next set</p>

        {/* Circular Green Progress Ring */}
        <div
          style={{
            position: 'relative',
            width: size,
            height: size,
            marginTop: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width={size}
            height={size}
            style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#F2F4F7"
              strokeWidth={stroke}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#4CAF50"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1 }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#4CAF50' }}>Break</span>
            <span
              style={{
                fontSize: 72,
                fontWeight: 800,
                color: '#121926',
                lineHeight: 1.08,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatTimer(Math.ceil(millisLeft / 1000))}
            </span>
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              aria-label={isRunning ? 'Pause timer' : 'Resume timer'}
              style={{
                marginTop: 10,
                width: 44,
                height: 44,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#98A2B3',
              }}
            >
              {isRunning ? <Pause size={30} /> : <Play size={30} />}
            </button>
          </div>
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
          <button type="button" className="btn-outlined" onClick={goNextSetOrExercise}>
            Start Next Set
          </button>

          <button type="button" className="btn-link-muted" onClick={skipExercise}>
            <span>Skip Exercise</span>
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
