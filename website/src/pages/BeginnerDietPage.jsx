import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils } from 'lucide-react';
import { setBeginnerStep } from '../utils/storage';

// Matches BeginnerDietActivity + activity_beginner_diet.xml
export function BeginnerDietPage() {
  const navigate = useNavigate();

  const handleDone = () => {
    setBeginnerStep(3);
    navigate('/beginner-guide');
  };

  const items = [
    {
      title: 'Pre-Workout Food',
      foods: 'Banana, Oats, Coffee',
      note: 'Eat light and energizing food',
    },
    {
      title: 'Post-Workout Food',
      foods: 'Eggs, Dal, Chicken, Paneer',
      note: 'Focus on protein for recovery',
    },
    {
      title: 'Hydration',
      foods: 'Water',
      note: 'Drink enough water throughout the day',
    },
  ];

  return (
    <div className="app-shell surface">
      <div className="screen-scroll" style={{ padding: '48px 24px 36px' }}>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: '#121926',
            textAlign: 'center',
          }}
        >
          Beginner Diet Basics
        </h1>
        <p style={{ marginTop: 8, textAlign: 'center', fontSize: 16, color: '#98A2B3' }}>
          Simple food tips to support your workouts.
        </p>

        <p style={{ marginTop: 36, fontSize: 14, fontWeight: 700, color: '#98A2B3' }}>
          Step 3 of 3
        </p>
        <div
          style={{
            marginTop: 8,
            height: 4,
            background: '#F2F4F7',
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div style={{ width: '100%', height: '100%', background: '#FF8A8A' }} />
        </div>

        <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.title}
              className="card-16"
              style={{
                padding: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <Utensils size={26} color="#FF8A8A" style={{ flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>{item.title}</p>
                <p style={{ fontSize: 14, color: '#98A2B3', marginTop: 2 }}>{item.foods}</p>
                <p style={{ fontSize: 14, color: '#4CAF50', marginTop: 4 }}>{item.note}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Yellow Tip Box */}
        <div
          style={{
            marginTop: 24,
            background: '#FFF9C4',
            color: '#827717',
            padding: 16,
            borderRadius: 12,
            textAlign: 'center',
            fontSize: 14,
            lineHeight: 1.45,
          }}
        >
          No strict diet required. Start simple and stay consistent.
        </div>

        <button
          type="button"
          className="btn-primary pill"
          style={{ marginTop: 28 }}
          onClick={handleDone}
        >
          Done
        </button>
      </div>
    </div>
  );
}
