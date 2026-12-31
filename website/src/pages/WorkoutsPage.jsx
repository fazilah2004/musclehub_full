import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { WORKOUT_DAYS } from '../data/workouts';
import {
  deleteCustomWorkout,
  getCustomWorkouts,
  isWorkoutCompleted,
} from '../utils/storage';
import { BottomNav } from '../components/BottomNav';

// Matches WorkoutsActivity + activity_workouts.xml
export function WorkoutsPage() {
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);
  const [customWorkouts, setCustomWorkouts] = useState(() => getCustomWorkouts());

  useEffect(() => {
    setCustomWorkouts(getCustomWorkouts());
    setTick((n) => n + 1);
  }, []);

  const handleDeleteCustom = (id) => {
    setCustomWorkouts(deleteCustomWorkout(id));
  };

  return (
    <div className="app-shell">
      <div className="top-bar center-title">
        <button
          type="button"
          className="icon-btn icon-btn-back"
          aria-label="Back"
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft size={22} color="#121926" />
        </button>
        <h2 className="top-bar-title">My Workouts</h2>
        <button
          type="button"
          className="icon-btn"
          aria-label="Create custom workout"
          title="Workout Creator"
          onClick={() => navigate('/workout-creator')}
          style={{ position: 'absolute', right: 8, color: '#FF8A8A' }}
        >
          <Plus size={22} />
        </button>
      </div>

      <div className="screen-scroll" style={{ padding: '16px 24px 28px' }} data-rev={tick}>
        {customWorkouts.map((cw) => (
          <div
            key={cw.id}
            className="card"
            style={{
              padding: 20,
              marginBottom: 20,
              borderColor: '#FDE8E8',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>{cw.name}</h3>
              <button
                type="button"
                aria-label={`Delete ${cw.name}`}
                onClick={() => handleDeleteCustom(cw.id)}
                style={{ color: '#98A2B3', padding: 6 }}
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#475467', lineHeight: 1.55 }}>
              {cw.exercises.map((ex, idx) => (
                <div key={idx}>
                  {idx + 1}. {ex.name}: {ex.sets} sets x {ex.reps} reps
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 16 }}
              onClick={() =>
                navigate('/workouts/custom/overview', { state: { customWorkout: cw } })
              }
            >
              Start
            </button>
          </div>
        ))}

        {WORKOUT_DAYS.map((day) => {
          const completed = isWorkoutCompleted(day.title);
          return (
            <div
              key={day.id}
              className="card"
              style={{
                padding: 20,
                marginBottom: 22,
              }}
            >
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>{day.title}</h3>
              <div style={{ marginTop: 8, fontSize: 14, color: '#475467', lineHeight: 1.55 }}>
                {day.exercises.map((ex, idx) => (
                  <div key={ex.name}>
                    {idx + 1}. {ex.name}: {ex.historyDetails}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className={`btn-primary ${completed ? 'completed' : ''}`}
                style={{ marginTop: 16 }}
                disabled={completed}
                onClick={() => navigate(`/workouts/${day.id}`)}
              >
                {completed ? 'Completed' : 'Start'}
              </button>
            </div>
          );
        })}
      </div>

      <BottomNav />
    </div>
  );
}
