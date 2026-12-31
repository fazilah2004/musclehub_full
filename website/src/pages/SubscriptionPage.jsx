import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, TrendingUp, Trophy } from 'lucide-react';
import { DumbbellBrandIcon } from '../components/BrandIcons';
import { activatePremium } from '../utils/storage';
import { useToast } from '../context/ToastContext';

// Matches SubscriptionActivity + activity_subscription.xml
export function SubscriptionPage() {
  const navigate = useNavigate();
  const showToast = useToast();

  const handleActivate = () => {
    activatePremium();
    showToast('Premium Activated 🎉');
    navigate('/equipment-ai', { replace: true });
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
        <h2 className="top-bar-title lg">Premium Features</h2>
      </div>

      <div className="screen-scroll" style={{ padding: '16px 24px 36px' }}>
        {/* Logo Card */}
        <div
          style={{
            width: 100,
            height: 100,
            margin: '16px auto 0',
            borderRadius: 24,
            background: '#FFF5F5',
            boxShadow: 'var(--shadow-elevated)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <DumbbellBrandIcon size={60} color="#FF8A8A" />
        </div>

        <h1
          style={{
            marginTop: 24,
            textAlign: 'center',
            fontSize: 28,
            fontWeight: 800,
            color: '#121926',
          }}
        >
          Unlock Premium
        </h1>

        <p
          style={{
            marginTop: 12,
            textAlign: 'center',
            fontSize: 16,
            color: '#98A2B3',
            lineHeight: 1.45,
          }}
        >
          Get access to exclusive AI features and premium content
        </p>

        {/* Features List Card */}
        <div
          style={{
            marginTop: 24,
            background: '#FFF5F5',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Sparkles size={22} color="#FF8A8A" />
            <span style={{ fontSize: 16, fontWeight: 700, color: '#121926' }}>
              Ask Equipment AI
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <TrendingUp size={22} color="#FF8A8A" />
            <span style={{ fontSize: 16, fontWeight: 700, color: '#121926' }}>
              Advanced Analytics
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Trophy size={22} color="#FF8A8A" />
            <span style={{ fontSize: 16, fontWeight: 700, color: '#121926' }}>
              Priority Support
            </span>
          </div>
        </div>

        {/* ₹10 Price Card */}
        <button
          type="button"
          onClick={handleActivate}
          className="card-clickable"
          style={{
            width: '100%',
            marginTop: 24,
            background: '#FF8A8A',
            borderRadius: 20,
            padding: 24,
            boxShadow: 'var(--shadow-coral)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 48, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.05 }}>
            ₹10
          </span>
          <span style={{ fontSize: 14, color: '#FFFFFF', opacity: 0.85, marginTop: 8 }}>
            Cancel anytime
          </span>
        </button>

        <button
          type="button"
          className="btn-primary"
          style={{ marginTop: 18 }}
          onClick={handleActivate}
        >
          Start Premium Now
        </button>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button
            type="button"
            onClick={() => navigate('/dashboard', { replace: true })}
            style={{
              color: '#FF8A8A',
              fontSize: 16,
              fontWeight: 700,
              padding: '10px 24px',
            }}
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
