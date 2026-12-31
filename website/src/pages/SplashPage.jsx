import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DumbbellBrandIcon } from '../components/BrandIcons';

// Matches MainActivity + activity_splash.xml (2-second splash -> Login)
export function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate('/login', { replace: true });
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="app-shell"
      onClick={() => navigate('/login', { replace: true })}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        cursor: 'pointer',
      }}
    >
      <DumbbellBrandIcon size={160} color="#FF8A8A" />
      <h1
        style={{
          marginTop: 32,
          fontSize: 40,
          fontWeight: 900,
          color: '#121926',
          letterSpacing: '-0.02em',
        }}
      >
        Muscle Hub
      </h1>
      <p
        style={{
          marginTop: 12,
          fontSize: 20,
          fontWeight: 500,
          color: '#667085',
        }}
      >
        Train. Track. Transform.
      </p>
      <div
        style={{
          marginTop: 48,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span className="splash-dot" />
        <span className="splash-dot" />
        <span className="splash-dot" />
      </div>
    </div>
  );
}
