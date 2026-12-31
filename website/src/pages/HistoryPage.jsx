import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Flame } from 'lucide-react';
import { WORKOUT_DAYS } from '../data/workouts';
import {
  getWorkoutPrefs,
  resetAllWorkoutHistory,
  resetWorkoutDay,
  toggleExerciseDone,
} from '../utils/storage';
import { useToast } from '../context/ToastContext';
import { BottomNav } from '../components/BottomNav';

// Matches HistoryActivity + activity_history.xml + item_workout_history_card.xml + item_history_exercise.xml
export function HistoryPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const [prefs, setPrefs] = useState(() => getWorkoutPrefs());

  const completedWorkouts = WORKOUT_DAYS.filter((day) => {
    const doneCount = day.exercises.filter((ex) =>
      Boolean(prefs[`EX_DONE_${day.title}_${ex.name}`])
    ).length;
    return doneCount === day.exercises.length;
  }).length;

  const points = completedWorkouts * 10;
  const completionPct = Math.floor((completedWorkouts * 100) / WORKOUT_DAYS.length);

  const handleResetAll = () => {
    resetAllWorkoutHistory();
    setPrefs({});
    showToast('History reset successfully');
  };

  const handleToggleExercise = (day, exName) => {
    const next = toggleExerciseDone(
      day.title,
      exName,
      day.exercises.map((e) => e.name)
    );
    setPrefs({ ...next });
  };

  const handleResetDay = (day) => {
    const next = resetWorkoutDay(
      day.title,
      day.exercises.map((e) => e.name)
    );
    setPrefs({ ...next });
  };

  return (
    <div className="app-shell surface">
      {/* White Header with Summary Cards */}
      <div
        style={{
          background: '#FFFFFF',
          paddingBottom: 20,
          borderBottom: '1px solid #F2F4F7',
          flexShrink: 0,
        }}
      >
        <div
          className="top-bar"
          style={{ justifyContent: 'space-between', paddingRight: 16 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Back"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft size={22} color="#121926" />
            </button>
            <h2 className="top-bar-title">History Workouts</h2>
          </div>
          <button
            type="button"
            onClick={handleResetAll}
            style={{
              color: '#F04438',
              fontSize: 14,
              fontWeight: 700,
              padding: '8px',
            }}
          >
            Reset All
          </button>
        </div>

        {/* Summary Stats Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            padding: '12px 16px 0',
          }}
        >
          <div
            style={{
              background: '#F9FAFB',
              borderRadius: 16,
              padding: '14px 10px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 10, color: '#98A2B3', textTransform: 'uppercase', fontWeight: 600 }}>
              Workouts
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#4CAF50', marginTop: 4 }}>
              {completedWorkouts}
            </div>
          </div>

          <div
            style={{
              background: '#F9FAFB',
              borderRadius: 16,
              padding: '14px 10px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 10, color: '#98A2B3', textTransform: 'uppercase', fontWeight: 600 }}>
              Points
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#FFB800', marginTop: 4 }}>
              {points}
            </div>
          </div>

          <div
            style={{
              background: '#F9FAFB',
              borderRadius: 16,
              padding: '14px 10px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 10, color: '#98A2B3', textTransform: 'uppercase', fontWeight: 600 }}>
              Completion
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#6366F1', marginTop: 4 }}>
              {completionPct}%
            </div>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="screen-scroll" style={{ padding: 16 }}>
        {WORKOUT_DAYS.map((day) => {
          const doneCount = day.exercises.filter((ex) =>
            Boolean(prefs[`EX_DONE_${day.title}_${ex.name}`])
          ).length;
          const isCompleted = doneCount === day.exercises.length;
          const fillPct = (doneCount / day.exercises.length) * 100;

          return (
            <div
              key={day.id}
              className="card"
              style={{
                padding: 20,
                marginBottom: 20,
                opacity: isCompleted ? 1 : 0.88,
              }}
            >
              {/* Card Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    minWidth: 44,
                    borderRadius: '50%',
                    background: '#F2F4F7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#98A2B3',
                  }}
                >
                  <Calendar size={20} />
                </div>
                <h3
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: 17,
                    fontWeight: 700,
                    color: '#121926',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {day.title}
                </h3>
                {isCompleted && (
                  <span
                    style={{
                      background: '#DCFCE7',
                      color: '#15803D',
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '5px 12px',
                      borderRadius: 12,
                    }}
                  >
                    completed
                  </span>
                )}
              </div>

              {/* Progress */}
              <div style={{ marginTop: 20 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 13,
                  }}
                >
                  <span style={{ color: '#98A2B3' }}>Progress</span>
                  <span style={{ color: '#6366F1', fontWeight: 700 }}>
                    {doneCount}/{day.exercises.length} exercises
                  </span>
                </div>
                <div
                  style={{
                    height: 8,
                    marginTop: 10,
                    borderRadius: 999,
                    background: '#E5E7EB',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${fillPct}%`,
                      background: isCompleted ? '#6366F1' : '#818CF8',
                      borderRadius: 999,
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>
              </div>

              {/* Interactive Exercise Rows */}
              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {day.exercises.map((ex) => {
                  const done = Boolean(prefs[`EX_DONE_${day.title}_${ex.name}`]);
                  return (
                    <button
                      key={ex.name}
                      type="button"
                      onClick={() => handleToggleExercise(day, ex.name)}
                      style={{
                        width: '100%',
                        background: done ? '#F0FDF4' : '#F9FAFB',
                        borderRadius: 14,
                        padding: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        textAlign: 'left',
                        transition: 'background 0.15s ease',
                      }}
                    >
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          minWidth: 22,
                          borderRadius: '50%',
                          background: done ? '#121926' : '#E5E7EB',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                        }}
                      >
                        {done && <Check size={13} strokeWidth={3} />}
                      </span>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 700, color: '#121926' }}>
                          {ex.name}
                        </p>
                        <p style={{ fontSize: 12, color: '#98A2B3', marginTop: 2 }}>
                          {ex.historyDetails}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Per-Card Reset */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
                <button
                  type="button"
                  onClick={() => handleResetDay(day)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    color: '#475467',
                    fontSize: 14,
                    fontWeight: 700,
                    padding: '6px 14px',
                    borderRadius: 10,
                  }}
                >
                  <Flame size={17} />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <BottomNav />
    </div>
  );
}
