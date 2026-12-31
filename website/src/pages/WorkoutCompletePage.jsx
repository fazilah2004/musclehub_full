import React, { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Dumbbell, Check } from 'lucide-react';
import { getWorkoutById } from '../data/workouts';
import { markWorkoutCompleted } from '../utils/storage';

// Matches WorkoutCompleteActivity + activity_workout_complete.xml
export function WorkoutCompletePage() {
  const { dayId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fallback = getWorkoutById(dayId);

  const workoutTitle = location.state?.workoutTitle || fallback.title || 'Workout';
  const workoutDuration = location.state?.workoutDuration || fallback.duration || '45 min';
  const exercises = location.state?.exercises || fallback.exercises;

  useEffect(() => {
    const names = exercises.map((ex) => (typeof ex === 'string' ? ex : ex.name));
    markWorkoutCompleted(workoutTitle, names);
  }, [workoutTitle, exercises]);

  return (
    <div className="app-shell surface">
      <div className="curved-header tall">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back"
          onClick={() => navigate('/workouts')}
          style={{ color: '#FFFFFF', marginLeft: -8 }}
        >
          <ArrowLeft size={24} />
        </button>

        <h1>{`${workoutTitle}\nCompleted`}</h1>

        <div className="header-meta-row">
          <span className="header-meta-item">
            <Calendar size={15} />
            <span>{workoutDuration}</span>
          </span>
          <span>•</span>
          <span className="header-meta-item">
            <Dumbbell size={15} />
            <span>{exercises.length} exercises</span>
          </span>
        </div>
      </div>

      {/* Center Checkmark Circle */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: '#FFFFFF',
            boxShadow: 'var(--shadow-elevated)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Check size={60} color="#FF8A8A" strokeWidth={3} />
        </div>
      </div>

      {/* Bottom Button Card */}
      <div className="card" style={{ margin: '0 24px 36px', padding: 16 }}>
        <button
          type="button"
          className="btn-primary tall"
          onClick={() => navigate('/dashboard', { replace: true })}
        >
          Done
        </button>
      </div>

      {/* Coral Footer Bar */}
      <div style={{ height: 56, background: '#FF8A8A', flexShrink: 0 }} />
    </div>
  );
}
