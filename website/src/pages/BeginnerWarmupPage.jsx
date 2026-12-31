import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DumbbellBrandIcon } from '../components/BrandIcons';
import { setBeginnerStep } from '../utils/storage';
import { formatTimer } from '../utils/validation';

const WARMUP_SECONDS = 300; // 5 minutes

// Matches BeginnerWarmupActivity + activity_beginner_warmup.xml
export function BeginnerWarmupPage() {
  const navigate = useNavigate();
  const [secondsLeft, setSecondsLeft] = useState(WARMUP_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      setFinished(true);
      setBeginnerStep(3);
    }
  }, [isRunning, secondsLeft]);

  const handleStart = () => {
    if (finished) {
      setSecondsLeft(WARMUP_SECONDS);
      setFinished(false);
    }
    setIsRunning(true);
  };

  const handleSkip = () => {
    setBeginnerStep(3);
    navigate('/beginner-guide');
  };

  const items = [
    { name: 'Arm Circles', duration: '30 sec' },
    { name: 'Neck Rotation', duration: '30 sec' },
    { name: 'Jumping Jacks', duration: '1 min' },
  ];

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '48px 24px 36px' }}>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: '#121926',
            textAlign: 'center',
          }}
        >
          Warm-Up &amp; Stretching
        </h1>
        <p style={{ marginTop: 8, textAlign: 'center', fontSize: 16, color: '#98A2B3' }}>
          Get your body ready and avoid injuries.
        </p>

        <p style={{ marginTop: 36, fontSize: 14, fontWeight: 700, color: '#98A2B3' }}>
          Step 2 of 3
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
          <div style={{ width: '60%', height: '100%', background: '#FF8A8A' }} />
        </div>

        <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.name}
              className="card-16"
              style={{
                padding: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <DumbbellBrandIcon size={28} color="#FF8A8A" />
              <div>
                <p style={{ fontSize: 16, fontWeight: 700, color: '#121926' }}>{item.name}</p>
                <p style={{ fontSize: 14, color: '#98A2B3', marginTop: 2 }}>{item.duration}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Coral Timer Circle */}
        <div
          style={{
            width: 160,
            height: 160,
            borderRadius: '50%',
            background: '#FF8A8A',
            margin: '28px auto 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: 'var(--shadow-coral)',
          }}
        >
          <span
            style={{
              fontSize: 36,
              fontWeight: 800,
              lineHeight: 1.05,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatTimer(secondsLeft)}
          </span>
          <span style={{ fontSize: 14, opacity: 0.92, marginTop: 2 }}>minutes</span>
        </div>

        <button
          type="button"
          className="btn-primary pill"
          style={{ marginTop: 28 }}
          onClick={handleStart}
          disabled={isRunning}
        >
          {isRunning ? 'Running...' : finished ? 'Restart Warm-Up' : 'Start Warm-Up'}
        </button>

        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button type="button" className="btn-link-muted" onClick={handleSkip}>
            Skip Warm-Up
          </button>
        </div>
      </div>
    </div>
  );
}
