import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { X, SkipForward } from 'lucide-react';
import { getWorkoutById } from '../data/workouts';

// Matches WorkoutViewActivity + activity_workout_view.xml
export function WorkoutViewPage() {
  const { dayId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fallback = getWorkoutById(dayId);

  const workoutTitle = location.state?.workoutTitle || fallback.title;
  const workoutDuration = location.state?.workoutDuration || fallback.duration;
  const exercises = location.state?.exercises || fallback.exercises;
  const exerciseIndex = location.state?.exerciseIndex ?? 0;
  const currentSet = location.state?.currentSet ?? 1;
  const TOTAL_SETS = 3;

  const currentExercise = exercises[exerciseIndex];

  if (!currentExercise) {
    navigate(`/workouts/${dayId}/complete`, {
      replace: true,
      state: { workoutTitle, workoutDuration, exercises },
    });
    return null;
  }

  const progressPct = ((exerciseIndex + 1) / exercises.length) * 100;

  const goToExerciseTimer = (setNum) => {
    navigate(`/workouts/${dayId}/exercise-timer`, {
      replace: true,
      state: {
        workoutTitle,
        workoutDuration,
        exercises,
        exerciseIndex,
        currentSet: setNum,
      },
    });
  };

  return (
    <div className="app-shell surface">
      <div className="top-bar center-title">
        <button
          type="button"
          className="icon-btn icon-btn-back"
          aria-label="Close"
          onClick={() => navigate(`/workouts/${dayId}`)}
        >
          <X size={22} color="#98A2B3" />
        </button>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#475467' }}>
          Exercise {exerciseIndex + 1} of {exercises.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
        <div
          style={{
            width: 110,
            height: 4,
            borderRadius: 999,
            background: '#F2F4F7',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              background: '#FF8A8A',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '44px 32px 40px',
        }}
      >
        <h1
          style={{
            fontSize: 32,
            fontWeight: 800,
            color: '#121926',
            textAlign: 'center',
          }}
        >
          {currentExercise.name}
        </h1>

        {/* Reps Circle */}
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: 'rgba(242, 244, 247, 0.7)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 36,
          }}
        >
          <span
            style={{
              fontSize: currentExercise.defaultReps?.length > 2 ? 56 : 78,
              fontWeight: 800,
              color: '#121926',
              lineHeight: 1,
            }}
          >
            {currentExercise.defaultReps || '10'}
          </span>
          <span style={{ fontSize: 20, color: '#98A2B3', marginTop: 6 }}>
            Set {currentSet} • Reps
          </span>
        </div>

        <div style={{ width: '100%', marginTop: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
          <button
            type="button"
            className="btn-primary tall"
            onClick={() => goToExerciseTimer(currentSet)}
          >
            Start Exercise
          </button>

          <button
            type="button"
            className="btn-link-muted"
            onClick={() => goToExerciseTimer(TOTAL_SETS)}
          >
            <span>Skip Exercise</span>
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
