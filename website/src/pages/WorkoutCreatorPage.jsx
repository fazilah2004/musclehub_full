import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { saveCustomWorkout } from '../utils/storage';
import { useToast } from '../context/ToastContext';

// Matches WorkoutCreatorActivity + activity_workout_creator.xml
export function WorkoutCreatorPage() {
  const navigate = useNavigate();
  const showToast = useToast();

  const [workoutName, setWorkoutName] = useState('');
  const [exercises, setExercises] = useState([]);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10');
  const [rest, setRest] = useState('60');

  const handleAddExercise = () => {
    const name = exerciseName.trim();
    if (!name) {
      showToast('Enter exercise name');
      return;
    }
    setExercises((prev) => [
      ...prev,
      {
        name,
        sets: Number(sets) || 3,
        reps: Number(reps) || 10,
        rest: Number(rest) || 60,
      },
    ]);
    setExerciseName('');
    setSets('3');
    setReps('10');
    setRest('60');
  };

  const handleSaveWorkout = () => {
    const title = workoutName.trim();
    if (!title) {
      showToast('Please enter a workout name');
      return;
    }
    if (exercises.length === 0) {
      showToast('Add at least one exercise');
      return;
    }
    saveCustomWorkout({ name: title, exercises });
    showToast('Workout created!');
    navigate('/workouts');
  };

  return (
    <div className="app-shell">
      <div className="top-bar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={22} color="#121926" />
        </button>
        <h2 className="top-bar-title">Workout Creator</h2>
      </div>

      <div className="screen-scroll" style={{ padding: '16px 24px 28px' }}>
        <label
          htmlFor="wc-name"
          style={{ fontSize: 14, fontWeight: 700, color: '#475467', display: 'block' }}
        >
          Workout Name
        </label>
        <div className="field-underline-wrap" style={{ marginTop: 10 }}>
          <input
            id="wc-name"
            type="text"
            className="field-underline"
            placeholder="e.g., Upper Body Strength"
            value={workoutName}
            onChange={(e) => setWorkoutName(e.target.value)}
            style={{ fontSize: 18 }}
          />
        </div>

        {/* Exercises Header */}
        <div
          style={{
            marginTop: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>Exercises</h3>
          <button
            type="button"
            onClick={handleAddExercise}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: '#FF8A8A',
              fontSize: 14,
              fontWeight: 700,
              padding: '8px',
            }}
          >
            <Plus size={16} strokeWidth={2.6} />
            <span>Add Exercise</span>
          </button>
        </div>

        {/* Added Exercises List */}
        {exercises.length > 0 && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {exercises.map((ex, idx) => (
              <div
                key={`${ex.name}-${idx}`}
                className="card-16"
                style={{
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#121926' }}>{ex.name}</p>
                  <p style={{ fontSize: 13, color: '#98A2B3', marginTop: 2 }}>
                    {ex.sets} sets • {ex.reps} reps • {ex.rest}s rest
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Remove exercise"
                  onClick={() => setExercises((prev) => prev.filter((_, i) => i !== idx))}
                  style={{ color: '#98A2B3', padding: 6 }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Exercise Entry Card */}
        <div className="card-16" style={{ marginTop: 20, padding: 24 }}>
          <input
            type="text"
            placeholder="Exercise name"
            value={exerciseName}
            onChange={(e) => setExerciseName(e.target.value)}
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              fontSize: 18,
              color: '#121926',
              background: 'transparent',
              padding: '8px 0',
            }}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 12,
              marginTop: 20,
            }}
          >
            <div>
              <label style={{ fontSize: 12, color: '#475467', display: 'block' }}>Sets</label>
              <input
                type="number"
                min="1"
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 8,
                  border: 'none',
                  outline: 'none',
                  textAlign: 'center',
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#121926',
                  background: '#F9FAFB',
                  borderRadius: 10,
                  padding: '10px 4px',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 12, color: '#475467', display: 'block' }}>Reps</label>
              <input
                type="number"
                min="1"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 8,
                  border: 'none',
                  outline: 'none',
                  textAlign: 'center',
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#121926',
                  background: '#F9FAFB',
                  borderRadius: 10,
                  padding: '10px 4px',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 12, color: '#475467', display: 'block' }}>Rest (s)</label>
              <input
                type="number"
                min="0"
                value={rest}
                onChange={(e) => setRest(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 8,
                  border: 'none',
                  outline: 'none',
                  textAlign: 'center',
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#121926',
                  background: '#F9FAFB',
                  borderRadius: 10,
                  padding: '10px 4px',
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn-primary dark-coral"
            style={{ marginTop: 24, height: 58 }}
            onClick={handleAddExercise}
          >
            Add Exercise
          </button>
        </div>

        {exercises.length > 0 && (
          <button
            type="button"
            className="btn-primary tall"
            style={{ marginTop: 24 }}
            onClick={handleSaveWorkout}
          >
            Save Workout ({exercises.length})
          </button>
        )}
      </div>
    </div>
  );
}
