import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Smile, MapPin, HelpCircle, Info, ChevronRight, X } from 'lucide-react';
import { getBeginnerStep, setBeginnerStep } from '../utils/storage';

// Matches BeginnerConfidenceActivity + all 4 bottom sheet XML layouts verbatim
const SHEETS = {
  firstDay: {
    title: 'First Day at the Gym',
    content: (
      <>
        <p
          style={{
            fontSize: 17,
            fontStyle: 'italic',
            color: '#121926',
            marginBottom: 24,
            lineHeight: 1.45,
          }}
        >
          “Your first day is about exploring, not pushing limits.”
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            'Walk around and see the equipment',
            'Start with cardio or light machines',
            'Do only 30–45 minutes',
            'Observe how others use machines',
          ].map((item) => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="pink-dot" />
              <span style={{ fontSize: 16, color: '#475467' }}>{item}</span>
            </div>
          ))}
        </div>
      </>
    ),
  },
  whereToStart: {
    title: 'Where to Start',
    content: (
      <>
        <p style={{ fontSize: 16, color: '#121926', marginBottom: 20 }}>
          Feeling lost is normal. Follow this simple order:
        </p>
        <h4 style={{ fontSize: 17, fontWeight: 700, color: '#121926' }}>1. Warm-up (5–10 mins)</h4>
        <p style={{ fontSize: 15, color: '#475467', margin: '4px 0 16px 16px' }}>
          Treadmill, cycling, or stretching
        </p>

        <h4 style={{ fontSize: 17, fontWeight: 700, color: '#121926' }}>2. Machines First</h4>
        <p
          style={{
            fontSize: 15,
            color: '#475467',
            margin: '4px 0 4px 16px',
            whiteSpace: 'pre-line',
            lineHeight: 1.55,
          }}
        >
          {'• Chest press\n• Leg press\n• Lat pull-down'}
        </p>
        <p style={{ fontSize: 13, color: '#98A2B3', fontStyle: 'italic', margin: '0 0 16px 16px' }}>
          (Machines guide your movement → safer)
        </p>

        <h4 style={{ fontSize: 17, fontWeight: 700, color: '#121926' }}>
          3. Finish with Light Stretching
        </h4>

        <p style={{ fontSize: 16, fontWeight: 700, color: '#FF4B4B', marginTop: 24 }}>
          👉 No rush. One step at a time.
        </p>
      </>
    ),
  },
  howToUse: {
    title: 'How to Use Machines Confidently',
    content: (
      <>
        <p style={{ fontSize: 16, fontWeight: 700, color: '#121926', marginBottom: 20 }}>
          If you’re unsure about a machine:
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {[
            'Look for instruction images on the machine',
            'Watch one person use it',
            'Start with the lowest weight',
            'Adjust seat height before starting',
          ].map((item) => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="pink-dot" />
              <span style={{ fontSize: 16, color: '#475467' }}>{item}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            background: '#FFF4F4',
            padding: 16,
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 700,
            color: '#FF4B4B',
            marginBottom: 20,
          }}
        >
          💡 Tip: If something feels uncomfortable or painful, stop immediately.
        </div>

        <p
          style={{
            fontSize: 14,
            color: '#98A2B3',
            fontStyle: 'italic',
            textAlign: 'center',
          }}
        >
          Confidence comes from practice, not speed.
        </p>
      </>
    ),
  },
  etiquette: {
    title: 'Gym Etiquette for Introverts',
    content: (
      <>
        <p style={{ fontSize: 16, fontWeight: 700, color: '#121926', marginBottom: 18 }}>
          You don’t need to talk much to fit in.
        </p>
        <p style={{ fontSize: 16, fontWeight: 700, color: '#121926', marginBottom: 12 }}>
          Simple Rules:
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {[
            'Wipe equipment after use',
            'Re-rack weights',
            'Wait your turn politely',
            'Avoid staring at others',
          ].map((item) => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="pink-dot" />
              <span style={{ fontSize: 16, color: '#475467' }}>{item}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            background: '#F2F4F7',
            padding: 16,
            borderRadius: 12,
            fontSize: 15,
            color: '#475467',
            fontStyle: 'italic',
            lineHeight: 1.45,
          }}
        >
          You can wear headphones and stay focused — that’s completely okay.
        </div>
      </>
    ),
  },
};

export function BeginnerConfidencePage() {
  const navigate = useNavigate();
  const [activeSheet, setActiveSheet] = useState(null);

  const handleBack = () => {
    if (getBeginnerStep() < 2) {
      setBeginnerStep(2);
    }
    navigate('/beginner-guide');
  };

  const guides = [
    { key: 'firstDay', label: 'First Day at the Gym', icon: MapPin },
    { key: 'whereToStart', label: 'Where to Start Without Confusion', icon: HelpCircle },
    { key: 'howToUse', label: 'How to Use Machines Confidently', icon: Info },
    { key: 'etiquette', label: 'Gym Etiquette for Introverts', icon: Smile },
  ];

  const sheetData = activeSheet ? SHEETS[activeSheet] : null;

  return (
    <div className="app-shell surface">
      <div className="screen-scroll" style={{ paddingBottom: 32 }}>
        <div className="curved-header medium">
          <button
            type="button"
            className="icon-btn-translucent"
            aria-label="Back"
            onClick={handleBack}
          >
            <ArrowLeft size={20} />
          </button>

          <h1>Beginner Confidence</h1>
          <p className="subtitle">Guides to help you feel at home.</p>
        </div>

        <div style={{ padding: '0 24px' }}>
          {/* Overlapping Intro Card */}
          <div
            style={{
              marginTop: -40,
              marginBottom: 32,
              background: '#F2F4F7',
              borderRadius: 16,
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                minWidth: 48,
                borderRadius: '50%',
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#121926',
              }}
            >
              <Smile size={24} />
            </div>
            <div>
              <p style={{ fontSize: 16, fontWeight: 700, color: '#121926' }}>
                It&apos;s okay to be new.
              </p>
              <p style={{ fontSize: 14, color: '#667085', marginTop: 2, lineHeight: 1.4 }}>
                Everyone started somewhere. Focus on your own journey and start slow.
              </p>
            </div>
          </div>

          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#121926', marginBottom: 16 }}>
            Supportive Guides
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {guides.map((g) => {
              const Icon = g.icon;
              return (
                <button
                  key={g.key}
                  type="button"
                  className="card-16 card-clickable"
                  onClick={() => setActiveSheet(g.key)}
                  style={{
                    width: '100%',
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    textAlign: 'left',
                  }}
                >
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
                      color: '#475467',
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <span style={{ flex: 1, fontSize: 16, fontWeight: 700, color: '#121926' }}>
                    {g.label}
                  </span>
                  <ChevronRight size={20} color="#98A2B3" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Sheet Modal */}
      {sheetData && (
        <div
          className="sheet-backdrop"
          onClick={() => setActiveSheet(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 20,
                gap: 12,
              }}
            >
              <h3 style={{ fontSize: 22, fontWeight: 800, color: '#121926' }}>
                {sheetData.title}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveSheet(null)}
                style={{ color: '#98A2B3', padding: 4 }}
              >
                <X size={24} />
              </button>
            </div>
            {sheetData.content}
          </div>
        </div>
      )}
    </div>
  );
}
