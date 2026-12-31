import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Dumbbell } from 'lucide-react';
import { getWorkoutById } from '../data/workouts';

// Matches WorkoutOverviewActivity + activity_workout_overview.xml
export function WorkoutOverviewPage() {
  const { dayId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const customWorkout = location.state?.customWorkout;
  const workout = customWorkout
    ? {
        id: 'custom',
        title: customWorkout.name,
        duration: `${Math.max(15, customWorkout.exercises.length * 10)} min`,
        exercisesCountText: `${customWorkout.exercises.length} exercises`,
        exercises: customWorkout.exercises.map((ex) => ({
          name: ex.name,
          overviewDetails: `${ex.sets} sets • ${ex.reps} reps • ${ex.rest}s rest`,
          historyDetails: `${ex.sets} sets x ${ex.reps} reps`,
          defaultReps: String(ex.reps),
          restSeconds: Number(ex.rest) || 30,
        })),
      }
    : getWorkoutById(dayId);

  const handleStart = () => {
    navigate(`/workouts/${workout.id}/session`, {
      state: {
        workoutTitle: workout.title,
        workoutDuration: workout.duration,
        exercises: workout.exercises,
        exerciseIndex: 0,
        currentSet: 1,
      },
    });
  };

  return (
    <div className="app-shell surface">
      <div className="screen-scroll" style={{ paddingBottom: 24 }}>
        <div className="curved-header tall">
          <button
            type="button"
            className="icon-btn-translucent"
            aria-label="Back"
            onClick={() => navigate('/workouts')}
          >
            <ArrowLeft size={20} />
          </button>

          <h1>{workout.title}</h1>

          <div className="header-meta-row">
            <span className="header-meta-item">
              <Calendar size={15} />
              <span>{workout.duration}</span>
            </span>
            <span>•</span>
            <span className="header-meta-item">
              <Dumbbell size={15} />
              <span>{workout.exercisesCountText}</span>
            </span>
          </div>
        </div>

        {/* Overlapping Overview Card */}
        <div
          className="card"
          style={{
            margin: '-54px 24px 0',
            padding: 24,
            boxShadow: '0 6px 20px rgba(18, 25, 38, 0.08)',
          }}
        >
          <h2
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#121926',
              marginBottom: 22,
            }}
          >
            Workout Overview
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {workout.exercises.map((ex, idx) => (
              <div
                key={`${ex.name}-${idx}`}
                style={{ display: 'flex', alignItems: 'center', gap: 16 }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    minWidth: 32,
                    borderRadius: '50%',
                    background: '#F2F4F7',
                    color: '#667085',
                    fontSize: 14,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {idx + 1}
                </div>
                <div>
                  <p style={{ fontSize: 16, fontWeight: 700, color: '#121926' }}>{ex.name}</p>
                  <p style={{ fontSize: 14, color: '#98A2B3', marginTop: 2 }}>
                    {ex.overviewDetails}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '12px 24px 28px', flexShrink: 0 }}>
        <button type="button" className="btn-primary tall" onClick={handleStart}>
          Start Workout
        </button>
      </div>
    </div>
  );
}
