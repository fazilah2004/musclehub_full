import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info, Utensils } from 'lucide-react';
import { DumbbellBrandIcon } from '../components/BrandIcons';
import { getBeginnerStep } from '../utils/storage';
import { BottomNav } from '../components/BottomNav';

// Matches BeginnerGuideActivity + activity_beginner_guide.xml
export function BeginnerGuidePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(() => getBeginnerStep());

  useEffect(() => {
    setStep(getBeginnerStep());
  }, []);

  const progressPct = (step / 3) * 100;

  return (
    <div className="app-shell">
      <div
        className="screen-scroll"
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: '48px 24px 24px',
        }}
      >
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: '#121926',
            textAlign: 'center',
            padding: '0 16px',
            lineHeight: 1.25,
          }}
        >
          Welcome to Your Fitness Journey
        </h1>

        <p
          style={{
            marginTop: 12,
            textAlign: 'center',
            fontSize: 16,
            color: '#98A2B3',
          }}
        >
          Let&apos;s start slow and strong.
        </p>

        {/* Step Indicator */}
        <p
          style={{
            marginTop: 40,
            fontSize: 14,
            fontWeight: 700,
            color: '#98A2B3',
          }}
        >
          Step {step} of 3
        </p>

        <div
          style={{
            marginTop: 8,
            height: 4,
            width: '100%',
            background: '#F2F4F7',
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              background: '#FF8A8A',
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* 3 Guide Cards */}
        <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <button
            type="button"
            className="card-16 card-clickable"
            onClick={() => navigate('/beginner-guide/confidence')}
            style={{
              width: '100%',
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              textAlign: 'left',
            }}
          >
            <DumbbellBrandIcon size={34} color="#FF8A8A" />
            <div>
              <p style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>Gym Basics</p>
              <p style={{ fontSize: 14, color: '#98A2B3', marginTop: 2 }}>
                Learn gym fundamentals
              </p>
            </div>
          </button>

          <button
            type="button"
            className="card-16 card-clickable"
            onClick={() => navigate('/beginner-guide/warmup')}
            style={{
              width: '100%',
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              textAlign: 'left',
            }}
          >
            <Info size={32} color="#FF8A8A" />
            <div>
              <p style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>
                Warm-Up &amp; Stretching
              </p>
              <p style={{ fontSize: 14, color: '#98A2B3', marginTop: 2 }}>
                Prepare your body safely
              </p>
            </div>
          </button>

          <button
            type="button"
            className="card-16 card-clickable"
            onClick={() => navigate('/beginner-guide/diet')}
            style={{
              width: '100%',
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              textAlign: 'left',
            }}
          >
            <Utensils size={30} color="#FF8A8A" />
            <div>
              <p style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>Diet Basics</p>
              <p style={{ fontSize: 14, color: '#98A2B3', marginTop: 2 }}>
                Simple food guidance
              </p>
            </div>
          </button>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 36, textAlign: 'center' }}>
          <button
            type="button"
            className="btn-primary tall"
            onClick={() => navigate('/beginner-guide/confidence')}
          >
            Start Beginner Guide
          </button>
          <button
            type="button"
            className="btn-link-muted"
            style={{ marginTop: 12 }}
            onClick={() => navigate('/dashboard')}
          >
            Skip
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
